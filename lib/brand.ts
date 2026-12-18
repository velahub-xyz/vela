// One place for the hub's name. Change these values to rebrand every new page at once.
export const BRAND = {
  name: 'Vela',
  // shown to OpenRouter as the app that asked for a key, and used as the SIWE statement
  appTitle: 'Vela Hub',
  since: 2026, // shown in the footer's copyright line
  url: 'https://velahub.xyz', // the live site: link previews and absolute URLs
  // X account shown in the navbar and footer until the admin sets another one in /admin
  x: 'https://x.com/velahub',
  // the local AI gateway: the npm package and its source
  gatewayLive: true,
  gatewayPackage: 'vela-gateway',
  gatewayRepo: 'https://github.com/velahub-xyz/vela-gateway',
  gatewayNpm: 'https://www.npmjs.com/package/vela-gateway',
  // the GitHub account behind the project; its repositories are listed in the navbar's GitHub menu
  github: 'https://github.com/velahub-xyz',
  siteRepo: 'https://github.com/velahub-xyz/vela',
  // optional: your own ERC-20 on Robinhood Chain, shown on /hub/wallet and /hub/chain when set
  tokenAddress: (process.env.NEXT_PUBLIC_TOKEN_ADDRESS || '') as string,
};

// The site navbar: the main pages, then the tools under one "Tools" menu. The hub's own bar shows where you are.
export const NAV_MAIN = [
  { href: '/hub', label: 'Hub' },
  { href: '/hub/chat', label: 'Chat' },
  { href: '/hub/agents', label: 'Agents' },
  { href: '/hub/network', label: 'Network' },
  { href: '/hub/points', label: 'Points' },
] as const;

const ALL_TOOLS = [
  { href: '/hub/prices', label: 'Model prices', desc: 'Every AI model and its price', icon: 'prices' },
  { href: '/hub/chain', label: 'Robinhood Chain', desc: 'Blocks, gas and USDG, live', icon: 'chain' },
  { href: '/hub/wallet', label: 'Wallet', desc: 'Your ETH and USDG balance', icon: 'wallet' },
  { href: '/hub/quantum', label: 'Quantum scan', desc: 'Is a wallet key already exposed?', icon: 'quantum' },
  { href: '/hub/gateway', label: 'AI gateway', desc: 'Run your own local AI router', icon: 'gateway' },
] as const;

export const NAV_TOOLS = ALL_TOOLS.filter((t) => t.href !== '/hub/gateway' || BRAND.gatewayLive);

// the source code menu in the navbar and the footer
export const CODE_LINKS = [
  { href: BRAND.siteRepo, label: 'Vela site and hub', desc: 'This website, on GitHub', icon: 'github' },
  { href: BRAND.gatewayRepo, label: 'Vela Gateway', desc: 'Local AI router, on GitHub', icon: 'github' },
  { href: BRAND.gatewayNpm, label: 'vela-gateway on npm', desc: 'npm install -g vela-gateway', icon: 'npm' },
  { href: BRAND.github, label: 'All repositories', desc: 'github.com/velahub-xyz', icon: 'github' },
] as const;
