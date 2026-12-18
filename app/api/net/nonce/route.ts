import { generateSiweNonce } from 'viem/siwe';
import { clientIp, limited } from '@/lib/server/net-live';
import { answer } from '@/lib/server/net-http';
import { NetError } from '@/lib/server/net-store';
import { putNonce } from '@/lib/server/siwe';

// A one-time value the wallet signs, so a signature cannot be replayed.
export async function POST() {
  return answer(async () => {
    if (limited(`nonce:${await clientIp()}`, 30, 60_000)) throw new NetError('Too many sign-ins from this connection. Wait a minute, then try again.', 429);
    const nonce = generateSiweNonce();
    putNonce(nonce);
    return { nonce };
  });
}
