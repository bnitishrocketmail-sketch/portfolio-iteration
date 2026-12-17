import { useEffect, useRef } from 'react';
import { GLOBE_ROWS } from './globeDots';

/* A minimal globe for the stack widget's "where I am" page (17 Dec, Nitish: "a globe, probably a simplistic or a minimal
   version of a globe rotating, and the data related to my location and where I am from … the local time as well … don't
   clutter it"). The land as dots on a sphere, seen straight on (no perspective) from over 20° N, turning eastward as the
   Earth does, with one brighter dot ringed at New Delhi. Dots nearer the edge are fainter, so it reads as round.

   The turn is this file's one motion value, picked here at his word ("You pick, slow and steady"): one turn in 48 s
   (7.5° a second), constant. Each time the page comes into view it starts with Delhi 20° left of the middle, so over
   the page's six seconds Delhi crosses the middle. Off its page it holds its frame; under reduced motion it is still,
   Delhi in the middle. */
const TURN_S = 48, DELHI: [number, number] = [28.61, 77.21], VIEW_LAT = 20, LEAD = 20;
const RAD = Math.PI / 180;
/* every land dot as a point on the unit sphere before the turn: its latitude's cos and sin, its longitude */
const DOTS: [number, number, number][] = [];
for (const [lat, count, hex] of GLOBE_ROWS) {
  const c = Math.cos(lat * RAD), s = Math.sin(lat * RAD);
  for (let i = 0; i < count; i++) if ((parseInt(hex[i >> 2], 16) >> (3 - (i & 3))) & 1) DOTS.push([c, s, (-180 + (i + .5) * 360 / count) * RAD]);
}

export default function Globe04({ on, still }: { on: boolean; still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const onRef = useRef(on); onRef.current = on;
  const api = useRef<{ start: () => void; stop: () => void } | null>(null);
  useEffect(() => {
    const cv = ref.current, ctx = cv?.getContext('2d'); if (!cv || !ctx) return;
    let raf = 0, t0 = 0, W = 0, H = 0, lam = (DELHI[1] + (still ? 0 : LEAD)) * RAD;
    const cT = Math.cos(VIEW_LAT * RAD), sT = Math.sin(VIEW_LAT * RAD);
    /* a point's place on the canvas and how far it faces the viewer (z > 0: this side) */
    const put = (c: number, s: number, lon: number, R: number, cx: number, cy: number): [number, number, number] => {
      const x = c * Math.sin(lon - lam), z0 = c * Math.cos(lon - lam);
      return [cx + R * x, cy - R * (s * cT - z0 * sT), s * sT + z0 * cT];
    };
    const draw = () => {
      if (!W || !H) return;
      /* sized by the page's height, but never more than 46% of its width (a tall page, on a tall screen); its centre
         right of the middle so the caption's lines, bottom left, stay clear of the dots; on a tall page it sits high */
      const R = Math.min(H * .56, W * .46), cx = W * .78, cy = Math.min(H * .5, R * .95), r = Math.max(.8, R * .0105);
      ctx.clearRect(0, 0, W, H);
      const g = ctx.createRadialGradient(cx - R * .35, cy - R * .35, R * .1, cx, cy, R);
      g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(255,255,255,.02)');
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.stroke();
      ctx.fillStyle = '#fff';
      for (const [c, s, lon] of DOTS) {
        const [x, y, z] = put(c, s, lon, R, cx, cy); if (z <= 0.02) continue;
        ctx.globalAlpha = .2 + .62 * z; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      }
      const [x, y, z] = put(Math.cos(DELHI[0] * RAD), Math.sin(DELHI[0] * RAD), DELHI[1] * RAD, R, cx, cy);
      if (z > .05) { /* New Delhi: a brighter dot, ringed; it fades as it nears the edge */
        const a = Math.min(1, z * 2.2);
        ctx.globalAlpha = .28 * a; ctx.beginPath(); ctx.arc(x, y, r * 5.2, 0, 7); ctx.fill();
        ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const size = () => {
      const d = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0); draw();
    };
    const tick = (t: number) => { lam = (DELHI[1] + LEAD - ((t - t0) / 1000) * (360 / TURN_S)) * RAD; draw(); raf = requestAnimationFrame(tick); };
    api.current = {
      start: () => { cancelAnimationFrame(raf); if (still) { draw(); return; } t0 = performance.now(); raf = requestAnimationFrame(tick); },
      stop: () => { cancelAnimationFrame(raf); },
    };
    const ro = new ResizeObserver(size); ro.observe(cv); size();
    if (onRef.current) api.current.start();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); api.current = null; };
  }, [still]);
  useEffect(() => { if (on) api.current?.start(); else api.current?.stop(); }, [on]);
  return <canvas ref={ref} className="sw4-globe" aria-hidden="true" />;
}
