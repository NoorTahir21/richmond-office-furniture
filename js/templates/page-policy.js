// Policy page template: /privacy-policy/, /terms-of-service/, /shipping-policy/, /refund-and-returns-policy/
// Shopify: templates/page.json -> main-page section.
import { getPage, esc, html, applySeo } from '../lib/data.js';
import notFound from './not-found.js';

export default async function pagePolicy(main) {
  const handle = location.pathname.replace(/^\/|\/$/g, '');
  let data;
  try { data = await getPage(handle); } catch { return notFound(main); }

  applySeo({
    title: data.seo_title || `${data.title} - Richmond Office Furniture`,
    description: data.seo_description,
  });
  const hasHeading = /<h[12][\s>]/i.test(data.body_html || '');
  main.innerHTML = html`<section class="section policy-page">
    <div class="container policy-container">
      ${hasHeading ? '' : `<h1 class="policy-title">${esc(data.title)}</h1>`}
      <div class="entry-content">${data.body_html}</div>
    </div>
  </section>`;
}
