"""Copy each original page's <title> and meta description into the matching data JSON as `seo`.

Reads tools/source/html/{category,product,post,page}/*.html (saved by fetch-source.py).
Run after build-data.py:  python -I tools/build-seo.py
"""
import html, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC, DATA = ROOT / 'tools/source/html', ROOT / 'data'


def seo_of(path):
    s = path.read_text(encoding='utf-8', errors='replace')
    t = re.search(r'<title>(.*?)</title>', s, re.S)
    d = re.search(r'<meta name="description" content="([^"]*)"', s)
    return {'title': html.unescape(t.group(1)).strip() if t else '', 'description': html.unescape(d.group(1)).strip() if d else ''}


def apply(json_path, seo):
    if not json_path.exists():
        return False
    rec = json.loads(json_path.read_text(encoding='utf-8'))
    rec['seo'] = seo
    json_path.write_text(json.dumps(rec, ensure_ascii=False, indent=1), encoding='utf-8')
    return True


done = {'category': 0, 'product': 0, 'post': 0, 'shop': 0}
routes = json.loads((DATA / 'collection-routes.json').read_text(encoding='utf-8'))
for f in (SRC / 'category').glob('*.html'):
    url = '/product-category/' + f.stem.replace('__', '/') + '/'
    if url in routes:
        done['category'] += apply(DATA / 'collections' / f'{routes[url]}.json', seo_of(f))
if (SRC / 'page/shop.html').exists():
    done['shop'] += apply(DATA / 'collections/shop.json', seo_of(SRC / 'page/shop.html'))
for f in (SRC / 'product').glob('*.html'):
    done['product'] += apply(DATA / 'products' / f'{f.stem}.json', seo_of(f))
for f in (SRC / 'post').glob('*.html'):
    done['post'] += apply(DATA / 'blog' / f'{f.stem}.json', seo_of(f))
print(done)
