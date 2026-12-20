// Renders the overlay PNGs (1080x1920) for the Filton Athletic Christmas reel.
// Usage: node render.mjs   -> writes ov/*.png
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
const { chromium } = createRequire('/Users/antonyaddy/Documents/GitHub/thevitrine/package.json')('playwright');

const here = path.dirname(new URL(import.meta.url).pathname);
const A = f => path.join(here, 'assets', f);
const b64 = (f, mime) => `data:${mime};base64,${fs.readFileSync(f).toString('base64')}`;
const font = b64(path.join(here, 'fonts/bricolage-grotesque-latin-opsz-wght.woff2'), 'font/woff2');
const img = {
  logo: b64(A('logo-crop.png'), 'image/png'),
  door: b64(A('door.png'), 'image/png'),
  crest: b64(A('filton-athletic-crest-transparent.webp'), 'image/webp'),
  poster: b64(A('weekend-fixtures-2026-12-19.webp'), 'image/webp'),
  match: b64(A('match-stoke-gifford-4.webp'), 'image/webp'),
  selfie: b64(A('selfie.jpg'), 'image/jpeg'),
};
const NAVY = '#081227', AMBER = '#FFC27D', CORAL = '#FF8A65', CREAM = '#F6F2EA';

const css = `
@font-face{font-family:B;src:url(${font}) format('woff2');font-weight:200 800}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1920px;background:transparent;overflow:hidden;font-family:B}
.c{position:absolute;inset:0}
.grad{position:absolute;left:0;right:0;top:0;height:900px;background:linear-gradient(${NAVY}e6 0%,${NAVY}b3 40%,${NAVY}00 100%)}
.cap{position:absolute;left:70px;top:300px;font-weight:800;font-size:140px;line-height:.88;letter-spacing:-.035em;color:${CREAM};text-shadow:0 4px 30px ${NAVY}aa}
.cap b{color:${AMBER};font-weight:800}
.label{position:absolute;left:70px;top:205px;background:${AMBER};color:${NAVY};font-weight:800;font-size:36px;letter-spacing:.06em;padding:10px 22px 8px;transform:rotate(-3deg);transform-origin:left center}
.bar{position:absolute;left:50%;transform:translateX(-50%);top:1330px;background:${NAVY};border-radius:22px;padding:18px 30px;display:flex;align-items:center;gap:22px;font-weight:800;font-size:44px;color:${CREAM};white-space:nowrap;box-shadow:0 10px 40px #0008}
.bar img{height:58px;display:block}
.bar .sep{width:3px;height:44px;background:${CREAM}44;border-radius:2px}
.bar .h{color:${AMBER}}
.ic{display:flex;gap:10px}
.sticker{position:absolute;background:${CORAL};color:${NAVY};font-weight:800;font-size:58px;letter-spacing:.02em;padding:16px 30px 12px;border-radius:14px;box-shadow:0 8px 0 ${NAVY}}
`;
const ig = (s, c) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="${c}" stroke="none"/></svg>`;
const fb = (s, c) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="${c}"/><path d="M13.3 20.4v-6.3h2.1l.35-2.5H13.3V10c0-.7.25-1.2 1.25-1.2h1.3V6.6c-.25 0-1-.1-1.9-.1-1.9 0-3.2 1.15-3.2 3.3v1.8H8.6v2.5h2.15v6.3" fill="${NAVY}"/></svg>`;

const cap = (html, label = '') => `<div class="grad"></div>${label ? `<div class="label">${label}</div>` : ''}<div class="cap">${html}</div>`;

const scenes = {
  // captions (each carries the top gradient)
  cap1: cap('Noël en<br>Angleterre,<br><b>chez moi.</b>', 'RETOUR AUX SOURCES') + `<img src="${img.crest}" style="position:absolute;right:50px;top:330px;width:250px;filter:drop-shadow(0 12px 30px #000a)">`,
  cap2: cap('Samedi, au bord<br>du terrain de<br><b>Filton Athletic.</b>'),
  cap3: cap('Le club de<br>chez moi…<br><b>bien plus<br>qu&#39;un client.</b>').replace('class="cap"','class="cap" style="top:240px;font-size:100px"'),
  cap4: cap('Ils ont gagné 1-0.<br><b>Joyeux Noël,<br>Filton !</b>'),
  bar: `<div class="bar"><img src="${img.door}"><span>thevitrine.fr</span><span class="sep"></span><span class="ic">${ig(46, CREAM)}${fb(46, CREAM)}</span><span class="h">@thevitrine.fr</span></div>`,
  sticker: `<div class="sticker" style="left:560px;top:960px;transform:rotate(8deg)">VICTOIRE 1-0 ⚽</div>`,
  // scene 2 still: blurred match photo + the real fixtures poster as a card
  s2: `<div class="c" style="background:${NAVY}"></div>
       <img src="${img.match}" style="position:absolute;inset:-60px;width:1200px;height:2040px;object-fit:cover;filter:blur(26px) brightness(.55) saturate(1.1)">
       <div class="c" style="background:linear-gradient(${NAVY}cc,${NAVY}33 45%,${NAVY}99)"></div>
       <div style="position:absolute;left:170px;top:700px;width:740px;transform:rotate(-3deg);border-radius:22px;overflow:hidden;box-shadow:0 30px 80px #000a, 0 0 0 8px ${CREAM}">
         <img src="${img.poster}" style="display:block;width:740px">
       </div>`,
  // phone frame for the site scroll: screen hole x 130..950, y 620..(bottom)
  phone: `<div style="position:absolute;left:106px;top:596px;width:868px;height:1500px;border-radius:84px;border:24px solid #0b0f1a;box-shadow:0 0 0 3px #2a3350, 0 40px 120px #000c"></div>
          <div style="position:absolute;left:440px;top:614px;width:200px;height:30px;border-radius:20px;background:#0b0f1a"></div>`,
  // scene 1 + 3 backdrops: navy + blurred selfie (sharp image is composited in ffmpeg)
  endcard: `<div class="c" style="background:${NAVY}"></div>
    <div class="c" style="background:radial-gradient(circle at 70% 78%, ${AMBER}55 0%, ${AMBER}00 45%),radial-gradient(circle at 15% 20%, ${CORAL}22 0%, ${CORAL}00 40%)"></div>
    <div style="position:absolute;left:80px;top:250px;right:80px;color:${CREAM}">
      <div style="font-weight:800;font-size:92px;line-height:.95;letter-spacing:-.035em;color:${AMBER}">Joyeux Noël à tous !</div>
      <div style="font-weight:800;font-size:60px;letter-spacing:-.03em;color:${CREAM};margin:14px 0 56px">Happy Christmas everyone! 🎄</div>
      <div style="font-weight:500;font-size:68px;line-height:1.08;letter-spacing:-.02em">Votre activité mérite<br>mieux qu'un site.</div>
      <div style="display:flex;align-items:center;gap:26px;margin-top:26px">
        <span style="font-weight:800;font-size:76px;color:${AMBER};letter-spacing:-.03em">Elle mérite</span>
        <img src="${img.logo}" style="height:118px">
      </div>
      <div style="position:relative;margin-top:110px;font-weight:800;font-size:178px;line-height:.9;letter-spacing:-.045em">Suivez-<span style="color:${AMBER}">nous</span>
        <div class="sticker" style="position:absolute;right:-10px;top:-70px;font-size:40px;transform:rotate(8deg)">À ENREGISTRER</div>
      </div>
      <div style="display:flex;align-items:center;gap:22px;margin-top:60px">${ig(84, CREAM)}${fb(84, CREAM)}<span style="font-weight:800;font-size:68px;color:${AMBER};letter-spacing:-.02em">@thevitrine.fr</span></div>
      <div style="display:inline-block;margin-top:60px;background:${AMBER};color:${NAVY};font-weight:800;font-size:76px;letter-spacing:-.02em;padding:26px 54px 22px;border-radius:26px;box-shadow:0 0 70px ${AMBER}88">thevitrine.fr →</div>
    </div>`,
};

const out = path.join(here, 'ov');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
for (const [name, body] of Object.entries(scenes)) {
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {}))));
  const opaque = ['s2', 'endcard'].includes(name);
  await page.screenshot({ path: path.join(out, name + '.png'), omitBackground: !opaque });
  console.log(name);
}
await browser.close();
