// Delegated product-card actions: Quick Add to cart + Quick View modal popup.
import { getProductIndex, getProduct, esc, html, priceHtml } from '../lib/data.js';
import { cart } from '../store/cart.js';
import { icon } from './icons.js';

function toast(msg) {
  document.querySelector('.toast')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div class="toast" role="status">${msg}</div>`);
  setTimeout(() => document.querySelector('.toast')?.remove(), 3000);
}

async function openQuickView(handle) {
  let p;
  try { p = await getProduct(handle); } catch { location.href = `/product/${handle}/`; return; }

  const images = p.images?.length ? p.images : [{ src: '/assets/images/site/richmond-logo.webp', alt: p.title }];
  const defaultPrice = { min: p.price_min, max: p.price_max, cmp: p.compare_at_price, sale: p.on_sale };
  const cats = p.categories || [];
  const optionsHtml = p.options?.length ? html`<div class="product-variations">
    <button type="button" class="variations-clear is-hidden" data-qv-clear>Clear</button>
    ${p.options.map((opt, idx) => html`<div class="variation-row">
      <label for="qv-opt-${idx}">${esc(opt.name)}</label>
      <select id="qv-opt-${idx}" data-qv-select="${idx}">
        <option value="">Choose an option</option>
        ${opt.values.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`)}
      </select>
    </div>`)}
  </div>` : '';

  document.querySelector('.qv-overlay')?.remove();
  document.body.insertAdjacentHTML('beforeend', html`<div class="qv-overlay" role="dialog" aria-modal="true" aria-label="${esc(p.title)}">
    <div class="qv-dialog">
      <button type="button" class="qv-close" data-qv-close aria-label="Close">${icon('close')}</button>
      <div class="qv-grid">
        <div class="qv-gallery">
          <img id="qv-img" src="${images[0].src}" alt="${esc(images[0].alt || p.title)}">
          ${images.length > 1 ? html`
            <button type="button" class="qv-arrow qv-arrow--prev" data-qv-prev aria-label="Previous image">${icon('angle-left')}</button>
            <button type="button" class="qv-arrow qv-arrow--next" data-qv-next aria-label="Next image">${icon('angle-right')}</button>
            <div class="qv-dots">${images.map((_, i) => `<button type="button" class="qv-dot${i === 0 ? ' is-active' : ''}" data-qv-dot="${i}" aria-label="Image ${i + 1}"></button>`)}</div>
          ` : ''}
        </div>
        <div class="qv-info">
          <h2 class="qv-title"><a href="/product/${p.handle}/">${esc(p.title)}</a></h2>
          <div class="is-divider"></div>
          <div class="qv-price" data-qv-price>${priceHtml(defaultPrice)}</div>
          ${optionsHtml}
          <div class="qv-actions">
            <div class="qty-control">
              <button type="button" class="qty-btn" data-qv-minus aria-label="Decrease quantity">${icon('minus')}</button>
              <input type="number" id="qv-qty" value="1" min="1" step="1" aria-label="Quantity">
              <button type="button" class="qty-btn" data-qv-plus aria-label="Increase quantity">${icon('plus')}</button>
            </div>
            <button type="button" class="button" data-qv-add>Add to cart</button>
          </div>
          <div class="product-meta">
            ${p.sku ? `<div><span>SKU:</span> <strong data-qv-sku>${esc(p.sku)}</strong></div>` : ''}
            ${cats.length ? `<div><span>Categories:</span> ${cats.map((c) => `<a href="${c.url}">${esc(c.title)}</a>`).join(', ')}</div>` : ''}
            ${p.vendor ? `<div><span>Brand:</span> ${p.vendor_handle ? `<a href="/brand/${esc(p.vendor_handle)}/">${esc(p.vendor)}</a>` : esc(p.vendor)}</div>` : ''}
          </div>
        </div>
      </div>
    </div>
  </div>`);

  const modal = document.querySelector('.qv-overlay');
  const close = () => { modal.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('[data-qv-close]')) close(); });

  let imgIdx = 0;
  const imgEl = modal.querySelector('#qv-img');
  const dots = [...modal.querySelectorAll('[data-qv-dot]')];
  const setImg = (i) => {
    imgIdx = (i + images.length) % images.length;
    imgEl.src = images[imgIdx].src;
    dots.forEach((d, k) => d.classList.toggle('is-active', k === imgIdx));
  };
  modal.querySelector('[data-qv-prev]')?.addEventListener('click', () => setImg(imgIdx - 1));
  modal.querySelector('[data-qv-next]')?.addEventListener('click', () => setImg(imgIdx + 1));
  dots.forEach((d) => d.addEventListener('click', () => setImg(+d.dataset.qvDot)));

  const selects = [...modal.querySelectorAll('[data-qv-select]')];
  const clearBtn = modal.querySelector('[data-qv-clear]');
  const priceEl = modal.querySelector('[data-qv-price]');
  const skuEl = modal.querySelector('[data-qv-sku]');
  let activeVariant = null;

  const updateVariant = () => {
    const chosen = selects.map((s) => s.value);
    clearBtn?.classList.toggle('is-hidden', !chosen.some(Boolean));
    activeVariant = selects.length && chosen.every(Boolean)
      ? (p.variants || []).find((v) => v.options.every((val, idx) => val === chosen[idx])) || null
      : null;
    if (activeVariant) {
      priceEl.innerHTML = priceHtml({
        min: activeVariant.price, max: activeVariant.price,
        cmp: activeVariant.compare_at_price,
        sale: !!(activeVariant.compare_at_price && activeVariant.compare_at_price > activeVariant.price),
      });
      if (skuEl && activeVariant.sku) skuEl.textContent = activeVariant.sku;
      if (activeVariant.image) {
        const idx = images.findIndex((im) => im.src === activeVariant.image);
        if (idx >= 0) setImg(idx); else imgEl.src = activeVariant.image;
      }
    } else {
      priceEl.innerHTML = priceHtml(defaultPrice);
      if (skuEl && p.sku) skuEl.textContent = p.sku;
    }
  };
  selects.forEach((s) => s.addEventListener('change', updateVariant));
  clearBtn?.addEventListener('click', () => { selects.forEach((s) => { s.value = ''; }); updateVariant(); setImg(0); });

  const qtyEl = modal.querySelector('#qv-qty');
  modal.querySelector('[data-qv-minus]').addEventListener('click', () => { qtyEl.value = Math.max(1, (+qtyEl.value || 1) - 1); });
  modal.querySelector('[data-qv-plus]').addEventListener('click', () => { qtyEl.value = (+qtyEl.value || 1) + 1; });

  modal.querySelector('[data-qv-add]').addEventListener('click', () => {
    if (p.options?.length && !activeVariant) {
      toast('Please select product options before adding.');
      selects.find((s) => !s.value)?.focus();
      return;
    }
    cart.add({
      handle: p.handle,
      variantId: activeVariant ? activeVariant.id : null,
      title: p.title,
      variantTitle: activeVariant ? activeVariant.title : '',
      price: activeVariant ? activeVariant.price : p.price_min,
      image: (activeVariant && activeVariant.image) || images[0].thumb || images[0].src,
      qty: Math.max(1, +qtyEl.value || 1),
    });
    close();
    toast(`“${esc(p.title)}” has been added to your cart. <a href="/cart/">View cart</a>`);
  });
}

export function bindCardActions() {
  document.addEventListener('click', async (e) => {
    const qv = e.target.closest('[data-quick-view]');
    if (qv) {
      e.preventDefault();
      openQuickView(qv.dataset.quickView);
      return;
    }
    const btn = e.target.closest('[data-card-add]');
    if (!btn) return;
    e.preventDefault();
    const p = (await getProductIndex()).find((x) => x.h === btn.dataset.cardAdd);
    if (!p) return;
    if (p.var) { location.href = `/product/${p.h}/`; return; }
    cart.add({ handle: p.h, variantId: null, title: p.t, variantTitle: '', price: p.min, image: p.img, qty: 1 });
    toast(`“${esc(p.t)}” has been added to your cart. <a href="/cart/">View cart</a>`);
  });
}
