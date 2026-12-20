// "Human" version overlays: quiet subtitle-style captions, a location-tag pill, a calm end card.
// Usage: node render2.mjs  -> ov2/*.png
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const { chromium } = createRequire('/Users/antonyaddy/Documents/GitHub/thevitrine/package.json')('playwright');

const here = path.dirname(new URL(import.meta.url).pathname);
const A = f => path.join(here, 'assets', f);
const b64 = (f, mime) => `data:${mime};base64,${fs.readFileSync(f).toString('base64')}`;
const font = b64(path.join(here, 'fonts/bricolage-grotesque-latin-opsz-wght.woff2'), 'font/woff2');
const logo = b64(A('logo-crop.png'), 'image/png');
const crest = b64(A('filton-athletic-crest-transparent.webp'), 'image/webp');
const NAVY = '#081227', AMBER = '#FFC27D', CORAL = '#FF8A65', CREAM = '#F6F2EA';

const css = `
@font-face{font-family:B;src:url(${font}) format('woff2');font-weight:200 800}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;background:transparent;overflow:hidden;font-family:B}
.sub{position:absolute;left:40px;right:40px;top:1190px;display:flex;flex-direction:column;align-items:center;gap:14px}
.sub span{display:inline-block;font-weight:800;font-size:64px;line-height:1.05;letter-spacing:-.03em;color:${NAVY};padding:12px 28px 14px;border-radius:18px;
          box-shadow:0 7px 0 ${NAVY}, 0 14px 30px #0006}
.pill{position:absolute;left:70px;top:250px;display:flex;align-items:center;gap:16px;background:#ffffffeb;color:#14161c;border-radius:999px;
      padding:10px 30px 10px 12px;font-weight:700;font-size:40px;letter-spacing:-.01em;box-shadow:0 6px 24px #0005}
.pill img{width:66px;height:66px;object-fit:contain}
`;
const PAL = [[AMBER, -2.5], [CORAL, 1.8], [CREAM, -1.2], ['#7FD1AE', 2.2]];
let k = 0;
const sub = t => `<div class="sub">${t.split('<br>').map(l => { const [bg, r] = PAL[k++ % PAL.length]; return `<span style="background:${bg};transform:rotate(${r}deg)">${l}</span>`; }).join('')}</div>`;
const scenes = {
  pill: `<div class="pill"><img src="${crest}">Filton Athletic FC</div>`,
  t1: sub('Noël en Angleterre.<br>Retour aux sources.'),
  t2: sub('Samedi, au bord du terrain<br>de Filton Athletic.<br>Le club de chez moi.'),
  t3: sub('Leur site ?<br>C\u2019est nous qui l\u2019avons fait.'),
  t4: sub('Bien plus qu\u2019un client.'),
  t5: sub('Victoire 1-0.'),
  t6: sub('Joyeux Noël, Filton\u202f!'),
  endcard: `<div style="position:absolute;inset:0;background:${NAVY}"></div>
    <div style="position:absolute;inset:0;background:radial-gradient(circle at 50% 62%, ${AMBER}26 0%, ${AMBER}00 50%)"></div>
    <div style="position:absolute;left:0;right:0;top:520px;text-align:center;color:${CREAM}">
      <div style="font-weight:800;font-size:96px;letter-spacing:-.035em;line-height:1">Joyeux Noël à tous&#8239;!</div>
      <div style="font-weight:500;font-size:58px;letter-spacing:-.02em;color:${AMBER};margin-top:22px">Happy Christmas everyone!</div>
      <div style="width:120px;height:3px;background:${CREAM}33;margin:110px auto 90px;border-radius:2px"></div>
      <div style="font-weight:500;font-size:50px;line-height:1.2;letter-spacing:-.015em;opacity:.92">Votre activité mérite mieux qu'un site.</div>
      <div style="display:flex;justify-content:center;align-items:center;gap:22px;margin-top:22px">
        <span style="font-weight:500;font-size:50px;letter-spacing:-.015em;opacity:.92">Elle mérite</span><img src="${logo}" style="height:104px">
      </div>
      <div style="font-weight:600;font-size:46px;color:${AMBER};margin-top:90px;letter-spacing:-.01em">@thevitrine.fr &nbsp;·&nbsp; thevitrine.fr</div>
    </div>`,
};

const out = path.join(here, 'ov2');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
for (const [name, body] of Object.entries(scenes)) {
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {}))));
  await page.screenshot({ path: path.join(out, name + '.png'), omitBackground: name !== 'endcard' });
}
await browser.close();
console.log('ok');
