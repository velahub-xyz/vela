import { NetError } from '@/lib/server/net-store';

/** Runs a route body and turns its errors into JSON the hub shows as is. */
export async function answer(fn: () => Promise<unknown>) {
  try {
    const out = await fn();
    return out instanceof Response ? out : Response.json(out ?? { ok: true }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    if (e instanceof NetError) return Response.json({ error: e.message }, { status: e.status, headers: { 'Cache-Control': 'no-store' } });
    console.error('[net]', e);
    return Response.json({ error: 'The network had a problem. Please try again.' }, { status: 500 });
  }
}
