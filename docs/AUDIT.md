# Stage 1 — Website Audit: richmondofficefurniture.com.au

Audit date: 2026-12-12. Source of truth for pages: [page-inventory.csv](page-inventory.csv) (1,105 rows).
Reference screenshots: [reference-screenshots/](reference-screenshots/) (1440px for 16 page types, 390px for home/category/product, open mega menu, open side drawer).

## 1. Platform

| Item | Finding |
|---|---|
| CMS | WordPress + WooCommerce |
| Theme | **Flatsome 3.20.13** (+ child theme). Page builder: Flatsome UX Builder (`page-blank.php` template) |
| Forms | Gravity Forms (contact, newsletter, homepage enquiry) |
| Quote | YITH WooCommerce Request a Quote ("Get a Quote" on products, `/request-a-quote/` list) |
| Filters | XforWooCommerce product filter (sidebar on archives) |
| Other plugins | Woo Discount Rules (sale badges), WPC Smart Notification, PayPal Payments / Stripe (express pay buttons), GTM, Breeze cache |
| Third-party widget | "Hi there, have a question? Text us here." chat bubble (bottom-left) — external SMS/chat service |
| Data access | **WooCommerce Store API and WP REST API are public** → all product/category/post data retrievable as JSON |

## 2. URL discovery summary

Sources cross-checked: `sitemap_index.xml` (4 sub-sitemaps), header mega menu, off-canvas side menu, footer, internal links on 16 crawled pages (242 internal links), Store API, WP REST API.

| Group | Count | Template |
|---|---|---|
| Homepage | 1 | `home` |
| Shop (all products) | 1 | `collection` |
| Top-level categories | 11 | `collection` |
| Subcategories | 114 (107 in sitemap + 7 found only in side menu) | `collection` |
| Brand archives (`/brand/x/`) | 5 | `collection` |
| Tag archives (`/product-tag/x/`) | 3 | `collection` |
| Products | 902 (706 variable, 196 simple; 93 on sale; 6,472 variations) | `product` |
| Blog archive | 2 (`/blog/`, `/blog/page/2/`) | `blog-archive` |
| Blog articles | 45 | `article` |
| About / Contact / Quote / FAQ | 4 | own templates |
| Policies (privacy, terms, shipping, refund) | 4 | `page-policy` |
| SEO landing pages (office chairs / reception desks / commercial / office furniture Melbourne, pricing guide) | 5 | `page-landing` |
| Cart, Wishlist | 2 | `cart`, `wishlist` |
| My account + lost password | 2 | `account` (frontend only) |
| 301 redirects (`/refund-policy/`, `/shipping/`) | 2 | redirect |
| **Excluded:** checkout | 1 | — |
| **Inaccessible:** `/product-category/hospitalityfurniture/` | 1 | — (404 on the live site, linked from a menu) |

Category/shop pagination (`/page/N/`, 24 per page, e.g. Chairs = 325 products / 14 pages) is a state of the `collection` template, not separate inventory rows.

**Flags**
- 7 subcategories (Garden Screens, Beam Seating, Australian Made Lounges, 5/6/8/10 Person Workstation) return 200 but are missing from both the sitemap and the Store API (which hides empty categories). They may be empty. Marked *Pending* in the inventory.
- `/product/chevron-chair-brass-leg/` redirects in an endless 301 loop with `/product/chevron-chair-brass-tip-leg-2/` on the live site. It is marked *Inaccessible (original)* and built from the API data.
- Two category slugs look accidental on the live site: `lockers-2` and `office-furniture`. Kept, since they are public.
- Content status: 16 pages *Inspected* (visually); every other row is *Data retrieved (API)*. Each still needs a visual check in QA.

## 3. Navigation structure

- **Top bar** (30px, `#f0f3f3`, centered, 10px/500 text): "Premium Quality & 100% Satisfaction Guaranteed | Over 45 Years In Supplying Commercial Furniture | <u>Trusted & Backed With 5 Star Customer Reviews</u>" (link part `#466060`, underlined).
- **Header main** (90px, white; 70px when sticky): logo left (text-style image, 310px box), right side: mail, phone, account and cart icons (`#466060`), then a "GET A QUOTE" button (filled `#466060`, 5px radius, uppercase, small).
- **Header bottom / main nav** (50px, `#466060`): 9 items, white 500-weight text with chevron: Chairs, Desks, Workstations, Tables, Storage, Sofas & Lounges, Other, Accessories, Hospitality Furniture. Hamburger at the far right opens the side drawer. On hover the active item becomes a white tab with `#466060` text.
- **Mega menu**: white panel, full container width (1240px) directly under the nav. 4-column grid of 60px category thumbnails + label (letter-spaced, ~15px). Opens on hover.
- **Side drawer** (right, 300px, light bg, dark overlay): search field + square `#466060` search button; accordion of the 9 categories (chevron toggles); "GET A QUOTE" button. It has slightly different children from the mega menu (it includes 5/6/8/10 person workstations and Australian Made Lounges).
- **Mobile (<850px)**: header collapses to logo + icons + hamburger; bottom nav hidden; same drawer. Footer columns become accordions ("Quick Links", "Information").
- **Footer** (`#466060`, white text): 4 columns — logo + "Sign up to keep up to date on future deals" + Follow Us (Facebook, Instagram circles) | Warehouse Locations (5 lines) | Information (FAQs, Request A Quote, About Us, Blog, Contact Us) | Contact Info (addresses, phones, emails, ABN). Then a centered policy link row, a divider, and the absolute footer: copyright + "Site by Wordpress Agency MITASH" left, payment icons right.

## 4. Design system

| Token | Value |
|---|---|
| Primary / secondary / links | `#466060` (hover dark `#384c4c`; link hover `#111`) |
| Success | `#bdc0bd` · Alert `#b20000` |
| Text / headings | `#000000` (some theme defaults `#333`/`#777` for meta) |
| Top bar bg | `#f0f3f3` |
| Footer / absolute footer / html bg | `#466060` |
| Font | **Open Sans** everywhere (400 body, 500 nav, 700 headings). Body 16px |
| Headings (measured) | Hero h1 44.8px (home) / 56px (page heroes) / 64.4px (FAQ); section h2 38.4px (home), 25.6px (content); product title 27.2px |
| Container | `max-width: 1270px` (content 1240px + 15px gutters). Rows: small 1262.5, large 1300 |
| Header heights | top bar 30 · main 90 (sticky 70, mobile 50) · bottom nav 50 |
| Buttons | 5px radius (global `!important`), uppercase, 700, ~15.5px, 39px tall; filled `#466060` / outline `#466060` / white variant |
| Product card | 314×380 at 1440 (archive: 3 columns next to a 288px sidebar; home/related: 4 columns), white with soft shadow, square image, title 14.4px gray (ellipsis), price bold 14.4px, round "Sale!" badge `#466060` top-left |
| Form inputs | border `#46606078`, no shadow; contact card has `box-shadow: 0 0 5px 5px #0000001c` |
| Drawer width | 300px (cart drawer 360px) |
| Breakpoints (Flatsome) | 549px (small), 849px (medium), plus custom 1010px / 767px tweaks |

## 5. Templates and sections observed

- **Home**: hero (full-bleed image with dark overlay, h1, "ALL COLLECTION" button) → 4-item USP bar on `#466060` (Local Support, Best Price Guarantee, Australian Warranty, Secure Online Checkout; a slider on mobile) → Best Selling (4×2 product grid) → Shop By Category (image slider, uppercase overlay labels) → Shop by Industry (1 tall + 2 stacked: Hospitality, Government, Education with "SHOP NOW") → About Us (photo + centered text + Read More) → "Planning on a new office fitout?" parallax CTA banner → Furniture Brochures (4 catalogue cards with DOWNLOAD) → Customer Feedback (Google review cards slider) → enquiry form + image → footer.
- **Collection** (category/subcategory/shop): title bar with background image, breadcrumb centered, "Default sorting" select at right → left sidebar (Filter pill, "Showing 1–24 of N results", active filter chips, collapsible Order By / Categories (with counts) / Price, Clear filters) → description paragraph → 3-column card grid → round numbered pagination.
- **Product**: 2-column layout (gallery left with thumbnails; right: breadcrumb, h1, short divider, price, variation select(s) + CLEAR, qty − 1 +, ADD TO CART, GET A QUOTE, express pay buttons, SKU, Categories, Brand, share circles) → tabs (Description / Assembly & Document / Reviews (0)) → "RELATED PRODUCTS" 4-up.
- **Blog archive**: title banner → 3-column cards (image, square date badge top-left, centered bold title, short divider), 24 per page.
- **Article**: single column, h1 27.2px, content 1028px.
- **About / Contact / FAQ / Quote / Policy**: banner title over image + Flatsome sections. Contact: form card with shadow + icon boxes. FAQ: accordions.
- **Landing (5)**: hero with 2 buttons → alternating gray/white sections, cards grid, `#466060` "Why choose" band, FAQ accordion. Same building blocks with different content → one section-driven template.

## 6. Interactive feature inventory

| Feature | Where | Recreation |
|---|---|---|
| Sticky header (shrinks to 70px) | all | JS + CSS |
| Mega menu on hover | desktop nav | CSS/JS |
| Off-canvas drawer + accordion + search | hamburger (all widths) | JS |
| Live product search | drawer search | JS over local product index |
| Hero / category / review / USP sliders | home | small vanilla slider |
| Sidebar filters (category, price), sort, pagination, active chips, mobile filter drawer | collections | JS over collection data |
| Gallery + thumbnails + zoom/lightbox | product | JS |
| Variation selects → price/SKU/image update, CLEAR | product (706 variable) | JS |
| Quantity −/+ | product, cart | JS |
| Add to cart, cart dropdown/drawer, cart page | product/header/cart | localStorage demo |
| Get a Quote (add to quote list) → `/request-a-quote/` | product | localStorage demo |
| Wishlist | wishlist page | localStorage demo |
| Product tabs | product | JS |
| FAQ accordions | FAQ, landing | `<details>` or JS |
| Forms: enquiry, contact, newsletter, quote, login/register | various | frontend validation only, no submission |
| Share buttons | product | plain links |
| Express pay (Apple/Google Pay, Link, PayPal) | product | **not recreated as functional** (payment = checkout scope); static look-alike or omitted, your call |
| Chat bubble | all | third-party; static visual or omitted, your call |

## 7. Image and asset retrieval assessment

| Asset | Count / size | Retrievable? |
|---|---|---|
| Product images (main + gallery) | 6,717 originals (~7.7/product); WP serves 300/768/800/1024 crops | ✅ HTTP 200, no hotlink protection |
| Category images | 118 (all have one) + mega-menu thumbnails | ✅ |
| Blog featured images | 42 of 45 posts (3 have none on the original too) | ✅ |
| Homepage / page banners, industry, about photo, CTA backgrounds | ~20 | ✅ (from page HTML) |
| Catalogue PDFs | 4 (Hospitality, DDK Vol 2, Rapidline Vol 22 high-res, Acoustic) — one is 6 MB, the high-res one is likely >50 MB | ✅ |
| Logo | text-style image | ✅ |
| Font | Open Sans | ✅ free (OFL) — self-host |
| Icons | Flatsome `fl-icons` font (part of a **commercial theme licence**) | ⚠️ Recommend redrawing as inline SVG rather than copying |
| Payment icons | SVGs in the theme | ⚠️ same; use the official brand marks |
| Google review avatars/text | third-party widget | ⚠️ reproduce statically from the visible content |

**Usage rights:** the photos belong to the business and its suppliers (Rapidline, DDK and others). Use was confirmed as authorised before any download.

**Volume:** 15,647 files (800px WebP plus 300px card thumbnails), stored locally and kept out of git.

## 8. Data the APIs do NOT provide (needs HTML scraping of product pages)

- Per-variation price/SKU/image (Store API gives the price range; variations need one extra request each — expect ~3,000+ throttled requests).
- Brand (shown on product page), "Assembly & Document" tab contents, related products list.
- Landing/About/FAQ section content (in page HTML; WP REST `content` has it as UX Builder markup).

## 9. Deliberate differences from the original

These are intentional and listed so they are not mistaken for recreation errors.

| Area | Original | Recreation | Reason |
|---|---|---|---|
| Home "Best Selling" | Random chairs on each load | Top 16 chairs by popularity, fixed order | Deterministic output; uses real popularity ranking |
| Home "Shop by Industry", Hospitality | Links to a 404 (`/product-category/hospitalityfurniture/`) | Links to `/hospitality-furniture/` | Avoids a dead link |
| About text | Apostrophe shows as mojibake ("Whether youâ re") | Correct apostrophe | Encoding fix |
| Icons | Flatsome `fl-icons` font (commercial licence) | Own inline SVGs drawn to match | Licence |
| Payment icons | Theme SVG logos | Text wordmarks | Brand-mark licensing |
| reCAPTCHA | Google widget | Static placeholder | Frontend-only demo |
| Google reviews | Trustindex live widget | Static cards with the same 8 reviews | Third-party widget |
| Chat bubble, express pay | Live third-party services | Static look-alikes that show a "demo only" note | Approved in Stage 2 |
| Forms | Sent by Gravity Forms | Frontend validation only, then a "Demo only, nothing was sent" notice | Brief: no backend |
