# Richmond Office Furniture — Shopify Developer Handoff

This repository is a complete HTML5 / CSS3 / Vanilla JavaScript recreation of `https://richmondofficefurniture.com.au/`, prepared for conversion into a Shopify theme.

---

## 1. Architecture Overview

The repository contains **two complementary representations** of the same site, sharing one CSS design system (`css/`) and one asset library (`assets/`):

1. **Standalone Shopify Markup Reference (`html-templates/`):**
   - Static, self-contained HTML files with full rendered markup (`header`, `main`, `footer`), `<!-- SECTION: name -->` markers, `<!-- repeat this block -->` samples, and relative `../css/` & `../assets/` paths.
   - **Use these files as your primary HTML/Liquid markup reference** when creating Shopify `sections/*.liquid`, `snippets/*.liquid`, and `templates/*.json`.
2. **Active Vite / Vercel Demo Site (`index.html`, `templates/`, `js/`, `data/`):**
   - A multi-page Vite app that serves all 1,095+ original URLs dynamically from Shopify-shaped JSON under `data/`.
   - **Use this system to inspect full live behavior** (filtering, sorting, pagination, variant switching, live search, Quick View modal, slide-out Cart Drawer, and all 902 products / 127 collections / 45 blog articles).

---

## 2. Folder Map

| Folder / File | Purpose | Shopify Role |
|---|---|---|
| `html-templates/` | 15 standalone static HTML templates + `templates.css` + `templates.js` | **Primary Liquid & section markup reference** (open via `file://` by double-clicking) |
| `css/` | `tokens.css`, `base.css`, `components.css`, `pages.css` | **Reusable CSS & design tokens** (copy into Shopify `assets/` and load in `layout/theme.liquid`) |
| `assets/` | `images/products/`, `images/blog/`, `images/site/`, `fonts/` (Open Sans `.woff2`), `brochures/` (PDFs) | Product media, theme assets, self-hosted fonts, downloadable catalogues |
| `data/` | `product-index.json`, `products/*.json`, `collections/*.json`, `blog-index.json`, `blog/*.json`, `pages/*.json`, `navigation.json`, `settings.json`, `filters.json` | Shopify-shaped seed data for products, variants, collections, blogs, pages, menus, and theme settings |
| `js/` | Vanilla JS runtime (`main.js`, `sections.js`, `components/*`, `templates/*`, `store/cart.js`, `lib/data.js`) | Reference for interactive behavior (sliders, mega menu, drawers, variants, tabs, accordions, filters) |
| `templates/` & `index.html` | Minimal Vite MPA HTML shells (14 shells in `templates/` + root `index.html`) | **Vite/Vercel runtime only** (not needed in Shopify) |
| `routes.js`, `vite.config.js`, `vercel.json`, `package.json` | URL rewrite rules, Vite build config, Vercel config | **Vite/Vercel runtime only** (use `routes.js` / `vercel.json` as URL redirect reference) |
| `docs/` | `AUDIT.md`, `page-inventory.csv`, `reference-screenshots/` | Visual QA reference screenshots & original URL inventory |
| `tools/` | `build-*.py`, `fetch-*.py`, `qa-*.js`, manifests | Historical WordPress scraping & QA tooling (not used at runtime or in Shopify) |

---

## 3. Primary Shopify Conversion References (`html-templates/`)

| Static File | Original URLs Covered | Key Sections (`<!-- SECTION: ... -->`) | Shopify Target |
|---|---|---|---|
| `html-templates/index.html` | `/` | `hero`, `usp-bar`, `product-slider`, `collection-slider`, `industry-banners`, `image-with-text`, `cta-banner`, `brochures`, `reviews`, `enquiry-form` | `templates/index.json` + `sections/*.liquid` |
| `html-templates/collection.html` | `/shop/`, `/product-category/**`, `/brand/<x>/`, `/product-tag/<x>/` | `shop-page-title`, `shop-sidebar`, `term-description`, `products-grid`, `pagination` | `templates/collection.json` + `sections/main-collection.liquid` |
| `html-templates/product.html` | `/product/<handle>/` | `product-gallery`, `product-info`, `product-tabs`, `related-products` | `templates/product.json` + `sections/main-product.liquid` |
| `html-templates/blog-archive.html` | `/blog/` | `page-banner`, `blog-grid` | `templates/blog.json` + `sections/main-blog.liquid` |
| `html-templates/article.html` | `/<post-slug>/` | `article-header`, `article-featured`, `entry-content`, `article-share`, `article-author`, `article-nav`, `article-comments` | `templates/article.json` + `sections/main-article.liquid` |
| `html-templates/page-landing.html` | `/office-chairs-melbourne/`, `/reception-desks-melbourne/`, `/commercial-office-furniture-melbourne/`, `/office-furniture-melbourne/`, `/pricing-guide/` | `hero-banner`, `rich-text`, `card-grid`, `usp-band`, `faq-accordion` | `templates/page.landing.json` |
| `html-templates/page-policy.html` | `/privacy-policy/`, `/terms-of-service/`, `/shipping-policy/`, `/refund-and-returns-policy/` | `policy-content` | `templates/page.json` |
| `html-templates/page-about.html` | `/about-us/` | `page-banner`, `about-intro`, `about-split` (×2), `cta-banner` | `templates/page.about.json` |
| `html-templates/page-contact.html` | `/contact-us/` | `page-banner`, `contact-info`, `contact-form-card` | `templates/page.contact.json` |
| `html-templates/page-faq.html` | `/faq/` | `page-banner`, `faq-jump-nav`, `faq-group` (×5) | `templates/page.faq.json` |
| `html-templates/page-quote.html` | `/request-a-quote/` | `quote-list-table`, `quote-form` | `templates/page.quote.json` |
| `html-templates/cart.html` | `/cart/` | `cart-steps`, `cart-table`, `cart-totals` (empty state in HTML comment) | `templates/cart.json` |
| `html-templates/wishlist.html` | `/wishlist/` | `wishlist-table` (empty state in HTML comment) | `templates/page.wishlist.json` |
| `html-templates/account.html` | `/my-account/`, `/my-account/lost-password/` | `account-login-register` | `templates/customers/login.liquid` + `register.liquid` |
| `html-templates/not-found.html` | 404 | `not-found` | `templates/404.json` |

---

## 4. CSS, Fonts & Design Tokens

- **`css/tokens.css`:** All CSS custom properties (`--color-primary: #466060`, `--color-topbar: #f0f3f3`, `--container: 1270px`, `--font-body: 'Open Sans', sans-serif`, breakpoints, radii, shadows) and `@font-face` declarations for `Open Sans` (`assets/fonts/open-sans-latin.woff2` and `open-sans-italic-latin.woff2`).
  - *Note for Shopify:* Update `@font-face` `url('/assets/fonts/...')` to `{{ 'open-sans-latin.woff2' | asset_url }}`.
- **`css/base.css`:** Reset, typography scale, `.container`, `.row`, `.col`, `.button` variants, and form input styles.
- **`css/components.css`:** Header, top bar, mega menu, mobile drawer, slide-out `#cart-drawer`, Quick View modal (`.qv-overlay`), product cards (`.product-small`), sliders (`.slider`), footer, chat look-alike, and toast notifications.
- **`css/pages.css`:** Page-specific layouts (homepage sections, collection sidebar/filters/pagination, product gallery slider/tabs/related, blog archive/article, landing pages, policy/about/contact/FAQ/quote/cart/account).

---

## 5. JavaScript Interactions

- **Header, Mega Menu, Mobile Drawer & Live Search:** `js/components/header.js`
- **Slide-Out Cart Drawer:** `js/components/header.js` (`#cart-drawer`, opens on header cart icon click and on `cart:open` event dispatched by Add to Cart).
- **Quick View Modal & Card Add-to-Cart:** `js/components/card-actions.js` + `js/components/product-card.js`
- **Responsive Paged Sliders:** `js/components/slider.js` (and standalone non-module equivalent in `html-templates/templates.js`)
- **Collection Filtering, Sorting & Pagination:** `js/templates/collection.js` (URL query-param driven: `?s=`, `?orderby=`, `?pa_color=`, `?rng_min_price=`, `?rng_max_price=`, `?product_cat=`)
- **Product Gallery Slider, Variants, Tabs & Quote/Cart Actions:** `js/templates/product.js`
- **Client-Side Form Validation:** `js/components/forms.js`

---

## 6. Product, Collection, Blog & Page Data (`data/`)

- **Products:** `data/products/<handle>.json` (902 files) + `data/product-index.json` (lightweight card/filter/search index). Each product includes `handle`, `title`, `body_html`, `vendor`, `collections`, `categories`, `sku`, `price_min`, `price_max`, `compare_at_price`, `on_sale`, `options`, `variants`, `images`, and `seo`.
- **Collections:** `data/collections/<handle>.json` (134 files), `data/collection-routes.json`, `data/category-tree.json`, and `data/filters.json`.
- **Blog:** `data/blog-index.json` (24 listed posts on `/blog/`, 21 additional posts with `"listed": false` accessible at `/<handle>/`) and `data/blog/<handle>.json` (45 files).
- **Pages:** `data/pages/<handle>.json` (`home`, `faq`, 4 policies, 5 SEO landing pages).
- **Navigation & Global Settings:** `data/navigation.json` (Shopify `linklists`) and `data/settings.json` (announcement bar, contact details, warehouse locations, social links, footer copyright).

---

## 7. Demo-Only Features & Migration Notes

- **Cart, Quote List & Wishlist (`js/store/cart.js`):** Stored in `localStorage` (`rof-cart`, `rof-quote`, `rof-wishlist`). Replace with Shopify Ajax Cart API (`/cart/add.js`, `/cart/change.js`) and your quote/wishlist apps.
- **Checkout & Express Pay:** Checkout buttons and Apple Pay / G Pay / Link / PayPal buttons are static look-alikes that display a demo notice. Replace with Shopify checkout and `{{ form | payment_button }}`.
- **Forms & Comments:** Contact, Enquiry, Quote, Blog Comment, and Account Login/Register validate on the client and show a demo notice. Replace with Shopify Liquid form tags (`{% form 'contact' %}`, `{% form 'new_comment' %}`, `{% form 'customer_login' %}`).
- **Icons:** Inline SVGs in `js/components/icons.js` replace the original commercial Flatsome icon font.
- **Preserved Original Copy:** Intentional original strings (`"Conditons"`, `"Lecturns"`, `"Tabless"`, `"spacesd"`, `"This is a simple headline"`, the `$0.00` Alto Table Top, and the Government/Education tile links) were kept verbatim pending client approval.
