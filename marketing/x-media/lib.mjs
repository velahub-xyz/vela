// Shared helpers for the X media scripts: a headless Chrome, a screen recorder built on the DevTools
// screencast (sharper than Playwright's own video), and ffmpeg wrappers for MP4 and GIF.
import { chromium } from 'playwright-core';
import { mkdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

export const SITE = process.env.VELA_SITE || 'https://velahub.xyz';
export const OUT = fileURLToPath(new URL('./out/', import.meta.url));
const TMP = join(OUT, '_frames');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';

// never show the contract address in media: the navbar pill is hidden on every recorded page
export const NO_CA_CSS = '.snav-ca{display:none!important}nextjs-portal{display:none!important}';

export async function browser() {
  return chromium.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
}

export async function sitePage(b, path, { width = 1280, height = 720, hideNav = false, dsf = 1 } = {}) {
  const ctx = await b.newContext({ viewport: { width, height }, deviceScaleFactor: dsf });
  const p = await ctx.newPage();
  await p.addInitScript((css) => {
    document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s); });
  }, NO_CA_CSS + (hideNav ? '.snav-wrap{display:none!important}' : ''));
  await p.goto(SITE + path, { waitUntil: 'load' });
  return p;
}

// Records the page while `act` runs. Frames arrive with timestamps and are rebuilt at a steady fps.
export async function record(page, name, act, { fps = 30 } = {}) {
  const dir = join(TMP, name); rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  cdp.on('Page.screencastFrame', async (f) => {
    frames.push({ t: f.metadata.timestamp, data: f.data });
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, everyNthFrame: 1 });
  await act();
  await cdp.send('Page.stopScreencast');
  await page.waitForTimeout(200);
  if (frames.length < 2) throw new Error(`${name}: no frames recorded`);
  // resample to a fixed frame rate: for every output tick, the latest frame at that moment
  const t0 = frames[0].t, t1 = frames[frames.length - 1].t, n = Math.floor((t1 - t0) * fps);
  let j = 0;
  for (let i = 0; i < n; i++) {
    const t = t0 + i / fps;
    while (j + 1 < frames.length && frames[j + 1].t <= t) j++;
    writeFileSync(join(dir, `${String(i).padStart(5, '0')}.jpg`), Buffer.from(frames[j].data, 'base64'));
  }
  await cdp.detach();
  return { dir, fps, count: n };
}

// the landing page has film grain, which x264 spends most of its bits on: a light denoise keeps it under X's limits
export function toMp4(seq, file, { start = 0, duration, crf = 20, denoise = false } = {}) {
  mkdirSync(dirname(join(OUT, file)), { recursive: true });
  const args = ['-y', '-loglevel', 'error', '-framerate', String(seq.fps), '-i', join(seq.dir, '%05d.jpg')];
  if (start) args.push('-ss', String(start));
  if (duration) args.push('-t', String(duration));
  args.push('-vf', (denoise ? 'hqdn3d=3:3:6:6,' : '') + 'scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf), '-movflags', '+faststart', join(OUT, file));
  execFileSync('ffmpeg', args);
}

// two-pass palette GIF: much cleaner gradients than a single pass
export function toGif(input, file, { fps = 15, width = 960, start = 0, duration, inputFps } = {}) {
  const src = typeof input === 'string' ? ['-i', input] : ['-framerate', String(input.fps), '-i', join(input.dir, inputFps ? '%05d.png' : '%05d.jpg')];
  const trim = [...(start ? ['-ss', String(start)] : []), ...(duration ? ['-t', String(duration)] : [])];
  const f = `fps=${fps},scale=${width}:-1:flags=lanczos`;
  mkdirSync(dirname(join(OUT, file)), { recursive: true });
  const pal = join(TMP, `pal-${basename(file)}.png`);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...src, ...trim, '-vf', `${f},palettegen=stats_mode=diff:max_colors=256`, pal]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...src, ...trim, '-i', pal, '-lavfi', `${f}[x];[x][1:v]paletteuse=dither=sierra2_4a:diff_mode=rectangle`, '-loop', '0', join(OUT, file)]);
}

export function cleanFrames() { if (existsSync(TMP)) rmSync(TMP, { recursive: true, force: true }); }
export const tmpDir = (name) => { const d = join(TMP, name); rmSync(d, { recursive: true, force: true }); mkdirSync(d, { recursive: true }); return d; };
