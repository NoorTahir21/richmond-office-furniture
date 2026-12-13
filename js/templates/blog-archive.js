// Blog archive template: /blog/, /blog/page/N/
// Shopify: templates/blog.json -> main-blog section.
import { getJSON, esc, html, applySeo } from '../lib/data.js';
import { pagination } from '../components/pagination.js';
import notFound from './not-found.js';

const PER_PAGE = 24;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function dateBadge(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const day = String(d.getDate()).padStart(2, '0');
  const mon = MONTHS[d.getMonth()];
  return `<div class="post-date-badge"><span class="post-date-badge__day">${day}</span><span class="post-date-badge__mon">${mon}</span></div>`;
}

export default async function blogArchive(main) {
  const m = location.pathname.match(/^\/blog\/(?:page\/(\d+)\/)?$/);
  if (!m) return notFound(main);
  const page = m[1] ? +m[1] : 1;

  const allPosts = await getJSON('/data/blog-index.json');
  const posts = allPosts.filter((p) => p.listed !== false);
  const total = posts.length;
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  if (page < 1 || page > pages) return notFound(main);

  const shown = posts.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const pageUrl = (n) => (n === 1 ? '/blog/' : `/blog/page/${n}/`);
  applySeo({
    title: page > 1 ? `Office Furniture Insights | Richmond Blog & Tips - Page ${page}` : 'Office Furniture Insights | Richmond Blog & Tips',
    description: 'Explore office furniture trends, ergonomic tips, and workspace ideas on the Richmond Office Furniture blog. Enhance productivity with expert advice.',
  });

  main.innerHTML = html`
    <div class="page-banner">
      <div class="page-banner__bg"><img src="/assets/images/site/banner-blog.jpg" alt="" fetchpriority="high"></div>
      <div class="page-banner__overlay"></div>
      <div class="container page-banner__inner"><h1>Blog</h1></div>
    </div>
    <section class="section blog-archive">
      <div class="container">
        <div class="blog-grid">
          ${shown.map((p) => html`<article class="blog-card">
            <a class="blog-card__link" href="${p.url}">
              <div class="blog-card__media">
                ${p.card_image ? `<img src="${p.card_image}" alt="${esc(p.title)}" width="400" height="250" loading="lazy">` : '<div class="blog-card__placeholder"></div>'}
                ${dateBadge(p.published_at)}
              </div>
              <div class="blog-card__body">
                <h2 class="blog-card__title">${esc(p.title)}</h2>
                <div class="is-divider"></div>
              </div>
            </a>
          </article>`)}
        </div>
        ${pagination(page, pages, pageUrl, 'Blog Pagination')}
      </div>
    </section>`;
}
