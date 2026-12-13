// Cart template: /cart/ (localStorage demo cart; checkout is out of scope).
import { esc, html, money } from '../lib/data.js';
import { cart } from '../store/cart.js';
import { icon } from '../components/icons.js';

const CART_STEPS = `<nav class="cart-steps" aria-label="Checkout steps">
  <span class="cart-step is-active">Shopping Cart</span>
  <span class="cart-step__sep">${icon('angle-right')}</span>
  <span class="cart-step">Checkout Details</span>
  <span class="cart-step__sep">${icon('angle-right')}</span>
  <span class="cart-step">Order Complete</span>
</nav>`;

export default function cartPage(main) {
  document.title = 'Cart - Richmond Office Furniture';

  const render = () => {
    const items = cart.items();
    if (!items.length) {
      main.innerHTML = html`<section class="section cart-page">
        <div class="container text-center">
          ${CART_STEPS}
          <p class="cart-empty-msg">Your cart is currently empty.</p>
          <a class="button" href="/shop/">Return to shop</a>
        </div>
      </section>`;
      return;
    }

    const total = cart.total();
    main.innerHTML = html`<section class="section cart-page">
      <div class="container">
        ${CART_STEPS}
        <div class="cart-layout">
          <div class="cart-table-wrap">
            <table class="shop-table">
              <thead>
                <tr><th></th><th>Product</th><th>Price</th><th>Quantity</th><th>Subtotal</th><th></th></tr>
              </thead>
              <tbody>
                ${items.map((it, i) => html`<tr>
                  <td class="shop-table__img"><img src="${it.image || ''}" alt="${esc(it.title)}" width="70" height="70"></td>
                  <td>
                    <a href="/product/${it.handle}/"><strong>${esc(it.title)}</strong></a>
                    ${it.variantTitle ? `<div class="cart-variant">${esc(it.variantTitle)}</div>` : ''}
                  </td>
                  <td>${money(it.price || 0)}</td>
                  <td>
                    <div class="qty-control qty-control--sm">
                      <button type="button" class="qty-btn" data-c-minus="${i}" aria-label="Decrease quantity">${icon('minus')}</button>
                      <input type="number" value="${it.qty}" min="1" data-c-qty="${i}" aria-label="Quantity">
                      <button type="button" class="qty-btn" data-c-plus="${i}" aria-label="Increase quantity">${icon('plus')}</button>
                    </div>
                  </td>
                  <td><strong>${money((it.price || 0) * it.qty)}</strong></td>
                  <td><button type="button" class="remove-item" data-c-del="${i}" aria-label="Remove item">${icon('close')}</button></td>
                </tr>`)}
              </tbody>
            </table>
            <div class="cart-actions-bar">
              <a class="button is-outline" href="/shop/">Continue shopping</a>
              <button type="button" class="button is-outline" data-c-clear>Clear cart</button>
            </div>
          </div>

          <aside class="cart-totals">
            <h2>Cart totals</h2>
            <div class="cart-totals__row"><span>Subtotal</span><strong>${money(total)}</strong></div>
            <div class="cart-totals__row"><span>Shipping</span><span>Calculated at checkout</span></div>
            <div class="cart-totals__row cart-totals__row--total"><span>Total</span><strong>${money(total)}</strong></div>
            <button type="button" class="button cart-checkout-btn" data-demo-checkout>Proceed to checkout</button>
            <div class="cart-demo-note is-hidden" data-checkout-note role="status">
              Demo only: checkout and payment processing are not connected in this frontend recreation.
            </div>
          </aside>
        </div>
      </div>
    </section>`;

    main.querySelectorAll('[data-c-minus]').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.cMinus; cart.setQty(i, items[i].qty - 1); render(); }));
    main.querySelectorAll('[data-c-plus]').forEach((b) => b.addEventListener('click', () => { const i = +b.dataset.cPlus; cart.setQty(i, items[i].qty + 1); render(); }));
    main.querySelectorAll('[data-c-qty]').forEach((inp) => inp.addEventListener('change', () => { cart.setQty(+inp.dataset.cQty, +inp.value || 1); render(); }));
    main.querySelectorAll('[data-c-del]').forEach((b) => b.addEventListener('click', () => { cart.remove(+b.dataset.cDel); render(); }));
    main.querySelector('[data-c-clear]')?.addEventListener('click', () => { cart.clear(); render(); });
    main.querySelector('[data-demo-checkout]')?.addEventListener('click', () => {
      main.querySelector('[data-checkout-note]')?.classList.remove('is-hidden');
    });
  };
  render();
}
