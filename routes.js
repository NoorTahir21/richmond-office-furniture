// Maps an original-site URL path to the template shell that renders it.
// Shared by vite.config.js (dev/preview rewrites) and usable for static-host redirect files / Shopify redirects.
export const REDIRECTS = {
  '/refund-policy/': '/refund-and-returns-policy/',
  '/shipping/': '/shipping-policy/',
};

const PAGES = {
  '/about-us/': 'page-about', '/contact-us/': 'page-contact', '/faq/': 'page-faq', '/request-a-quote/': 'page-quote',
  '/cart/': 'cart', '/wishlist/': 'wishlist',
  '/privacy-policy/': 'page-policy', '/terms-of-service/': 'page-policy', '/shipping-policy/': 'page-policy',
  '/refund-and-returns-policy/': 'page-policy',
  '/office-chairs-melbourne/': 'page-landing', '/reception-desks-melbourne/': 'page-landing',
  '/commercial-office-furniture-melbourne/': 'page-landing', '/office-furniture-melbourne/': 'page-landing',
  '/pricing-guide/': 'page-landing',
};

/** @returns {string|null} template name (file in /templates, or 'index'), null for unknown */
export function templateFor(path) {
  if (!path.endsWith('/')) path += '/';
  if (path === '/') return 'index';
  if (PAGES[path]) return PAGES[path];
  if (/^\/(shop|product-category|brand|product-tag)\//.test(path)) return 'collection';
  if (/^\/product\/[^/]+\/$/.test(path)) return 'product';
  if (/^\/blog\/(page\/\d+\/)?$/.test(path)) return 'blog-archive';
  if (/^\/my-account\//.test(path)) return 'account';
  if (/^\/[^/.]+\/$/.test(path)) return 'article'; // article.js shows the 404 view if the slug is not a post
  return null;
}
