// Renders the designed media from studio.html. Run: node render.mjs [scene ...] [--key value ...]
//   node render.mjs                         every scene, templates with placeholders
//   node render.mjs s13 --name "Research scout" --creator alice --face 🦉 --runs 120 --job "Finds what is known about a topic"
//   node render.mjs s14 --agents 250 --creators 90
import { browser, OUT, toGif, tmpDir } from './lib.mjs';
import { writeFileSync, readFileSync, existsSync, readdirSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';


const args = process.argv.slice(2), opts = {}, pick = [];
for (let i = 0; i < args.length; i++) args[i].startsWith('--') ? (opts[args[i].slice(2)] = args[++i]) : pick.push(args[i]);

// file name, kind, size. Templates get _TEMPLATE in the name until their params are given.
const LIST = {
  s01: { file: '1-sebelum-launch/01-teaser/01-teaser-constellation.gif', gif: true },
  s02: { file: '1-sebelum-launch/02-perkenalan/02-introducing-vela.png' },
  s03: { file: '1-sebelum-launch/03-pain-point/03-your-key-your-budget.png' },
  s05: { file: '1-sebelum-launch/05-going-live-soon/05-going-live-soon.gif', gif: true },
  s07: { file: '3-setelah-launch/07-cara-bikin-agent/07-how-to-launch-an-agent.gif', gif: true },
  s08: { file: '3-setelah-launch/08-sistem-poin/08-how-points-work.png' },
  s09: { file: '3-setelah-launch/09-groves/09-groves.gif', gif: true },
  s11: { file: '3-setelah-launch/11-robinhood-chain/11-robinhood-chain-live.png' },
  s13: { file: '3-setelah-launch/13-agent-of-the-week/13-agent-of-the-week.png', tpl: 'name' },
  s14: { file: '3-setelah-launch/14-milestone/14-milestone.gif', gif: true, tpl: 'agents' },
  banner: { file: '0-profil-x/header-1500x500.png', size: [1500, 500] },
  avatar: { file: '0-profil-x/avatar-400x400.png', size: [400, 400] },
  og: { file: '../../../public/og.png', size: [1200, 630] },
};

const b = await browser();
for (const [id, m] of Object.entries(LIST)) {
  if (pick.length && !pick.includes(id)) continue;
  const [w, h] = m.size || (m.gif ? [960, 540] : [1600, 900]);
  const q = new URLSearchParams({ scene: id, w, h, ...opts });
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage();
  // screenshots go in as data URLs: images read from file:// would taint the canvas
  const shots = {}; const fd = join(OUT, '_frames');
  if (existsSync(fd)) for (const f of readdirSync(fd)) if (f.endsWith('.png')) shots[f.slice(0, -4)] = 'data:image/png;base64,' + readFileSync(join(fd, f)).toString('base64');
  await p.addInitScript((m) => { window.__imgs = m; }, shots);
  await p.goto(`${new URL('./studio.html', import.meta.url).href}?${q}`);
  const { dur } = await p.evaluate(() => window.ready);
  const file = m.tpl && !opts[m.tpl] ? m.file.replace(/(\.\w+)$/, '_TEMPLATE$1') : m.file;
  mkdirSync(dirname(join(OUT, file)), { recursive: true });
  // a render with real values replaces the placeholder version
  const tplFile = join(OUT, m.file.replace(/(\.\w+)$/, '_TEMPLATE$1'));
  if (m.tpl && file === m.file && existsSync(tplFile)) rmSync(tplFile);
  if (!m.gif) {
    const data = await p.evaluate(() => window.frame(0));
    writeFileSync(join(OUT, file), Buffer.from(data.split(',')[1], 'base64'));
  } else {
    const fps = 15, dir = tmpDir(id), n = Math.round(dur * fps);
    for (let i = 0; i < n; i++) {
      const data = await p.evaluate((t) => window.frame(t), i / fps);
      writeFileSync(join(dir, `${String(i).padStart(5, '0')}.png`), Buffer.from(data.split(',')[1], 'base64'));
    }
    toGif({ dir, fps }, file, { fps, width: w, inputFps: true });
  }
  console.log('rendered', file);
  await ctx.close();
}
await b.close();
