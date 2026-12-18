import { connection } from 'next/server';
import { requestUid } from '@/lib/server/net-live';
import { answer } from '@/lib/server/net-http';
import { listCol } from '@/lib/server/net-store';

// Every document of one collection: ?col=creators
export async function GET(req: Request) {
  await connection();
  return answer(async () => ({ docs: await listCol(new URL(req.url).searchParams.get('col') || '', await requestUid()) }));
}
