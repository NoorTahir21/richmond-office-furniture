// Captures interaction states (mega menu hover, drawer open, mobile drawer) on original vs local.
// Run from the playwright skill dir: node run.js d:/richmond-office-furniture/tools/qa-interactions.js
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = 'd:/richmond-office-furniture/docs/qa/interactions';
fs.mkdirSync(OUT, { recursive: true });
const SITES = { orig: 'https://richmondofficefurniture.com.au', local: process.env.LOCAL || 'http://localhost:5173' };
const SEL = {
  orig: { mega: '#wide-nav .header-bottom-nav > li:first-child > a', burger: '#wide-nav .nav-icon a', mburger: '[data-open="#main-menu"]:visible' },
  local: { mega: '#wide-nav .header-bottom-nav > li:first-child > a', burger: '#wide-nav [data-open-drawer]', mburger: '.header-mobile-bar [data-open-drawer]' },
};
(async () => {
  const b = await chromium.launch();
  for (const [k, base] of Object.entries(SITES)) {
    const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
    await p.goto(base + '/', { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(2000);
    await p.hover(SEL[k].mega); await p.waitForTimeout(700);
    await p.screenshot({ path: `${OUT}/mega-${k}.png`, clip: { x: 0, y: 0, width: 1440, height: 620 } });
    await p.mouse.move(700, 800); await p.waitForTimeout(400);
    await p.click(SEL[k].burger); await p.waitForTimeout(900);
    await p.screenshot({ path: `${OUT}/drawer-${k}.png` });
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto(base + '/', { waitUntil: 'load' }); await p.waitForTimeout(1500);
    await p.screenshot({ path: `${OUT}/mobile-top-${k}.png` });
    await p.locator(SEL[k].mburger).first().click().catch((e) => console.log(k, 'mobile burger', e.message.split('\n')[0]));
    await p.waitForTimeout(900);
    await p.screenshot({ path: `${OUT}/mobile-drawer-${k}.png` });
    await p.close();
  }
  await b.close();
})();
