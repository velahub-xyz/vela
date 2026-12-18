import { connection } from 'next/server';
import { clientIp, limited, requestUid, sameOrigin } from '@/lib/server/net-live';
import { answer } from '@/lib/server/net-http';
import { deleteDoc, getDoc, NetError, putDoc } from '@/lib/server/net-store';

const pathOf = (req: Request) => new URL(req.url).searchParams.get('path') || '';

async function writer() {
  if (!(await sameOrigin())) throw new NetError('Change the network from the site itself.', 403);
  const uid = await requestUid();
  if (limited(`write:${uid || (await clientIp())}`, 120, 60_000)) throw new NetError('Too many changes at once. Wait a minute, then try again.', 429);
  return uid;
}

// One document: ?path=creators/<uid>
export async function GET(req: Request) {
  await connection();
  return answer(async () => ({ data: (await getDoc(pathOf(req), await requestUid())) ?? null }));
}

export async function PUT(req: Request) {
  return answer(async () => {
    const uid = await writer();
    const text = await req.text();
    if (text.length > 80_000) throw new NetError('That is too long to save.');
    const body = (() => { try { return JSON.parse(text) as { path?: string; data?: unknown }; } catch { return {}; } })();
    await putDoc(String(body.path || ''), body.data, uid);
  });
}

export async function DELETE(req: Request) {
  return answer(async () => { await deleteDoc(pathOf(req), await writer()); });
}
