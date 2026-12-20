import { createRequire } from 'module';
const { chromium } = createRequire('/Users/antonyaddy/Documents/GitHub/thevitrine/package.json')('playwright');
const out = process.argv[2];
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2.5, isMobile: true, hasTouch: true });
await p.goto('https://filtonathletic.co.uk/', { waitUntil: 'networkidle' });
await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise(r => setTimeout(r, 120)); } scrollTo(0, 0); });
await p.waitForTimeout(1500);
// hide cookie banners etc
const info = await p.evaluate(() => {
  const find = t => { const el = [...document.querySelectorAll('h1,h2,h3,h4,a,p,span')].find(e => e.textContent.includes(t)); if (!el) return null; const r = el.getBoundingClientRect(); return { y: r.top + scrollY, h: r.height, tag: el.tagName, text: el.textContent.slice(0, 80) }; };
  return { H: document.body.scrollHeight, roundup: find('Dylan Quick strike'), next: find('Next match') || find('NEXT MATCH'), result: find('1-0') || find('1–0'), banners: [...document.querySelectorAll('[class*=cookie],[id*=cookie]')].length };
});
console.log(JSON.stringify(info));
await p.screenshot({ path: out + '/site-full.png', fullPage: true });
await b.close();
