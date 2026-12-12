# Page & Template Inventory

Source of truth for URLs: [docs/page-inventory.csv](docs/page-inventory.csv) and [routes.js](routes.js).

| Template | Shell (`templates/`) | Module (`js/templates/`) | Routes Covered | Status | Stage |
|---|---|---|---|---|---|
| `collection` | `collection.html` | `collection.js` | `/shop/`, `/shop/page/N/`, `/product-category/**`, `/brand/<x>/`, `/product-tag/<x>/` | Complete (preserved) | Stage 1 |
| `product` | `product.html` | `product.js` | `/product/<handle>/` (902 products) | Complete | Stage 1 |
| `blog-archive` | `blog-archive.html` | `blog-archive.js` | `/blog/`, `/blog/page/N/` | Complete | Stage 1 |
| `article` | `article.html` | `article.js` | `/<post-slug>/` (45 posts) | Complete | Stage 1 |
| `page-policy` | `page-policy.html` | `page-policy.js` | `/privacy-policy/`, `/terms-of-service/`, `/shipping-policy/`, `/refund-and-returns-policy/` | Complete | Stage 1 |
| `page-about` | `page-about.html` | `page-about.js` | `/about-us/` | Complete | Stage 1 |
| `page-contact` | `page-contact.html` | `page-contact.js` | `/contact-us/` | Complete | Stage 1 |
| `page-faq` | `page-faq.html` | `page-faq.js` | `/faq/` | Complete | Stage 1 |
| `page-quote` | `page-quote.html` | `page-quote.js` | `/request-a-quote/` | Complete | Stage 1 |
| `cart` | `cart.html` | `cart.js` | `/cart/` | Complete | Stage 1 |
| `wishlist` | `wishlist.html` | `wishlist.js` | `/wishlist/` | Complete | Stage 1 |
| `account` | `account.html` | `account.js` | `/my-account/`, `/my-account/lost-password/` | Complete | Stage 1 |
| `not-found` | `not-found.html` | `not-found.js` | Unknown / 404 routes | Complete (preserved) | Stage 1 |
| `index` | `index.html` (root) | `index.js` | `/` | Complete (QA verified @ 1440, 390) | Stage 2 |
| `page-landing` | `page-landing.html` | `page-landing.js` | `/office-chairs-melbourne/`, `/reception-desks-melbourne/`, `/commercial-office-furniture-melbourne/`, `/office-furniture-melbourne/`, `/pricing-guide/` | Complete (QA verified @ 1440, 390) | Stage 2 |
