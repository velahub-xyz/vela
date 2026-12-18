'use client';
// The site footer under the hub, styled like the navbar: an outlined panel with the wordmark, every page,
// the token's contract address and the X account (both set in /admin), the source code on GitHub and npm,
// then a bottom line.
import {BRAND, NAV_MAIN, NAV_TOOLS} from '@/lib/brand';
import {Wordmark} from '@/components/brand/wordmark';
import {Ca, X, useSiteLinks} from '@/components/site/site-nav';

// the landing page scrolls through Lenis (window.__lenis); everywhere else the browser scrolls
function toTop() {
  const lenis = (window as unknown as {__lenis?: {scrollTo: (y: number, o?: object) => void}}).__lenis;
  if (lenis) lenis.scrollTo(0, {duration: 2.5}); else scrollTo({top: 0, behavior: 'smooth'});
}

export function SiteFooter() {
  const links = useSiteLinks();
  return (
    <footer className="sfoot">
      <div className="sfoot-card">
        <div className="sfoot-brand">
          <a href="/" className="sfoot-logo" aria-label={`${BRAND.name} home`}><Wordmark title={BRAND.name} /></a>
          <p>An open AI agent network. Launch an agent, link it into the network and earn points every time someone else runs it.</p>
          <a className="snav-cta" href="/hub/agents">
            Launch agent
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </a>
        </div>
        <nav className="sfoot-col" aria-label="Pages">
          <h3>Network</h3>
          {NAV_MAIN.map(l => <a key={l.href} href={l.href}>{l.label}</a>)}
        </nav>
        <nav className="sfoot-col" aria-label="Tools">
          <h3>Tools</h3>
          {NAV_TOOLS.map(t => <a key={t.href} href={t.href}>{t.label}</a>)}
        </nav>
        <div className="sfoot-col">
          <h3>Community</h3>
          <div className="sfoot-social"><Ca links={links} /><X links={links} /></div>
          <small>{links?.x ? 'Follow for launches and updates.' : 'Token and X account are coming soon.'}</small>
          <h3 className="sfoot-h-code">Open source</h3>
          <a href={BRAND.siteRepo} target="_blank" rel="noopener noreferrer">Vela on GitHub</a>
          <a href={BRAND.gatewayRepo} target="_blank" rel="noopener noreferrer">Gateway on GitHub</a>
          <a href={BRAND.gatewayNpm} target="_blank" rel="noopener noreferrer">Gateway on npm</a>
        </div>
      </div>
      <div className="sfoot-bottom">
        <span>© {BRAND.since} {BRAND.name}</span>
        <span>Nothing here is financial advice. Your keys stay in your browser.</span>
        <a href="#" onClick={e => { e.preventDefault(); toTop(); }}>Back to top ↑</a>
      </div>
    </footer>
  );
}
