"""Magic Scale's card clip with more of its own ground above and below.

  python3 -I tools/magic-cover/extend.py public/cases/magic-scale/cover.mp4 OUT.mp4 --pad 120 [--crf 23] [--preset medium]

Why: a card that is about square shows a wide clip by its HEIGHT (object-fit: cover), so the only way to show the
clip smaller there without bars of another colour is for the clip itself to carry more ground above and below
(p301 did this once: hero.mp4, 1920 x 1080, became cover.mp4, 1920 x 1200). This carries it further, by --pad rows
on each side (p515: 120, so 1920 x 1440 and the open Projects card shows it 16.7% smaller).

How: frame by frame, in the clip's own YUV (no colour conversion, so nothing shifts). The ground along an edge is
smooth across and almost level going out (measured: 0.02 to 0.03 of a level per row), so each added row is the
edge row, smoothed along its length so that the edge's own grain does not become stripes, with the edge's exact row
let into it over the first few rows so there is no seam, and a fine fixed grain the strength of the ground's own so
the smooth band does not show steps. The ground changes through the clip, which is why it is done per frame.
"""
import argparse, subprocess, sys
import numpy as np

ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out'); ap.add_argument('--pad', type=int, default=120); ap.add_argument('--crf', type=int, default=23); ap.add_argument('--preset', default='medium'); ap.add_argument('--frames', type=int, default=0)
a = ap.parse_args()
probe = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate', '-of', 'csv=p=0', a.src], capture_output=True, text=True, check=True).stdout.strip().split(',')
W, H, FPS = int(probe[0]), int(probe[1]), probe[2]
PAD = a.pad; assert PAD % 2 == 0 and W % 2 == 0 and H % 2 == 0
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', a.src, '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', f'{W}x{H + 2 * PAD}', '-r', FPS, '-i', '-', '-an', '-c:v', 'libx264', '-preset', a.preset, '-crf', str(a.crf), '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', a.out], stdin=subprocess.PIPE)

def kernel(sigma):
    r = int(sigma * 3); x = np.arange(-r, r + 1); k = np.exp(-x * x / (2 * sigma * sigma)); return (k / k.sum()).astype(np.float32), r
def smooth(row, sigma):
    k, r = kernel(sigma); return np.convolve(np.pad(row, r, mode='edge'), k, mode='valid')
rng = np.random.default_rng(515)
GRAIN = {}
def grain(shape, std):
    if shape not in GRAIN: GRAIN[shape] = rng.normal(0, 1, shape).astype(np.float32)
    return GRAIN[shape] * std
def band(plane, pad, top, sigma, lead, std):
    """pad rows continuing `plane` past its top (or bottom) edge, nearest the edge first"""
    edge = plane[0] if top else plane[-1]
    near = (plane[:4] if top else plane[-4:]).mean(0)
    flat = smooth(near.astype(np.float32), sigma)
    d = np.arange(1, pad + 1, dtype=np.float32)[:, None]
    w = np.clip(1 - d / lead, 0, 1) ** 2                       # the edge's own row, let in over `lead` rows
    out = flat[None, :] + (edge[None, :].astype(np.float32) - flat[None, :]) * w
    if std: out = out + grain(out.shape, std) * (1 - w)
    return out
def extend(plane, pad, sigma, lead, std):
    t = band(plane, pad, True, sigma, lead, std)[::-1]; b = band(plane, pad, False, sigma, lead, std)
    return np.concatenate([np.clip(np.rint(t), 0, 255).astype(np.uint8), plane, np.clip(np.rint(b), 0, 255).astype(np.uint8)])

ysz, csz = W * H, (W // 2) * (H // 2); n = 0; stds = []
while True:
    buf = dec.stdout.read(ysz + 2 * csz)
    if len(buf) < ysz + 2 * csz: break
    Y = np.frombuffer(buf, np.uint8, ysz).reshape(H, W); U = np.frombuffer(buf, np.uint8, csz, ysz).reshape(H // 2, W // 2); V = np.frombuffer(buf, np.uint8, csz, ysz + csz).reshape(H // 2, W // 2)
    if n % 100 == 0:   # the ground's own grain near the edges, for the added band's
        t = Y[:24].astype(np.float32); stds.append(float(np.std(t - np.stack([smooth(r, 6) for r in t]))))
    std = min(1.2, max(.35, float(np.median(stds))))
    enc.stdin.write(extend(Y, PAD, 14, 10, std).tobytes()); enc.stdin.write(extend(U, PAD // 2, 7, 5, 0).tobytes()); enc.stdin.write(extend(V, PAD // 2, 7, 5, 0).tobytes())
    n += 1
    if a.frames and n >= a.frames: break
dec.stdout.close(); enc.stdin.close(); enc.wait(); dec.wait() if not a.frames else dec.kill()
print(f'{n} frames, {W}x{H} -> {W}x{H + 2 * PAD}, ground grain std {np.median(stds):.2f} -> used {std:.2f}')
