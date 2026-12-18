import { clientIp, limited, requestUid, sameOrigin } from '@/lib/server/net-live';
import { answer } from '@/lib/server/net-http';
import { NetError, recordRun } from '@/lib/server/net-store';

// A run of someone's published agent: { c: creator uid, aid: agent id }. The server dates it and keeps one
// per agent per day, so nobody can write points into their own run log.
export async function POST(req: Request) {
  return answer(async () => {
    if (!(await sameOrigin())) throw new NetError('Run agents from the site itself.', 403);
    const uid = await requestUid();
    if (limited(`run:${uid || (await clientIp())}`, 30, 60_000)) throw new NetError('Too many runs at once. Wait a minute, then try again.', 429);
    const body = (await req.json().catch(() => ({}))) as { c?: unknown; aid?: unknown };
    return recordRun(uid, body.c, body.aid);
  });
}
