"""Builds side-by-side images and a pixel-difference score for every docs/qa/<page>/<w>-orig.png + <w>-local.png pair.
Usage: python -I tools/qa-diff.py [page-folder ...]
Score = % of pixels whose RGB differs by more than 40 (over the overlapping height); height delta is reported separately.
"""
import sys
from pathlib import Path
from PIL import Image, ImageChops

QA = Path(__file__).resolve().parent.parent / 'docs' / 'qa'
folders = [QA / f for f in sys.argv[1:]] or [d for d in QA.iterdir() if d.is_dir()]
for d in folders:
    for orig in sorted(d.glob('*-orig.png'), key=lambda p: int(p.stem.split('-')[0])):
        w = orig.stem.split('-')[0]
        local = d / f'{w}-local.png'
        if not local.exists():
            continue
        a, b = Image.open(orig).convert('RGB'), Image.open(local).convert('RGB')
        h = min(a.height, b.height)
        diff = ImageChops.difference(a.crop((0, 0, a.width, h)), b.crop((0, 0, a.width, h))).convert('L').point(lambda v: 255 if v > 40 else 0)
        score = 100 * sum(1 for v in diff.getdata() if v) / (a.width * h)
        side = Image.new('RGB', (a.width * 2 + 20, max(a.height, b.height)), 'white')
        side.paste(a, (0, 0)); side.paste(b, (a.width + 20, 0))
        side.save(d / f'{w}-side.png')
        print(f'{d.name:40} {w:>5}px  diff {score:5.1f}%  height orig {a.height} local {b.height} ({b.height - a.height:+d})')
