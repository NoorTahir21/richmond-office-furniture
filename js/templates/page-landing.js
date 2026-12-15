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

  // The page content carries the original icon-font markup (<i class="icon-angle-down">); swap in the inline SVGs
  main.querySelectorAll('i[class^="icon-"]').forEach((i) => { i.outerHTML = icon(i.className.slice(5)); });

  // Wire Flatsome accordion toggles in landing pages
  main.querySelectorAll('.accordion-title').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const item = a.closest('.accordion-item');
      const open = item.classList.toggle('active');
      item.classList.toggle('is-open', open);
      a.setAttribute('aria-expanded', open);
    });
  });
}
