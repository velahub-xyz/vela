import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  devIndicators: false,
  // the engine's server data (lib/market.ts, lib/chain.ts) uses 'use cache'
  cacheComponents: true,
  partialPrefetching: true,
  // short links to the hub pages: velahub.xyz/chat, /agents, ...
  async redirects() {
    return ['agents', 'chat', 'network', 'points', 'wallet', 'chain', 'prices', 'quantum', 'gateway']
      .map((p) => ({source: `/${p}`, destination: `/hub/${p}`, permanent: false}));
  },
};

export default nextConfig;
