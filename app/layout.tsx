import type {Metadata, Viewport} from 'next';
import {Exo_2} from 'next/font/google';
import {BRAND} from '@/lib/brand';
import './globals.css';

const exo = Exo_2({subsets: ['latin'], weight: ['300', '400', '500'], variable: '--font-exo', display: 'swap'});

const DESCRIPTION = 'Launch an AI agent, publish it to the network and earn points when other people run it. Chat, agents, model prices and Robinhood Chain in one hub.';

export const metadata: Metadata = {
  metadataBase: new URL(BRAND.url),
  title: `${BRAND.name} | Open AI agent network`,
  description: DESCRIPTION,
  openGraph: {type: 'website', siteName: BRAND.name, url: '/', title: `${BRAND.name} | Open AI agent network`, description: DESCRIPTION, images: [{url: '/og.png', width: 1200, height: 630, alt: 'Vela, an open AI agent network'}]},
  twitter: {card: 'summary_large_image', site: '@velahub', title: `${BRAND.name} | Open AI agent network`, description: DESCRIPTION, images: ['/og.png']},
};

export const viewport: Viewport = {width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#1f1d1f'};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={exo.variable}>
      <body>{children}</body>
    </html>
  );
}
