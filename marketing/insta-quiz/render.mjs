// Exports every carousel slide in index.html to slides/<post>/<n>.png (1080 x 1350).
// Usage: node render.mjs [post-number]   e.g. `node render.mjs 3` renders only post 3.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const here = path.dirname(new URL(import.meta.url).pathname);
const only = process.argv[2] ? String(process.argv[2]).padStart(2, '0') + '-' : null;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 1500 } });
await page.goto('file://' + path.join(here, 'index.html'));
await page.evaluate(() => document.fonts.ready);
await page.evaluate(() => window.fitReady);
await page.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {}))));
for (const el of await page.$$('.slide')) {
  const out = await el.getAttribute('data-out');
  if (only && !out.startsWith(only)) continue;
  const file = path.join(here, 'slides', out);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await el.screenshot({ path: file });
  console.log(out);
}
await browser.close();
