"""Transforms raw API dumps (tools/source) into Shopify-shaped JSON under data/ and an image manifest.
Run: python -I tools/build-data.py
Outputs:
  data/product-index.json      lightweight cards (search, grids, filters)
  data/products/<handle>.json  full product (options/variants/images/metafields)
  data/collections/<handle>.json  categories, brands, tags, shop
  data/blog-index.json, data/blog/<handle>.json
  tools/image-manifest.json    remote -> local image jobs for fetch-images.py
"""
import glob, html, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC, DATA = ROOT / 'tools' / 'source', ROOT / 'data'
ORIGIN = 'https://richmondofficefurniture.com.au'
UPLOADS = ORIGIN + '/wp-content/uploads/'

def load(pattern):
    return [x for f in sorted(glob.glob(str(SRC / pattern))) for x in json.load(open(f, encoding='utf8'))]

def write(path, obj):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(obj, ensure_ascii=False, separators=(',', ':')), encoding='utf8')

t = lambda s: html.unescape(s or '').strip()
money = lambda cents: round(int(cents) / 100, 2) if cents not in (None, '') else None

images = {}  # local path -> remote url

def local_image(url, size):
    """Map an uploads URL to a local WebP path; size 'full' (<=800px) or 'thumb' (300px). Registers the download."""
    if not url or not url.startswith(UPLOADS):
        return url
    rel = re.sub(r'-\d+x\d+(?=\.\w+$)', '', url[len(UPLOADS):])  # strip WP size suffix
    rel = re.sub(r'\.\w+$', '', rel)
    local = f"/assets/images/products/{rel}{'-300' if size == 'thumb' else ''}.webp"
    images.setdefault(local, url)
    return local

def pick(img, width):
    """Pick the srcset entry with exactly `width`, else the largest below 1100, else src."""
    best = None
    for part in (img.get('srcset') or '').split(','):
        m = re.match(r'\s*(\S+)\s+(\d+)w', part)
        if m:
            u, w = m.group(1), int(m.group(2))
            if w == width: return u
            if w < 1100 and (best is None or w > best[1]): best = (u, w)
    return best[0] if best and width > 300 else (img.get('thumbnail') if width == 300 else img['src'])

def image_rec(img):
    return {'src': local_image(pick(img, 800), 'full'), 'thumb': local_image(img.get('thumbnail') or pick(img, 300), 'thumb'),
            'alt': t(img.get('alt')) or t(img.get('name'))}

products = load('products-*.json')
variations = load('variations-*.json')
cats = load('cats-*.json')
posts = load('posts.json')
rank = {k: {pid: i for i, pid in enumerate(json.load(open(SRC / f'rank-{k}.json')))} for k in ('menu_order', 'popularity', 'date')}
var_by_parent = {}
for v in variations:
    var_by_parent.setdefault(v['parent'], []).append(v)
id2handle = {p['id']: p['slug'] for p in products}
cat_by_id = {c['id']: c for c in cats}

# ---------- products ----------
index = []
colors = {}
for p in products:
    opts = [a for a in p['attributes'] if a['has_variations']]
    options = [{'name': a['name'].rstrip(':'), 'values': [t(x['name']) for x in a['terms']]} for a in opts]
    term_name = {(a['name'], x['slug']): t(x['name']) for a in opts for x in a['terms']}
    variants = []
    vmap = {v['id']: v for v in var_by_parent.get(p['id'], [])}
    for pv in p['variations']:
        v = vmap.get(pv['id'])
        if not v:
            continue
        vals = [term_name.get((a['name'], a['value']), a['value']) for a in pv['attributes']]  # '' = "any"
        variants.append({'id': v['id'], 'title': ' / '.join(x or 'Any' for x in vals), 'options': vals,
                         'price': money(v['prices']['price']), 'compare_at_price': money(v['prices']['regular_price']) if v['on_sale'] else None,
                         'sku': v['sku'], 'image': image_rec(v['images'][0])['src'] if v['images'] else None,
                         'available': v['is_in_stock']})
    pr = p['prices']
    rng = pr.get('price_range') or {}
    pmin, pmax = money(rng.get('min_amount') or pr['price']), money(rng.get('max_amount') or pr['price'])
    imgs = [image_rec(i) for i in p['images']]
    collections = [c['slug'] for c in p['categories']]
    rec = {
        'id': p['id'], 'handle': p['slug'], 'title': t(p['name']), 'type': p['type'],
        'body_html': p['description'], 'short_description': p['short_description'],
        'vendor': t(p['brands'][0]['name']) if p['brands'] else '', 'vendor_handle': p['brands'][0]['slug'] if p['brands'] else '',
        'tags': [x['slug'] for x in p['tags']], 'collections': collections,
        'categories': [{'handle': c['slug'], 'title': t(c['name']), 'url': c['link'].replace(ORIGIN, '')} for c in p['categories']],
        'sku': p['sku'], 'price_min': pmin, 'price_max': pmax,
        'compare_at_price': money(pr['regular_price']) if p['on_sale'] and p['type'] == 'simple' else None,
        'on_sale': p['on_sale'], 'available': p['is_in_stock'],
        'options': options, 'variants': variants, 'images': imgs,
        'dimensions': p.get('formatted_dimensions') or '', 'weight': p.get('formatted_weight') or '',
        'metafields': {},  # filled by build-product-extras.py from page HTML (tabs, related, assembly docs)
    }
    write(DATA / 'products' / f"{p['slug']}.json", rec)
    index.append({'h': p['slug'], 't': rec['title'], 'min': pmin, 'max': pmax,
                  'cmp': rec['compare_at_price'], 'sale': p['on_sale'], 'img': imgs[0]['thumb'] if imgs else None,
                  'img2': imgs[1]['thumb'] if len(imgs) > 1 else None, 'c': collections, 'b': rec['vendor_handle'], 'tg': rec['tags'],
                  'var': p['type'] == 'variable', 'r': [rank[k][p['id']] for k in ('menu_order', 'popularity', 'date')],
                  'col': [x['slug'] for a in p['attributes'] if a.get('taxonomy') == 'pa_color' for x in a['terms']]})
    for a in p['attributes']:
        if a.get('taxonomy') == 'pa_color':
            colors.update({x['slug']: t(x['name']) for x in a['terms']})
index.sort(key=lambda x: x['r'][0])
write(DATA / 'product-index.json', index)
# sidebar "Color" filter on collection pages (original: global pa_color attribute, sorted by name)
write(DATA / 'filters.json', {'color': [{'slug': k, 'name': v} for k, v in sorted(colors.items(), key=lambda kv: kv[1].lower())]})

# ---------- collections ----------
def children(cid):
    return [c['slug'] for c in sorted(cats, key=lambda c: t(c['name'])) if c['parent'] == cid]

for c in cats:
    parent = cat_by_id.get(c['parent'])
    path = c['permalink'].replace(ORIGIN, '')
    write(DATA / 'collections' / f"{c['slug']}.json", {
        'handle': c['slug'], 'title': t(c['name']), 'url': path, 'kind': 'category',
        'body_html': c.get('description') or '', 'count': c['count'],
        'image': local_image(c['image']['src'], 'full') if c.get('image') else None,
        'parent': {'handle': parent['slug'], 'title': t(parent['name']), 'url': parent['permalink'].replace(ORIGIN, '')} if parent else None,
        'children': children(c['id']),
    })
brands, tags = {}, {}
for p in products:
    for b in p['brands']: brands[b['slug']] = (t(b['name']), b['link'].replace(ORIGIN, ''))
    for x in p['tags']: tags[x['slug']] = (t(x['name']), x['link'].replace(ORIGIN, ''))
for kind, d in (('brand', brands), ('tag', tags)):
    for slug, (name, url) in d.items():
        write(DATA / 'collections' / f'{kind}--{slug}.json', {'handle': f'{kind}--{slug}', 'title': name, 'url': url,
              'kind': kind, 'body_html': '', 'image': None, 'parent': None, 'children': []})
write(DATA / 'collections' / 'shop.json', {'handle': 'shop', 'title': 'Shop', 'url': '/shop/', 'kind': 'shop', 'body_html': '',
      'image': None, 'parent': None, 'children': [c['slug'] for c in cats if c['parent'] == 0]})
# URL path -> collection handle, so the collection template can resolve nested category URLs.
write(DATA / 'collection-routes.json', {
    **{c['permalink'].replace(ORIGIN, ''): c['slug'] for c in cats},
    **{u: f'brand--{s}' for s, (_, u) in brands.items()}, **{u: f'tag--{s}' for s, (_, u) in tags.items()},
    '/shop/': 'shop'})
write(DATA / 'category-tree.json', [{'handle': c['slug'], 'title': t(c['name']), 'url': c['permalink'].replace(ORIGIN, ''),
      'count': c['count'], 'children': [{'handle': k['slug'], 'title': t(k['name']), 'url': k['permalink'].replace(ORIGIN, ''), 'count': k['count']}
                                          for k in sorted(cats, key=lambda k: t(k['name'])) if k['parent'] == c['id']]}
      for c in sorted(cats, key=lambda c: t(c['name'])) if c['parent'] == 0])

# ---------- blog ----------
blog_index = []
for s in sorted(posts, key=lambda s: s['date'], reverse=True):
    fm = ((s.get('_embedded') or {}).get('wp:featuredmedia') or [{}])[0]
    img = fm.get('source_url')
    sizes = (fm.get('media_details') or {}).get('sizes') or {}
    card = (sizes.get('medium_large') or sizes.get('large') or {}).get('source_url') or img
    rec = {'handle': s['slug'], 'title': t(s['title']['rendered']), 'url': s['link'].replace(ORIGIN, ''),
           'published_at': s['date'], 'excerpt': t(re.sub('<[^>]+>', '', s['excerpt']['rendered'])),
           'image': local_image(img, 'full').replace('/products/', '/blog/') if img else None,
           'card_image': local_image(card, 'full').replace('/products/', '/blog/') if card else None,
           'body_html': s['content']['rendered']}
    if img: images[rec['image']] = images.pop(local_image(img, 'full'))
    if card: images[rec['card_image']] = images.pop(local_image(card, 'full'), card)
    write(DATA / 'blog' / f"{s['slug']}.json", rec)
    blog_index.append({k: rec[k] for k in ('handle', 'title', 'url', 'published_at', 'excerpt', 'card_image')})
write(DATA / 'blog-index.json', blog_index)

write(ROOT / 'tools' / 'image-manifest.json', [{'out': k, 'url': v} for k, v in sorted(images.items())])
print(f'products {len(products)}, variants {sum(len(var_by_parent.get(p["id"], [])) for p in products)}, '
      f'collections {len(cats) + len(brands) + len(tags) + 1}, posts {len(posts)}, images {len(images)}')
