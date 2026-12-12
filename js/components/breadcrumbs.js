// Woo-style breadcrumb trail. Shopify: snippets/breadcrumbs.liquid.
import { esc } from '../lib/data.js';

/** items: [{title, url?}] — the last item is the current page (no link). Home is prepended. */
export function breadcrumbs(items, cls = '') {
  const all = [{ title: 'Home', url: '/' }, ...items];
  return `<nav class="breadcrumbs ${cls}" aria-label="Breadcrumb">${all.map((it, i) => (i < all.length - 1
    ? `<a href="${it.url}">${esc(it.title)}</a> <span class="divider">/</span> `
    : `<span aria-current="page">${esc(it.title)}</span>`)).join('')}</nav>`;
}
