import { cookies, headers } from 'next/headers';
import { connection } from 'next/server';
import { sameOrigin, SESSION_COOKIE } from '@/lib/server/net-live';
import { answer } from '@/lib/server/net-http';
import { endSession, newSession, NetError, sessionAddress } from '@/lib/server/net-store';
import { verifySignIn } from '@/lib/server/siwe';

// Who is signed in.
export async function GET() {
  await connection();
  return answer(async () => {
    const address = await sessionAddress((await cookies()).get(SESSION_COOKIE)?.value);
    return { who: address ? { uid: address.toLowerCase(), address } : null };
  });
}

// Sign in: a SIWE message and its signature. Sets a session cookie for 30 days.
export async function POST(req: Request) {
  return answer(async () => {
    if (!(await sameOrigin())) throw new NetError('Sign in from the site itself.', 403);
    const body = (await req.json().catch(() => ({}))) as { message?: string; signature?: string };
    const h = await headers();
    const host = h.get('x-forwarded-host') || h.get('host') || '';
    const address = await verifySignIn(String(body.message || ''), String(body.signature || ''), host);
    const { token, until } = await newSession(address);
    (await cookies()).set(SESSION_COOKIE, token, {
      httpOnly: true, sameSite: 'lax', path: '/', expires: until,
      secure: process.env.NODE_ENV === 'production',
    });
    return { who: { uid: address.toLowerCase(), address } };
  });
}

// Sign out.
export async function DELETE() {
  return answer(async () => {
    if (!(await sameOrigin())) throw new NetError('Sign out from the site itself.', 403);
    const jar = await cookies();
    await endSession(jar.get(SESSION_COOKIE)?.value);
    jar.delete(SESSION_COOKIE);
    return { who: null };
  });
}
