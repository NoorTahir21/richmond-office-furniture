// SEO Landing Page template: /office-chairs-melbourne/, /reception-desks-melbourne/,
// /commercial-office-furniture-melbourne/, /office-furniture-melbourne/, /pricing-guide/
import { getPage, html } from '../lib/data.js';
import { icon } from '../components/icons.js';
import notFound from './not-found.js';

export default async function pageLanding(main) {
  const handle = location.pathname.replace(/^\/|\/$/g, '');
  let data;
  try { data = await getPage(handle); } catch { return notFound(main); }

  document.title = data.seo_title || 'Richmond Office Furniture';
  if (data.seo_description) {
    let el = document.querySelector('meta[name="description"]');
    if (!el) { el = document.createElement('meta'); el.name = 'description'; document.head.append(el); }
    el.content = data.seo_description;
  }

  main.innerHTML = html`<div class="landing-page">${data.body_html}</div>`;

  // Wire Flatsome accordion toggles in landing pages
  main.querySelectorAll('.accordion-title').forEach((a) => {
    const toggleBtn = a.querySelector('.toggle');
    if (toggleBtn && !toggleBtn.querySelector('svg')) toggleBtn.innerHTML = icon('angle-down');
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const item = a.closest('.accordion-item');
      const open = item.classList.toggle('active');
      item.classList.toggle('is-open', open);
      a.setAttribute('aria-expanded', open);
    });
  });
}
