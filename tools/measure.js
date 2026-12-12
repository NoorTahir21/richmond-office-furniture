// Dumps geometry + key computed styles for selectors on a page, for building/QA-ing CSS.
// Usage (from the playwright skill dir): node run.js d:/richmond-office-furniture/tools/measure.js
// Env: URL (default original home), W (viewport width, default 1440), SEL (optional JSON array of selectors)
const { chromium } = require('playwright');
const URL = process.env.URL || 'https://richmondofficefurniture.com.au/';
const W = +(process.env.W || 1440);
const SELS = process.env.SEL ? JSON.parse(process.env.SEL) : [
  '#top-bar', '#top-bar .html_topbar_left', '#masthead', '#logo', '#logo img', '#masthead .header-nav-main', '#masthead .header-nav-main > li', '.header-button .button',
  '#wide-nav', '#wide-nav .header-bottom-nav > li > a', '#wide-nav .nav-icon',
  '#content > section, #content .section', '.banner h1', '.banner .button',
  '.sec-2 .icon-box', '.sec-2 .icon-box-text', '.sec-3 h2', '.sec-3 .product-small.col', '.sec-3 .box-image', '.sec-3 .box-text', '.sec-3 .product-title', '.sec-3 .price', '.sec-3 .badge-container', '.sec-3 .badge-inner',
  '.sec-4 .col', '.sec-4 .box-text', '.sec-5 .banner', '.sec-5 .banner h3, .sec-5 .banner h2, .sec-5 .banner p', '.sec-5 .button',
  '.sec-6 img', '.sec-6 h2', '.sec-6 p', '.sec-6 .button', '.sec-7', '.sec-7 h2', '.sec-7 p', '.sec-7 .button',
  '.sec-8 h2', '.sec-8 .col', '.sec-8 h4', '.sec-8 .button', '.sec-9 h2', '.sec-9 .ti-review-item', '.sec-9 p',
  '#footer', '#footer .section', '#footer .footer-heading', '#footer p, #footer li', '.absolute-footer', '.absolute-footer .copyright-footer'];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: W, height: 900 } });
  await p.goto(URL, { waitUntil: 'load', timeout: 90000 });
  await p.waitForTimeout(2500);
  const out = await p.evaluate((sels) => sels.map(sel => {
    const els = [...document.querySelectorAll(sel)].slice(0, 12);
    return { sel, n: document.querySelectorAll(sel).length, items: els.map(e => {
      const r = e.getBoundingClientRect(), c = getComputedStyle(e);
      const s = { x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height) };
      for (const k of ['fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'color', 'backgroundColor', 'padding', 'margin', 'border', 'borderRadius', 'boxShadow', 'textTransform', 'textAlign'])
        { const v = c[k]; if (v && !['0px', 'none', 'normal', 'rgba(0, 0, 0, 0)', 'start', '0px none rgb(0, 0, 0)'].includes(v)) s[k] = v; }
      const t = (e.innerText || e.alt || '').trim().replace(/\s+/g, ' ');
      if (t) s.text = t.slice(0, 70);
      return s;
    }) };
  }), SELS);
  for (const o of out) { console.log(`## ${o.sel} (${o.n})`); o.items.forEach(i => console.log('  ' + JSON.stringify(i))); }
  await b.close();
})();
