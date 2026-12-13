// Collection template: /shop/, /product-category/**, /brand/<x>/, /product-tag/<x>/ (+ /page/N/).
// Shopify: templates/collection.json → main-collection section (Storefront filtering for the sidebar).
// State lives in the URL (?orderby, ?pa_color, ?rng_min_price, ?rng_max_price, ?product_cat), so every option is a plain link.
import { getJSON, getProductIndex, esc, html } from '../lib/data.js';
import { productCard } from '../components/product-card.js';
import { breadcrumbs } from '../components/breadcrumbs.js';
import { pagination } from '../components/pagination.js';
import { icon } from '../components/icons.js';
import notFound from './not-found.js';

const PER_PAGE = 24;
const SORT_SELECT = [['menu_order', 'Default sorting'], ['popularity', 'Sort by popularity'], ['rating', 'Sort by average rating'], ['date', 'Sort by latest'], ['price', 'Sort by price: low to high'], ['price-desc', 'Sort by price: high to low']];
const SORT_SIDEBAR = [['menu_order', 'Default'], ['comment_count', 'Review Count'], ['popularity', 'Popularity'], ['rating', 'Average rating'], ['date', 'Newness'], ['price', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['rand', 'Random Products'], ['title', 'Product Name']];
const byRank = (i) => (a, b) => a.r[i] - b.r[i];
const SORTERS = {
  menu_order: byRank(0),
  // No product on the original has reviews, so rating/review-count orders fall back to the default order.
  rating: byRank(0), comment_count: byRank(0),
  popularity: byRank(1), date: byRank(2),
  price: (a, b) => a.min - b.min || a.r[0] - b.r[0],
  'price-desc': (a, b) => b.max - a.max || a.r[0] - b.r[0],
  title: (a, b) => a.t.localeCompare(b.t, 'en'),
};
const spaced = (n) => `$${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}`; // slider labels use "$2 165"

export default async function collection(main) {
  const m = location.pathname.match(/^(.*?\/)page\/(\d+)\/$/);
  const base = m ? m[1] : location.pathname; const page = m ? +m[2] : 1;
  const routes = await getJSON('/data/collection-routes.json');
  const handle = routes[base];
  if (!handle) return notFound(main);
  const [col, index, tree, filters] = await Promise.all([getJSON(`/data/collections/${handle}.json`), getProductIndex(), getJSON('/data/category-tree.json'), getJSON('/data/filters.json')]);

  const q = new URLSearchParams(location.search);
  const searchQ = (q.get('s') || '').trim();
  const orderby = SORTERS[q.get('orderby')] || q.get('orderby') === 'rand' ? q.get('orderby') : 'menu_order';
  const allCats = tree.flatMap((t) => [t, ...(t.children || [])]);
  const color = q.get('pa_color') || '';
  const catParam = col.kind === 'category' ? '' : q.get('product_cat') || '';
  const minP = q.has('rng_min_price') ? +q.get('rng_min_price') : null;
  const maxP = q.has('rng_max_price') ? +q.get('rng_max_price') : null;

  // --- membership: a category includes its subcategories (as on WooCommerce archives)
  const catSet = (h) => { const c = allCats.find((t) => t.handle === h); return new Set([h, ...((c && c.children) || []).map((x) => x.handle)]); };
  const inCat = (p, set) => p.c.some((h) => set.has(h));
  let members;
  if (col.kind === 'category') { const s = catSet(handle); members = index.filter((p) => inCat(p, s)); }
  else if (col.kind === 'brand') members = index.filter((p) => p.b === handle.replace('brand--', ''));
  else if (col.kind === 'tag') members = index.filter((p) => p.tg.includes(handle.replace('tag--', '')));
  else members = index.slice();

  if (searchQ) {
    const ql = searchQ.toLowerCase();
    members = members.filter((p) => p.t.toLowerCase().includes(ql) || p.h.toLowerCase().includes(ql));
  }
  if (catParam) { const s = catSet(catParam); members = members.filter((p) => inCat(p, s)); }
  const priceBase = color ? members.filter((p) => p.col.includes(color)) : members; // slider bounds ignore the price filter itself
  const lo = priceBase.length ? Math.floor(Math.min(...priceBase.map((p) => p.min))) : 0;
  const hi = priceBase.length ? Math.ceil(Math.max(...priceBase.map((p) => p.max))) : 0;
  let items = priceBase.filter((p) => (minP == null || p.max >= minP) && (maxP == null || p.min <= maxP));
  items = orderby === 'rand' ? items.map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map((x) => x[1]) : items.slice().sort(SORTERS[orderby]);

  const total = items.length; const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  if (page > pages) return notFound(main);
  const shown = items.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // --- URLs: change one param, always back to page 1
  const link = (changes, path = base) => { const p = new URLSearchParams(location.search); Object.entries(changes).forEach(([k, v]) => (v === '' || v == null ? p.delete(k) : p.set(k, v))); const s = p.toString(); return path + (s ? `?${s}` : ''); };
  const pageUrl = (n) => (n === 1 ? base : `${base}page/${n}/`) + location.search;

  // --- title bar
  const crumbs = searchQ ? [{ title: `Search Results for “${searchQ}”` }] : trail(col, page, base);
  document.title = searchQ ? `Search Results for “${searchQ}” - Richmond Office Furniture` : (col.seo?.title || `${col.title} - Richmond Office Furniture`);
  setMeta(col.seo?.description);
  const sortSelect = html`<form class="woocommerce-ordering" method="get">${searchQ ? `<input type="hidden" name="s" value="${esc(searchQ)}">` : ''}<select name="orderby" class="orderby" aria-label="Shop order">${SORT_SELECT.map(([v, t]) => `<option value="${v}"${v === orderby ? ' selected' : ''}>${t}</option>`)}</select></form>`;

  // --- sidebar
  const directTotal = (h) => index.filter((p) => p.c.includes(h)).length;
  // matches the original filter plugin: a parent's count is its own count plus each subcategory's count (overlaps counted twice)
  const direct = (h) => members.filter((p) => p.c.includes(h)).length;
  const recount = (h) => direct(h) + ((allCats.find((t) => t.handle === h) || {}).children || []).reduce((n, c) => n + direct(c.handle), 0);
  const activeCat = col.kind === 'category' ? handle : catParam;
  const catOpt = (c, sub) => {
    const on = c.handle === activeCat; const n = on ? direct(c.handle) : recount(c.handle);
    const href = col.kind === 'category' ? link({ product_cat: '' }, c.url) : link({ product_cat: on ? '' : c.handle });
    return `<li class="${sub ? 'is-sub' : ''}${on ? ' is-active' : ''}${n ? '' : ' is-empty'}"><a href="${href}"><span class="filter-name">${esc(c.title)}</span> <span class="filter-count">${on ? n : `${n}/${directTotal(c.handle)}`}</span></a></li>`;
  };
  const group = (title, body, open = false, cls = '') => `<div class="filter-group ${cls}${open ? ' is-open' : ''}"><button type="button" class="filter-group__title" aria-expanded="${open}">${title}${icon('angle-down')}</button><div class="is-divider"></div><div class="filter-group__body">${body}</div></div>`;
  const chips = [];
  if (searchQ) chips.push([`Search: ${searchQ}`, link({ s: '' })]);
  if (activeCat) chips.push([(allCats.find((t) => t.handle === activeCat) || col).title, col.kind === 'category' ? link({}, '/shop/') : link({ product_cat: '' })]);
  if (color) chips.push([(filters.color.find((c) => c.slug === color) || {}).name || color, link({ pa_color: '' })]);
  if (minP != null || maxP != null) chips.push([`${spaced(minP ?? lo)} - ${spaced(maxP ?? hi)}`, link({ rng_min_price: '', rng_max_price: '' })]);
  const showing = total === 0 ? 'No products found' : total === 1 ? 'Showing the single result' : `Showing ${(page - 1) * PER_PAGE + 1} - ${Math.min(page * PER_PAGE, total)} of ${total} results`;

  const sidebar = html`<aside id="shop-sidebar" class="shop-sidebar" aria-label="Product filters">
    <button type="button" class="shop-sidebar__close" data-close-filters aria-label="Close filters">${icon('close')}</button>
    <div class="filter-title">${icon('filter')}<span class="filter-title__label">Filter products</span><span class="filter-title__count">${showing}</span></div>
    ${chips.length ? `<div class="filter-chips">${chips.map(([t, href]) => `<a class="filter-chip" href="${href}" aria-label="Remove filter ${esc(t)}">${icon('close')} ${esc(t)}</a>`).join('')}</div>` : ''}
    ${group('Order By', `<ul class="filter-list filter-list--fixed">${SORT_SIDEBAR.map(([v, t]) => `<li${v === orderby ? ' class="is-active"' : ''}><a href="${link({ orderby: v === 'menu_order' ? '' : v })}"><span class="filter-name">${t}</span></a></li>`).join('')}</ul>`)}
    ${group('Categories', `<ul class="filter-list filter-list--fixed">${tree.map((t) => catOpt(t, false) + (t.children || []).map((c) => catOpt(c, true)).join('')).join('')}</ul>`, false)}
    ${group('Color', `<ul class="filter-list">${[{ slug: '', name: 'None' }, ...filters.color].map((c) => `<li${c.slug === color && color ? ' class="is-active"' : ''}><a href="${link({ pa_color: c.slug })}"><span class="filter-name">${esc(c.name)}</span></a></li>`).join('')}</ul>`)}
    ${group('Price', lo < hi ? html`<div class="price-range" data-min="${lo}" data-max="${hi}">
        <div class="price-range__labels"><span class="price-range__from">${spaced(minP ?? lo)}</span><span class="price-range__to">${spaced(maxP ?? hi)}</span></div>
        <div class="price-range__track"><div class="price-range__bar"></div>
          <input type="range" min="${lo}" max="${hi}" step="1" value="${minP ?? lo}" aria-label="Minimum price" data-range="min">
          <input type="range" min="${lo}" max="${hi}" step="1" value="${maxP ?? hi}" aria-label="Maximum price" data-range="max"></div></div>` : '<p class="filter-empty">No price range</p>', false, 'filter-group--price')}
    ${col.kind !== 'shop' || chips.length ? '<a class="filter-reset" href="/shop/"><svg class="icon icon-reset" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="11"/><path d="M15.5 8.6a4.8 4.8 0 100 6.8" fill="none" stroke="#fff" stroke-width="2.2"/></svg> Clear filters</a>' : ''}
  </aside>`;

  main.innerHTML = html`<div class="shop-page-title${col.image ? '' : ' no-image'}">
      ${col.image ? `<div class="shop-page-title__bg"><img src="${col.image}" alt="" fetchpriority="high"></div>` : ''}<div class="shop-page-title__overlay"></div>
      <div class="container shop-page-title__inner">
        <div class="spt-col spt-col--left"></div>
        <div class="spt-col spt-col--center">${breadcrumbs(crumbs, 'shop-breadcrumbs')}
          <div class="category-filtering"><button type="button" class="filter-button" data-open-filters aria-controls="shop-sidebar" aria-expanded="false">${icon('equalizer')} <strong>Filter</strong></button></div></div>
        <div class="spt-col spt-col--right">${sortSelect}</div>
      </div></div>
    <div class="row category-page-row">
      <div class="category-page-row__sidebar">${sidebar}</div><div class="filters-overlay" data-close-filters></div>
      <div class="category-page-row__main">
        ${col.body_html && page === 1 ? `<div class="term-description"><p>${col.body_html}</p></div>` : ''}
        ${shown.length ? `<div class="products-grid">${shown.map((p) => productCard(p)).join('')}</div>` : '<p class="woocommerce-info">No products were found matching your selection.</p>'}
        ${pagination(page, pages, pageUrl, 'Product Pagination')}
      </div>
    </div>`;
  bind(main, link);
}

function trail(col, page, base) {
  const name = col.kind === 'tag' ? `Products tagged “${col.title}”` : col.title;
  const items = col.parent ? [{ title: col.parent.title, url: col.parent.url }] : [];
  if (page > 1) return [...items, { title: name, url: base }, { title: `Page ${page}` }];
  return [...items, { title: name }];
}

function setMeta(text) {
  if (!text) return;
  let el = document.querySelector('meta[name="description"]');
  if (!el) { el = document.createElement('meta'); el.name = 'description'; document.head.append(el); }
  el.content = text;
}

function bind(main, link) {
  main.querySelector('.orderby').addEventListener('change', (e) => { location.href = link({ orderby: e.target.value === 'menu_order' ? '' : e.target.value }); });
  main.querySelectorAll('.filter-group__title').forEach((b) => b.addEventListener('click', () => {
    const g = b.parentElement; const on = g.classList.toggle('is-open'); b.setAttribute('aria-expanded', on);
  }));
  // price slider: two native range inputs; navigate when released
  const pr = main.querySelector('.price-range');
  if (pr) {
    const [a, z] = pr.querySelectorAll('input'); const lo = +pr.dataset.min, hi = +pr.dataset.max;
    const paint = () => {
      if (+a.value > +z.value) [a.value, z.value] = [z.value, a.value];
      const pct = (v) => ((v - lo) / (hi - lo)) * 100;
      pr.style.setProperty('--from', `${pct(+a.value)}%`); pr.style.setProperty('--to', `${pct(+z.value)}%`);
      pr.querySelector('.price-range__from').textContent = spaced(+a.value); pr.querySelector('.price-range__to').textContent = spaced(+z.value);
    };
    [a, z].forEach((i) => { i.addEventListener('input', paint); i.addEventListener('change', () => { location.href = link({ rng_min_price: +a.value > lo ? a.value : '', rng_max_price: +z.value < hi ? z.value : '' }); }); });
    paint();
  }
  // mobile/tablet: the sidebar becomes an off-canvas panel
  const btn = main.querySelector('[data-open-filters]');
  const setOpen = (on) => { main.querySelector('.category-page-row').classList.toggle('filters-open', on); btn.setAttribute('aria-expanded', on); document.documentElement.classList.toggle('has-drawer', on); };
  btn.addEventListener('click', () => setOpen(true));
  main.querySelectorAll('[data-close-filters]').forEach((x) => x.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
}
