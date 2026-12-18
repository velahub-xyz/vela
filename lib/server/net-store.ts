import { createHash, randomBytes } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Pool } from 'pg';

// The network's storage, on the server: small JSON documents addressed by path, plus wallet sessions.
//   creators/<uid>                 handle, bio, grove and published agents (public)
//   runs/<uid>                     the agents a person ran, one entry per agent per day (public). Only the
//                                  server writes it (recordRun), dated by the server's clock.
//   groves/<uid>                   a Grove its founder started (public)
//   data/users/<uid>/agents/<id>   an agent saved to a person's account (only that person)
// <uid> is the lowercase wallet address that signed in. Anyone reads the public documents; people write
// only their own.
//
// With DATABASE_URL set (the server: PostgreSQL on the VPS) everything is in Postgres. Without it (local
// development) it is one JSON file in DATA_DIR, so the hub works with no database installed.

export type Doc = Record<string, unknown>;
export class NetError extends Error {
  constructor(message: string, public status = 400) { super(message); }
}

export const PUBLIC_COLS = ['creators', 'runs', 'groves'];
const MAX_DOC = 64 * 1024, MAX_SAVED = 100, SESSION_DAYS = 30;
const PATH_OK = /^[A-Za-z0-9_.-]+(\/[A-Za-z0-9_.-]+)+$/;
export const colOf = (p: string) => p.replace(/\/[^/]+$/, '');
export const idOf = (p: string) => p.slice(p.lastIndexOf('/') + 1);

/** May this person read the collection? Public ones are open; their own saved agents are theirs. */
export const canReadCol = (col: string, uid: string | null) => PUBLIC_COLS.includes(col) || (!!uid && col === `data/users/${uid}/agents`);
export const canRead = (p: string, uid: string | null) => canReadCol(colOf(p), uid);
const canWrite = (p: string, uid: string) =>
  p === `creators/${uid}` || p === `groves/${uid}` || new RegExp(`^data/users/${uid}/agents/[A-Za-z0-9_-]{1,64}$`).test(p);

function checkWrite(p: string, uid: string | null) {
  if (!uid) throw new NetError('Sign in with your wallet first.', 401);
  if (typeof p !== 'string' || p.length > 200 || !PATH_OK.test(p) || !canWrite(p, uid)) throw new NetError('Only the account that owns this can change it.', 403);
}
function checkData(data: unknown): Doc {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new NetError('That could not be saved.');
  const text = JSON.stringify(data);
  if (Buffer.byteLength(text) > MAX_DOC) throw new NetError('That is too long to save.');
  return JSON.parse(text) as Doc;
}
const lower = (v: unknown) => (typeof v === 'string' ? v.trim().toLowerCase() : '');
const hashToken = (t: string) => createHash('sha256').update(t).digest('hex');

interface Backend {
  list(col: string): Promise<[string, Doc][]>;
  get(p: string): Promise<Doc | undefined>;
  put(p: string, owner: string, data: Doc): Promise<void>;
  del(p: string): Promise<void>;
  count(prefix: string): Promise<number>;
  taken(col: string, field: string, value: string, except: string): Promise<boolean>;
  sessionNew(hash: string, address: string, until: Date): Promise<void>;
  sessionGet(hash: string): Promise<string | null>;
  sessionDel(hash: string): Promise<void>;
}

// ---------- PostgreSQL (the server) ----------
const SCHEMA = `
create table if not exists vela_docs (
  path text primary key,
  col text not null,
  owner text not null,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
create index if not exists vela_docs_col on vela_docs (col);
create unique index if not exists vela_docs_handle on vela_docs (lower(data ->> 'handle'))
  where col = 'creators' and coalesce(data ->> 'handle', '') <> '';
create unique index if not exists vela_docs_grove on vela_docs (lower(data ->> 'name'))
  where col = 'groves' and coalesce(data ->> 'name', '') <> '';
create table if not exists vela_sessions (
  token_hash text primary key,
  address text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
delete from vela_sessions where expires_at < now();
`;

function pgBackend(url: string): Backend {
  const pool = new Pool({ connectionString: url, max: 5, idleTimeoutMillis: 30_000 });
  const ready = pool.query(SCHEMA);
  const q = async <T extends object>(text: string, values: unknown[] = []) => { await ready; return (await pool.query<T>(text, values)).rows; };
  return {
    async list(col) { return (await q<{ path: string; data: Doc }>('select path, data from vela_docs where col = $1 order by path', [col])).map((r) => [idOf(r.path), r.data]); },
    async get(p) { return (await q<{ data: Doc }>('select data from vela_docs where path = $1', [p]))[0]?.data; },
    async put(p, owner, data) {
      try {
        await q('insert into vela_docs (path, col, owner, data) values ($1, $2, $3, $4) on conflict (path) do update set data = excluded.data, updated_at = now()', [p, colOf(p), owner, data]);
      } catch (e) {
        if ((e as { code?: string }).code === '23505') throw new NetError(p.startsWith('groves/') ? 'A Grove with that name exists. Join it, or pick another name.' : 'That handle is taken. Pick another handle.', 409);
        throw e;
      }
    },
    async del(p) { await q('delete from vela_docs where path = $1', [p]); },
    async count(prefix) { return Number((await q<{ n: string }>('select count(*) as n from vela_docs where path like $1', [prefix + '%']))[0]?.n || 0); },
    async taken(col, field, value, except) {
      return (await q('select 1 from vela_docs where col = $1 and lower(data ->> $2) = $3 and path <> $4 limit 1', [col, field, value, except])).length > 0;
    },
    async sessionNew(hash, address, until) { await q('insert into vela_sessions (token_hash, address, expires_at) values ($1, $2, $3)', [hash, address, until]); },
    async sessionGet(hash) { return (await q<{ address: string }>('select address from vela_sessions where token_hash = $1 and expires_at > now()', [hash]))[0]?.address ?? null; },
    async sessionDel(hash) { await q('delete from vela_sessions where token_hash = $1', [hash]); },
  };
}

// ---------- one JSON file (local development) ----------
function fileBackend(): Backend {
  const file = path.join(process.env.DATA_DIR || path.join(process.cwd(), '.data'), 'net.json');
  type Shape = { docs: Record<string, { owner: string; data: Doc }>; sessions: Record<string, { address: string; until: number }> };
  let mem: Shape | null = null;
  let chain: Promise<unknown> = Promise.resolve();
  const load = async (): Promise<Shape> => {
    if (mem) return mem;
    try { mem = JSON.parse(await readFile(file, 'utf8')) as Shape; } catch { mem = { docs: {}, sessions: {} }; }
    mem.docs ||= {}; mem.sessions ||= {};
    return mem;
  };
  const save = () => (chain = chain.then(async () => {
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file + '.tmp', JSON.stringify(mem));
    await rename(file + '.tmp', file);
  }));
  return {
    async list(col) { const s = await load(); return Object.entries(s.docs).filter(([p]) => colOf(p) === col).sort(([a], [b]) => a.localeCompare(b)).map(([p, d]) => [idOf(p), d.data]); },
    async get(p) { return (await load()).docs[p]?.data; },
    async put(p, owner, data) { const s = await load(); s.docs[p] = { owner: s.docs[p]?.owner || owner, data }; await save(); },
    async del(p) { const s = await load(); delete s.docs[p]; await save(); },
    async count(prefix) { return Object.keys((await load()).docs).filter((p) => p.startsWith(prefix)).length; },
    async taken(col, field, value, except) {
      return Object.entries((await load()).docs).some(([p, d]) => p !== except && colOf(p) === col && lower(d.data[field]) === value);
    },
    async sessionNew(hash, address, until) { (await load()).sessions[hash] = { address, until: until.getTime() }; await save(); },
    async sessionGet(hash) { const s = (await load()).sessions[hash]; return s && s.until > Date.now() ? s.address : null; },
    async sessionDel(hash) { delete (await load()).sessions[hash]; await save(); },
  };
}

// one instance per server process, shared by every route
type G = { backend?: Backend; listeners?: Set<(p: string, data: Doc | undefined) => void> };
const g = globalThis as unknown as { __velaNet?: G };
const state: G = (g.__velaNet ||= {});
const db = (): Backend => (state.backend ||= process.env.DATABASE_URL ? pgBackend(process.env.DATABASE_URL) : fileBackend());
export const storeKind = () => (process.env.DATABASE_URL ? 'postgres' : 'file');

/** Called with every change, so the live feed can pass it on. */
export function onChange(fn: (p: string, data: Doc | undefined) => void) {
  (state.listeners ||= new Set()).add(fn);
  return () => { state.listeners!.delete(fn); };
}
const changed = (p: string, data: Doc | undefined) => state.listeners?.forEach((f) => { try { f(p, data); } catch { /* a closed stream */ } });

export async function listCol(col: string, uid: string | null) {
  if (!canReadCol(col, uid)) throw new NetError(uid ? 'You can only read your own saved agents.' : 'Sign in with your wallet first.', uid ? 403 : 401);
  return db().list(col);
}
export async function getDoc(p: string, uid: string | null) {
  if (!canRead(p, uid)) throw new NetError('You can only read your own saved agents.', 403);
  return db().get(p);
}
export async function putDoc(p: string, raw: unknown, uid: string | null) {
  checkWrite(p, uid);
  const data = checkData(raw);
  const col = colOf(p);
  if (col === 'creators' && lower(data.handle) && (await db().taken('creators', 'handle', lower(data.handle), p))) throw new NetError('That handle is taken. Pick another handle.', 409);
  if (col === 'groves' && lower(data.name) && (await db().taken('groves', 'name', lower(data.name), p))) throw new NetError('A Grove with that name exists. Join it, or pick another name.', 409);
  if (p.startsWith('data/users/') && !(await db().get(p)) && (await db().count(`data/users/${uid}/agents/`)) >= MAX_SAVED) throw new NetError(`You can save up to ${MAX_SAVED} agents. Delete one first.`);
  await db().put(p, uid!, data);
  changed(p, data);
}
/** Records that a signed-in person ran someone else's published agent today (UTC, the server's date).
 *  One entry per agent per day; the creator earns a point for it. Running your own agent earns nothing. */
export const MAX_RUNS_A_DAY = 50, RUN_LOG = 500;
export async function recordRun(uid: string | null, c: unknown, aid: unknown) {
  if (!uid) throw new NetError('Sign in with your wallet first.', 401);
  if (typeof c !== 'string' || !/^0x[0-9a-f]{40}$/.test(c) || typeof aid !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(aid)) throw new NetError('That agent could not be found.', 404);
  if (c === uid) return { counted: false, reason: 'own agent' };
  const creator = await db().get(`creators/${c}`);
  const agents = creator?.agents as Doc | undefined;
  if (!agents || typeof agents !== 'object' || !agents[aid]) throw new NetError('That agent is not published.', 404);
  const day = new Date().toISOString().slice(0, 10), p = `runs/${uid}`, entry = `${c}|${aid}|${day}`;
  const log = (((await db().get(p))?.log as unknown[]) || []).filter((k): k is string => typeof k === 'string');
  if (log.includes(entry)) return { counted: false, reason: 'already today' };
  if (log.filter((k) => k.endsWith(`|${day}`)).length >= MAX_RUNS_A_DAY) return { counted: false, reason: 'daily cap' };
  const data = { log: [...log, entry].slice(-RUN_LOG) };
  await db().put(p, uid, data);
  changed(p, data);
  return { counted: true };
}
export async function deleteDoc(p: string, uid: string | null) {
  checkWrite(p, uid);
  await db().del(p);
  changed(p, undefined);
}

// ---------- sessions ----------
export async function newSession(address: string) {
  const token = randomBytes(32).toString('base64url');
  const until = new Date(Date.now() + SESSION_DAYS * 864e5);
  await db().sessionNew(hashToken(token), address, until);
  return { token, until };
}
export const sessionAddress = (token: string | undefined) => (token ? db().sessionGet(hashToken(token)) : Promise.resolve(null));
export const endSession = (token: string | undefined) => (token ? db().sessionDel(hashToken(token)) : Promise.resolve());
