"""The glass-shaped mask for a device's screen whose display was measured off a layer (the package gives none).

    python3 -I tools/d4/make-screen-mask.py public/d4/screens/phone-mask.webp 4262 2760 268 482 460 996 62 \
        4336.1 2764.3 4526.1 2773.1 4453.3 3238.5 4265.8 3229.7

Arguments: the file to write; the mask's box in the master's pixels (x y w h); the flat sheet's size (w h) and its
corner radius; the four corners the sheet is carried to, in the master's pixels (top-left, top-right, bottom-right,
bottom-left). The same numbers are in Screens05.tsx (`MEASURED`). The mask is the sheet's rounded shape as it lies on the
glass, drawn at eight times the size and brought down, so its edge is smooth; it is saved at half the master's size like
the rest of public/d4. A screen drawn straight onto the page at an angle has a hard, stepped edge in some browsers
(p476, he: "on the edges, it looks very rough, and some sort of ditherness"); cut by this mask instead, as the package's
own mask cuts the iPad, the edge is a picture's edge.
"""
import sys
import numpy as np
from PIL import Image

out = sys.argv[1]
bx, by, bw, bh, W, H, R = (float(v) for v in sys.argv[2:9])
q = np.array([float(v) for v in sys.argv[9:17]]).reshape(4, 2)
(x0, y0), (x1, y1), (x2, y2), (x3, y3) = q
a, b, c = x1 - x2, x3 - x2, x0 - x1 + x2 - x3
d, e, f = y1 - y2, y3 - y2, y0 - y1 + y2 - y3
det = a * e - b * d
u, v = (c * e - f * b) / det, (a * f - d * c) / det
M = np.array([[(x1 * (1 + u) - x0) / W, (x3 * (1 + v) - x0) / H, x0],
              [(y1 * (1 + u) - y0) / W, (y3 * (1 + v) - y0) / H, y0],
              [u / W, v / H, 1]])          # the flat sheet -> the master's pixels
Mi = np.linalg.inv(M)
S = 8
ys, xs = np.mgrid[0:int(bh) * S, 0:int(bw) * S]
px, py = bx + (xs + .5) / S, by + (ys + .5) / S
den = Mi[2, 0] * px + Mi[2, 1] * py + Mi[2, 2]
sx = (Mi[0, 0] * px + Mi[0, 1] * py + Mi[0, 2]) / den
sy = (Mi[1, 0] * px + Mi[1, 1] * py + Mi[1, 2]) / den
dx, dy = np.abs(sx - W / 2) - (W / 2 - R), np.abs(sy - H / 2) - (H / 2 - R)
dist = np.hypot(np.maximum(dx, 0), np.maximum(dy, 0)) + np.minimum(np.maximum(dx, dy), 0) - R   # < 0 inside the rounded sheet
inside = (dist < 0).astype(np.float64)
h2, w2 = int(bh) // 2, int(bw) // 2
alpha = inside.reshape(h2, 2 * S, w2, 2 * S).mean(axis=(1, 3))
img = np.zeros((h2, w2, 4), np.uint8); img[..., :3] = 255; img[..., 3] = np.round(alpha * 255)
Image.fromarray(img, 'RGBA').save(out, 'WEBP', lossless=True, quality=100, method=6)
print(out, (w2, h2), 'covered %.1f%%' % (alpha.mean() * 100))
