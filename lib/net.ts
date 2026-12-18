'use client';
// The network: published agents, runs, Groves, saved agents and who is online.
//
// Everything lives on Vela's own server (app/api/net, lib/server): PostgreSQL on the VPS, or one JSON file in
// local development. People sign in with their wallet (Sign-In with Ethereum, checked by the server), and one
// live stream per tab carries changes and the list of people online.
//
// Documents are small JSON objects addressed by path:
//   creators/<uid>                 handle, bio, grove and published agents (public)
//   runs/<uid>                     the agents a person ran, one entry per agent per day (public)
//   groves/<uid>                   a Grove its founder started (public)
//   data/users/<uid>/agents/<id>   an agent saved to a person's account (only that person)
// <uid> is the lowercase wallet address. Adapted from the MIT-licensed Sporelink website.
import { createSiweMessage } from 'viem/siwe';
import { getAddress } from 'viem';
import { BRAND } from '@/lib/brand';

export type Doc = Record<string, unknown>;
export type Who = { uid: string; address: string | null } | null;
export type Peer = { key: string; isMe: boolean; name: string; page: string; at: number };

const colOf = (path: string) => path.replace(/\/[^/]+$/, '');
const idOf = (path: string) => path.slice(path.lastIndexOf('/') + 1);

export class NetError extends Error {}

type EthProvider = { request: (a: { method: string; params?: unknown[] }) => Promise<unknown> };
export const ethereum = (): EthProvider | null =>
  typeof window !== 'undefined' && (window as unknown as { ethereum?: EthProvider }).ethereum ? (window as unknown as { ethereum: EthProvider }).ethereum : null;

// ---------------------------------------------------------------------------------------------
interface Net {
  mode: 'server';
  who(): Who;
  onAuth(cb: (w: Who) => void): () => void;
  signIn(): Promise<Who>;
  signOut(): Promise<void>;
  watchCol(col: string, cb: (docs: Map<string, Doc>) => void, err?: (e: Error) => void): () => void;
  getDoc(path: string): Promise<Doc | undefined>;
  setDoc(path: string, data: Doc): Promise<void>;
  deleteDoc(path: string): Promise<void>;
  /** Tells the server this person ran a published agent; the server dates it and keeps the run log. */
  logRun(c: string, aid: string): Promise<void>;
  presence(me: { name: string; page: string }, cb: (peers: Peer[]) => void): () => void;
}

// ---------- shared: column watchers with an in-memory copy ----------
function makeCols(fetchCol: (col: string) => Promise<Map<string, Doc>>) {
  const cols = new Map<string, { rows: Map<string, Doc>; subs: Set<(d: Map<string, Doc>) => void>; loaded: boolean }>();
  const emit = (col: string) => { const w = cols.get(col); if (w?.loaded) w.subs.forEach((f) => f(new Map(w.rows))); };
  const refresh = (col: string, err?: (e: Error) => void) => fetchCol(col).then((rows) => {
    const w = cols.get(col); if (!w) return; w.rows = rows; w.loaded = true; emit(col);
  }, (e) => err?.(e));
  return {
    watch(col: string, cb: (d: Map<string, Doc>) => void, err?: (e: Error) => void) {
      let w = cols.get(col);
      if (!w) { w = { rows: new Map(), subs: new Set(), loaded: false }; cols.set(col, w); w.subs.add(cb); refresh(col, err); }
      else { w.subs.add(cb); if (w.loaded) cb(new Map(w.rows)); }
      return () => { w!.subs.delete(cb); };
    },
    local(path: string, data: Doc | undefined) {
      const col = colOf(path), w = cols.get(col);
      if (!w?.loaded) return;
      if (data === undefined) w.rows.delete(idOf(path)); else w.rows.set(idOf(path), data);
      emit(col);
    },
    refreshAll() { cols.forEach((_, c) => refresh(c)); },
  };
}

// ---------- Vela's server ----------
async function api<T>(url: string, init?: RequestInit): Promise<T> {
  let r: Response;
  try { r = await fetch(url, { credentials: 'same-origin', ...init, headers: { 'content-type': 'application/json', ...(init?.headers || {}) } }); }
  catch { throw new NetError('The network could not be reached. Check your connection and try again.'); }
  const j = (await r.json().catch(() => ({}))) as T & { error?: string };
  if (!r.ok) throw new NetError(j.error || 'Could not save. Please try again.');
  return j;
}

function serverNet(): Net {
  let who: Who = null;
  const authSubs = new Set<(w: Who) => void>();
  const setWho = (w: Who) => { who = w; authSubs.forEach((f) => f(who)); };
  api<{ who: Who }>('/api/net/auth').then((j) => setWho(j.who), () => setWho(null));

  const cols = makeCols(async (col) => new Map((await api<{ docs: [string, Doc][] }>(`/api/net/docs?col=${encodeURIComponent(col)}`)).docs));

  // one live stream per tab, opened when something first needs it and reopened after a sign-in change
  const tab = crypto.randomUUID();
  const peerSubs = new Set<(p: Peer[]) => void>();
  let peers: Peer[] = [];
  let es: EventSource | null = null;
  const open = () => {
    if (es) return;
    es = new EventSource(`/api/net/live?tab=${tab}`);
    let first = true;
    es.addEventListener('open', () => { if (!first) cols.refreshAll(); first = false; }); // catch up after a drop
    es.addEventListener('doc', (e) => { const m = JSON.parse((e as MessageEvent).data) as { path: string; data: Doc | null }; cols.local(m.path, m.data ?? undefined); });
    es.addEventListener('peers', (e) => {
      const list = JSON.parse((e as MessageEvent).data) as { key: string; name: string; page: string; at: number }[];
      peers = list.map((p) => ({ ...p, isMe: p.key === tab }));
      peerSubs.forEach((f) => f(peers));
    });
  };
  const reopen = () => { if (!es) return; es.close(); es = null; open(); if (me) say(me); cols.refreshAll(); };
  let me: { name: string; page: string } | null = null;
  const say = (m: { name: string; page: string } | null) =>
    fetch('/api/net/presence', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(m ? { tab, ...m } : { tab, leave: true }), keepalive: true }).catch(() => {});

  return {
    mode: 'server',
    who: () => who,
    onAuth(cb) { authSubs.add(cb); cb(who); return () => { authSubs.delete(cb); }; },
    async signIn() {
      const eth = ethereum();
      if (!eth) throw new NetError('No wallet found in this browser. Install a wallet such as MetaMask or Rabby, then try again.');
      let address: `0x${string}`;
      try { address = getAddress(((await eth.request({ method: 'eth_requestAccounts' })) as string[])[0]); }
      catch { throw new NetError('The wallet did not connect.'); }
      const chainId = Number.parseInt(String(await eth.request({ method: 'eth_chainId' }).catch(() => '0x1')), 16) || 1;
      const { nonce } = await api<{ nonce: string }>('/api/net/nonce', { method: 'POST' });
      const message = createSiweMessage({
        domain: location.host, address, uri: location.origin, version: '1', chainId, nonce, issuedAt: new Date(),
        statement: `Sign in to ${BRAND.appTitle}. This is a free message: it sends no transaction and costs nothing.`,
      });
      let signature: string;
      try { signature = (await eth.request({ method: 'personal_sign', params: [message, address] })) as string; }
      catch (e) { throw new NetError(/reject|denied|4001/i.test(String((e as { code?: number; message?: string })?.code ?? '') + (e as Error)?.message) ? 'The signature was cancelled in your wallet.' : 'The wallet did not sign the message.'); }
      const j = await api<{ who: Who }>('/api/net/auth', { method: 'POST', body: JSON.stringify({ message, signature }) });
      setWho(j.who); reopen();
      return who;
    },
    async signOut() { await api('/api/net/auth', { method: 'DELETE' }).catch(() => {}); setWho(null); reopen(); },
    watchCol(col, cb, err) { open(); return cols.watch(col, cb, err); },
    async getDoc(path) { return (await api<{ data: Doc | null }>(`/api/net/doc?path=${encodeURIComponent(path)}`)).data ?? undefined; },
    async setDoc(path, data) {
      const value = JSON.parse(JSON.stringify(data));
      await api('/api/net/doc', { method: 'PUT', body: JSON.stringify({ path, data: value }) });
      cols.local(path, value);
    },
    async logRun(c, aid) { await api('/api/net/run', { method: 'POST', body: JSON.stringify({ c, aid }) }); },
    async deleteDoc(path) {
      await api(`/api/net/doc?path=${encodeURIComponent(path)}`, { method: 'DELETE' });
      cols.local(path, undefined);
    },
    presence(m, cb) {
      open(); me = m; say(m);
      peerSubs.add(cb); cb(peers);
      const bye = () => say(null);
      addEventListener('pagehide', bye);
      return () => { peerSubs.delete(cb); removeEventListener('pagehide', bye); if (me === m) { me = null; setTimeout(() => { if (!me) say(null); }, 400); } }; // a page change re-joins at once
    },
  };
}

let net: Net | null = null;
export function getNet(): Net {
  if (typeof window === 'undefined') throw new Error('getNet() runs in the browser only');
  return (net ||= serverNet());
}

export const today = () => new Date().toISOString().slice(0, 10);
export const shortAddr = (a: string | null | undefined) => (a ? `${a.slice(0, 6)}…${a.slice(-4)}` : '');
export const clean = (v: unknown, n = 200) => (typeof v === 'string' ? v : '').replace(/[\u0000-\u001f\u007f-\u009f​-‏‪-‮⁠-⁯]/g, ' ').trim().slice(0, n);
