// Product card (Flatsome .product-small box). Shopify: snippets/product-card.liquid.
import { esc, html, priceHtml } from '../lib/data.js';
import { icon } from './icons.js';

export function productCard(p, { cls = '' } = {}) {
  const url = `/product/${p.h}/`;
  return html`<div class="product-small col ${cls}">
    <div class="col-inner product-card">
      ${p.sale ? '<div class="badge-container"><div class="badge"><span class="badge-inner on-sale">Sale!</span></div></div>' : ''}
      <div class="box-image">
        <a href="${url}" aria-label="${esc(p.t)}">
          <img src="${p.img || ''}" alt="${esc(p.t)}" width="300" height="300" loading="lazy">
          ${p.img2 ? `<img class="back-image" src="${p.img2}" alt="" width="300" height="300" loading="lazy">` : ''}
        </a>
        <button type="button" class="card-cart" data-card-add="${p.h}" aria-label="${p.var ? `Select options for ${esc(p.t)}` : `Add ${esc(p.t)} to cart`}">${icon('cart')}</button>
        <a class="quick-view" href="${url}" data-quick-view="${p.h}">Quick View</a>
      </div>
      <div class="box-text">
        <p class="product-title"><a href="${url}">${esc(p.t)}</a></p>
        <span class="price">${priceHtml(p)}</span>
      </div>
    </div>
  </div>`;
}
