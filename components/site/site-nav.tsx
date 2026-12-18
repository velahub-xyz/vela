'use client';
// The site navbar, shared by the landing page and the hub: a floating outlined bar with the wordmark, the main
// pages, a Tools menu, the token's contract address (click to copy), the X account, the source code (GitHub and npm)
// and a call to action.
// CA and X are set in /admin and read from /api/site, so they change without a redeploy.
// Below 1080px the links fold into a full-screen menu.
import {useEffect, useRef, useState} from 'react';
import {usePathname} from 'next/navigation';
import {BRAND, CODE_LINKS, NAV_MAIN, NAV_TOOLS} from '@/lib/brand';
import {Wordmark} from '@/components/brand/wordmark';

type Links = {ca: string; x: string};
let cache: Links | null = null;
export function useSiteLinks() {
  const [l, setL] = useState<Links | null>(cache);
  useEffect(() => {
    let live = true;
    fetch('/api/site').then(r => (r.ok ? r.json() : null)).then((j: Links | null) => {
      if (j && live) { cache = j; setL(j); }
    }).catch(() => {});
    return () => { live = false; };
  }, []);
  return l;
}

const short = (a: string) => (a.length > 14 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a);

const ICONS: Record<string, React.ReactNode> = {
  prices: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  chain: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><path d="M10 6.5h4a3 3 0 0 1 3 3V14" /></>,
  wallet: <><path d="M20 7H5a2 2 0 0 1 0-4h13v4" /><path d="M3 5v14a2 2 0 0 0 2 2h15V7" /><circle cx="16" cy="14" r="1.2" /></>,
  quantum: <><circle cx="12" cy="12" r="1.6" /><ellipse cx="12" cy="12" rx="10" ry="4" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)" /><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)" /></>,
  gateway: <><rect x="3" y="4" width="18" height="6" rx="1.5" /><rect x="3" y="14" width="18" height="6" rx="1.5" /><path d="M7 7h.01M7 17h.01" /></>,
};
export const Icon = ({name}: {name: string}) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">{ICONS[name]}</svg>
);

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23 5.45-6.23Zm-1.16 17.52h1.83L7.08 4.13H5.12l11.96 15.64Z" />
    </svg>
  );
}

export function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.11.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

export function NpmIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M2 7h20v9.33H12v1.34H7.56v-1.34H2V7Zm1.11 8.22h2.22v-5.55h1.11v5.55h1.12V8.11H3.11v7.11Zm5.56-7.11v8.45h2.22v-1.34h2.22V8.11H8.67Zm2.22 1.11h1.11v3.89h-1.11V9.22Zm3.33-1.11v7.11h2.22V9.67h1.12v5.55h1.11V9.67h1.11v5.55h1.11V8.11h-6.67Z" />
    </svg>
  );
}

const CODE_ICON = {github: <GithubIcon />, npm: <NpmIcon />};

// the GitHub button: a small menu with the repositories and the npm package, like the Tools menu
function Code() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('pointerdown', onDown); addEventListener('keydown', onKey);
    return () => { removeEventListener('pointerdown', onDown); removeEventListener('keydown', onKey); };
  }, [open]);
  return (
    <div className="snav-code" ref={ref}>
      <button type="button" className="snav-x" aria-label="Source code on GitHub" title="Source code on GitHub" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen(o => !o)}>
        <GithubIcon />
      </button>
      <div className={`snav-menu snav-menu-r${open ? ' open' : ''}`} role="menu" aria-label="Source code on GitHub">
        {CODE_LINKS.map(c => (
          <a key={c.href} href={c.href} target="_blank" rel="noopener noreferrer" role="menuitem" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
            <span className="snav-menu-ic">{CODE_ICON[c.icon]}</span>
            <span><b>{c.label}</b><small>{c.desc}</small></span>
          </a>
        ))}
      </div>
    </div>
  );
}

// plain icon links, for the mobile menu and the footer
export function CodeIcons() {
  return (
    <>
      <a className="snav-x" href={BRAND.gatewayRepo} target="_blank" rel="noopener noreferrer" aria-label="Vela Gateway on GitHub" title="Vela Gateway on GitHub"><GithubIcon /></a>
      <a className="snav-x snav-npm" href={BRAND.gatewayNpm} target="_blank" rel="noopener noreferrer" aria-label="vela-gateway on npm" title="vela-gateway on npm"><NpmIcon /></a>
    </>
  );
}

export function Ca({links}: {links: Links | null}) {
  const [copied, setCopied] = useState(false);
  const ca = links?.ca || '';
  const copy = async () => {
    if (!ca) return;
    let ok = false;
    try { await navigator.clipboard.writeText(ca); ok = true; } catch {
      // clipboard API blocked (no permission, embedded page): fall back to a hidden textarea
      const t = document.createElement('textarea'); t.value = ca; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select(); try { ok = document.execCommand('copy'); } catch {} t.remove();
    }
    if (ok) { setCopied(true); setTimeout(() => setCopied(false), 1400); }
  };
  if (!ca) {
    return (
      <span className="snav-ca soon" title="The token is not live yet">
        <span className="snav-ca-k">CA</span><span className="snav-ca-v">Coming soon</span>
      </span>
    );
  }
  return (
    <button type="button" className="snav-ca" onClick={copy} title={`${ca} (click to copy)`} aria-label={`Copy contract address ${ca}`}>
      <span className="snav-ca-k">CA</span>
      <span className="snav-ca-v">{copied ? 'Copied' : short(ca)}</span>
      {!copied && <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></svg>}
    </button>
  );
}

export function X({links}: {links: Links | null}) {
  if (!links?.x) {
    return <span className="snav-x off" role="img" aria-label="X account coming soon" title="X account coming soon"><XIcon /></span>;
  }
  return (
    <a className="snav-x" href={links.x} target="_blank" rel="noopener noreferrer" aria-label={`${BRAND.name} on X`} title={`@${links.x.replace(/^https:\/\/x\.com\//, '')} on X`}>
      <XIcon />
    </a>
  );
}

function Tools({pathname}: {pathname: string}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('pointerdown', onDown); addEventListener('keydown', onKey);
    return () => { removeEventListener('pointerdown', onDown); removeEventListener('keydown', onKey); };
  }, [open]);
  const active = NAV_TOOLS.some(t => t.href === pathname);
  const hover = (v: boolean) => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(v), v ? 60 : 180); };
  return (
    <div className="snav-tools" ref={ref} onPointerEnter={e => e.pointerType === 'mouse' && hover(true)} onPointerLeave={e => e.pointerType === 'mouse' && hover(false)}>
      <button type="button" className="snav-link" aria-expanded={open} aria-haspopup="true" data-active={active || undefined} onClick={() => setOpen(o => !o)}>
        Tools
        <svg className="snav-chev" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 9 6 6 6-6" /></svg>
      </button>
      <div className={`snav-menu${open ? ' open' : ''}`} role="menu">
        {NAV_TOOLS.map(t => (
          <a key={t.href} href={t.href} role="menuitem" aria-current={pathname === t.href ? 'page' : undefined} tabIndex={open ? 0 : -1}>
            <span className="snav-menu-ic"><Icon name={t.icon} /></span>
            <span><b>{t.label}</b><small>{t.desc}</small></span>
          </a>
        ))}
      </div>
    </div>
  );
}

export function SiteNav({home = false}: {home?: boolean}) {
  const pathname = usePathname();
  const links = useSiteLinks();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open]);
  const current = (href: string) => (pathname === href ? 'page' : undefined);

  return (
    <>
      <div className={`snav-wrap${home ? ' snav-home' : ''}`}>
        <header className="snav">
          {/* on the landing page the wordmark scrolls back to the top (experience.js handles data-go) */}
          <a className="snav-logo" href={home ? '#sky' : '/'} {...(home ? {'data-go': '0'} : {})} aria-label={`${BRAND.name} home`}>
            <Wordmark title={BRAND.name} />
          </a>
          <nav className="snav-links" aria-label="Main">
            {NAV_MAIN.map(l => <a key={l.href} className="snav-link" href={l.href} aria-current={current(l.href)}>{l.label}</a>)}
            <Tools pathname={pathname} />
          </nav>
          <div className="snav-right">
            <Ca links={links} />
            <X links={links} />
            <Code />
            <a className="snav-npm snav-x" href={BRAND.gatewayNpm} target="_blank" rel="noopener noreferrer" aria-label="Vela Gateway on npm" title="vela-gateway on npm"><NpmIcon /></a>
            <a className="snav-cta" href="/hub/agents">
              Launch agent
              <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </a>
            <button type="button" className="snav-burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(o => !o)}>
              <i data-open={open || undefined} />
            </button>
          </div>
        </header>
      </div>
      <div className={`snav-panel${open ? ' open' : ''}`} aria-hidden={!open}>
        <nav aria-label="Main">
          {NAV_MAIN.map(l => <a key={l.href} href={l.href} aria-current={current(l.href)} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>{l.label}</a>)}
        </nav>
        <div className="snav-panel-tools">
          <div className="snav-panel-k">Tools</div>
          {NAV_TOOLS.map(t => (
            <a key={t.href} href={t.href} aria-current={current(t.href)} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
              <span className="snav-menu-ic"><Icon name={t.icon} /></span>{t.label}
            </a>
          ))}
        </div>
        <div className="snav-panel-foot">
          <Ca links={links} />
          <X links={links} />
          <CodeIcons />
        </div>
        <a className="snav-cta big" href="/hub/agents" tabIndex={open ? 0 : -1}>Launch agent</a>
      </div>
    </>
  );
}
