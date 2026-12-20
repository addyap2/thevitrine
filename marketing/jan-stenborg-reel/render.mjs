// Renders index.html frame by frame (deterministic seek) and pipes PNGs to ffmpeg.
// node render.mjs <out.mp4> [part a|b] [stills: comma list of seconds -> PNGs next to out]
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const FPS = 30;
const [out, part = 'a', only] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
await page.goto('file://' + path.join(here, 'index.html') + '?part=' + part);
await page.evaluate(() => document.fonts.ready);
await page.waitForLoadState('networkidle');
await page.evaluate(() => Promise.all([...document.images, ...(window.__pre || [])].map(i => i.decode().catch(() => {}))));
const stage = await page.$('#stage');
const draw = (t) => page.evaluate(async (t) => { seek(t); await Promise.all([...document.images].map(i => i.decode().catch(() => {}))); }, t);
if (only) {
  for (const s of only.split(',')) { await draw(+s); await stage.screenshot({ path: `${out}_${s}.png` }); }
} else {
  const dur = await page.evaluate(() => DURATION);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const N = Math.round(dur * FPS);
  for (let i = 0; i < N; i++) {
    await draw(i / FPS);
    const buf = await stage.screenshot({ type: 'png' });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 90 === 0) process.stdout.write(`${i}/${N}\n`);
  }
  ff.stdin.end();
  await new Promise(r => ff.on('close', r));
}
await browser.close();
