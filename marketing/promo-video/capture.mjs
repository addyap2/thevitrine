// Captures each live site as a tall, sharp phone screenshot (390 CSS px wide at 3x = 1170 px).
import { chromium } from 'playwright';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const SITES = {
  'ristorante-lola': 'https://www.ristorantedalola.it',
  'planb-global-connect': 'https://www.planb-concept.com',
  'wall-street': 'https://www.wallstreetfrejus.fr',
  'filton-athletic-fc': 'https://filtonathletic.co.uk',
  'manusecurite': 'https://www.thorellesurete.fr',
  'jan-stenborg': 'https://janstenborg.com',
  'anglais-a-distance-learn': 'https://www.anglaisadistance.fr',
  'adventure-books': 'https://www.antonyaddy.com/books',
};
const only = process.argv[2];
const browser = await chromium.launch();
for (const [slug, url] of Object.entries(SITES)) {
  if (only && slug !== only) continue;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'fr-FR',
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' });
  const page = await ctx.newPage();
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
  } catch (e) { console.log(slug, 'load warning', e.message.split('\n')[0]); }
  await page.waitForTimeout(2500);
  // decline non-essential cookies if a banner offers it
  for (const re of [/tout refuser|refuser|reject all|reject|decline|rifiuta|nur notwendige|essential only/i]) {
    const b = page.getByRole('button', { name: re }).first();
    if (await b.isVisible().catch(() => false)) { await b.click().catch(() => {}); await page.waitForTimeout(600); console.log(slug, 'declined cookies'); }
  }
  // scroll through to trigger lazy images and reveal animations, then return to top
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < Math.min(h, 4000); y += 300) { await page.evaluate(v => window.scrollTo(0, v), y); await page.waitForTimeout(180); }
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(1500);
  const H = Math.min(h, 3200);
  await page.screenshot({ path: path.join(here, 'assets/sites', slug + '.png'), clip: { x: 0, y: 0, width: 390, height: H }, fullPage: true });
  console.log(slug, 'page height', h, 'captured', H);
  await ctx.close();
}
await browser.close();
