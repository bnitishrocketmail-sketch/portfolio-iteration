"""The handoff's pictures, as WebP for the site.
python3 -I tools/assignments/assets.py <handoff folder> public/cases/assignments
Every PNG/JPEG in its assets/ folder becomes <name>.webp at its own size (quality 90; the small flat UI crops under
40 KB are kept lossless). The font and the licence are not copied: 04 has Outfit. Also writes tools/assignments/sizes.json,
every picture's width and height, from the output folder."""
import os, sys
from PIL import Image

src, out = os.path.join(sys.argv[1], 'assets'), sys.argv[2]
os.makedirs(out, exist_ok=True)
before = after = 0
for f in sorted(os.listdir(src)):
    stem, ext = os.path.splitext(f)
    if ext.lower() not in ('.png', '.jpeg', '.jpg'): continue
    p = os.path.join(src, f); im = Image.open(p); before += os.path.getsize(p)
    im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
    dst = os.path.join(out, stem + '.webp')
    if os.path.getsize(p) < 40_000: im.save(dst, lossless=True, method=6)
    else: im.save(dst, quality=90, method=6)
    after += os.path.getsize(dst)
# the Projects cards' thumbnails (the second draft's thumbnails/<slug>.png, 1400 x 1512; p494): thumb-<slug>.webp at that
# size for the open card, thumb-<slug>-s.webp at 480 wide for the folded card's top
tdir = os.path.join(sys.argv[1], 'thumbnails')
if os.path.isdir(tdir):
    for f in sorted(os.listdir(tdir)):
        stem, ext = os.path.splitext(f)
        if ext.lower() != '.png': continue
        im = Image.open(os.path.join(tdir, f)).convert('RGB'); before += os.path.getsize(os.path.join(tdir, f))
        im.save(os.path.join(out, f'thumb-{stem}.webp'), quality=88, method=6)
        im.resize((480, round(480 * im.height / im.width)), Image.LANCZOS).save(os.path.join(out, f'thumb-{stem}-s.webp'), quality=86, method=6)
        after += os.path.getsize(os.path.join(out, f'thumb-{stem}.webp')) + os.path.getsize(os.path.join(out, f'thumb-{stem}-s.webp'))
# each picture's size, for the page to keep its place before it has loaded (build.mjs reads this; p493)
import json
sizes = {os.path.splitext(f)[0]: list(Image.open(os.path.join(out, f)).size) for f in sorted(os.listdir(out)) if f.endswith('.webp')}
json.dump(sizes, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sizes.json'), 'w'), separators=(',', ':'))
print(f'{len(os.listdir(out))} pictures, {before / 1e6:.1f} MB -> {after / 1e6:.1f} MB')
