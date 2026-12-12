# Stage 2 — Architecture Plan (awaiting approval)

## Principles
- One HTML file per **template** (12), never per page. 1,095 in-scope URLs are served by those templates plus JSON data.
- **URLs identical to the original** (`/product/<slug>/`, `/product-category/<parent>/<child>/`, `/<post-slug>/`). This makes side-by-side QA trivial and gives a 1:1 redirect map for Shopify later.
- Data is shaped like Shopify objects from day one, so the migration is a field copy, not a redesign.
- Hand-written CSS that matches Flatsome's output. No copying of the commercial theme's CSS or icon font.

## Project structure
```text
richmond-office-furniture/
├── index.html                    # home template (served at /)
├── templates/                    # one shell per page type
│   ├── collection.html           # shop, categories, subcategories
│   ├── product.html
│   ├── blog-archive.html
│   ├── article.html
│   ├── page-landing.html         # 5 SEO landing pages (section-driven)
│   ├── page-policy.html          # privacy, terms, shipping, refund
│   ├── page-about.html  page-contact.html  page-faq.html  page-quote.html
│   └── cart.html  wishlist.html  account.html
├── css/
│   ├── tokens.css                # CSS variables (colors, type, spacing, container, radii)
│   ├── base.css                  # reset, typography, grid/row/col, buttons, forms
│   ├── components.css            # header, mega menu, drawer, footer, cards, badges, pagination, tabs, accordion, slider
│   └── pages.css                 # template-specific layout (home, collection, product, blog…)
├── js/
│   ├── main.js                   # boots shared components, then the template module
│   ├── components/               # header.js, mega-menu.js, drawer.js, footer.js, product-card.js, slider.js, accordion.js, forms.js
│   ├── templates/                # home.js, collection.js, product.js, blog.js, page.js, cart.js…
│   ├── store/cart.js, quote.js, wishlist.js   # localStorage demo state
│   └── lib/data.js               # fetch + cache JSON, route → handle parsing
├── data/                         # generated JSON (Shopify-shaped)
│   ├── navigation.json           # header menu, side menu, footer menus  → Shopify menus
│   ├── settings.json             # top bar text, contact info, socials     → theme settings
│   ├── collections/<handle>.json # one per category                         → collections
│   ├── products/<handle>.json    # one per product (full record)            → products/variants/metafields
│   ├── product-index.json        # lightweight list for cards, search, filters
│   ├── pages/<handle>.json       # static + landing pages as section lists  → pages / sections
│   └── blog/<handle>.json + blog-index.json                                   → blog articles
├── assets/images/{products,collections,blog,site}/  assets/icons/*.svg  assets/fonts/  assets/brochures/
├── tools/                        # scrape + transform scripts (Python, not shipped)
│   ├── source/                   # raw API dumps from the audit
│   └── build-inventory.py, fetch-data.py, fetch-images.py, qa-compare.js
├── docs/                         # AUDIT.md, ARCHITECTURE.md, page-inventory.csv, reference-screenshots/
└── vite.config.js                # dev server + route rewrites (only dependency: vite)
```

## Routing
A small Vite plugin (~20 lines) rewrites original paths to template shells:

| Path pattern | Template |
|---|---|
| `/` | `index.html` |
| `/shop/`, `/shop/page/N/`, `/product-category/**` | `collection.html` |
| `/product/<handle>/` | `product.html` |
| `/blog/`, `/blog/page/N/` | `blog-archive.html` |
| `/about-us/`, `/contact-us/`, `/faq/`, `/request-a-quote/`, `/cart/`, `/wishlist/`, `/my-account/**` | matching template |
| policy slugs / landing slugs | `page-policy.html` / `page-landing.html` |
| any other `/<slug>/` present in `blog-index.json` | `article.html` |
| `/refund-policy/`, `/shipping/` | 301 redirects |
| unknown | 404 page in the shared layout |

The template's JS reads `location.pathname`, loads the matching JSON and renders. The same rewrite table becomes `_redirects`/`vercel.json` for static hosting, and Shopify's URL redirects at migration.

## Data shapes (Shopify-aligned)
- **Product**: `handle, title, body_html, vendor (brand), product_type, tags, options[{name, values}], variants[{id, title, option1..3, price, compare_at_price, sku, image}], images[{src, alt, width, height}], collections[], metafields{assembly_docs[], short_description}, related[]`.
- **Collection**: `handle, title, body_html, image, parent, children[], product_handles[], filters{price_range, categories}`.
- **Article**: `handle, title, published_at, image, excerpt, body_html, related[]`.
- **Page**: `handle, title, seo_title, hero{}, sections[{type, settings, blocks[]}]`. Section types match Shopify sections (`hero`, `rich-text`, `image-with-text`, `card-grid`, `faq`, `cta-banner`, `usp-bar`…).

## Component → Shopify mapping
| Component | Shopify |
|---|---|
| top bar, header, mega menu, drawer, footer | `sections/announcement-bar`, `header`, `footer` + `linklists` |
| product card, price, badge, pagination, breadcrumbs | `snippets/` |
| home sections, landing sections | `sections/*` + JSON templates |
| collection filters/sort | Storefront filtering (`collection.filters`) |
| quote list | app (YITH-equivalent) or draft orders — flagged for backend |

## Implementation order (Stages 3–7)
1. **Data and assets**: scripts pull all JSON (including per-variation prices, brand and tab content scraped from product HTML, throttled), then download and convert the images to WebP.
2. **Stage 3**: tokens, header, mega menu, drawer, footer, then the homepage. Screenshot diff at 7 viewports against the original. Then I stop for your review.
3. **Stage 4**: collection, product, blog, article, landing, policy, about, contact, FAQ, quote, cart, wishlist and account templates, each checked against reference screenshots.
4. **Stage 5**: every inventory URL rendered via its template. An automated route check script loads every URL locally and logs errors.
5. **Stage 6–7**: interactions, overlay/pixel diffs (Playwright, original vs local, same viewport), inventory status update, final report.

## QA tooling
`tools/qa-compare.js`: for a list of paths × the 7 viewports, it screenshots the original and the local page, writes side-by-side images and a pixel-diff percentage, and stores the results under `docs/qa/`. It also flags console errors and broken images or links on every local route.
