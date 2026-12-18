// Screen recordings of the live site for the X posts. Run: node record.mjs [name ...]
// The navbar's contract-address pill is hidden on every page (lib.mjs), so no CA reaches the media.
// Nothing here signs in or writes to the network: the saved agent stays in the headless browser.
import { browser, sitePage, record, toMp4, toGif, OUT } from './lib.mjs';
import { join } from 'node:path';

const want = new Set(process.argv.slice(2));
const run = (n) => want.size === 0 || want.has(n);
const b = await browser();
const slow = (p) => p.waitForTimeout.bind(p);

// cursor dot so viewers can follow the clicks in the recordings
const CURSOR = `(() => { const d = document.createElement('div'); d.id = 'rec-cursor';
  d.style.cssText = 'position:fixed;z-index:99999;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;border:2px solid #eeeff2;background:rgba(238,239,242,.25);pointer-events:none;transition:transform .15s;left:-50px;top:-50px';
  document.body.appendChild(d);
  addEventListener('mousemove', (e) => { d.style.left = e.clientX + 'px'; d.style.top = e.clientY + 'px'; });
  addEventListener('mousedown', () => d.style.transform = 'scale(.7)'); addEventListener('mouseup', () => d.style.transform = '');
})()`;
async function click(p, loc) {
  const box = await loc.boundingBox();
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 18 });
  await p.waitForTimeout(250);
  await loc.click();
}

if (run('04')) {
  const p = await sitePage(b, '/hub/agents');
  await p.waitForSelector('text=Research scout'); await p.evaluate(CURSOR); await p.mouse.move(640, 360);
  const w = slow(p);
  const seq = await record(p, '04', async () => {
    await w(1800);
    await click(p, p.getByRole('button', { name: /Research scout/ })); await w(2200);
    await p.mouse.wheel(0, 260); await w(1600);
    await click(p, p.getByRole('button', { name: 'Face 🦊' })); await w(900);
    await click(p, p.getByRole('button', { name: 'Face 🦉' })); await w(1300);
    await click(p, p.getByRole('button', { name: 'Balanced' })); await w(1800);
    await p.mouse.wheel(0, 320); await w(1500);
    await click(p, p.getByRole('button', { name: 'Save agent' })); await w(2000);
    await p.mouse.wheel(0, -900); await w(1500);
    await click(p, p.getByRole('heading', { name: 'Publish to the network' })); await w(2500);
  });
  toMp4(seq, '1-sebelum-launch/04-sneak-peek/04-sneak-peek-launch-agent.mp4');
  console.log('04 done', seq.count / seq.fps, 's');
}

if (run('06') || run('15')) {
  const p = await sitePage(b, '/?nointro');
  await p.waitForTimeout(4500);
  const limit = await p.evaluate(() => { const s = document.querySelector('.js-section-4'); return s.offsetTop + s.offsetHeight - innerHeight; });
  if (run('06')) {
    const seq = await record(p, '06', async () => {
      await p.waitForTimeout(2500);
      await p.evaluate((y) => new Promise((r) => { window.__lenis.scrollTo(y, { duration: 26, easing: (t) => (t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2), onComplete: r }); }), limit);
      await p.waitForTimeout(3500);
    });
    toMp4(seq, '2-hari-launch/06-vela-is-live/06-launch-day-tour.mp4', { crf: 24, denoise: true });
    console.log('06 done', seq.count / seq.fps, 's');
  }
  if (run('15')) {
    await p.evaluate((y) => window.__lenis.scrollTo(y - innerHeight * 2.2, { immediate: true }), limit);
    await p.waitForTimeout(1500);
    const seq = await record(p, '15', async () => {
      await p.evaluate((y) => new Promise((r) => window.__lenis.scrollTo(y, { duration: 4.5, onComplete: r })), limit);
      await p.waitForTimeout(6000);
    });
    toMp4(seq, '3-setelah-launch/15-ajakan-gabung/15-join-the-network.mp4', { crf: 24, denoise: true });
    console.log('15 done', seq.count / seq.fps, 's');
  }
}

if (run('10')) {
  const p = await sitePage(b, '/hub/quantum');
  const input = p.getByRole('textbox').first(); await input.waitFor(); await p.evaluate(CURSOR); await p.mouse.move(900, 500);
  // a well-known public address (vitalik.eth), so no private wallet is shown
  const ADDR = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';
  const seq = await record(p, '10', async () => {
    await p.waitForTimeout(1800);
    await click(p, input);
    await input.pressSequentially(ADDR, { delay: 28 });
    await p.waitForTimeout(400);
    await click(p, p.getByRole('button', { name: 'Scan address' }));
    await p.getByText('Per chain').waitFor({ timeout: 40000 });
    await p.waitForTimeout(2500);
    await p.mouse.move(640, 400);
    for (let i = 0; i < 6; i++) { await p.mouse.wheel(0, 150); await p.waitForTimeout(700); }
    await p.waitForTimeout(4500);
  });
  toMp4(seq, '3-setelah-launch/10-quantum-scan/10-quantum-scan.mp4');
  console.log('10 done', seq.count / seq.fps, 's');
}

if (run('12')) {
  const p = await sitePage(b, '/hub/prices');
  await p.getByRole('button', { name: 'Free' }).waitFor(); await p.evaluate(CURSOR); await p.mouse.move(700, 300);
  await p.mouse.wheel(0, 300); await p.waitForTimeout(800);
  const seq = await record(p, '12', async () => {
    await p.waitForTimeout(600);
    for (let i = 0; i < 4; i++) { await p.mouse.wheel(0, 140); await p.waitForTimeout(260); }
    await p.mouse.wheel(0, -560); await p.waitForTimeout(700);
    await click(p, p.getByRole('button', { name: 'Free' })); await p.waitForTimeout(1400);
    for (let i = 0; i < 3; i++) { await p.mouse.wheel(0, 140); await p.waitForTimeout(300); }
    await p.waitForTimeout(1200);
  });
  toGif(seq, '3-setelah-launch/12-harga-model-ai/12-model-prices.gif', { fps: 15, width: 960 });
  console.log('12 done', seq.count / seq.fps, 's');
}

// stills used inside the designed media (07 steps, 11 chain)
if (run('shots')) {
  // element crops with the navbar hidden, padded a little; used by studio.html
  const shot = async (p, loc, name, pad = 14) => {
    const r = await loc.boundingBox();
    await p.screenshot({ path: join(OUT, '_frames', name), clip: { x: Math.max(0, r.x - pad), y: Math.max(0, r.y - pad), width: r.width + pad * 2, height: r.height + pad * 2 } });
  };
  const p = await sitePage(b, '/hub/agents', { width: 1280, height: 1400, hideNav: true, dsf: 2 });
  await p.waitForSelector('text=Research scout');
  await p.getByRole('button', { name: /Research scout/ }).click(); await p.waitForTimeout(400);
  const form = p.locator('form.hub-card').first();
  const fbox = await form.boundingBox();
  const at = async (text) => (await p.getByText(text, { exact: true }).first().boundingBox()).y;
  const clip = async (name, y0, y1) => p.screenshot({ path: join(OUT, '_frames', name), clip: { x: fbox.x, y: y0 - 10, width: fbox.width, height: y1 - y0 + 10 } });
  await clip('step1.png', await at('Start from a template'), await at('Name'));
  await clip('step2.png', await at('Name'), await at('Face'));
  await p.getByRole('button', { name: 'Balanced' }).click(); await p.waitForTimeout(300);
  await clip('step3.png', await at('Thinking power'), await at('Tone'));
  await p.getByRole('button', { name: 'Save agent' }).click(); await p.waitForTimeout(900);
  // Publish only shows once a wallet is signed in, so the step-4 shot is the saved agent in "Your agents"
  await shot(p, p.locator('.hub-card', { has: p.getByRole('heading', { name: 'Your agents' }) }).first(), 'step4.png', 0);

  const c = await sitePage(b, '/hub/chain', { width: 1280, height: 1400, hideNav: true, dsf: 2 });
  await c.getByText('latest block').waitFor({ timeout: 30000 });
  await shot(c, c.locator('.hub-stats').first(), 'chain-stats.png', 0);
  await shot(c, c.locator('.hub-card', { has: c.getByRole('heading', { name: /^Last \d+ blocks$/ }) }).first(), 'chain-blocks.png', 0);
  await shot(c, c.locator('.hub-card', { has: c.getByRole('heading', { name: 'USDG' }) }).first(), 'chain-usdg.png', 0);
  console.log('shots done');
}

await b.close();
