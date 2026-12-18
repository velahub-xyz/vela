'use client';
// Shown when a page throws while rendering. Same look as the 404, with a retry.
import {useEffect} from 'react';
import {SiteNav} from '@/components/site/site-nav';
import {SiteFooter} from '@/components/site/site-footer';
import {LostConstellation} from '@/components/site/lost-constellation';

export default function Error({error, retry}: {error: Error & {digest?: string}; retry: () => void}) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="nf-page">
      <SiteNav />
      <main className="nf">
        <LostConstellation />
        <p className="nf-code">Something went wrong</p>
        <h1>A star slipped out of place</h1>
        <p className="nf-lede">This page hit an error while loading. Try again, and if it keeps happening, come back in a minute.</p>
        <div className="nf-btns">
          <button type="button" className="snav-cta" onClick={() => retry()}>Try again</button>
          <a className="nf-ghost" href="/">Back to home</a>
        </div>
        {error.digest && <p className="nf-ref">Reference {error.digest}</p>}
      </main>
      <SiteFooter />
    </div>
  );
}
