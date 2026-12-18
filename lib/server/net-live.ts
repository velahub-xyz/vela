import { cookies, headers } from 'next/headers';
import { canRead, onChange, sessionAddress, type Doc } from '@/lib/server/net-store';

// The live feed: every open tab keeps one Server-Sent Events stream. It carries document changes (public
// ones to everyone, saved agents only to their owner) and the list of people online. Vela runs as one
// server process, so this lives in memory.

export const SESSION_COOKIE = 'vela_sid';

/** The signed-in wallet of this request, lowercase, or null. */
export async function requestUid() {
  const a = await sessionAddress((await cookies()).get(SESSION_COOKIE)?.value);
  return a ? a.toLowerCase() : null;
}

/** Writes are only accepted from pages of this site (the session cookie is SameSite=Lax as well). */
export async function sameOrigin() {
  const h = await headers();
  const origin = h.get('origin');
  if (!origin) return true; // same-origin fetches from older browsers send none; the cookie rule still applies
  const host = h.get('x-forwarded-host') || h.get('host');
  try { return new URL(origin).host === host; } catch { return false; }
}

type Client = { uid: string | null; send: (event: string, data: unknown) => void };
type Peer = { name: string; page: string; at: number };
type Live = { clients: Map<string, Client>; peers: Map<string, Peer>; unhook?: () => void; timer?: ReturnType<typeof setTimeout> };
const g = globalThis as unknown as { __velaLive?: Live };
const live: Live = (g.__velaLive ||= { clients: new Map(), peers: new Map() });

const peersNow = () => [...live.peers].filter(([tab]) => live.clients.has(tab)).map(([key, p]) => ({ key, ...p }));
// many tabs joining at once cause one broadcast, not one each
function announce() {
  if (live.timer) return;
  live.timer = setTimeout(() => {
    live.timer = undefined;
    const list = peersNow();
    live.clients.forEach((c) => c.send('peers', list));
  }, 150);
}

function hook() {
  if (live.unhook) return;
  live.unhook = onChange((p: string, data: Doc | undefined) => {
    live.clients.forEach((c) => { if (canRead(p, c.uid)) c.send('doc', { path: p, data: data ?? null }); });
  });
}

export function join(tab: string, uid: string | null, send: Client['send']) {
  hook();
  live.clients.get(tab)?.send('bye', null); // the same tab reconnecting replaces its old stream
  live.clients.set(tab, { uid, send });
  send('peers', peersNow());
  announce();
  return () => {
    if (live.clients.get(tab)?.send !== send) return;
    live.clients.delete(tab);
    live.peers.delete(tab);
    announce();
  };
}

export function setPresence(tab: string, p: Peer | null) {
  if (p) live.peers.set(tab, p); else live.peers.delete(tab);
  // presence for tabs that never connect is dropped
  if (live.peers.size > 5000) for (const k of live.peers.keys()) if (!live.clients.has(k)) live.peers.delete(k);
  announce();
}

// ---------- small in-memory rate limits ----------
const hits: Map<string, number[]> = ((globalThis as unknown as { __velaHits?: Map<string, number[]> }).__velaHits ||= new Map());
export function limited(key: string, max: number, perMs: number) {
  const now = Date.now(), list = (hits.get(key) || []).filter((t) => t > now - perMs);
  list.push(now); hits.set(key, list);
  if (hits.size > 20000) hits.clear();
  return list.length > max;
}
export async function clientIp() {
  const h = await headers();
  return (h.get('x-forwarded-for') || '').split(',')[0].trim() || h.get('x-real-ip') || 'local';
}
