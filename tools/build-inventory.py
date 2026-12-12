"""Builds docs/page-inventory.csv from the audit API dumps (tools/source/*.json).
Run: python -I tools/build-inventory.py
"""
import csv, glob, html, json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'tools' / 'source'
B = 'https://richmondofficefurniture.com.au'

def load(pattern):
    return [x for f in sorted(glob.glob(str(SRC / pattern))) for x in json.load(open(f, encoding='utf8'))]

products, cats, posts = load('products-*.json'), load('cats-*.json'), load('posts.json')
pages = load('pages.json')
cat_by_id = {c['id']: c for c in cats}
t = lambda s: html.unescape(s).strip()

# Pages visually inspected at 1440px (and 390px for home/category/product) during the audit.
INSPECTED = {'/', '/product-category/chairs/', '/product-category/chairs/ergonomic-chairs/', '/shop/',
             '/product/self-tapping-saddle-clip-hanging-kit/', '/blog/', '/about-us/', '/contact-us/', '/faq/',
             '/request-a-quote/', '/privacy-policy/', '/office-chairs-melbourne/', '/pricing-guide/', '/cart/',
             '/wishlist/', '/what-is-the-best-office-chair-for-long-hours-2026-guide/'}

STATIC = {  # slug -> (page type, template)
    'home': ('Homepage', 'home'),
    'about-us': ('Static – About', 'page-about'),
    'contact-us': ('Static – Contact', 'page-contact'),
    'request-a-quote': ('Static – Quote', 'page-quote'),
    'faq': ('Static – FAQ', 'page-faq'),
    'blog': ('Blog archive', 'blog-archive'),
    'shop': ('Shop (all products)', 'collection'),
    'privacy-policy': ('Static – Policy', 'page-policy'),
    'terms-of-service': ('Static – Policy', 'page-policy'),
    'shipping-policy': ('Static – Policy', 'page-policy'),
    'refund-and-returns-policy': ('Static – Policy', 'page-policy'),
    'office-chairs-melbourne': ('Static – SEO landing', 'page-landing'),
    'reception-desks-melbourne': ('Static – SEO landing', 'page-landing'),
    'commercial-office-furniture-melbourne': ('Static – SEO landing', 'page-landing'),
    'office-furniture-melbourne': ('Static – SEO landing', 'page-landing'),
    'pricing-guide': ('Static – SEO landing', 'page-landing'),
    'cart': ('Cart', 'cart'),
    'wishlist': ('Wishlist', 'wishlist'),
    'my-account': ('Account (login/register)', 'account'),
}

rows = []
def add(url, title, ptype, parent, template, content=None, note=''):
    path = url.replace(B, '') or '/'
    rows.append({'URL': url, 'Page title': title, 'Page type': ptype, 'Parent page': parent, 'Template': template,
                 'Content status': content or ('Inspected' if path in INSPECTED else 'Data retrieved (API)'),
                 'Implementation status': 'Not started' if template != '-' else 'Excluded',
                 'QA status': 'Not tested' if template != '-' else '-', 'Notes': note})

for p in pages:
    slug = p['slug']
    if slug == 'checkout':
        add(f'{B}/checkout/', 'Checkout', 'Checkout', '', '-', 'Not inspected', 'Out of scope by brief')
        continue
    ptype, tpl = STATIC[slug]
    add(B + '/' if slug == 'home' else f'{B}/{slug}/', t(p['title']['rendered']), ptype, '', tpl)
add(f'{B}/blog/page/2/', 'Blog – Page 2', 'Blog archive', 'Blog', 'blog-archive')
add(f'{B}/my-account/lost-password/', 'Lost password', 'Account (login/register)', 'My account', 'account',
    note='Frontend form only; needs backend')
add(f'{B}/refund-policy/', 'Redirect', 'Redirect (301)', '', 'redirect', 'Inspected', '301 -> /refund-and-returns-policy/')
add(f'{B}/shipping/', 'Redirect', 'Redirect (301)', '', 'redirect', 'Inspected', '301 -> /shipping-policy/')

for c in sorted(cats, key=lambda c: c['permalink']):
    parent = cat_by_id.get(c['parent'], {}).get('name', '')
    add(c['permalink'], t(c['name']), 'Subcategory' if c['parent'] else 'Category', t(parent), 'collection',
        note=f"{c['count']} products")
# Linked from the side/mobile menu, live (HTTP 200) but absent from sitemap and Store API.
for path, name, parent in [('accessories/garden-screens', 'Garden Screens', 'Accessories'),
                           ('chairs/beam-seating', 'Beam Seating', 'Chairs'),
                           ('sofas-lounges/australian-made-lounges', 'Australian Made Lounges', 'Sofas & Lounges'),
                           ('workstations/5-person-workstation', '5 Person Workstation', 'Workstations'),
                           ('workstations/6-person-workstation', '6 Person Workstation', 'Workstations'),
                           ('workstations/8-person-workstation', '8 Person Workstation', 'Workstations'),
                           ('workstations/10-person-workstation', '10 Person Workstation', 'Workstations')]:
    add(f'{B}/product-category/{path}/', name, 'Subcategory', parent, 'collection', 'Pending',
        'Found via menu crawl; not in sitemap/API – verify contents')
add(f'{B}/product-category/hospitalityfurniture/', 'Hospitality Furniture (broken link)', 'Broken link', '', '-',
    'Inaccessible', 'HTTP 404 on original site; linked from a menu')

# Brand and tag archives: not in sitemap, found via Store API product data (HTTP 200).
brands, tags = {}, {}
for p in products:
    for b in p['brands']: brands[b['link']] = b['name']
    for tg in p['tags']: tags[tg['link']] = tg['name']
for url, name in sorted(brands.items()):
    add(url, t(name), 'Brand archive', 'Shop', 'collection', note='Found via API brands; not in sitemap')
for url, name in sorted(tags.items()):
    add(url, t(name), 'Tag archive', 'Shop', 'collection', note='Found via API tags; not in sitemap')

for s in posts:
    add(s['link'], t(s['title']['rendered']), 'Blog article', 'Blog', 'article')

for p in sorted(products, key=lambda p: p['slug']):
    cat = p['categories'][0]['name'] if p['categories'] else ''
    add(p['permalink'], t(p['name']), 'Product', t(cat), 'product',
        note=f"{p['type']}{', on sale' if p['on_sale'] else ''}, {len(p['images'])} images")

for r in rows:
    if r['URL'].endswith('/product/chevron-chair-brass-leg/'):
        r['Content status'] = 'Inaccessible (original)'
        r['Notes'] += '; original page is an infinite 301 loop with /chevron-chair-brass-tip-leg-2/ – built from Store API data'

order = ['Homepage', 'Shop (all products)', 'Category', 'Subcategory', 'Product', 'Blog archive', 'Blog article']
rows.sort(key=lambda r: (order.index(r['Page type']) if r['Page type'] in order else len(order), r['Page type'], r['URL']))
out = ROOT / 'docs' / 'page-inventory.csv'
out.parent.mkdir(exist_ok=True)
with open(out, 'w', newline='', encoding='utf-8-sig') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0]))
    w.writeheader(); w.writerows(rows)

from collections import Counter
print(len(rows), 'rows ->', out)
for k, v in Counter(r['Page type'] for r in rows).items(): print(f'  {k}: {v}')
print('templates:', dict(Counter(r['Template'] for r in rows)))
