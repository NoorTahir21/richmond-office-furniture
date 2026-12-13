// FAQ template: /faq/
// Shopify: templates/page.faq.json -> banner + faq-groups sections.
import { getPage, esc, html, applySeo } from '../lib/data.js';
import { icon } from '../components/icons.js';

export default async function pageFaq(main) {
  applySeo({
    title: 'FAQs | Richmond Office Furniture',
    description: 'Find answers to common questions about Richmond Office Furniture, including delivery, warranties, returns, and product care. Get quick support here.',
  });
  const data = await getPage('faq');
  const groups = (data.groups || []).filter((g) => g.title !== 'Get a Quote');

  main.innerHTML = html`
    <div class="page-banner">
      <div class="page-banner__bg"><img src="/assets/images/site/banner-faq.jpg" alt="" fetchpriority="high"></div>
      <div class="page-banner__overlay"></div>
      <div class="container page-banner__inner"><h1 class="faq-banner-title">FAQs</h1></div>
    </div>

    <div class="faq-jump-nav">
      <div class="container faq-jump-nav__row">
        ${groups.map((g) => `<a href="#${esc(g.id)}" class="button is-small">${esc(g.title)}</a>`)}
      </div>
    </div>

    ${groups.map((g, gi) => html`<section id="${esc(g.id)}" class="section faq-section${gi % 2 ? ' faq-section--alt' : ''}">
      <div class="container faq-container">
        <h3 class="faq-group-title">${esc(g.title)}</h3>
        <div class="accordion">
          ${g.items.map((it) => html`<div class="accordion-item">
            <button type="button" class="accordion-title" aria-expanded="false">
              <span>${esc(it.q)}</span>
              ${icon('angle-down')}
            </button>
            <div class="accordion-inner">${it.a}</div>
          </div>`)}
        </div>
      </div>
    </section>`)}`;

  main.querySelectorAll('.accordion-title').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.accordion-item');
      const open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open);
    });
  });
}
