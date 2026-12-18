import { connection } from 'next/server';
import { clientIp, join, limited, requestUid } from '@/lib/server/net-live';

// The live feed for one tab (Server-Sent Events): document changes and who is online.
export async function GET(req: Request) {
  await connection();
  const tab = new URL(req.url).searchParams.get('tab') || '';
  if (!/^[A-Za-z0-9-]{8,64}$/.test(tab)) return new Response('bad tab', { status: 400 });
  if (limited(`live:${await clientIp()}`, 60, 60_000)) return new Response('slow down', { status: 429 });
  const uid = await requestUid();
  const enc = new TextEncoder();
  let leave = () => {};
  let ping: ReturnType<typeof setInterval> | undefined;
  const stream = new ReadableStream({
    start(ctl) {
      let open = true;
      const write = (s: string) => { if (!open) return; try { ctl.enqueue(enc.encode(s)); } catch { close(); } };
      const close = () => { if (!open) return; open = false; clearInterval(ping); leave(); try { ctl.close(); } catch { /* closed */ } };
      const send = (event: string, data: unknown) => (event === 'bye' ? close() : write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      write('retry: 3000\n\n');
      leave = join(tab, uid, send);
      ping = setInterval(() => write(': ping\n\n'), 25_000); // keeps proxies from closing a quiet stream
      req.signal.addEventListener('abort', close);
    },
    cancel() { clearInterval(ping); leave(); },
  });
  return new Response(stream, {
    headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' },
  });
}
