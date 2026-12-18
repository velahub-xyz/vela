import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  devIndicators: false,
  // the engine's server data (lib/market.ts, lib/chain.ts) uses 'use cache'
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
