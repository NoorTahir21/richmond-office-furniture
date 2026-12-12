// Screenshots the original and the local recreation at the same viewports; logs local console errors and failed requests.
// Run from the playwright skill dir: node run.js d:/richmond-office-furniture/tools/qa-compare.js
// Env: PATHS="/,/about-us/" WIDTHS="1440,390" LOCAL=http://localhost:5173 FULL=1 (full page) ONLY=local|orig
const { chromium } = require('playwright');
const fs = require('fs');
const ROOT = 'd:/richmond-office-furniture/docs/qa';
const ORIG = 'https://richmondofficefurniture.com.au';
const LOCAL = process.env.LOCAL || 'http://localhost:5173';
const PATHS = (process.env.PATHS || '/').split(',');
const WIDTHS = (process.env.WIDTHS || '1920,1440,1366,1024,768,390,360').split(',').map(Number);
const FULL = process.env.FULL !== '0';
const slug = (p) => (p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/\//g, '__'));

async function shoot(page, url, file) {
  await page.goto(url, { waitUntil: 'load', timeout: 90000 });
  if (url.startsWith(LOCAL)) await page.waitForSelector('#main > *, #site-footer > *', { timeout: 30000 });
  await page.waitForLoadState('networkidle', { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(800);
  await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 80)); } window.scrollTo(0, 0); });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: file, fullPage: FULL });
}

(async () => {
  const browser = await chromium.launch();
  const report = {};
  for (const w of WIDTHS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error' && page.url().startsWith(LOCAL)) errors.push(m.text()); });
    page.on('pageerror', (e) => { if (page.url().startsWith(LOCAL)) errors.push(String(e)); });
    page.on('requestfailed', (r) => { if (r.url().startsWith(LOCAL)) errors.push('FAILED ' + r.url()); });
    page.on('response', (r) => { if (r.url().startsWith(LOCAL) && r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
    for (const p of PATHS) {
      const dir = `${ROOT}/${slug(p)}`; fs.mkdirSync(dir, { recursive: true });
      if (process.env.ONLY !== 'local') await shoot(page, ORIG + p, `${dir}/${w}-orig.png`).catch((e) => console.log('orig fail', p, w, e.message));
      errors.length = 0;
      if (process.env.ONLY !== 'orig') await shoot(page, LOCAL + p, `${dir}/${w}-local.png`).catch((e) => console.log('local fail', p, w, e.message));
      report[`${p} @${w}`] = [...errors];
      console.log(`${p} @${w}: ${errors.length} local errors`);
      errors.forEach((e) => console.log('   ', e.slice(0, 200)));
    }
    await ctx.close();
  }
  fs.writeFileSync(`${ROOT}/last-run.json`, JSON.stringify(report, null, 1));
  await browser.close();
})();
