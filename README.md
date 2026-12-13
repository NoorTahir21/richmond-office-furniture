# Richmond Office Furniture — Developer Handoff Guide

Static HTML/CSS/JS recreation of `https://richmondofficefurniture.com.au/`, structured for conversion into a Shopify theme.

---

## 1. Folder Map

| Path | Purpose |
|---|---|
| `html-templates/` | **Self-contained static HTML templates** (open directly via `file://` by double-clicking). Contains real header, main, and footer markup with `<!-- SECTION: ... -->` markers. |
| `html-templates/templates.css` | Relative `@font-face` overrides (`../assets/fonts/`) so fonts load via `file://`. |
| `html-templates/templates.js` | Minimal non-module vanilla JS for mobile drawer, cart drawer, accordions, tabs, gallery, and quantity buttons. |
| `css/` | Shared design system: `tokens.css` (CSS variables), `base.css` (typography/grid/buttons/forms), `components.css` (header, mega menu, drawer, cart drawer, footer, cards, slider), `pages.css` (template layouts). |
| `assets/` | Local WebP images (`images/products/`, `images/blog/`, `images/site/`), self-hosted Open Sans fonts (`fonts/`), and catalogue PDFs (`brochures/`). |
| `templates/` & `js/` | Live Vite MPA shells and vanilla JS template modules that power the dynamic site on localhost and Vercel. |
| `data/` | Shopify-shaped JSON datasets (`product-index.json`, `products/*.json`, `collections/*.json`, `blog-index.json`, `blog/*.json`, `pages/*.json`, `navigation.json`, `settings.json`, `filters.json`). |
| `routes.js` & `vercel.json` | URL-to-template routing table (shared by Vite dev/preview and Vercel rewrites). |

---

## 2. Template → URL & Shopify Mapping

| Static Template (`html-templates/`) | URLs Covered | Sections Inside `<main>` | Shopify Target |
|---|---|---|---|
| `index.html` | `/` | `hero`, `usp-bar`, `product-slider`, `collection-slider`, `industry-banners`, `image-with-text`, `cta-banner`, `brochures`, `reviews`, `enquiry-form` | `templates/index.json` + `sections/*.liquid` |
| `collection.html` | `/shop/`, `/shop/page/N/`, `/product-category/**`, `/brand/<x>/`, `/product-tag/<x>/` | `shop-page-title` (breadcrumbs + sort), `shop-sidebar` (filters), `term-description`, `products-grid`, `pagination` | `templates/collection.json` + `sections/main-collection.liquid` |
| `product.html` | `/product/<handle>/` | `product-gallery`, `product-info` (variants, qty, Add to Cart, Get a Quote, express pay demo, meta, share), `product-tabs`, `related-products` | `templates/product.json` + `sections/main-product.liquid` + `sections/related-products.liquid` |
| `blog-archive.html` | `/blog/`, `/blog/page/N/` | `page-banner`, `blog-grid`, `pagination` | `templates/blog.json` + `sections/main-blog.liquid` |
| `article.html` | `/<post-slug>/` | `article-header`, `article-featured`, `entry-content`, `article-share`, `article-author`, `article-nav`, `article-comments` | `templates/article.json` + `sections/main-article.liquid` |
| `page-landing.html` | `/office-chairs-melbourne/`, `/reception-desks-melbourne/`, `/commercial-office-furniture-melbourne/`, `/office-furniture-melbourne/`, `/pricing-guide/` | `hero-banner`, `rich-text`, `card-grid`, `usp-band` (`.dark-band`), `faq-accordion` | `templates/page.landing.json` + `sections/*` |
| `page-policy.html` | `/privacy-policy/`, `/terms-of-service/`, `/shipping-policy/`, `/refund-and-returns-policy/` | `policy-content` | `templates/page.json` + `sections/main-page.liquid` |
| `page-about.html` | `/about-us/` | `page-banner`, `about-intro`, `about-split` (×2), `cta-banner` | `templates/page.about.json` |
| `page-contact.html` | `/contact-us/` | `page-banner`, `contact-info` (4 icon boxes), `contact-form-card` | `templates/page.contact.json` |
| `page-faq.html` | `/faq/` | `page-banner`, `faq-jump-nav`, `faq-group` (×5) | `templates/page.faq.json` |
| `page-quote.html` | `/request-a-quote/` | `quote-list-table`, `quote-form` | `templates/page.quote.json` |
| `cart.html` | `/cart/` | `cart-steps`, `cart-table`, `cart-totals` (empty state in HTML comment) | `templates/cart.json` + `sections/main-cart.liquid` |
| `wishlist.html` | `/wishlist/` | `wishlist-table` (empty state in HTML comment) | `templates/page.wishlist.json` |
| `account.html` | `/my-account/`, `/my-account/lost-password/` | `account-login-register` | `templates/customers/login.liquid` + `register.liquid` |
| `not-found.html` | Unknown / 404 routes | `not-found` | `templates/404.json` |

---

## 3. Data Sources (`data/`)

- **Products:** `data/product-index.json` (lightweight card/filter/search index) and `data/products/<handle>.json` (full product, options, variants, images, SEO). Maps to Shopify `product` & `variant` objects.
- **Collections:** `data/collection-routes.json`, `data/category-tree.json`, `data/filters.json`, and `data/collections/<handle>.json`. Maps to Shopify `collection` & Storefront filtering.
- **Blog:** `data/blog-index.json` and `data/blog/<handle>.json`. Maps to Shopify `blog` & `article` objects.
- **Pages:** `data/pages/<handle>.json`. Maps to Shopify `page` / JSON template section settings.
- **Global Navigation & Settings:** `data/navigation.json` (Shopify `linklists`) and `data/settings.json` (Shopify `settings_data.json`).

---

## 4. Demo-Only Functionality (Requires Shopify / App Integration)

The following features are **frontend demonstrations only** and do not submit to a backend:
- **Cart & Cart Drawer (`localStorage` key `rof-cart`):** Add/update/remove items works in-browser; the **Checkout** buttons display a demo-only notice. Replace with Shopify Ajax Cart API (`/cart/add.js`, `/cart/change.js`, `/checkout`).
- **Quote List (`localStorage` key `rof-quote`):** "Get a Quote" adds items to `localStorage` and lists them on `/request-a-quote/`. Replace with a Shopify quote app or draft order workflow.
- **Wishlist (`localStorage` key `rof-wishlist`):** Replace with a Shopify wishlist app or customer metafields.
- **Forms (Contact, Enquiry, Quote, Blog Comment, Account Login/Register):** Client-side validation only, displaying a demo notice on submit. Replace with Shopify `{% form 'contact' %}`, `{% form 'new_comment' %}`, and `{% form 'customer_login' %}`.
- **Express Pay Buttons (Apple Pay, G Pay, Link, PayPal) & Chat Widget:** Static look-alikes that display a demo notice; replace with Shopify Dynamic Checkout (`{{ form | payment_button }}`) and your live chat app embed.
