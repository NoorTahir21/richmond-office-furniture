// Global header: announcement bar, main header, category nav + mega menu, off-canvas drawer with search.
// Shopify: sections/announcement-bar + sections/header (menus from linklists 'main-menu', 'drawer-menu').
import { esc, html, qs, qsa, money, getProductIndex, priceHtml } from '../lib/data.js';
import { icon } from './icons.js';
import { cart } from '../store/cart.js';

const isActive = (url) => location.pathname === url || (url !== '/' && location.pathname.startsWith(url));

function topBar(s) {
  return html`<div id="top-bar" class="header-top">
    <div class="container header-top__inner">
      <p class="header-top__text">${esc(s.announcement.text)}<span>${esc(s.announcement.highlight)}</span></p>
    </div>
  </div>`;
}

function miniCart() {
  const items = cart.items();
  if (!items.length) return `<p class="mini-cart__empty">No products in the cart.</p><a class="button is-small" href="/shop/">Return to shop</a>`;
  return html`<ul class="mini-cart__list">${items.map((i) => html`<li>
      <img src="${esc(i.image)}" alt="" width="60" height="60">
      <div><a href="/product/${esc(i.handle)}/">${esc(i.title)}</a>${i.variantTitle ? `<small>${esc(i.variantTitle)}</small>` : ''}
      <span class="mini-cart__qty">${i.qty} × ${money(i.price)}</span></div></li>`)}</ul>
    <p class="mini-cart__total"><strong>Subtotal:</strong> ${money(cart.total())}</p>
    <a class="button is-outline is-small mini-cart__btn" href="/cart/">View cart</a>`;
}

function headerMain(s) {
  return html`<div id="masthead" class="header-main">
    <div class="container header-main__inner">
      <div id="logo" class="logo"><a href="/" title="${esc(s.site_name)}" rel="home"><img src="${s.logo}" width="1600" height="122" alt="${esc(s.logo_alt)}"></a></div>
      <ul class="nav header-icons">
        <li><a href="mailto:${s.email}" aria-label="Email us">${icon('envelope')}</a></li>
        <li><a href="tel:${s.phone}" aria-label="Call us">${icon('phone')}</a></li>
        <li><a href="${s.account_url}" class="user-link" aria-label="Login">${icon('user')}</a></li>
        <li class="cart-item has-dropdown"><a href="${s.cart_url}" class="cart-link" aria-label="View cart">${icon('cart')}<span class="cart-count" data-cart-count hidden></span></a>
          <div class="nav-dropdown mini-cart" data-mini-cart>${miniCart()}</div></li>
        <li class="header-button"><a href="${s.quote_url}" class="button is-xsmall">Get a Quote</a></li>
      </ul>
    </div>
  </div>`;
}

function categoryNav(nav) {
  return html`<div id="wide-nav" class="header-bottom">
    <div class="container header-bottom__inner">
      <ul class="nav header-bottom-nav">${nav.main.map((m) => html`
        <li class="menu-item has-mega${isActive(m.url) ? ' active' : ''}">
          <a href="${m.url}">${esc(m.title)}${icon('angle-down', 'nav-caret')}</a>
          <div class="mega-menu" style="--mm-top:${m.mega_top ?? 18}px;--mm-img:${m.mega_image ?? 56}px"><ul class="mega-menu__grid">${m.items.map((i) => html`
            <li><a href="${i.url}"><img src="${i.image}" alt="" width="60" height="60" loading="lazy"><span>${esc(i.title)}</span></a></li>`)}
          </ul></div>
        </li>`)}
      </ul>
      <button type="button" class="nav-icon" data-open-drawer aria-label="Menu" aria-controls="main-menu" aria-expanded="false">${icon('menu')}</button>
    </div>
  </div>`;
}

function mobileBar(s) {
  return html`<div class="header-mobile-bar">
    <button type="button" data-open-drawer aria-label="Menu" aria-controls="main-menu">${icon('menu')}</button>
    <a href="${s.account_url}" aria-label="Login">${icon('user')}</a>
    <a href="mailto:${s.email}" aria-label="Email us">${icon('envelope')}</a>
    <a href="tel:${s.phone}" aria-label="Call us">${icon('phone')}</a>
    <a href="${s.cart_url}" class="cart-link" aria-label="View cart">${icon('cart')}<span class="cart-count" data-cart-count hidden></span></a>
  </div>`;
}

function drawer(nav, s) {
  return html`<div id="main-menu" class="drawer" role="dialog" aria-modal="true" aria-label="Menu" hidden>
    <div class="drawer__overlay" data-close-drawer></div>
    <div class="drawer__panel">
      <button type="button" class="drawer__close" data-close-drawer aria-label="Close">${icon('close')}</button>
      <form class="drawer__search searchform" role="search" action="/shop/" data-live-search>
        <label class="screen-reader-text" for="drawer-search">Search for:</label>
        <input id="drawer-search" type="search" name="s" placeholder="Search…" autocomplete="off">
        <button type="submit" class="drawer__search-btn" aria-label="Submit">${icon('search')}</button>
        <div class="live-search" data-live-results hidden></div>
      </form>
      <ul class="drawer__nav">${nav.drawer.map((m) => m.items.length ? html`
        <li class="drawer__item has-children">
          <a href="${m.url}">${esc(m.title)}</a>
          <button type="button" class="drawer__toggle" aria-expanded="false" aria-label="Toggle ${esc(m.title)}">${icon('chevron-down')}</button>
          <ul class="drawer__sub">${m.items.map((i) => `<li><a href="${i.url}">${esc(i.title)}</a></li>`)}</ul>
        </li>` : '')}
      </ul>
      <div class="drawer__footer"><a href="${s.quote_url}" class="button is-small">Get a Quote</a></div>
    </div>
  </div>`;
}

function cartDrawerBody() {
  const items = cart.items();
  if (!items.length) {
    return html`<div class="cart-drawer__empty"><p>No products in the cart.</p><a class="button is-small" href="/shop/">Return to shop</a></div>`;
  }
  return html`
    <ul class="cart-drawer__list">${items.map((it, i) => html`
      <li class="cart-drawer__item">
        <a class="cart-drawer__img" href="/product/${esc(it.handle)}/"><img src="${esc(it.image)}" alt="${esc(it.title)}" width="60" height="60"></a>
        <div class="cart-drawer__details">
          <div class="cart-drawer__top">
            <a class="cart-drawer__name" href="/product/${esc(it.handle)}/">${esc(it.title)}${it.variantTitle ? ` - ${esc(it.variantTitle)}` : ''}</a>
            <button type="button" class="cart-drawer__remove" data-cd-del="${i}" aria-label="Remove item">${icon('close')}</button>
          </div>
          <div class="cart-drawer__bottom">
            <div class="qty-control qty-control--sm">
              <button type="button" class="qty-btn" data-cd-minus="${i}" aria-label="Decrease quantity">${icon('minus')}</button>
              <input type="number" value="${it.qty}" min="1" data-cd-qty="${i}" aria-label="Quantity">
              <button type="button" class="qty-btn" data-cd-plus="${i}" aria-label="Increase quantity">${icon('plus')}</button>
            </div>
            <strong class="cart-drawer__price">${money((it.price || 0) * it.qty)}</strong>
          </div>
        </div>
      </li>`)}
    </ul>
    <div class="cart-drawer__footer">
      <div class="cart-drawer__subtotal"><span>Subtotal:</span><strong>${money(cart.total())}</strong></div>
      <a class="button cart-drawer__btn" href="/cart/">View cart</a>
      <button type="button" class="button cart-drawer__btn" data-cd-checkout>Checkout</button>
      <div class="cart-demo-note is-hidden" data-cd-note role="status">Demo only: checkout and payment processing are not connected.</div>
    </div>`;
}

function cartDrawer() {
  return html`<div id="cart-drawer" class="drawer cart-drawer" role="dialog" aria-modal="true" aria-label="Cart" hidden>
    <div class="drawer__overlay" data-close-cart></div>
    <div class="drawer__panel cart-drawer__panel">
      <div class="cart-drawer__header">
        <h3 class="cart-drawer__title">Cart</h3>
        <button type="button" class="cart-drawer__close" data-close-cart aria-label="Close cart">${icon('close')}</button>
      </div>
      <div class="cart-drawer__body" data-cart-drawer-body>${cartDrawerBody()}</div>
    </div>
  </div>`;
}

function updateCartUI() {
  const n = cart.count();
  qsa('[data-cart-count]').forEach((el) => { el.textContent = n; el.hidden = n === 0; });
  const mc = qs('[data-mini-cart]');
  if (mc) mc.innerHTML = miniCart();
  const cdb = qs('[data-cart-drawer-body]');
  if (cdb) cdb.innerHTML = cartDrawerBody();
}

function bindDrawer() {
  const d = qs('#main-menu');
  const open = () => { d.hidden = false; requestAnimationFrame(() => d.classList.add('is-open')); document.documentElement.classList.add('has-drawer'); qsa('[data-open-drawer]').forEach((b) => b.setAttribute('aria-expanded', 'true')); qs('#drawer-search').focus({ preventScroll: true }); };
  const close = () => { d.classList.remove('is-open'); document.documentElement.classList.remove('has-drawer'); qsa('[data-open-drawer]').forEach((b) => b.setAttribute('aria-expanded', 'false')); setTimeout(() => { d.hidden = true; }, 300); };
  qsa('[data-open-drawer]').forEach((b) => b.addEventListener('click', open));
  qsa('[data-close-drawer]', d).forEach((b) => b.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !d.hidden) close(); });
  qsa('.drawer__toggle', d).forEach((t) => t.addEventListener('click', () => {
    const li = t.closest('li'); const on = li.classList.toggle('is-open'); t.setAttribute('aria-expanded', on);
  }));
}

function bindSearch() {
  const form = qs('[data-live-search]'); const input = qs('input', form); const box = qs('[data-live-results]', form);
  let timer;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const q = input.value.trim().toLowerCase();
      if (q.length < 3) { box.hidden = true; return; }
      const words = q.split(/\s+/);
      const hits = (await getProductIndex()).filter((p) => words.every((w) => p.t.toLowerCase().includes(w))).slice(0, 8);
      box.innerHTML = hits.length ? hits.map((p) => html`<a class="live-search__item" href="/product/${p.h}/"><img src="${p.img}" alt="" width="40" height="40"><span>${esc(p.t)}</span><span class="live-search__price">${priceHtml(p)}</span></a>`).join('')
        : '<p class="live-search__none">No products found.</p>';
      box.hidden = false;
    }, 200);
  });
}

function bindSticky() {
  const header = qs('#header');
  const threshold = () => header.offsetHeight + 100;
  let stuck = false;
  const onScroll = () => {
    const should = window.scrollY > threshold();
    if (should === stuck) return;
    // keep the full header's height in flow so content doesn't jump when only the menu bar sticks
    header.style.minHeight = should ? `${header.offsetHeight}px` : '';
    stuck = should; header.classList.toggle('is-stuck', stuck);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

function bindCartDrawer() {
  const d = qs('#cart-drawer');
  if (!d) return;
  const open = () => {
    updateCartUI();
    d.hidden = false;
    requestAnimationFrame(() => d.classList.add('is-open'));
    document.documentElement.classList.add('has-drawer');
  };
  const close = () => {
    d.classList.remove('is-open');
    document.documentElement.classList.remove('has-drawer');
    setTimeout(() => { d.hidden = true; }, 300);
  };
  qsa('.cart-link').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); open(); }));
  qsa('[data-close-cart]', d).forEach((b) => b.addEventListener('click', close));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !d.hidden) close(); });
  document.addEventListener('cart:open', open);

  d.addEventListener('click', (e) => {
    const minus = e.target.closest('[data-cd-minus]');
    const plus = e.target.closest('[data-cd-plus]');
    const del = e.target.closest('[data-cd-del]');
    const co = e.target.closest('[data-cd-checkout]');
    const items = cart.items();
    if (minus) { const i = +minus.dataset.cdMinus; if (items[i]) cart.setQty(i, items[i].qty - 1); }
    else if (plus) { const i = +plus.dataset.cdPlus; if (items[i]) cart.setQty(i, items[i].qty + 1); }
    else if (del) { cart.remove(+del.dataset.cdDel); }
    else if (co) { qs('[data-cd-note]', d)?.classList.remove('is-hidden'); }
  });
  d.addEventListener('change', (e) => {
    const qty = e.target.closest('[data-cd-qty]');
    if (qty) cart.setQty(+qty.dataset.cdQty, +qty.value || 1);
  });
}

export function renderHeader(root, { settings, nav }) {
  root.innerHTML = html`<header id="header" class="site-header">
    <div class="header-wrapper">${topBar(settings)}${headerMain(settings)}${categoryNav(nav)}${mobileBar(settings)}</div>
  </header>${drawer(nav, settings)}${cartDrawer()}`;
  bindDrawer();
  bindCartDrawer();
  bindSearch();
  bindSticky();
  updateCartUI();
  document.addEventListener('store:change', updateCartUI);
  addEventListener('storage', updateCartUI);
}
