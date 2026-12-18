import { clientIp, limited, setPresence } from '@/lib/server/net-live';
import { answer } from '@/lib/server/net-http';
import { NetError } from '@/lib/server/net-store';

const text = (v: unknown, n: number) => (typeof v === 'string' ? v : '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);

// This tab's visitor name and page, or leave: true when it moves on.
export async function POST(req: Request) {
  return answer(async () => {
    if (limited(`presence:${await clientIp()}`, 120, 60_000)) throw new NetError('Slow down.', 429);
    const b = (await req.json().catch(() => ({}))) as { tab?: string; name?: string; page?: string; leave?: boolean };
    const tab = text(b.tab, 64);
    if (!/^[A-Za-z0-9-]{8,64}$/.test(tab)) throw new NetError('Bad tab.');
    setPresence(tab, b.leave ? null : { name: text(b.name, 40) || 'someone', page: text(b.page, 80), at: Date.now() });
  });
}
