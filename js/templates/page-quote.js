// Request a Quote template: /request-a-quote/
// Shows any products added to the quote list (localStorage demo) + the quote request form.
import { esc, html, money, applySeo } from '../lib/data.js';
import { quote } from '../store/cart.js';
import { icon } from '../components/icons.js';

export default function pageQuote(main) {
  applySeo({
    title: 'Get a Quote | Richmond Office Furniture',
    description: 'Request a free quote for bulk office furniture orders at Richmond Office Furniture. Get custom pricing for desks, chairs, storage, and more.',
  });
  const render = () => {
    const items = quote.items();
    const listHtml = items.length ? html`<div class="quote-items">
      <h2>Your Quote List</h2>
      <table class="shop-table">
        <thead><tr><th></th><th>Product</th><th>Price</th><th>Quantity</th><th></th></tr></thead>
        <tbody>
          ${items.map((it, i) => html`<tr>
            <td class="shop-table__img"><img src="${it.image || ''}" alt="${esc(it.title)}" width="60" height="60"></td>
            <td><a href="/product/${it.handle}/">${esc(it.title)}</a>${it.variantTitle ? ` — <small>${esc(it.variantTitle)}</small>` : ''}</td>
            <td>${it.price != null ? money(it.price) : 'POA'}</td>
            <td><input type="number" class="quote-qty" data-q-qty="${i}" value="${it.qty}" min="1" aria-label="Quantity"></td>
            <td><button type="button" class="remove-item" data-q-del="${i}" aria-label="Remove">${icon('close')}</button></td>
          </tr>`)}
        </tbody>
      </table>
    </div>` : '';

    main.innerHTML = html`<section class="section quote-page">
      <div class="container quote-container">
        ${listHtml}
        <form class="quote-form" data-validate>
          <div class="gfield">
            <label for="q-name">Your name <span class="req">*</span></label>
            <input id="q-name" type="text" name="name" required>
          </div>
          <div class="gfield">
            <label for="q-email">Your email <span class="req">*</span></label>
            <input id="q-email" type="email" name="email" required>
          </div>
          <div class="gfield">
            <label for="q-postcode">Post code <span class="req">*</span></label>
            <input id="q-postcode" type="text" name="postcode" required>
          </div>
          <div class="gfield">
            <label for="q-subject">Subject <span class="req">*</span></label>
            <input id="q-subject" type="text" name="subject" required>
          </div>
          <div class="gfield">
            <label for="q-message">Your message (optional)</label>
            <textarea id="q-message" name="message" rows="6"></textarea>
          </div>
          <div class="gfield">
            <label>CAPTCHA</label>
            <div class="recaptcha-placeholder"><label class="recaptcha-box"><input type="checkbox" disabled> <span>I'm not a robot</span><small>reCAPTCHA (demo)</small></label></div>
          </div>
          <button type="submit" class="button">Submit</button>
        </form>
      </div>
    </section>`;

    main.querySelectorAll('[data-q-qty]').forEach((el) => el.addEventListener('change', () => { quote.setQty(+el.dataset.qQty, +el.value || 1); render(); }));
    main.querySelectorAll('[data-q-del]').forEach((el) => el.addEventListener('click', () => { quote.remove(+el.dataset.qDel); render(); }));
  };
  render();
}
