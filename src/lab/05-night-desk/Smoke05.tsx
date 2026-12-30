import { useEffect, useRef } from 'react';

/* The cigarette's smoke, alive (30 Dec, Nitish: "the cigarette that is placed, you can remove, the smoke, because that
   is static. We will create a live smoke effect"; motion: "your pick first"). The package's smoke is a still picture of
   one thin curl, pale grey, at most a third opaque, rising about 480 px of the master from the cigarette's lit end and
   leaning a little left; it has been left out since p446. This draws that kind of curl, moving.

   How: five fine strands and a faint haze round them, from the lit end. A strand's sideways place at a height is two
   waves that travel upward — so the bends rise, as smoke's do — small near the cigarette, where smoke climbs straight,
   and growing with height; the strands keep nearly in step, so they read as one sheet of smoke and not a braid, and
   part a little as they rise; it thins out and is gone by the top; and the whole curl swells and settles slowly, so it
   never repeats exactly. Pale grey like the package's, about as faint.

   Light: one small canvas (120 × 265 px — half the master's size over the smoke's box; on a 1440-wide window that box
   is about 58 × 129 px), six filled shapes a frame, thirty frames a second, nothing else redrawn. It stops while
   the tab is hidden (the browser stops the frames). It moves with the ashtray in the parallax. Under reduced motion:
   one still curl. */
const TIP = [4167, 3248];                                             /* the lit end, in the master's pixels (read off the ashtray layer and the package's smoke) */
export const SMOKE_BOX = { x: TIP[0] - 120, y: TIP[1] - 520, w: 240, h: 530 };
const RES = .5, RISE = 500, STRANDS = [-1, -.45, 0, .5, 1], N = 46;

export function Smoke() {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current, g = c?.getContext('2d'); if (!c || !g) return;
    const W = c.width, H = c.height, tx = (TIP[0] - SMOKE_BOX.x) * RES, ty = (TIP[1] - SMOKE_BOX.y) * RES, rise = RISE * RES;
    /* how opaque the smoke is at each height: nothing at the lit end's very foot, full just above it, thinning to nothing at the top */
    const fade = (a: number) => { const gr = g.createLinearGradient(0, ty, 0, ty - rise); for (const h of [0, .04, .2, .4, .6, .8, 1]) gr.addColorStop(h, `rgba(238, 238, 238, ${(a * Math.min(1, h / .04) * Math.pow(1 - h, 1.25)).toFixed(4)})`); return gr; };
    const THIN = fade(.085), HAZE = fade(.03);
    const xs = new Float32Array(N + 1), ys = new Float32Array(N + 1);
    const draw = (t: number) => {
      g.clearRect(0, 0, W, H);
      const swell = .75 + .25 * Math.sin(t * .21) * Math.sin(t * .083 + 1); /* the curl's size, coming and going */
      /* each strand is one filled ribbon (drawn as strokes, the joins showed as beads); the last is a wide faint one, the haze round the curl */
      for (const [s, wide] of [...STRANDS.map(v => [v, 0]), [0, 1]]) {
        for (let i = 0; i <= N; i++) {
          const h = i / N;
          const wave = .6 * Math.sin(6.2832 * (1.2 * h - .3 * t) + .28 * s) + .4 * Math.sin(6.2832 * (2.5 * h - .52 * t) + .55 * s + 1.3);
          xs[i] = tx - 15 * h * h + 21 * Math.pow(h, 1.35) * swell * wave + s * 6.5 * Math.pow(h, 1.15) * (1 + .35 * Math.sin(6.2832 * (.9 * h - .2 * t) + s));
          ys[i] = ty - h * rise;
        }
        g.beginPath();
        for (let i = 0; i <= N; i++) { const h = i / N, w = wide ? 1.5 + 9 * h : .55 + 2.1 * h; if (i) g.lineTo(xs[i] - w, ys[i]); else g.moveTo(xs[i] - w, ys[i]); }
        for (let i = N; i >= 0; i--) { const h = i / N, w = wide ? 1.5 + 9 * h : .55 + 2.1 * h; g.lineTo(xs[i] + w, ys[i]); }
        g.closePath(); g.fillStyle = wide ? HAZE : THIN; g.fill();
      }
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { draw(2.4); return; }
    let raf = 0, odd = false;
    const tick = (now: number) => { raf = requestAnimationFrame(tick); if ((odd = !odd)) draw(now / 1000); }; /* every other frame: 30 a second */
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={cv} className="nd-l nd-smoke" data-id="smoke-live" width={SMOKE_BOX.w * RES} height={SMOKE_BOX.h * RES} aria-hidden="true"
    style={{ left: SMOKE_BOX.x, top: SMOKE_BOX.y, width: SMOKE_BOX.w, height: SMOKE_BOX.h }} />;
}
