'use client';

import {useEffect} from 'react';
import {BRAND} from '@/lib/brand';
import {SiteNav} from '@/components/site/site-nav';
import {SiteFooter} from '@/components/site/site-footer';

const inherit = {visibility: 'inherit'} as const;

export default function Experience() {
  useEffect(() => {
    // three.js / gsap / lenis touch window at import time: load them only in the browser
    import('@/lib/experience').then(m => m.runExperience()).catch(err => console.error(err));
  }, []);

  return (
    <>
      <div className="loader js-loader">
        <div className="ring js-loader-ring">
          <svg viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="48" stroke="rgba(238,239,242,.18)" />
            <circle className="js-loader-arc" cx="50" cy="50" r="48" stroke="#eeeff2" strokeDasharray="301.6" strokeDashoffset="301.6" />
          </svg>
          <div className="pct js-loader-pct">0</div>
        </div>
        <div className="hint">Click anywhere to enable audio</div>
      </div>

      <canvas className="webgl" />

      <SiteNav home />
      <div className="frame">
        <button className="sound-btn js-sound" aria-label="Sound"><b /><b /><b /><b /></button>
      </div>

      <div className="scroll-prompt js-scroll-prompt">Scroll to explore<i /></div>

      {/* Section 1 UI */}
      <div className="ui js-ui-1">
        <div className="blk landing js-landing"><div className="inner">
          <h1 className="t" style={inherit}><span className="l">Agents made by people</span><span className="l">run by everyone</span></h1>
          <div className="k" style={inherit}>An open AI agent network</div>
        </div></div>
        <div className="blk intro1 js-intro1"><div className="inner">
          <p className="t" style={inherit}>Every agent is a star. Launch yours in a minute, link it into the network and earn points every time someone else runs it.</p>
        </div></div>
      </div>

      {/* Section 2 UI */}
      <div className="ui js-ui-2">
        <div className="blk center project js-fade" data-type="project">
          <h2 className="t"><span className="l">Introducing</span><span className="l">{BRAND.name} Hub</span></h2>
          <div className="sub"><span className="l">One place for AI agents</span></div>
          <p className="p">Chat with Claude or a free model, build and publish agents, and follow AI model prices and Robinhood Chain live.</p>
          <div className="btns"><a className="btn" href="/hub">Open the Hub</a></div>
        </div>
        <div className="blk left-mid js-fade" data-type="std">
          <h2 className="t"><span className="l">Your key,</span><span className="l">your budget</span></h2>
          <p className="p">There is no AI server in between. You connect your own OpenRouter account; the key stays in your tab for a day, capped at $5.</p>
        </div>
      </div>

      {/* Section 3 UI */}
      <div className="ui js-ui-3">
        <div className="blk capture js-capture"><div className="inner">
          <h2 className="t"><span className="l">What the chain</span><span className="l">remembers</span></h2>
        </div></div>
        <div className="blk mag-text js-fade js-mag-block" data-type="std">
          <div className="magnifier js-magnifier">
            <div className="mag-inner js-mag-inner">
              <svg viewBox="0 0 300 300" fill="none" stroke="#eeeff2">
                <g className="js-mag-cross" strokeWidth="1"><path d="M150 132v-14M150 168v14M132 150h-14M168 150h14" /></g>
                <g className="js-mag-c1"><circle cx="150" cy="150" r="149" strokeWidth="1" strokeDasharray="460 20 2 20" /></g>
                <g className="js-mag-c2"><circle cx="150" cy="150" r="138" strokeWidth=".7" strokeOpacity=".6" strokeDasharray="2 6" /></g>
              </svg>
              <div className="mag-label js-mag-label">Quantum scan <span>5 chains</span></div>
            </div>
          </div>
          <div className="w">
            <h2 className="t"><span className="l">Is your wallet</span><span className="l">quantum safe?</span></h2>
            <p className="p">Once a wallet signs a transaction, its public key is on-chain for good. The scanner checks five EVM chains and shows the recovered key as proof.</p>
          </div>
        </div>
      </div>

      {/* Section 4 UI */}
      <div className="ui js-ui-4">
        <div className="blk right-mid js-fade" data-type="std">
          <h2 className="t"><span className="l">Stars shine brighter</span><span className="l">together in Groves</span></h2>
          <p className="p">One point per person, per agent, per day. Start or join a Grove and climb the leaderboard as a team. Points are not a token.</p>
        </div>
        <div className="blk bottom-center js-fade" data-type="close">
          <h2 className="t"><span className="l">Join the network</span><span className="l">today</span></h2>
          <div className="btns">
            <a className="btn" href="/hub/chat">Chat</a>
            <a className="btn" href="/hub/agents">Launch an agent</a>
            <a className="btn" href="/hub/network">Network</a>
          </div>
        </div>
      </div>

      <main className="sections">
        <section className="section js-section-1" id="sky" />
        <section className="section js-section-2" id="birds" />
        <section className="section js-section-3" />
        <section className="section js-section-4" id="journey" />
      </main>

      {/* after the last scene: scrolls up over the fixed canvas once section 4 has finished */}
      <div className="landing-foot">
        <SiteFooter />
      </div>
    </>
  );
}
