"""Downloads raw source data from the original site into tools/source/ (idempotent: skips files already present).
- variations-N.json : all product variations via Store API
- html/<kind>/<slug>.html : product pages, category pages (page 1), posts, pages  (for data the APIs lack)
Run: python -I tools/fetch-source.py
"""
import json, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

SRC = Path(__file__).resolve().parent / 'source'
B = 'https://richmondofficefurniture.com.au'
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130 Safari/537.36'}

def get(url, dest, tries=3):
    if dest.exists() and dest.stat().st_size > 0:
        return 'skip'
    dest.parent.mkdir(parents=True, exist_ok=True)
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(urllib.parse.quote(url, safe=':/?&=%'), headers=UA), timeout=60) as r:
                dest.write_bytes(r.read())
            time.sleep(0.3)  # be polite to the origin
            return 'ok'
        except Exception as e:
            err = e
            time.sleep(2 * (i + 1))
    print('FAIL', url, err)
    return 'fail'

jobs = [(f'{B}/wp-json/wc/store/v1/products?type=variation&per_page=100&page={i}', SRC / f'variations-{i}.json') for i in range(1, 66)]
for kind, listfile in [('product', 'product.txt'), ('category', 'product_cat.txt'), ('post', 'post.txt'), ('page', 'page.txt')]:
    for url in (SRC / listfile).read_text().split():
        slug = url.rstrip('/').split('/')[-1] if url.rstrip('/') != B else 'home'
        if kind == 'category':
            slug = '__'.join(url.rstrip('/').split('/product-category/')[1].split('/'))
        jobs.append((url, SRC / 'html' / kind / f'{slug}.html'))
for extra in ['accessories/garden-screens', 'chairs/beam-seating', 'sofas-lounges/australian-made-lounges',
              'workstations/5-person-workstation', 'workstations/6-person-workstation',
              'workstations/8-person-workstation', 'workstations/10-person-workstation']:
    jobs.append((f'{B}/product-category/{extra}/', SRC / 'html' / 'category' / (extra.replace('/', '__') + '.html')))
for p in ['my-account', 'cart', 'blog/page/2']:
    jobs.append((f'{B}/{p}/', SRC / 'html' / 'page' / (p.replace('/', '__') + '.html')))

with ThreadPoolExecutor(4) as ex:
    res = list(ex.map(lambda j: get(*j), jobs))
print({k: res.count(k) for k in set(res)}, 'of', len(jobs))
