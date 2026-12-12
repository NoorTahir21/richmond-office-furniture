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

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

export const html = (strings, ...vals) => strings.reduce((out, s, i) => out + s + (i < vals.length ? (Array.isArray(vals[i]) ? vals[i].join('') : vals[i] ?? '') : ''), '');

export const qs = (sel, root = document) => root.querySelector(sel);
export const qsa = (sel, root = document) => [...root.querySelectorAll(sel)];
