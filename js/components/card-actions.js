// Delegated product-card actions: Quick Add to cart + Quick View modal popup.
import { getProductIndex, getProduct, esc, html, priceHtml, variantPriceHtml } from '../lib/data.js';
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
  const cats = p.categories || [];
  const optionsHtml = p.options?.length ? html`<div class="product-variations">
    <button type="button" class="variations-clear is-hidden" data-qv-clear>Clear</button>
    ${p.options.map((opt, idx) => html`<div class="variation-row">
      <label for="qv-opt-${idx}">${esc(opt.name)}</label>
      <select id="qv-opt-${idx}" data-qv-select="${idx}">
        <option value="">Choose an option</option>
        ${opt.values.map((v) => `<option value="${esc(v)}"${v === p.default_options?.[idx] ? ' selected' : ''}>${esc(v)}</option>`)}
      </select>
    </div>`)}
  </div>` : '';

  document.querySelector('.qv-overlay')?.remove();
  document.body.insertAdjacentHTML('beforeend', html`<div class="qv-overlay" role="dialog" aria-modal="true" aria-label="${esc(p.title)}">
    <button type="button" class="qv-close" data-qv-close aria-label="Close">${icon('close')}</button>
    <div class="qv-dialog">
      <div class="qv-grid">
        <div class="qv-gallery">
          ${p.on_sale ? '<div class="badge-container"><div class="badge"><span class="badge-inner on-sale">Sale!</span></div></div>' : ''}
          <img id="qv-img" src="${images[0].src}" alt="${esc(images[0].alt || p.title)}">
          ${images.length > 1 ? html`
            <button type="button" class="qv-arrow qv-arrow--prev" data-qv-prev aria-label="Previous image">${icon('slider-prev')}</button>
            <button type="button" class="qv-arrow qv-arrow--next" data-qv-next aria-label="Next image">${icon('slider-next')}</button>
            <div class="qv-dots">${images.map((_, i) => `<button type="button" class="qv-dot${i === 0 ? ' is-active' : ''}" data-qv-dot="${i}" aria-label="Image ${i + 1}"></button>`)}</div>
          ` : ''}
        </div>
        <div class="qv-info">
          <h2 class="product-info__title"><a href="/product/${p.handle}/">${esc(p.title)}</a></h2>
          <div class="is-divider"></div>
          <div class="product-info__price">${priceHtml({ min: p.price_min, max: p.price_max, cmp: p.compare_at_price, sale: p.on_sale })}</div>
          ${p.short_description ? `<div class="product-info__short">${p.short_description}</div>` : ''}
          ${optionsHtml}
          <div class="variant-desc" data-qv-variant-desc></div>
          <div class="variant-price is-hidden" data-qv-variant-price></div>
          <div class="product-actions">
            <div class="qty-control">
              <button type="button" class="qty-btn" data-qv-minus aria-label="Decrease quantity">-</button>
              <input type="number" id="qv-qty" value="1" min="1" step="1" aria-label="Quantity">
              <button type="button" class="qty-btn" data-qv-plus aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="button" data-qv-add>Add to cart</button>
          </div>
          <div class="product-meta">
            ${p.sku ? `<div><span>SKU:</span> <span data-qv-sku>${esc(p.sku)}</span></div>` : ''}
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
  const variantPriceEl = modal.querySelector('[data-qv-variant-price]');
  const skuEl = modal.querySelector('[data-qv-sku]');
  const variantDescEl = modal.querySelector('[data-qv-variant-desc]');
  let activeVariant = null;

  const updateVariant = () => {
    const chosen = selects.map((s) => s.value);
    clearBtn?.classList.toggle('is-hidden', !chosen.some(Boolean));
    activeVariant = selects.length && chosen.every(Boolean)
      ? (p.variants || []).find((v) => v.options.every((val, idx) => val === chosen[idx])) || null
      : null;
    variantPriceEl.classList.toggle('is-hidden', !activeVariant);
    variantDescEl.innerHTML = activeVariant?.description || '';
    if (activeVariant) {
      variantPriceEl.innerHTML = variantPriceHtml(p, activeVariant);
      if (skuEl && activeVariant.sku) skuEl.textContent = activeVariant.sku;
      if (activeVariant.image) {
        const idx = images.findIndex((im) => im.src === activeVariant.image);
        if (idx >= 0) setImg(idx); else imgEl.src = activeVariant.image;
      }
    } else if (skuEl && p.sku) {
      skuEl.textContent = p.sku;
    }
  };
  selects.forEach((s) => s.addEventListener('change', updateVariant));
  updateVariant();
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
    document.dispatchEvent(new CustomEvent('cart:open'));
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
    document.dispatchEvent(new CustomEvent('cart:open'));
  });
}
