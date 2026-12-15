// Data access + small shared helpers. Data lives in /data as Shopify-shaped JSON.
const cache = new Map();

export function getJSON(path) {
  if (!cache.has(path)) {
    cache.set(path, fetch(path).then((r) => {
      if (!r.ok) throw new Error(`${r.status} ${path}`);
      return r.json();
    }));
  }
  return cache.get(path);
}

export const getSettings = () => getJSON('/data/settings.json');
export const getNavigation = () => getJSON('/data/navigation.json');
export const getProductIndex = () => getJSON('/data/product-index.json');
export const getProduct = (handle) => getJSON(`/data/products/${handle}.json`);
export const getPage = (handle) => getJSON(`/data/pages/${handle}.json`);

const fmt = new Intl.NumberFormat('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const money = (n) => `$${fmt.format(n)}`;

/** Woo-style price HTML: range, sale (del/ins) or single. */
export function priceHtml({ min, max, cmp, sale }) {
  if (min == null) return '';
  const amt = (n) => `<span class="amount"><bdi><span class="currency">$</span>${fmt.format(n)}</bdi></span>`;
  if (max != null && max !== min) return `${amt(min)} <span class="price-sep">–</span> ${amt(max)}`;
  if (sale && cmp && cmp > min) return `<del aria-hidden="true">${amt(cmp)}</del> <ins>${amt(min)}</ins>`;
  return amt(min);
}

// Price row under the options. Like WooCommerce: empty unless variants differ in price or one is on sale.
export function variantPriceHtml(p, v) {
  if (!p.variants.some((x) => x.price !== p.variants[0].price || x.compare_at_price)) return '';
  return priceHtml({ min: v.price, max: v.price, cmp: v.compare_at_price, sale: true });
}

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export const html = (strings, ...vals) => strings.reduce((out, s, i) => out + s + (i < vals.length ? (Array.isArray(vals[i]) ? vals[i].join('') : vals[i] ?? '') : ''), '');

export const qs = (sel, root = document) => root.querySelector(sel);
export const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];

const SITE = 'https://richmondofficefurniture.com.au';
const setTag = (sel, create, attr, val) => {
  if (!val) return;
  let el = document.head.querySelector(sel);
  if (!el) { el = create(); document.head.append(el); }
  el.setAttribute(attr, val);
};

export function applySeo({ title, description, canonical, image, type = 'website', schema } = {}) {
  if (title) document.title = title;
  if (document.body.dataset.notFound === '1') {
    document.head.querySelector('link[rel="canonical"]')?.remove();
    return;
  }
  const url = canonical || `${SITE}${location.pathname}`;
  setTag('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), 'href', url);
  setTag('meta[name="description"]', () => Object.assign(document.createElement('meta'), { name: 'description' }), 'content', description);
  setTag('meta[property="og:title"]', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:title'); return m; }, 'content', title || document.title);
  setTag('meta[property="og:description"]', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:description'); return m; }, 'content', description);
  setTag('meta[property="og:url"]', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:url'); return m; }, 'content', url);
  setTag('meta[property="og:type"]', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:type'); return m; }, 'content', type);
  if (image) setTag('meta[property="og:image"]', () => { const m = document.createElement('meta'); m.setAttribute('property', 'og:image'); return m; }, 'content', image.startsWith('http') ? image : `${SITE}${image}`);
  if (schema) {
    let s = document.head.querySelector('script[data-seo-ld]');
    if (!s) { s = document.createElement('script'); s.type = 'application/ld+json'; s.dataset.seoLd = '1'; document.head.append(s); }
    s.textContent = JSON.stringify(schema);
  }
}
