"""The phone background's grain tiles (p534, a try behind ?grain=): public/grain/{dark,light}-{1,2,3}.png.

Run from the repo:  python3 tools/phone-grain.py

Why: the phone's background is one baked, blurred picture (public/bg-phone-*.webp, p439). It holds 48 grey levels in the
dark theme and 39 in the light one, so a single level stays flat for up to 40 px and then steps: bands, clearest on the
Workflow page, where the hands float on the bare background. A fine grain laid over the picture breaks the steps' edges up.

A tile is 150 x 150 px and is shown at 50 x 50 CSS px, so on a 3x phone one grain is one screen pixel. Each pixel is white or
black with a small alpha: laid over the picture it moves the grey under it by up to +-A levels (of 255), A by strength:
1 -> 1.5, 2 -> 2.5, 3 -> 4. The spread is triangular (most pixels move little). The alpha is worked out for the picture's
middle grey in each theme, so the grain is the same strength in both.
"""
import numpy as np
from PIL import Image
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'public' / 'grain'
MID = {'dark': 32, 'light': 180}          # the picture's middle grey, of 255
AMP = {1: 1.5, 2: 2.5, 3: 4.0}            # how far a pixel moves the grey under it, in levels
N = 150

def tile(theme: str, k: int) -> Image.Image:
    rng = np.random.default_rng(534 * 10 + k + (0 if theme == 'dark' else 5))
    d = (rng.random((N, N)) - rng.random((N, N))) * AMP[k]           # triangular, -A..A
    up = np.clip(np.round(d * 255 / (255 - MID[theme])), 0, 255)       # white pixels: alpha that lifts by d
    dn = np.clip(np.round(-d * 255 / MID[theme]), 0, 255)              # black pixels: alpha that lowers by d
    # a palette picture: index = the pixel's alpha, doubled, plus one for white. A few dozen entries, nothing lost, a small file
    idx = (np.where(d > 0, up, dn) * 2 + (d > 0)).astype(np.uint8)
    top = int(idx.max()) + 1
    im = Image.fromarray(idx, 'P')
    im.putpalette(sum(([255, 255, 255] if i % 2 else [0, 0, 0] for i in range(top)), []))
    im.info['transparency'] = bytes(i // 2 for i in range(top))
    return im

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    for theme in MID:
        for k in AMP:
            p = OUT / f'{theme}-{k}.png'; tile(theme, k).save(p, optimize=True); print(p.name, p.stat().st_size, 'bytes')
