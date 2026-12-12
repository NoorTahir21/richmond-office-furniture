// Wishlist template: /wishlist/ (localStorage demo).
import { esc, html, money } from '../lib/data.js';
import { wishlist, cart } from '../store/cart.js';
import { icon } from '../components/icons.js';

export default function wishlistPage(main) {
  document.title = 'Wishlist - Richmond Office Furniture';

  const render = () => {
    const items = wishlist.items();
    if (!items.length) {
      main.innerHTML = html`<section class="section wishlist-page">
        <div class="container text-center" style="padding:40px 15px 60px">
          <h1>Wishlist</h1>
          <p class="woocommerce-info" style="max-width:600px;margin:20px auto">No products added to the wishlist.</p>
          <a class="button" href="/shop/">Browse products</a>
        </div>
      </section>`;
      return;
    }

    main.innerHTML = html`<section class="section wishlist-page">
      <div class="container">
        <h1>My Wishlist</h1>
        <table class="shop-table">
          <thead><tr><th></th><th>Product name</th><th>Unit price</th><th></th><th></th></tr></thead>
          <tbody>
            ${items.map((it, i) => html`<tr>
              <td class="shop-table__img"><img src="${it.image || ''}" alt="${esc(it.title)}" width="70" height="70"></td>
              <td><a href="/product/${it.handle}/"><strong>${esc(it.title)}</strong></a></td>
              <td>${it.price != null ? money(it.price) : '—'}</td>
              <td><button type="button" class="button is-small" data-w-cart="${i}">Add to cart</button></td>
              <td><button type="button" class="remove-item" data-w-del="${i}" aria-label="Remove">${icon('close')}</button></td>
            </tr>`)}
          </tbody>
        </table>
      </div>
    </section>`;

    main.querySelectorAll('[data-w-cart]').forEach((b) => b.addEventListener('click', () => {
      const it = items[+b.dataset.wCart];
      if (!it) return;
      cart.add({ ...it, qty: 1 });
      b.textContent = 'Added!';
      setTimeout(() => { b.textContent = 'Add to cart'; }, 1500);
    }));
    main.querySelectorAll('[data-w-del]').forEach((b) => b.addEventListener('click', () => {
      wishlist.remove(+b.dataset.wDel);
      render();
    }));
  };
  render();
}
