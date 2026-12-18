import { createPublicClient, getAddress, http, verifyMessage, type Hex } from 'viem';
import { mainnet } from 'viem/chains';
import { parseSiweMessage } from 'viem/siwe';
import { NetError } from '@/lib/server/net-store';

// Sign-In with Ethereum (EIP-4361), checked here instead of by an outside service.
const TTL = 10 * 60_000;
const nonces = ((globalThis as unknown as { __velaNonces?: Map<string, number> }).__velaNonces ||= new Map());

export function putNonce(n: string) {
  const now = Date.now();
  if (nonces.size > 10000) for (const [k, t] of nonces) if (t < now) nonces.delete(k);
  nonces.set(n, now + TTL);
}
function takeNonce(n: string) {
  const until = nonces.get(n);
  nonces.delete(n);
  return !!until && until > Date.now();
}

let client: ReturnType<typeof createPublicClient> | null = null;

/** Checks the signed message and returns the wallet address that signed it. */
export async function verifySignIn(message: string, signature: string, host: string): Promise<string> {
  if (typeof message !== 'string' || message.length > 2000 || typeof signature !== 'string' || !/^0x[0-9a-fA-F]+$/.test(signature)) throw new NetError('That sign-in message is not valid.');
  const m = parseSiweMessage(message);
  if (!m.address || !m.nonce || !m.domain || !m.issuedAt) throw new NetError('That sign-in message is not valid.');
  if (m.domain !== host) throw new NetError('That sign-in was made for another site.');
  if (Math.abs(Date.now() - m.issuedAt.getTime()) > TTL) throw new NetError('That sign-in is too old. Try again.');
  if (m.expirationTime && m.expirationTime.getTime() < Date.now()) throw new NetError('That sign-in has expired. Try again.');
  if (!takeNonce(m.nonce)) throw new NetError('That sign-in was already used or has expired. Try again.');
  const address = getAddress(m.address);
  let ok = await verifyMessage({ address, message, signature: signature as Hex }).catch(() => false);
  if (!ok) {
    // smart-contract wallets (ERC-1271 / ERC-6492) are checked on Ethereum
    client ||= createPublicClient({ chain: mainnet, transport: http('https://ethereum-rpc.publicnode.com') });
    ok = await client.verifyMessage({ address, message, signature: signature as Hex }).catch(() => false);
  }
  if (!ok) throw new NetError('The signature does not match the wallet.', 401);
  return address;
}
