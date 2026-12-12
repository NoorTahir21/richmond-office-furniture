// Delegated product-card actions. Variable products go to the product page to choose options (as on the original);
// simple products are added to the localStorage demo cart.
import { getProductIndex, esc } from '../lib/data.js';
import { cart } from '../store/cart.js';

function toast(msg) {
  document.querySelector('.toast')?.remove();
  document.body.insertAdjacentHTML('beforeend', `<div class="toast" role="status">${msg}</div>`);
  setTimeout(() => document.querySelector('.toast')?.remove(), 3000);
}

export function bindCardActions() {
  document.addEventListener('click', async (e) => {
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
