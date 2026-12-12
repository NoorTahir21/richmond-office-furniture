# Project Status — Richmond Office Furniture Recreation

Last updated: 2026-12-13

## Stack & Architecture
- **Tech stack:** HTML5, CSS3, Vanilla JavaScript, Vite 7 (MPA with URL rewrite middleware in `vite.config.js` + `routes.js`).
- **Data layer:** Shopify-shaped JSON under `data/` (`product-index.json`, `products/*.json`, `collections/*.json`, `blog-index.json`, `blog/*.json`, `pages/*.json`, `navigation.json`, `settings.json`, `filters.json`, `category-tree.json`, `collection-routes.json`).
- **Shared components (`js/components/`, `css/components.css`):** Header, top bar, mega menu (dropdown typography & thumbnail alignment preserved from prior session), off-canvas drawer + search, footer, breadcrumbs, product cards, card actions, pagination, sliders, forms validation, inline SVG icons, chat bubble.

## Stage 1 — Reusable Page Templates (Complete)
All repeating Stage 1 templates are implemented and wired in `routes.js`:

1. **Collection (`templates/collection.html`, `js/templates/collection.js`)** — *Previously completed & preserved*
   - Covers `/shop/`, `/shop/page/N/`, `/product-category/**`, `/brand/<x>/`, `/product-tag/<x>/`.
   - Sidebar filters (Order By, Categories with counts, Color, Price dual-range slider), active filter chips, sort dropdown, 3-column grid, mobile off-canvas filter drawer, pagination.
2. **Product Detail (`templates/product.html`, `js/templates/product.js`)** — *Completed*
   - Covers `/product/<handle>/` (902 products).
   - Gallery with thumbnails & lightbox zoom, breadcrumbs, dynamic variation selectors (price/SKU/image updates + Clear), quantity `-/+`, Add to Cart / Get a Quote / Wishlist (`localStorage`), demo express-pay buttons, SKU/Categories/Brand meta, share links, tabs (Description, Assembly & Document, Reviews), 4-column Related Products.
3. **Blog Archive (`templates/blog-archive.html`, `js/templates/blog-archive.js`)** — *Completed*
   - Covers `/blog/`, `/blog/page/N/`.
   - Page banner, 3-column post cards with date badges, 24 per page, pagination.
4. **Blog Article (`templates/article.html`, `js/templates/article.js`)** — *Completed*
   - Covers `/<post-slug>/` (45 articles, falls back to 404 for unknown slugs).
   - Single-column 1028px layout, date badge, entry content, share links, author bio, prev/next post navigation, frontend-validated comment form.
5. **Policy Pages (`templates/page-policy.html`, `js/templates/page-policy.js`)** — *Completed*
   - Covers `/privacy-policy/`, `/terms-of-service/`, `/shipping-policy/`, `/refund-and-returns-policy/` using extracted JSON in `data/pages/`.
6. **About Us (`templates/page-about.html`, `js/templates/page-about.js`)** — *Completed*
7. **Contact Us (`templates/page-contact.html`, `js/templates/page-contact.js`)** — *Completed* (icon info boxes + shadowed contact form card with validation & demo reCAPTCHA).
8. **FAQs (`templates/page-faq.html`, `js/templates/page-faq.js`)** — *Completed* (5 category jump buttons + 21 collapsible accordion items from `data/pages/faq.json`).
9. **Request a Quote (`templates/page-quote.html`, `js/templates/page-quote.js`)** — *Completed* (live `localStorage` quote list table + validated quote form).
10. **Cart (`templates/cart.html`, `js/templates/cart.js`)** — *Completed* (demo `localStorage` cart table, qty controls, subtotal, demo checkout notice).
11. **Wishlist (`templates/wishlist.html`, `js/templates/wishlist.js`)** — *Completed* (demo `localStorage` wishlist table with Add to Cart & Remove).
12. **My Account (`templates/account.html`, `js/templates/account.js`)** — *Completed* (Login/Register + Lost Password frontend-only demo forms).
13. **404 Not Found (`templates/not-found.html`, `js/templates/not-found.js`)** — *Previously completed & preserved*

## Stage 1 — Visual QA Results (2026-12-13)
- **Tool:** `tools/qa-compare.js` (`ONLY=local`, `WIDTHS=1440,390`) against Vite dev server + visual comparison with `docs/reference-screenshots/`.
- **Templates checked (9 routes × 2 viewports = 18 runs, 0 console/network errors):**
  - Product detail (`/product/self-tapping-saddle-clip-hanging-kit/`) @ 1440px & 390px
  - Collection/category (`/product-category/chairs/`) @ 1440px & 390px
  - Blog archive (`/blog/`) @ 1440px & 390px
  - Blog article (`/what-is-the-best-office-chair-for-long-hours-2026-guide/`) @ 1440px & 390px
  - About (`/about-us/`) @ 1440px & 390px
  - Contact (`/contact-us/`) @ 1440px & 390px
  - FAQ (`/faq/`) @ 1440px & 390px
  - Quote (`/request-a-quote/`) @ 1440px & 390px
  - Policy (`/privacy-policy/`) @ 1440px & 390px
- **Fixes applied:** Removed duplicate `<h1>` on policy pages in `js/templates/page-policy.js` when `body_html` already contains an `<h1>`.
- **Remaining:** Visual QA at 1920px, 1366px, 1024px, 768px, 360px and on `/cart/`, `/wishlist/`, `/my-account/` was not run in this pass (CSS breakpoints are implemented).

## Stage 2 — Homepage & SEO Landing Pages (Complete)
- **Homepage (`index.html`, `js/templates/index.js`, `data/pages/home.json`):** Verified at `1440px` and `390px` (0 console/network errors).
- **SEO Landing Pages (`templates/page-landing.html`, `js/templates/page-landing.js`):**
  - Implemented and extracted datasets for all 5 pages: `/office-chairs-melbourne/`, `/reception-desks-melbourne/`, `/commercial-office-furniture-melbourne/`, `/office-furniture-melbourne/`, `/pricing-guide/`.
  - Verified with `tools/qa-compare.js` (`ONLY=local`, `WIDTHS=1440,390`): 0 console/network errors after fixing `check-circle-svgrepo-com-3.svg` 404, constraining inline SVG sizes, adding `.large-columns-2..5` grid rules, and scoping `.dark-band` contrast.
- **Final production build:** `npm.cmd run build` passed (49 modules transformed, exit code 0).

## Final Website-Wide QA Pass (2026-12-13)
- **Pages checked (15 representative routes):** `/`, `/product-category/chairs/`, `/product/self-tapping-saddle-clip-hanging-kit/`, `/blog/`, `/what-is-the-best-office-chair-for-long-hours-2026-guide/`, `/about-us/`, `/contact-us/`, `/faq/`, `/request-a-quote/`, `/privacy-policy/`, `/office-chairs-melbourne/`, `/reception-desks-melbourne/`, `/commercial-office-furniture-melbourne/`, `/office-furniture-melbourne/`, `/pricing-guide/`.
- **Viewports checked:** `1920px`, `1440px`, `1366px`, `1024px`, `768px`, `390px`, `360px` (105 route × viewport checks: 0 console/network errors, 0 broken images, 0 horizontal overflow after fix).
- **Functional tests completed (all passed):** Desktop mega-menu hover, off-canvas drawer live search, collection sorting, product variation selection (SKU/price update), product gallery thumbnails, quantity `-/+`, Add to Cart, Wishlist toggle & page, Cart quantity/removal, Product tabs, FAQ accordions, Contact & Quote form validation.
- **Issues fixed:**
  - Added `overflow-x: clip` on `body` in `css/base.css` to eliminate 28px horizontal overflow on `/` at `1024px` and `768px`.
  - Applied `.dark-band` to the 5-item USP band on `/reception-desks-melbourne/` and `/office-furniture-melbourne/`.
- **Final production build:** `npm.cmd run build` passed (50 modules transformed, exit code 0).

## Vercel Deployment Fixes (2026-12-13)
- **Issues identified & root causes:**
  1. **Internal route 404s on Vercel:** Localhost relied on Vite's `originalUrls()` middleware in `vite.config.js` to rewrite original paths (`/product/<slug>/`, `/product-category/...`, `/about-us/`, `/<post-slug>/`, etc.) to `/templates/*.html`. There was no `vercel.json`, so Vercel served static paths directly and returned 404.
  2. **Missing product images & brochures on Vercel:** `.gitignore` excluded `assets/images/products/` (15,588 files, 196 MB) and `assets/brochures/` (4 PDFs), preventing them from being committed/uploaded to Vercel builds.
  3. **Broken fallback logo path:** `js/templates/product.js` referenced `/assets/images/site/logo.webp` instead of `/assets/images/site/richmond-logo.webp`.
- **Files modified / added:**
  - Added `vercel.json` (`trailingSlash: true`, 301 redirects for `/refund-policy/` and `/shipping/`, and route rewrites matching `routes.js` to `/templates/*.html`).
  - Added `.vercelignore` (excludes `node_modules/`, `dist/`, `tools/source/html/`, `docs/`, `.git/`) and removed `assets/images/products/` and `assets/brochures/` from `.gitignore`.
  - Updated fallback image in `js/templates/product.js` to `/assets/images/site/richmond-logo.webp`.
- **Verification:**
  - Case-sensitivity & existence scan across 14,787 unique `/assets/` references: **0 case mismatches**.
  - `npm.cmd run build` passed (50 modules transformed, `dist/` contains 14 template shells, 1,092 JSON files, 15,588 product images).
  - `vite preview` verified HTTP 200 on representative nested routes, redirects, JSON data, and product/site images.
- **Remaining:** Deploy updated repo (`vercel.json`, `.vercelignore`, `.gitignore`, `js/templates/product.js`) to Vercel and verify live URLs on the deployed domain.

## Known Limitations (By Design)
- Frontend-only recreation: forms, express-pay buttons, checkout, and account login/register are validated on the client and show demo notices without backend submission.
- `css/components.css` mega-menu dropdown refinement was measured at 1440px on Chairs; other dropdown menus share the same styles and were not individually measured.
