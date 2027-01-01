"""The handoff's pictures, as WebP for the site.
python3 -I tools/assignments/assets.py <folder with assets/ and thumbnails/> public/cases/assignments

Every PNG/JPEG in the folder's assets/ becomes <name>.webp; every PNG in its thumbnails/ becomes thumb-<name>.webp (the
Projects cards' pictures) at its own size. Only the names found are written: a folder that holds some of the pictures
replaces those and leaves the rest (the image replacements of 1 Jan 2027, p502, held 72 of the 80).

Size (p502). `design-sizes.json` is each picture's size in the first handoffs — the size the pages were laid out
round, in CSS px. A picture that arrives larger than that (the replacements are Figma exports at 4x) is saved at up to
three times its design size, and the page is told how dense it is (build.mjs, `srcset … 3x`), so it takes exactly the
room it took before. Three, not four: measured on the built pages, the most any picture is ever shown at is 2.7 device
pixels per design pixel (an enlarged screen on a 3x phone; 2.5 in an article), so 3x is above every use with a tenth to
spare, at a little over half the memory a phone needs to hold a 4x screen (a 1680 x 4184 screen is 28 MB decoded, and a
page shows up to nineteen). A picture not in design-sizes.json is saved at its own size and is its own design size.

Quality 88; lossless where that is no more than a tenth larger (flat marks and labels). The font and the licence are
not copied: 04 has Outfit. Also writes tools/assignments/sizes.json, every picture's saved width and height, from the
output folder (build.mjs needs it)."""
import io, json, os, sys
from PIL import Image

here = os.path.dirname(os.path.abspath(__file__))
src, out = sys.argv[1], sys.argv[2]
DESIGN = json.load(open(os.path.join(here, 'design-sizes.json')))
CAP = 3
os.makedirs(out, exist_ok=True)

def webp(im, dst):
    lossy, exact = io.BytesIO(), io.BytesIO()
    im.save(lossy, 'WEBP', quality=88, method=6)
    im.save(exact, 'WEBP', lossless=True, method=6)
    data = exact.getvalue() if len(exact.getvalue()) <= 1.1 * len(lossy.getvalue()) else lossy.getvalue()
    open(dst, 'wb').write(data)
    return len(data)

def smaller(im, w, h):
    if im.mode == 'RGBA':  # scaled with its colour weighted by its alpha, so a soft edge does not pick up a dark fringe
        return im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')
    return im.resize((w, h), Image.LANCZOS)

before = after = n = 0
adir = os.path.join(src, 'assets')
for f in sorted(os.listdir(adir)) if os.path.isdir(adir) else []:
    stem, ext = os.path.splitext(f)
    if ext.lower() not in ('.png', '.jpeg', '.jpg'): continue
    p = os.path.join(adir, f); im = Image.open(p); before += os.path.getsize(p)
    im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
    if stem in DESIGN:
        dw, dh = DESIGN[stem]
        k = min(CAP, im.width / dw)
        if k > 1.01:
            k = int(k) if abs(k - round(k)) < .02 else k  # a whole number where the export is one
            w, h = round(dw * k), round(dh * k)
            if (w, h) != im.size: im = smaller(im, w, h)
    after += webp(im, os.path.join(out, stem + '.webp')); n += 1

# the Projects cards' thumbnails (the second draft's thumbnails/<slug>.png; p494): thumb-<slug>.webp at the size given —
# 1400 x 1512 first, 2100 x 2268 from the replacements (the card draws it at the card's size whatever its pixels)
tdir = os.path.join(src, 'thumbnails')
for f in sorted(os.listdir(tdir)) if os.path.isdir(tdir) else []:
    stem, ext = os.path.splitext(f)
    if ext.lower() != '.png': continue
    p = os.path.join(tdir, f); before += os.path.getsize(p)
    after += webp(Image.open(p).convert('RGB'), os.path.join(out, f'thumb-{stem}.webp')); n += 1

# each picture's saved size (build.mjs reads this: a missing picture stops the build; its density is this over its design size)
sizes = {os.path.splitext(f)[0]: list(Image.open(os.path.join(out, f)).size) for f in sorted(os.listdir(out)) if f.endswith('.webp')}
json.dump(sizes, open(os.path.join(here, 'sizes.json'), 'w'), separators=(',', ':'))
print(f'{n} written, {before / 1e6:.1f} MB -> {after / 1e6:.1f} MB; {len(sizes)} pictures in {out}')
