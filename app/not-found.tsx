import type {Metadata} from 'next';
import {SiteNav} from '@/components/site/site-nav';
import {SiteFooter} from '@/components/site/site-footer';
import {BRAND, NAV_MAIN} from '@/lib/brand';
import {LostConstellation} from '@/components/site/lost-constellation';

// 404 for any unknown address, and for pages that call notFound() (the hidden gateway page).
export const metadata: Metadata = {title: {absolute: `Page not found | ${BRAND.name}`}};

export default function NotFound() {
  return (
    <div className="nf-page">
      <SiteNav />
      <main className="nf">
        <LostConstellation />
        <p className="nf-code">Error 404</p>
        <h1>This star is not on the map</h1>
        <p className="nf-lede">The page you were looking for does not exist, moved, or is not live yet. The rest of the network is still here.</p>
        <div className="nf-btns">
          <a className="snav-cta" href="/">Back to home</a>
          <a className="nf-ghost" href="/hub">Open the Hub</a>
        </div>
        <nav className="nf-links" aria-label="Pages">
          {NAV_MAIN.filter(l => l.href !== '/hub').map(l => <a key={l.href} href={l.href}>{l.label}</a>)}
        </nav>
      </main>
      <SiteFooter />
    </div>
  );
}
