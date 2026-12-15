// Product detail template: /product/<handle>/
// Shopify: templates/product.json -> main-product + related-products sections.
import { getProduct, getProductIndex, esc, html, priceHtml, variantPriceHtml, applySeo } from '../lib/data.js';
import { breadcrumbs } from '../components/breadcrumbs.js';
import { productCard } from '../components/product-card.js';
import { sliderShell, initSlider } from '../components/slider.js';
import { icon } from '../components/icons.js';
import { cart, quote, wishlist } from '../store/cart.js';
import notFound from './not-found.js';

function toast(msg) {
  document.querySelector('.toast')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div class="toast" role="status">${msg}</div>`);
  setTimeout(() => document.querySelector('.toast')?.remove(), 3200);
}

function setMeta(text) {
  if (!text) return;
  let el = document.querySelector('meta[name="description"]');
  if (!el) { el = document.createElement('meta'); el.name = 'description'; document.head.append(el); }
  el.content = text;
}

export default async function product(main) {
  const m = location.pathname.match(/^\/product\/([^/]+)\/$/);
  const handle = m && m[1];
  if (!handle) return notFound(main);

  let p;
  try { p = await getProduct(handle); } catch { return notFound(main); }

  const images = p.images?.length ? p.images : [{ src: '/assets/images/site/richmond-logo.webp', thumb: '/assets/images/site/richmond-logo.webp', alt: p.title }];
  applySeo({
    title: p.seo?.title || `${p.title} - Richmond Office Furniture`,
    description: p.seo?.description,
    image: images[0].src,
    type: 'product',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: p.title,
      sku: p.sku || undefined,
      image: images.map((im) => `https://richmondofficefurniture.com.au${im.src}`),
      brand: p.vendor ? { '@type': 'Brand', name: p.vendor } : undefined,
      offers: p.price_min != null ? { '@type': 'Offer', priceCurrency: 'AUD', price: p.price_min, availability: 'https://schema.org/InStock' } : undefined,
    },
  });
  const cats = p.categories || [];
  const sortedCats = [...cats].sort((a, b) => a.url.split('/').length - b.url.split('/').length);
  const crumbItems = sortedCats.length > 2 ? [sortedCats[0], sortedCats[sortedCats.length - 1]] : (sortedCats.length ? sortedCats : [{ title: 'Shop', url: '/shop/' }]);
  const crumbHtml = `<nav class="breadcrumbs product-breadcrumbs" aria-label="Breadcrumb">${[{ title: 'Home', url: '/' }, ...crumbItems].map((it, i, arr) =>
    `${i ? '<span class="divider">/</span>' : ''}<a href="${it.url}">${esc(it.title)}</a>`
  ).join(' ')}</nav>`;

  const inWish = wishlist.items().some((w) => w.handle === p.handle);

  const optionsHtml = p.options?.length ? html`<div class="product-variations">
    <button type="button" class="variations-clear" data-clear-vars>Clear</button>
    ${p.options.map((opt, idx) => html`<div class="variation-row">
      <label for="var-opt-${idx}">${esc(opt.name)}</label>
      <select id="var-opt-${idx}" data-var-select="${idx}">
        <option value="">Choose an option</option>
        ${opt.values.map((v) => `<option value="${esc(v)}"${v === p.default_options?.[idx] ? ' selected' : ''}>${esc(v)}</option>`)}
      </select>
    </div>`)}
  </div>` : '';

  const docsHtml = p.metafields?.assembly_docs?.length
    ? `<ul class="assembly-docs">${p.metafields.assembly_docs.map((d) => `<li><a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.title || 'Download Document')}</a></li>`).join('')}</ul>`
    : '<p>No assembly documents are attached to this product.</p>';

  const shareUrl = encodeURIComponent(location.href);
  const shareTitle = encodeURIComponent(p.title);

  main.innerHTML = html`<section class="section product-page">
    <div class="container">
      <div class="product-row">
        <div class="product-gallery">
          <div class="product-gallery__main">
            ${p.on_sale ? '<div class="badge-container"><div class="badge"><span class="badge-inner on-sale">Sale!</span></div></div>' : ''}
            <img id="product-main-img" src="${images[0].src}" alt="${esc(images[0].alt || p.title)}" fetchpriority="high">
            <button type="button" class="product-gallery__zoom" data-zoom-img aria-label="Enlarge image">${icon('expand')}</button>
          </div>
          ${images.length > 1 ? html`<div class="product-gallery__thumbs-wrap">
            ${images.length > 4 ? `<button type="button" class="thumbs-arrow thumbs-arrow--prev" data-thumbs-prev aria-label="Previous thumbnails">${icon('slider-prev')}</button>` : ''}
            <div class="product-gallery__thumbs-viewport">
              <div class="product-gallery__thumbs" data-thumbs-track>
                ${images.map((im, i) => `<button type="button" class="product-thumb${i === 0 ? ' is-active' : ''}" data-thumb="${i}" aria-label="View image ${i + 1}"><img src="${im.thumb || im.src}" alt="${esc(im.alt || p.title)}" width="120" height="120" loading="lazy"></button>`)}
              </div>
            </div>
            ${images.length > 4 ? `<button type="button" class="thumbs-arrow thumbs-arrow--next" data-thumbs-next aria-label="Next thumbnails">${icon('slider-next')}</button>` : ''}
          </div>` : ''}
        </div>

        <div class="product-info">
          ${crumbHtml}
          <h1 class="product-info__title">${esc(p.title)}</h1>
          <div class="is-divider"></div>
          <div class="product-info__price">${priceHtml({ min: p.price_min, max: p.price_max, cmp: p.compare_at_price, sale: p.on_sale })}</div>
          ${p.short_description ? `<div class="product-info__short">${p.short_description}</div>` : ''}
          ${optionsHtml}
          <div class="variant-desc" data-variant-desc></div>
          <div class="variant-price is-hidden" data-variant-price></div>
          <div class="product-actions">
            <div class="qty-control">
              <button type="button" class="qty-btn" data-qty-minus aria-label="Decrease quantity">-</button>
              <input type="number" id="product-qty" value="1" min="1" step="1" aria-label="Quantity">
              <button type="button" class="qty-btn" data-qty-plus aria-label="Increase quantity">+</button>
            </div>
            <button type="button" class="button product-add-cart" data-add-cart>Add to cart</button>
            <button type="button" class="button product-add-quote" data-add-quote>Get a quote</button>
          </div>

          <div class="express-pay-demo" aria-label="Express checkout demo">
            <div class="express-pay-demo__row">
              <button type="button" class="express-btn express-btn--apple" data-demo-pay><img src="/assets/images/site/payment/btn-apple-pay.svg" alt="Apple Pay" width="57" height="23"></button>
              <button type="button" class="express-btn express-btn--gpay" data-demo-pay><img src="/assets/images/site/payment/btn-google-pay.svg" alt="Google Pay" width="50" height="21"></button>
            </div>
            <button type="button" class="express-btn express-btn--link" data-demo-pay>Pay securely with <img src="/assets/images/site/payment/btn-link.svg" alt="Link" width="60" height="20"></button>
            <p class="express-pay-demo__note" data-pay-in-4>${p.price_min != null ? `Pay in 4 interest-free payments of <span data-pay-amount>$${(p.price_min / 4).toFixed(2)}</span> with <img src="/assets/images/site/payment/btn-paypal.svg" alt="PayPal" width="47" height="15">. <a href="#pay-in-4" data-demo-pay>Learn more</a>` : ''}</p>
            <button type="button" class="express-btn express-btn--paypal" data-demo-pay>Pay with <img src="/assets/images/site/payment/btn-paypal.svg" alt="PayPal" width="73" height="23"></button>
          </div>

          <div class="product-meta">
            ${p.sku ? `<div><span>SKU:</span> <span data-sku>${esc(p.sku)}</span></div>` : ''}
            ${cats.length ? `<div><span>Categories:</span> ${cats.map((c) => `<a href="${c.url}">${esc(c.title)}</a>`).join(', ')}</div>` : ''}
            ${p.vendor ? `<div><span>Brand:</span> ${p.vendor_handle ? `<a href="/brand/${esc(p.vendor_handle)}/">${esc(p.vendor)}</a>` : esc(p.vendor)}</div>` : ''}
          </div>

          <div class="product-share" aria-label="Share product">
            <a class="share-whatsapp" href="https://wa.me/?text=${shareTitle}%20${shareUrl}" target="_blank" rel="noopener" aria-label="Share on WhatsApp">${icon('whatsapp')}</a>
            <a href="https://www.facebook.com/sharer.php?u=${shareUrl}" target="_blank" rel="noopener" aria-label="Share on Facebook">${icon('facebook')}</a>
            <a href="https://twitter.com/share?url=${shareUrl}&text=${shareTitle}" target="_blank" rel="noopener" aria-label="Share on Twitter">${icon('twitter')}</a>
            <a href="mailto:?subject=${shareTitle}&body=${shareUrl}" aria-label="Email product">${icon('envelope')}</a>
            <a href="https://pinterest.com/pin/create/button/?url=${shareUrl}" target="_blank" rel="noopener" aria-label="Pin on Pinterest">${icon('pinterest')}</a>
            <a href="https://www.linkedin.com/shareArticle?mini=true&url=${shareUrl}&title=${shareTitle}" target="_blank" rel="noopener" aria-label="Share on LinkedIn">${icon('linkedin')}</a>
          </div>
        </div>
      </div>

      <div class="product-tabs">
        <div class="product-tabs__nav" role="tablist">
          <button type="button" class="product-tab is-active" role="tab" aria-selected="true" data-tab="desc">Description</button>
          <button type="button" class="product-tab" role="tab" aria-selected="false" data-tab="docs">Assembly &amp; Document</button>
          <button type="button" class="product-tab" role="tab" aria-selected="false" data-tab="reviews">Reviews (0)</button>
        </div>
        <div class="product-tabs__panels">
          <div class="product-panel is-active" data-panel="desc">${p.body_html || '<p>No description available.</p>'}</div>
          <div class="product-panel" data-panel="docs">${docsHtml}</div>
          <div class="product-panel" data-panel="reviews"><p>There are no reviews yet.</p></div>
        </div>
      </div>

      <div class="related-products" id="related-products"></div>
    </div>
  </section>`;

  bindProduct(main, p, images);
  loadRelated(main.querySelector('#related-products'), p);
}

function bindProduct(main, p, images) {
  const mainImg = main.querySelector('#product-main-img');
  const thumbs = [...main.querySelectorAll('[data-thumb]')];
  const track = main.querySelector('[data-thumbs-track]');
  let thumbOffset = 0;
  const slideThumbs = (delta) => {
    if (!track || thumbs.length <= 4) return;
    thumbOffset = Math.max(0, Math.min(thumbs.length - 4, thumbOffset + delta));
    track.style.transform = `translateX(calc(-${thumbOffset} * (25% + 2.5px)))`;
  };
  main.querySelector('[data-thumbs-prev]')?.addEventListener('click', () => slideThumbs(-1));
  main.querySelector('[data-thumbs-next]')?.addEventListener('click', () => slideThumbs(1));

  const setImage = (src, idx = -1) => {
    if (src) mainImg.src = src;
    thumbs.forEach((b, i) => b.classList.toggle('is-active', i === idx));
    if (idx >= 0) {
      if (idx < thumbOffset) { thumbOffset = idx; slideThumbs(0); }
      else if (idx >= thumbOffset + 4) { thumbOffset = idx - 3; slideThumbs(0); }
    }
  };
  thumbs.forEach((b) => b.addEventListener('click', () => {
    const i = +b.dataset.thumb;
    setImage(images[i]?.src, i);
  }));

  // Lightbox zoom
  main.querySelector('[data-zoom-img]')?.addEventListener('click', () => {
    const modal = document.createElement('div');
    modal.className = 'lightbox';
    modal.innerHTML = `<button type="button" class="lightbox__close" aria-label="Close">${icon('lightbox-close')}</button><img src="${mainImg.src}" alt="${esc(p.title)}">`;
    modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('.lightbox__close')) modal.remove(); });
    document.body.append(modal);
  });

  // Variations
  const selects = [...main.querySelectorAll('[data-var-select]')];
  const clearBtn = main.querySelector('[data-clear-vars]');
  const variantPriceEl = main.querySelector('[data-variant-price]');
  const variantDescEl = main.querySelector('[data-variant-desc]');
  const payIn4El = main.querySelector('[data-pay-amount]');
  const skuEl = main.querySelector('[data-sku]');
  let activeVariant = null;

  const updateVariant = () => {
    const chosen = selects.map((s) => s.value);
    const anyChosen = chosen.some(Boolean);
    clearBtn?.classList.toggle('is-hidden', !anyChosen);
    if (selects.length && chosen.every(Boolean)) {
      activeVariant = (p.variants || []).find((v) => v.options.every((val, idx) => val === chosen[idx])) || null;
    } else {
      activeVariant = null;
    }
    variantPriceEl.classList.toggle('is-hidden', !activeVariant);
    variantDescEl.innerHTML = activeVariant?.description || '';
    if (payIn4El) payIn4El.textContent = `$${((activeVariant?.price ?? p.price_min) / 4).toFixed(2)}`;
    if (activeVariant) {
      variantPriceEl.innerHTML = variantPriceHtml(p, activeVariant);
      if (skuEl && activeVariant.sku) skuEl.textContent = activeVariant.sku;
      if (activeVariant.image) {
        const idx = images.findIndex((im) => im.src === activeVariant.image);
        setImage(activeVariant.image, idx);
      }
    } else if (skuEl && p.sku) {
      skuEl.textContent = p.sku;
    }
  };
  selects.forEach((s) => s.addEventListener('change', updateVariant));
  if (selects.length) updateVariant();
  clearBtn?.addEventListener('click', () => {
    selects.forEach((s) => { s.value = ''; });
    updateVariant();
    setImage(images[0].src, 0);
  });

  // Quantity
  const qtyInput = main.querySelector('#product-qty');
  main.querySelector('[data-qty-minus]').addEventListener('click', () => { qtyInput.value = Math.max(1, (+qtyInput.value || 1) - 1); });
  main.querySelector('[data-qty-plus]').addEventListener('click', () => { qtyInput.value = (+qtyInput.value || 1) + 1; });

  const buildItem = () => {
    if (p.options?.length && !activeVariant) {
      toast('Please select product options before adding.');
      selects.find((s) => !s.value)?.focus();
      return null;
    }
    return {
      handle: p.handle,
      variantId: activeVariant ? activeVariant.id : null,
      title: p.title,
      variantTitle: activeVariant ? activeVariant.title : '',
      price: activeVariant ? activeVariant.price : p.price_min,
      image: (activeVariant && activeVariant.image) || images[0].thumb || images[0].src,
      qty: Math.max(1, +qtyInput.value || 1),
    };
  };

  main.querySelector('[data-add-cart]').addEventListener('click', () => {
    const item = buildItem();
    if (!item) return;
    cart.add(item);
    document.dispatchEvent(new CustomEvent('cart:open'));
  });

  main.querySelector('[data-add-quote]').addEventListener('click', () => {
    const item = buildItem();
    if (!item) return;
    quote.add(item);
    toast(`“${esc(p.title)}” added to your quote list. <a href="/request-a-quote/">View quote list</a>`);
  });

  const wishBtn = main.querySelector('[data-toggle-wish]');
  wishBtn?.addEventListener('click', () => {
    const existing = wishlist.items().findIndex((w) => w.handle === p.handle);
    if (existing >= 0) {
      wishlist.remove(existing);
      wishBtn.classList.remove('is-active');
      toast('Removed from wishlist.');
    } else {
      wishlist.add({ handle: p.handle, variantId: null, title: p.title, variantTitle: '', price: p.price_min, image: images[0].thumb || images[0].src, qty: 1 });
      wishBtn.classList.add('is-active');
      toast(`Added to wishlist. <a href="/wishlist/">View wishlist</a>`);
    }
  });

  main.querySelectorAll('[data-demo-pay]').forEach((b) => b.addEventListener('click', () => {
    toast('Demo only: express checkout is not connected to a payment processor.');
  }));

  // Tabs
  const tabs = [...main.querySelectorAll('[data-tab]')];
  const panels = [...main.querySelectorAll('[data-panel]')];
  tabs.forEach((t) => t.addEventListener('click', () => {
    const key = t.dataset.tab;
    tabs.forEach((x) => { const on = x === t; x.classList.toggle('is-active', on); x.setAttribute('aria-selected', on); });
    panels.forEach((x) => x.classList.toggle('is-active', x.dataset.panel === key));
  }));
}

async function loadRelated(el, p) {
  if (!el) return;
  const idx = await getProductIndex();
  const cols = new Set(p.collections || []);
  const rel = idx.filter((x) => x.h !== p.handle && x.c.some((c) => cols.has(c))).slice(0, 8);
  if (!rel.length) return;
  el.innerHTML = `<h3 class="related-products__heading">Related products</h3>${sliderShell('slider--related')}`;
  initSlider(el, rel.map((x) => productCard(x)), { cols: { 0: 2, 550: 3, 850: 4 } });
}
