#!/usr/bin/env python3
"""Night desk (05): make the web layers from the D4 master package.

    python3 -I tools/d4/build-web-assets.py /path/to/D4-Portfolio public/d4 src/lab/05-night-desk/scene.json tools/d4/d5-additions

Any further arguments are folders of additions to the master: each holds an `additions.json` (layers in the master's own
coordinates, with `id`, `group`, `z`, `src`, `x`, `y`, `w`, `h`, `role`) and the PNGs it names. Their layers are merged
into the master's by id and take their place in the draw order by `z`. The first such folder is his "D5" update
(30 Dec: the USB-C cable to the iPad, the Mac mini on the organizer with the sleeve's edge fill, the Apple Pencil on the
iPad's top edge); it is small, so it is kept in the repo (tools/d4/d5-additions, with its handoff note).

The master (5,917 x 3,963, 44 PNG layers, ~73 MB) is not kept in the repo. This writes its layers at exactly half
size, as lossless WebP, plus the two screen masks and the prints' title font, and scene.json (the third argument: the page imports
it). scene.json keeps the master's own
coordinate system (the handoff's numbers apply as written); only the bitmaps are half size.

What it takes care of:
  - each layer is padded out to even pixel bounds before it is halved (a plain 2 x 2 average), so the half-size bitmap
    is exactly the master seen at half size, with no resampling shift between layers;
  - the halving runs on premultiplied alpha, so soft edges and shadows keep their colour and get no dark fringe;
  - the frames. In the master a frame is shadow, bezel, art, glass, with the art and the glass cut to the same
    rectangle as the bezel's opening. Drawn at any size but the master's, three edges that coincide are each softened
    on their own and the light print shows as a hairline round the dark edge. So here the art and the glass are
    bled a few pixels past the opening (their edge pixels repeated) and the bezel goes on top of them: the only edge
    left at the opening is the bezel's own. At full size the picture is identical (checked: the bezel is fully clear
    inside the opening and fully solid for 6 px round it);
  - the wall is a 16-bit dark gradient. A browser shows 8 bits, where a dark gradient bands, so it is brought to 8 bits
    with a fine triangular dither (the noise is under one grey level and fixed, so builds are repeatable);
  - the desk is given a run past both sides of the canvas (see RUN below), for windows wider than the scene;
  - the frames' glass is not used (30 Dec, Nitish, on seeing his projects under it: "not the overlay for sure, because
    that is dimming the creatives a lot … the shadows around the frame inside are enough. A bit of vignetting is fine
    based on … where the light is coming from"). The package's glass layer is three things in one: a grey veil over the
    whole print (29–47% opaque at its clearest point), the shading the frame throws on the print just inside its edge,
    and a vignette, deeper under the top rail. Here the veil is taken out and the rest kept: each frame gets a "shade"
    layer, near-black, whose opacity is the glass's own with its clearest level removed — (a − a0) / (1 − a0) — so the
    inner shadow and the vignette are the artwork's own, in the artwork's own direction of light, and the middle of a
    print is untouched;
  - the first frame's ground, for B (he: "the background of the bee … the one from the reference image, which was
    initially there"): the first print's paper as the approved still shows it — the paper under the glass — worked back
    so that with the shade layer over it the result is the still's own grey (frames/1-intro/ground.webp). That grey
    was right against the still and too dark on the wall once the other prints had lost their veil (he, the same day:
    "the background of AI is much more darker now … it should definitely be lighter than this"), so only a part of the
    still's darkening is kept (GROUND_KEEP): the same paper, the same soft fall-off, lighter;
  - the static smoke is left out (30 Dec, Nitish: "the cigarette that is placed, you can remove, the smoke, because
    that is static. We will create a live smoke effect"): the ashtray and the cigarette stay.
"""
import json, os, shutil, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

Image.MAX_IMAGE_PIXELS = None
S = 2  # master pixels per web pixel


def halve_rgba(im):
    """Box-filter an RGBA image down by S on premultiplied alpha. Size must be a multiple of S."""
    a = np.asarray(im.convert('RGBA'), dtype=np.float64) / 255.0
    h, w = a.shape[:2]
    rgb, al = a[..., :3] * a[..., 3:4], a[..., 3:4]
    rgb = rgb.reshape(h // S, S, w // S, S, 3).mean(axis=(1, 3))
    al = al.reshape(h // S, S, w // S, S, 1).mean(axis=(1, 3))
    out = np.where(al > 0, rgb / np.maximum(al, 1e-9), 0)
    return Image.fromarray(np.round(np.concatenate([out, al], -1) * 255).astype(np.uint8), 'RGBA')


def pad_even(im, x, y, bleed=0):
    """Pad so the layer starts and ends on a multiple of S. With bleed, at least that many pixels are added on every
    side and filled by repeating the edge pixels (a frame's art and glass); without, the padding is transparent.
    Returns (image, x0, y0)."""
    w, h = im.size
    x0, y0 = ((x - bleed) // S) * S, ((y - bleed) // S) * S
    x1, y1 = -(-(x + w + bleed) // S) * S, -(-(y + h + bleed) // S) * S
    a = np.asarray(im.convert('RGBA'))
    pad = ((y - y0, y1 - y - h), (x - x0, x1 - x - w), (0, 0))
    a = np.pad(a, pad, mode='edge') if bleed else np.pad(a, pad, mode='constant')
    return Image.fromarray(a, 'RGBA'), x0, y0


DROP = {'smoke'}
BLEED = 6  # master px, under the bezel
SHADE = 12  # the shade layer's grey (0-255): near black
PAPER = 251  # the first print's paper, from the package's artwork
GROUND_KEEP = .3  # how much of the still's darkening of that paper B's ground keeps (1 = the still's grey, about 150; .3 = about 220)


def shade_of(glass):
    """The glass without its veil: an RGBA image, SHADE grey, opaque only where the glass is more than its clearest."""
    g = np.asarray(glass.convert('RGBA')).astype(np.float64)
    a = g[..., 3] / 255
    a0 = np.percentile(a, 1)
    s = np.clip((a - a0) / (1 - a0), 0, 1)
    # the glass's opacity is 8-bit and its vignette is drawn in few steps; stretched as above, over a pale print the
    # steps show as faint rings. So the vignette (where the shade is light) is smoothed, the sharp shadow at the edge
    # kept as it is, and the whole is dithered by under one level before it is stored
    soft = gaussian_filter(np.pad(s, 40, mode='edge'), 14)[40:-40, 40:-40]
    w = np.clip((s - .10) / .15, 0, 1); w = w * w * (3 - 2 * w)
    s = soft * (1 - w) + s * w
    rng = np.random.default_rng(11)
    al = np.clip(s * 255 + (rng.random(s.shape) - rng.random(s.shape)) * .5, 0, 255)
    out = np.empty(g.shape); out[..., :3] = SHADE; out[..., 3] = al
    return Image.fromarray(np.round(out).astype(np.uint8), 'RGBA'), s


def ground_under(glass, s, paper=PAPER, keep=GROUND_KEEP, cap=255):
    """The paper as the still shows it under the glass, worked back so the shade layer over it gives that same grey.
    `paper` is the print's own ground under the glass; `keep` is how much of the glass's change to it is kept; `cap`
    is the lightest the ground may be (under the frame's deepest shadow the working back divides by almost nothing: on a
    dark ground that left a bright strip along one rail, p466)."""
    g = np.asarray(glass.convert('RGBA')).astype(np.float64)
    a = g[..., 3:4] / 255
    seen = paper * (1 - a) + g[..., :3] * a
    seen = paper - (paper - seen) * keep
    back = (seen - SHADE * s[..., None]) / np.maximum(1 - s[..., None], .05)
    if cap < 255: back = np.minimum(back, cap)  # only where a cap is asked for: the first print's ground is made as it was
    back = gaussian_filter(np.pad(back, ((40, 40), (40, 40), (0, 0)), mode='edge'), (14, 14, 0))[40:-40, 40:-40]  # its steps smoothed, as the shade's are
    rng = np.random.default_rng(7)  # a fine dither, as on the wall: it is a smooth gradient
    back = back + (rng.random(back.shape[:2]) - rng.random(back.shape[:2]))[..., None] * .5
    return Image.fromarray(np.clip(np.round(back), 0, 255).astype(np.uint8), 'RGB')



def wall(src, dst):
    a = np.asarray(Image.open(src)).astype(np.float64)  # I;16, 0..65535
    h, w = a.shape[0] // S * S, a.shape[1] // S * S
    odd = (a.shape[0] - h, a.shape[1] - w)
    # the canvas is odd both ways (5,917 x 3,963): repeat the last row and column so the wall covers the half-size stage
    a = np.pad(a, ((0, S - odd[0] if odd[0] else 0), (0, S - odd[1] if odd[1] else 0)), mode='edge')
    h, w = a.shape
    a = a.reshape(h // S, S, w // S, S).mean(axis=(1, 3)) / 257.0  # 0..255, fractional
    rng = np.random.default_rng(5)
    d = rng.random(a.shape) - rng.random(a.shape)  # triangular, -1..1 grey level
    out = np.clip(np.round(a + d * .5), 0, 255).astype(np.uint8)
    Image.fromarray(out, 'L').save(dst, 'WEBP', lossless=True, quality=100, method=6)
    return out.shape[1], out.shape[0]


def main():
    master, out = sys.argv[1], sys.argv[2]
    m = json.load(open(os.path.join(master, 'manifest.json')))
    have = {l['id'] for l in m['layers']}
    for extra in sys.argv[4:]:
        add = json.load(open(os.path.join(extra, 'additions.json')))
        assert (add['canvas']['width'], add['canvas']['height']) == (m['canvas']['width'], m['canvas']['height']), 'additions are for another canvas'
        for l in add['layers']:
            assert l['id'] not in have, ('already in the scene', l['id'])
            have.add(l['id']); m['layers'].append({**l, '_root': extra})
    os.makedirs(out, exist_ok=True)
    layers, grounds, grounds_dark = [], {}, {}
    for sub in ('frames', 'desk', 'foreground', 'room'):  # made afresh each time, so nothing stale is left behind
        shutil.rmtree(os.path.join(out, sub), ignore_errors=True)
    for l in m['layers']:
        if l['id'] in DROP: continue
        src = os.path.join(l.get('_root', master), l['src'])
        rel = os.path.splitext(l['src'])[0] + '.webp'
        dst = os.path.join(out, rel)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        z = l['z']
        if l['id'] == 'wall':
            w, h = wall(src, dst)
            x0, y0, w, h = 0, 0, w * S, h * S
        else:
            im = Image.open(src)
            assert im.size == (l['w'], l['h']), (l['id'], im.size)
            framed = l['group'].startswith('frame-')
            if framed and l['role'] == 'glass':  # the glass becomes the shade (see the note at the top)
                glass = im
                im, s_map = shade_of(glass)
                rel = os.path.dirname(l['src']) + '/shade.webp'; dst = os.path.join(out, rel)
                l = {**l, 'id': l['id'].replace('-glass', '-shade'), 'role': 'shade'}
                if l['group'] == 'frame-intro':
                    gim, gx, gy = pad_even(ground_under(glass, s_map), l['x'], l['y'], BLEED)
                    grel = os.path.dirname(l['src']) + '/ground.webp'
                    halve_rgba(gim).convert('RGB').save(os.path.join(out, grel), 'WEBP', lossless=True, quality=100, method=6)
                    grounds['intro'] = grel
                if l['group'] == 'frame-motion':
                    # the lower-left frame's dark ground (p466; he: "there is some specific type of the gradient which was
                    # already there in the frame which is on the left … The gradient was dark and a little light also
                    # based on where the light was coming from. So we'll try one of the darker variant as well"): the
                    # package's poster there is black (2 of 255), and what the approved still shows is that black under
                    # the glass — a charcoal, lighter where the room's light falls on the glass. All of it kept.
                    gim, gx, gy = pad_even(ground_under(glass, s_map, paper=2, keep=1, cap=48), l['x'], l['y'], BLEED)
                    grel = os.path.dirname(l['src']) + '/ground-dark.webp'
                    halve_rgba(gim).convert('RGB').save(os.path.join(out, grel), 'WEBP', lossless=True, quality=100, method=6)
                    grounds_dark['motion'] = grel
            im, x0, y0 = pad_even(im, l['x'], l['y'], BLEED if framed and l['role'] in ('content', 'shade') else 0)
            w, h = im.size
            im = halve_rgba(im)
            opaque = np.asarray(im)[..., 3].min() == 255
            (im.convert('RGB') if opaque else im).save(dst, 'WEBP', lossless=True, quality=100, method=6, exact=False)
            if framed and l['role'] == 'bezel': z += 2.5  # above its glass
        e = {'id': l['id'], 'group': l['group'], 'z': z, 'src': rel, 'x': x0, 'y': y0, 'w': w, 'h': h, 'role': l['role']}
        if 'slot' in l: e['slot'] = l['slot']
        layers.append(e)
    # the desk's run. In the still the desk leaves the picture at both sides, so in a window wider than the scene it
    # has to carry on to the window's edges, not end where the canvas ends. Its outermost column, repeated: two strips
    # (RUN master px each) that the page fills with a small tile. Kept no longer than needed: they are part of the desk's
    # moving box, and the browser keeps that box as one picture.
    RUN, TILE = 6000, 128  # master px: enough for a window four and a half times as wide as it is tall
    t = next(e for e in layers if e['id'] == 'table')
    tm = next(l for l in m['layers'] if l['id'] == 'table')
    tb = Image.open(os.path.join(master, tm['src'])).convert('RGBA')
    LAP = 6  # the strips run this far under the table's ends: two edges that only touch leave a dark hairline when scaled
    for side, col, x in (('left', 0, tm['x'] - RUN + LAP), ('right', tb.size[0] - 1, tm['x'] + tm['w'] - LAP)):
        rel = f'desk/surface-run-{side}.webp'
        # the master's own end column (the half-size bitmap's last column can be half clear, where the layer was padded)
        # a tile at the table's own pixel scale, repeated by the page: one bitmap stretched thousands of times sideways is
        # filtered differently from the table beside it and shows as a faint step where they meet
        strip, _, y0 = pad_even(tb.crop((col, 0, col + 1, tb.size[1])).resize((TILE, tb.size[1]), Image.NEAREST), 0, tm['y'])
        halve_rgba(strip).save(os.path.join(out, rel), 'WEBP', lossless=True, quality=100, method=6, exact=True)
        layers.append({'id': f'table-run-{side}', 'group': 'table', 'z': t['z'] - .5, 'src': rel, 'x': x, 'y': y0, 'w': RUN, 'h': strip.size[1], 'role': 'surface-run', 'tile': TILE})
    layers.sort(key=lambda e: e['z'])
    # the screen masks: alpha only matters; halve the same way
    slots = []
    for s in m['slots']:
        e = {'id': s['id'], 'group': s['group'], 'type': s['type'], 'rect': s['rect'], 'designSize': s['designSize'], 'default': s['default']}
        for k in ('title', 'ratio', 'shape', 'quad'):
            if k in s: e[k] = s[k]
        if s['id'] in grounds: e['ground'] = grounds[s['id']]
        if s['id'] in grounds_dark: e['groundDark'] = grounds_dark[s['id']]
        if 'mask' in s:
            x, y, w, h = s['rect']
            im, x0, y0 = pad_even(Image.open(os.path.join(master, s['mask'])), x, y)
            w, h = im.size
            rel = os.path.splitext(s['mask'])[0] + '.webp'
            halve_rgba(im).save(os.path.join(out, rel), 'WEBP', lossless=True, quality=100, method=6, exact=False)
            e['mask'] = {'src': rel, 'x': x0, 'y': y0, 'w': w, 'h': h}
        slots.append(e)
    scene = {
        'name': m['name'], 'bitmapScale': 1 / S, 'dropped': sorted(DROP),
        'canvas': {'w': m['canvas']['width'], 'h': m['canvas']['height']},
        'motion': {k: v for k, v in m['motion'].items() if isinstance(v, list)},
        'groups': [{'id': g['id'], 'label': g['label'], 'parent': g['parent']} for g in m['groups']],
        'slots': slots, 'layers': layers,
    }
    json.dump(scene, open(sys.argv[3] if len(sys.argv) > 3 else os.path.join(out, 'scene.json'), 'w'), separators=(',', ':'))
    # the prints' title face (Poppins Bold), as WOFF2 cut down to Latin text — 154 KB of TTF otherwise. Their label face
    # (Inter Bold) is already loaded by the site, and the iPad clock's (Bebas Neue) goes with the clock.
    fd = os.path.join(out, 'fonts')
    shutil.rmtree(fd, ignore_errors=True); os.makedirs(fd)
    from fontTools import subset
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga', 'ccmp', 'locl', 'mark', 'mkmk']
    f = subset.load_font(os.path.join(master, 'fonts', 'Poppins_700Bold.ttf'), o)
    sub = subset.Subsetter(o); sub.populate(unicodes=list(range(0x20, 0x7F)) + list(range(0xA0, 0x100)) + [0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x20B9, 0xD7])
    sub.subset(f); subset.save_font(f, os.path.join(fd, 'Poppins-700.woff2'), o)
    shutil.copy2(os.path.join(master, 'fonts', 'Poppins-OFL.txt'), os.path.join(fd, 'Poppins-OFL.txt'))
    tot = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(out) for f in fs)
    img = sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(out) for f in fs if f.endswith('.webp'))
    print(f'{len(layers)} layers, {len(slots)} slots -> {out}: {tot / 1e6:.2f} MB in all, {img / 1e6:.2f} MB of images')


if __name__ == '__main__':
    main()
