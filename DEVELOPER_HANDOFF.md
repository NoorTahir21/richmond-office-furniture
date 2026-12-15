# Richmond Office Furniture: Shopify Developer Handoff

A static HTML, CSS and vanilla JavaScript copy of `https://richmondofficefurniture.com.au/`, ready to be turned into a Shopify theme. Nothing here is connected to a backend: cart, checkout, forms and login are demonstrations.

**Start here:** build the theme from `html-templates/`, copy `css/`, import the content from `data/`, and keep the demo site running next to you to check behaviour.

---

## 1. Run the Demo

```
npm install
npm run dev      # http://localhost:5173
```

The demo uses the original URLs, for example `/product/accord-high-back-executive-chair/` or `/product-category/chairs/`. The static files in `html-templates/` need no server: double-click to open them.

---

## 2. Folder Map

| Path                                                                                     | What it is                                                                                              | In Shopify                                                                      |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `html-templates/`                                                                        | 15 complete static pages with `<!-- SECTION: name -->` markers, plus `templates.css` and `templates.js` | **Your markup source** for `sections/`, `snippets/` and `templates/`            |
| `css/`                                                                                   | `tokens.css`, `base.css`, `components.css`, `pages.css` (load in this order)                            | Copy to theme `assets/`                                                         |
| `assets/fonts/`                                                                          | Open Sans `.woff2` files                                                                                | Copy to theme `assets/`                                                         |
| `assets/images/site/`                                                                    | Logo, banners, menu thumbnails, icons, payment marks                                                    | Theme `assets/` (fixed images) or Content > Files (images the client will edit) |
| `assets/images/products/`, `assets/images/blog/`                                         | Product and article images                                                                              | Import with the products and articles, not with the theme                       |
| `assets/brochures/`                                                                      | 4 catalogue PDFs                                                                                        | Content > Files (see size limit in section 7)                                   |
| `data/`                                                                                  | Products, collections, articles, pages, menus and settings as JSON                                      | Source for your imports                                                         |
| `docs/shopify-redirects.csv`                                                             | 1,101 redirects from the old URLs                                                                       | Import in Content > Menus > URL Redirects                                       |
| `js/`                                                                                    | Demo behaviour, one file per component or page                                                          | Reference; port what you need                                                   |
| `index.html`, `templates/`, `routes.js`, `vite.config.js`, `vercel.json`, `package.json` | Runs the demo site                                                                                      | **Not needed in Shopify**                                                       |

`html-templates/` and `js/` contain the same markup. If you change one before converting, change the other too.

---

## 3. Conversion Steps

1. **Create the theme folders:** `layout`, `sections`, `snippets`, `templates`, `assets`, `config`, `locales`.
2. **Copy CSS and fonts** into theme `assets/`. This folder cannot have subfolders, so put every file at the top level. No two files in `assets/images/site/` share a name, so they can be flattened safely.
3. **Fix the two font paths** at the top of `css/tokens.css` (`/assets/fonts/...`). Either rename the file to `tokens.css.liquid` and use `{{ 'open-sans-latin.woff2' | asset_url }}`, or move the two `@font-face` rules into `theme.liquid`. No other CSS file points to a project file.
4. **Build `layout/theme.liquid`** from any static page: the `header` and `footer` sections are the same on all of them. Skip `templates.css`; it only exists so fonts load from a double-clicked file.
5. **Make the snippets first**, because several sections use them (section 5).
6. **Convert one section at a time.** Each `<!-- SECTION: name -->` becomes `sections/name.liquid`. `<!-- repeat this block -->` marks items that become section blocks or a Liquid loop. Keep the class names so the CSS keeps working.
7. **Replace image paths:** `../assets/images/site/x.webp` becomes `{{ 'x.webp' | asset_url }}`, or an `image_picker` setting where the client should be able to change it.
8. **Replace links:** static pages link to each other (`page-quote.html`). Use `routes.*`, `product.url`, `collection.url` and menus.
9. **Import the content** (section 6). Read the known problems in section 7 first.
10. **Port the JavaScript** (section 8). Replace the demo cart with Shopify's Ajax Cart API.
11. **Import `docs/shopify-redirects.csv`**, then compare each page with the demo at 1440px, 768px and 390px.

---

## 4. Templates and Sections

| Static file         | Original URLs                                                                                                                                            | Sections, in order                                                                                                                                    | Shopify template                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `index.html`        | `/`                                                                                                                                                      | `hero`, `usp-bar`, `product-slider`, `collection-slider`, `industry-banners`, `image-with-text`, `cta-banner`, `brochures`, `reviews`, `enquiry-form` | `index.json`                                                                                |
| `collection.html`   | `/shop/`, `/product-category/**`, `/brand/<x>/`, `/product-tag/<x>/`                                                                                     | `shop-page-title`, `shop-sidebar`, `term-description`, `products-grid`, `pagination`                                                                  | `collection.json`                                                                           |
| `product.html`      | `/product/<handle>/`                                                                                                                                     | `product-gallery`, `product-info`, `product-tabs`, `related-products`                                                                                 | `product.json`                                                                              |
| `blog-archive.html` | `/blog/`                                                                                                                                                 | `page-banner`, `blog-grid`                                                                                                                            | `blog.json`                                                                                 |
| `article.html`      | `/<post-slug>/`                                                                                                                                          | `article-header`, `article-featured`, `entry-content`, `article-share`, `article-author`, `article-nav`, `article-comments`                           | `article.json`                                                                              |
| `page-about.html`   | `/about-us/`                                                                                                                                             | `page-banner`, `about-intro`, `about-expertise`, `about-split` (×2), `cta-banner` (with `cta-banner--slim`)                                           | `page.about.json`                                                                           |
| `page-contact.html` | `/contact-us/`                                                                                                                                           | `page-banner`, `contact-info` (4 columns), `contact-form-card`                                                                                        | `page.contact.json`                                                                         |
| `page-faq.html`     | `/faq/`                                                                                                                                                  | `page-banner`, `faq-jump-nav`, `faq-group` (×5)                                                                                                       | `page.faq.json`                                                                             |
| `page-landing.html` | `/office-chairs-melbourne/`, `/reception-desks-melbourne/`, `/commercial-office-furniture-melbourne/`, `/office-furniture-melbourne/`, `/pricing-guide/` | `hero-banner`, then `rich-text`, `card-grid`, `usp-band` and `faq-accordion` in varying order                                                         | `page.landing.json`                                                                         |
| `page-policy.html`  | `/privacy-policy/`, `/terms-of-service/`, `/shipping-policy/`, `/refund-and-returns-policy/`                                                             | `policy-content`                                                                                                                                      | `page.json`                                                                                 |
| `page-quote.html`   | `/request-a-quote/`                                                                                                                                      | `quote-list-table`, `quote-form`                                                                                                                      | `page.quote.json`                                                                           |
| `cart.html`         | `/cart/`                                                                                                                                                 | `cart-steps`, `cart-table`, `cart-totals` (empty state in an HTML comment)                                                                            | `cart.json`                                                                                 |
| `wishlist.html`     | `/wishlist/`                                                                                                                                             | `wishlist-table` (empty state in an HTML comment)                                                                                                     | `page.wishlist.json`                                                                        |
| `account.html`      | `/my-account/`                                                                                                                                           | `account-login-register`                                                                                                                              | `customers/login` and `customers/register`, only if the store uses legacy customer accounts |
| `not-found.html`    | Unknown URLs                                                                                                                                             | `not-found`                                                                                                                                           | `404.json`                                                                                  |

`page-banner` is one shared section: 200px high (FAQ is 300px) with a 20% dark overlay.

---

## 5. Shared Pieces (Make These Snippets)

| Snippet                                                           | Markup and behaviour                                               | Styles                                                                                                                        |
| ----------------------------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| Product card: sale badge, title, price, quick view, wishlist      | `js/components/product-card.js`                                    | `.product-small` in `components.css`                                                                                          |
| Slider: home products, home categories, related products          | `js/components/slider.js`                                          | `.slider` in `components.css`                                                                                                 |
| Icons (inline SVG)                                                | `js/components/icons.js`                                           |                                                                                                                               |
| Breadcrumbs, pagination                                           | `js/components/breadcrumbs.js`, `pagination.js`                    |                                                                                                                               |
| Product options block: title, price, dropdowns, quantity, buttons | `js/templates/product.js` and `js/components/card-actions.js`      | `.product-info__*`, `.product-variations`, `.variation-row`, `.variant-*`, `.product-actions`, `.product-meta` in `pages.css` |
| Quick View popup                                                  | `js/components/card-actions.js` only, **not in `html-templates/`** | `.qv-*` in `components.css`                                                                                                   |

The options block is used on both the product page and the Quick View popup. Its spacing is in `em`, so it scales with the parent font size (16px on the page, 14.4px in the popup). Change it once and both stay in step.

### How the product page must behave

- With several variants, the top price is a range ("$358.00 – $384.00") and does not change.
- One option per dropdown is already selected when the page opens (`default_options` in the product JSON).
- The chosen variant's price shows above the quantity box (`[data-variant-price]`) and its description, if it has one, above that (`[data-variant-desc]`). "Clear" resets the dropdowns.
- "Pay in 4" (`[data-pay-amount]`) follows the chosen variant's price.
- Product cards do not swap to a second image on hover. The client asked for this.
- Related products is a slider of 8 products: 4 per slide on desktop, 3 on tablet, 2 on mobile.
- The original site's chat bubble was left out. The client asked for this.

---

## 6. Content Import (`data/`)

| Content                                      | Files                                                                       | Notes                                                                                                                                            |
| -------------------------------------------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Products (902; 6,472 variants; 6,902 images) | `products/<handle>.json`                                                    | `body_html`, `vendor`, `options`, `variants`, `images`, `seo`. Each variant has its own `price`, `sku` and `image`                               |
| Product list                                 | `product-index.json`                                                        | Short version used by demo cards, search and filters. Do not import                                                                              |
| Collections (134)                            | `collections/<handle>.json`, `collection-routes.json`, `category-tree.json` | 125 categories, 5 brands, 3 tags, 1 shop page. A product's `collections` list gives its categories; its `vendor_handle` and `tags` give the rest |
| Filters                                      | `filters.json`                                                              | Colour list. Use the Search & Discovery app for storefront filters                                                                               |
| Articles (45)                                | `blog-index.json`, `blog/<handle>.json`                                     | 24 appear on `/blog/`. The other 21 have `"listed": false`: they open by URL but are not in the list                                             |
| Pages                                        | `pages/<handle>.json`                                                       | Home (already split into sections), FAQ, 4 policies, 5 landing pages. About and Contact text is in their static files                            |
| Menus                                        | `navigation.json`                                                           | `main` (mega menu with thumbnails), `drawer`, `footer_information`, `footer_policies`                                                            |
| Theme settings                               | `settings.json`                                                             | Logo, announcement bar, contact details, social links, footer                                                                                    |

Image paths in the JSON start with `/assets/images/...` and match the folders in this project. Shopify needs a public URL for each image during a CSV import, so deploy the demo first and put its domain in front of each path. Ignore the `-300.webp` thumbnails; Shopify makes its own sizes with `image_url`.

### URLs

Shopify's URL structure is fixed, so the old URLs cannot be kept. `docs/shopify-redirects.csv` maps them like this:

| Old                                    | New                                              |
| -------------------------------------- | ------------------------------------------------ |
| `/product/<handle>/`                   | `/products/<handle>`                             |
| `/product-category/<parent>/<handle>/` | `/collections/<handle>`                          |
| `/brand/<x>/`, `/product-tag/<x>/`     | `/collections/brand-<x>`, `/collections/tag-<x>` |
| `/<post-slug>/`                        | `/blogs/news/<post-slug>`                        |
| `/about-us/` and other pages           | `/pages/<handle>`                                |

- The file works only if the Shopify handles match it. If your blog is not called `news`, change those rows before importing.
- `/shop/` and `/cart/` are not in the file, because Shopify reserves those paths. Point menu links for "Shop" to `/collections/all`.
- The old URLs end with `/`; the file leaves it off. After importing, open a few old URLs with the final `/` to confirm they redirect.

---

## 7. Known Problems to Solve During Import

| Problem                                                                                                             | Where                                                                                                                                                                                                                                              | What to do                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| **More than 3 options.** Shopify allows 3 per product                                                               | `boost-executive-height-adjustable-desk` (5), `halo-static-back-to-back-workstation` (4), `halo-static-single-sided-desk-range` (4)                                                                                                                | Join two options into one, or use an options app. Agree this with the client                                   |
| **Blank variant options.** WooCommerce uses `null` for "any value", and nearly all of these rows also have no price | 162 variant rows in 50 products, e.g. `bit-chair`                                                                                                                                                                                                  | Ask the client for the missing prices, or leave these rows out. Shopify rejects blank or repeated combinations |
| **Same option combination twice**                                                                                   | `boost-electric-height-adjustable-back-to-back-workstation`, `halo-back-to-back-workstation`, `halo-corner-workstation`, `halo-electric-sit-stand-round-leg-desk`                                                                                  | Remove the repeats after checking which price is right                                                         |
| **No price**                                                                                                        | `alto-table-top-sq-800mm-anthracite`; one variant of `albury-xl-arm-chair-natural-timber-leg`                                                                                                                                                      | Ask the client                                                                                                 |
| **Options but no variants**                                                                                         | 111 products. 106 only have the placeholder `Default Title`. Four have real choices: `bistro-bar-table-base`, `pmv-bk-visitor-chair`, `siesta-aqua-sunlounger`, `siesta-havana-sunlounger`. `coffee-table-beech-top-ironstone-base` has one colour | Treat `Default Title` as no options. Create variants for the four and ask the client for their prices          |
| **Variant descriptions.** Shopify has no such field                                                                 | 52 variants in 6 products, e.g. `accord-high-back-executive-chair`                                                                                                                                                                                 | Create a variant metafield and show it in `[data-variant-desc]`                                                |
| **Default variant.** Shopify selects the first available one                                                        | Every product with `default_options`                                                                                                                                                                                                               | Put that variant first when importing                                                                          |
| **Emoji in the handle**                                                                                             | 6 `b-quiet%ef%b8%8f-...` products                                                                                                                                                                                                                  | Use `b-quiet-...`. The redirect file already does                                                              |
| **PDFs over 20MB.** Shopify Files will not accept them                                                              | `2026-Vol-22.-HighRes.pdf` (80MB), `DDK_VOLUME_2_...pdf` (67MB)                                                                                                                                                                                    | Compress them or host them elsewhere                                                                           |
| **Categories with no products**                                                                                     | `garden-screens`, `beam-seating`, `australian-made-lounges`, and the 5, 6, 8 and 10 person workstations                                                                                                                                            | Same on the original site. Ask the client whether to keep them                                                 |
| **Image alt text is a file name**                                                                                   | Many products                                                                                                                                                                                                                                      | Use the product title instead                                                                                  |

---

## 8. JavaScript

| Behaviour                                          | File                            | In Shopify                                                                                  |
| -------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------- |
| Mega menu, mobile drawer, live search, cart drawer | `js/components/header.js`       | Keep the menus. Search: Predictive Search API. Drawer: Ajax Cart API with section rendering |
| Quick View, card Add to Cart                       | `js/components/card-actions.js` | Load product data from `/products/<handle>.js`                                              |
| Sliders                                            | `js/components/slider.js`       | Keep                                                                                        |
| Gallery, variants, tabs                            | `js/templates/product.js`       | Keep the interface; read variants from the Liquid product JSON                              |
| Filters, sorting, pages                            | `js/templates/collection.js`    | Replace with Shopify storefront filters and `{% paginate %}`                                |
| Home page sections                                 | `js/sections.js`                | One renderer per future section                                                             |
| Form checks                                        | `js/components/forms.js`        | Keep, inside Shopify form tags                                                              |
| Cart, quote and wishlist storage                   | `js/store/cart.js`              | Replace (below)                                                                             |

`html-templates/templates.js` is a small version of the menus, sliders, tabs and gallery without modules. It is the quickest starting point for `theme.js`.

### Demo features to replace

- **Cart:** saved in the browser only (`rof-cart`). Use `/cart/add.js`, `/cart/change.js` and Shopify checkout.
- **Express payment buttons:** pictures that show a demo message. Use `{{ form | payment_button }}`; Shopify supplies the real buttons, so the `btn-*.svg` files are not needed.
- **"Pay in 4" text:** use `{{ form | payment_terms }}` if the store offers instalments; otherwise remove it.
- **Get a Quote and the quote list** (`rof-quote`): use a quote app, or a contact form that includes the product list.
- **Wishlist** (`rof-wishlist`): use an app.
- **Forms:** contact, enquiry, quote and newsletter use `{% form 'contact' %}` or `{% form 'customer' %}`; comments use `{% form 'new_comment', article %}`.
- **Reviews:** fixed text on the home page. Use a reviews app or section blocks.

---

## 9. Before Launch

- **Icon licence:** most icons come from the Flatsome WordPress theme, which is a paid product. Confirm the licence covers use on Shopify, or swap them.
- **Original wording kept on purpose:** "Conditons", "Lecturns", "Tabless", "spacesd", "This is a simple headline", the `$0.00` Alto Table Top, and the Government and Education tile links are copied from the live site. Ask the client before correcting them.
