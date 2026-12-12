// Numbered pagination (WordPress paginate_links with WooCommerce's end_size 3 / mid_size 3). Shopify: snippets/pagination.liquid.
import { icon } from './icons.js';

/** pageUrl(n) builds the link for page n. Returns '' for a single page. */
export function pagination(current, total, pageUrl, label = 'Pagination') {
  if (total < 2) return '';
  const END = 3, MID = 3; const items = []; let dots = false;
  if (current > 1) items.push(`<li><a class="page-number prev" href="${pageUrl(current - 1)}" aria-label="Previous">${icon('angle-left')}</a></li>`);
  for (let n = 1; n <= total; n++) {
    if (n <= END || n > total - END || (n >= current - MID && n <= current + MID)) {
      items.push(n === current ? `<li><span aria-current="page" class="page-number current">${n}</span></li>` : `<li><a class="page-number" href="${pageUrl(n)}">${n}</a></li>`);
      dots = false;
    } else if (!dots) { items.push('<li><span class="page-number dots">…</span></li>'); dots = true; }
  }
  if (current < total) items.push(`<li><a class="page-number next" href="${pageUrl(current + 1)}" aria-label="Next">${icon('angle-right')}</a></li>`);
  return `<nav class="pagination" aria-label="${label}"><ul class="page-numbers">${items.join('')}</ul></nav>`;
}
