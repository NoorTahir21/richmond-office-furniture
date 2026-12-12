"""Downloads images from a manifest and stores them as WebP (idempotent).
Usage: python -I tools/fetch-images.py tools/image-manifest.json [max_width]
Manifest: [{"out": "/assets/images/...webp", "url": "https://..."}]. '-300' outputs are resized to 300px wide;
others to max_width (default 800). Non-image files (pdf/svg) are saved as-is.
"""
import io, json, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130 Safari/537.36'}
jobs = json.load(open(sys.argv[1], encoding='utf8'))
MAXW = int(sys.argv[2]) if len(sys.argv) > 2 else 800

def run(job):
    dest = ROOT / job['out'].lstrip('/')
    if dest.exists() and dest.stat().st_size:
        return 'skip'
    dest.parent.mkdir(parents=True, exist_ok=True)
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(urllib.parse.quote(job['url'], safe=':/?&=%'), headers=UA), timeout=90) as r:
                data = r.read()
            break
        except Exception as e:
            err = e; time.sleep(2 * (i + 1))
    else:
        return f"fail {job['url']} {err}"
    if dest.suffix != '.webp':
        dest.write_bytes(data); return 'ok'
    im = Image.open(io.BytesIO(data))
    im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
    w = job.get('w') or (300 if dest.stem.endswith('-300') else MAXW)
    if im.width > w:
        im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    im.save(dest, 'WEBP', quality=82, method=4)
    time.sleep(0.1)
    return 'ok'

with ThreadPoolExecutor(4) as ex:
    res = list(ex.map(run, jobs))
fails = [r for r in res if r.startswith('fail')]
print({'ok': res.count('ok'), 'skip': res.count('skip'), 'fail': len(fails)})
for f in fails: print(f)
