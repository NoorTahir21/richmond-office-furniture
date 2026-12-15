// Blog article template: /<post-slug>/ (falls back to 404 if slug is not a post).
// Shopify: templates/article.json -> main-article section.
import { getJSON, esc, html, applySeo } from '../lib/data.js';
import { icon } from '../components/icons.js';
import notFound from './not-found.js';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function fmtDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
}

function dateBadge(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `<div class="post-date-badge"><span class="post-date-badge__day">${String(d.getDate()).padStart(2, '0')}</span><span class="post-date-badge__mon">${MONTHS[d.getMonth()]}</span></div>`;
}

export default async function article(main) {
  const m = location.pathname.match(/^\/([^/]+)\/$/);
  const slug = m && decodeURIComponent(m[1]);
  if (!slug) return notFound(main);

  const index = await getJSON('/data/blog-index.json');
  const pos = index.findIndex((p) => p.handle === slug || p.url === location.pathname);
  if (pos === -1) return notFound(main);

  let post;
  try { post = await getJSON(`/data/blog/${index[pos].handle}.json`); } catch { return notFound(main); }

  applySeo({
    title: post.seo?.title || `${post.title} - Richmond Office Furniture`,
    description: post.seo?.description,
    image: post.image,
    type: 'article',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      datePublished: post.published_at,
      author: { '@type': 'Person', name: 'Admin' },
    },
  });

  const prev = pos < index.length - 1 ? index[pos + 1] : null;
  const next = pos > 0 ? index[pos - 1] : null;
  const shareUrl = encodeURIComponent(location.href);
  const shareTitle = encodeURIComponent(post.title);

  main.innerHTML = html`<article class="section article-page">
    <div class="container article-container">
      <header class="article-header">
        <p class="article-kicker"><a href="/blog/">Uncategorized</a></p>
        <h1 class="article-title">${esc(post.title)}</h1>
        <div class="is-divider"></div>
        <p class="article-meta">Posted on ${fmtDate(post.published_at)} by Admin</p>
      </header>

      ${post.image ? html`<div class="article-featured">
        <img src="${post.image}" alt="${esc(post.title)}" fetchpriority="high">
        ${dateBadge(post.published_at)}
      </div>` : ''}

      <div class="entry-content">${post.body_html || ''}</div>

      <div class="article-share">
        <div class="is-divider"></div>
        <div class="product-share">
          <a href="https://www.facebook.com/sharer.php?u=${shareUrl}" target="_blank" rel="noopener" aria-label="Share on Facebook">${icon('facebook')}</a>
          <a href="https://twitter.com/share?url=${shareUrl}&text=${shareTitle}" target="_blank" rel="noopener" aria-label="Share on Twitter">${icon('twitter')}</a>
          <a href="mailto:?subject=${shareTitle}&body=${shareUrl}" aria-label="Email article">${icon('envelope')}</a>
          <a href="https://pinterest.com/pin/create/button/?url=${shareUrl}" target="_blank" rel="noopener" aria-label="Pin on Pinterest">${icon('pinterest')}</a>
          <a href="https://www.linkedin.com/shareArticle?mini=true&url=${shareUrl}&title=${shareTitle}" target="_blank" rel="noopener" aria-label="Share on LinkedIn">${icon('linkedin')}</a>
        </div>
      </div>

      <footer class="article-footer-meta">
        This entry was posted in <a href="/blog/">Uncategorized</a>. Bookmark the <a href="${post.url}">permalink</a>.
      </footer>

      <div class="article-author">
        <div class="article-author__avatar"><img src="/assets/images/site/author-avatar.webp" alt="" width="90" height="90" loading="lazy"></div>
        <div class="article-author__info">
          <h5>Admin</h5>
          <p>Adam Sherwell has been in the furniture industry for 45 years. Starting with upholstery factory manufacturing and designing. Retail office furniture supplying furniture, design &amp; installation. Retail domestic furniture showroom in Richmond VIC. Commercial furniture for hotels &amp; resorts, design, manufacture and project manage from quoting to installation.</p>
        </div>
      </div>

      <nav class="article-nav" aria-label="Post navigation">
        <div class="article-nav__prev">${prev ? `<a href="${prev.url}">${icon('angle-left')} <span>${esc(prev.title)}</span></a>` : ''}</div>
        <div class="article-nav__next">${next ? `<a href="${next.url}"><span>${esc(next.title)}</span> ${icon('angle-right')}</a>` : ''}</div>
      </nav>

      <div class="article-comments">
        <h3>Leave a Reply</h3>
        <p class="article-comments__note">Your email address will not be published. Required fields are marked *</p>
        <form class="comment-form" data-validate>
          <div class="gfield">
            <label for="comment-body">Comment *</label>
            <textarea id="comment-body" name="comment" rows="5" required></textarea>
          </div>
          <div class="comment-form__row">
            <div class="gfield">
              <label for="comment-author">Name *</label>
              <input id="comment-author" type="text" name="author" required>
            </div>
            <div class="gfield">
              <label for="comment-email">Email *</label>
              <input id="comment-email" type="email" name="email" required>
            </div>
            <div class="gfield">
              <label for="comment-url">Website</label>
              <input id="comment-url" type="text" name="url">
            </div>
          </div>
          <label class="comment-form__save"><input type="checkbox" name="wp-comment-cookies-consent"> Save my name, email, and website in this browser for the next time I comment.</label>
          <button type="submit" class="button">Post Comment</button>
        </form>
      </div>
    </div>
  </article>`;
}
