import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import scene from './scene.json';
import './nightdesk.css';

/* 05 Night desk (30 Dec 2026). A new iteration of the portfolio, built on the layered scene Nitish made and handed
   over as "Night desk · D4": him at his desk at night, five framed prints on the wall above the monitor.

   The scene is his artwork, in pieces: 43 layers on a 5,917 × 3,963 canvas (scene.json, made by
   tools/d4/build-web-assets.py from the master package; the bitmaps are half size, the numbers are the master's own).
   The page draws them in the handoff's order, each at its own place, on a stage of the master's size, and scales the
   whole stage to fit — one transform for everything, so no layer is rounded on its own and no seam opens between
   two of them (the handoff: "Rounding each layer after scaling can introduce seams").

   Three depths, as the handoff groups them and as the room is built: the wall with its frames, the desk with
   everything standing on it, and him in his chair in front. Each is one box, so each moves as one piece (the parallax,
   below). */

type Layer = { id: string; group: string; z: number; src: string; x: number; y: number; w: number; h: number; role: string; slot?: string; tile?: number };
const LAYERS = scene.layers as Layer[];
const PICTURES = LAYERS.filter(l => !l.tile).length; /* the pieces waited for before the scene shows */
const PARENT = Object.fromEntries(scene.groups.map(g => [g.id, g.parent])) as Record<string, string>;
const DEPTHS = ['gallery', 'desktop', 'foreground'] as const;

/* The parallax (30 Dec, Nitish: "what layer should be fixed with what? … it is easier to decide with the realistic
   physics logic"; and light — "the last parallax that we made … became really heavy … All it is about [here is]
   moving different pieces of images").

   What is fixed with what, as the room is built:
     - the wall and the five frames hanging on it are one plane, the farthest, and stay still;
     - the desk and everything standing on it move as one piece — the monitor and its light bar, the organizer with
       the watch and AirPods, the iPad, the cup, the phone, the ashtray, the sign, the cactus and headphones. Their
       contact shadows and the sign's green spill are painted on the desk, so a thing moved on its own would slide off
       its own shadow;
     - he and his chair are the nearest and move the most; his sleeves' shadow stays on the desk.
   How far: the handoff's own figures, in the master's pixels — the desk ±9 across and ±4 up and down, him ±23 and ±11
   (scene.json's `motion`) — eased with the handoff's 95 ms time constant.
   Which way: as in a real room. Move your head to the right and the near things slide left against the far wall, so
   the near planes move against the pointer (as 04's picture does). The handoff's sample code moves them with the
   pointer; SIGN below is the one place to turn that round.
   What it costs: two boxes each given a transform while the pointer moves, nothing else — no picture is redrawn. Still
   on a touch screen and for anyone who asks for reduced motion, as the handoff says. */
const MOTION = scene.motion as Record<string, number[]>;
const SIGN = -1, TAU = 95;

function useParallax(desk: React.RefObject<HTMLDivElement | null>, fore: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(hover: hover) and (pointer: fine)');
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, last = 0;
    const pose = () => {
      for (const [el, m] of [[desk.current, MOTION.desktop], [fore.current, MOTION.foreground]] as const)
        if (el) el.style.transform = x || y ? `translate3d(${(SIGN * m[0] * x).toFixed(3)}px, ${(SIGN * m[1] * y).toFixed(3)}px, 0)` : '';
    };
    const tick = (now: number) => {
      const t = 1 - Math.exp(-Math.min(50, now - (last || now - 16)) / TAU);
      x += (tx - x) * t; y += (ty - y) * t; last = now;
      if (Math.abs(x - tx) + Math.abs(y - ty) < .0004) { x = tx; y = ty; pose(); raf = last = 0; return; }
      pose(); raf = requestAnimationFrame(tick);
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const move = (e: PointerEvent) => {
      if (reduce.matches || !fine.matches || e.pointerType === 'touch') return;
      tx = Math.max(-1, Math.min(1, 2 * e.clientX / innerWidth - 1)); ty = Math.max(-1, Math.min(1, 2 * e.clientY / innerHeight - 1)); go();
    };
    const rest = () => { tx = ty = 0; if (x || y) go(); };          /* the pointer leaves the window: back to the still */
    const stop = () => { cancelAnimationFrame(raf); raf = last = x = y = tx = ty = 0; pose(); };
    window.addEventListener('pointermove', move); document.documentElement.addEventListener('pointerleave', rest); window.addEventListener('blur', rest);
    reduce.addEventListener('change', stop); fine.addEventListener('change', stop);
    return () => { stop(); window.removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', rest); window.removeEventListener('blur', rest); reduce.removeEventListener('change', stop); fine.removeEventListener('change', stop); };
  }, [desk, fore]);
}
const BASE = '/d4/';
export const CANVAS = scene.canvas; /* { w: 5917, h: 3963 } */

function Img({ l, onDone }: { l: Layer; onDone: () => void }) {
  /* the desk's run past the canvas (a window wider than the scene): a tile repeated sideways, at the table's own pixel scale */
  if (l.tile) return <div className="nd-l nd-run" data-id={l.id} style={{ left: l.x, top: l.y, width: l.w, height: l.h, backgroundImage: `url(${BASE + l.src})`, backgroundSize: `${l.tile}px 100%` }} />;
  return <img className="nd-l" data-id={l.id} src={BASE + l.src} alt="" draggable={false} decoding="async" onLoad={onDone} onError={onDone}
    style={{ left: l.x, top: l.y, width: l.w, height: l.h }} />;
}

export default function Iteration05() {
  const fit = useRef<HTMLDivElement>(null);
  const [t, setT] = useState({ k: 0, x: 0, y: 0 }); /* the stage's scale and place: the whole scene inside the window, centred, never cropped */
  const left = useRef(PICTURES);
  const [ready, setReady] = useState(false); /* shown once every piece is in, so the scene never builds up in view */
  const done = () => { if (--left.current <= 0) setReady(true); };
  const desk = useRef<HTMLDivElement>(null), fore = useRef<HTMLDivElement>(null);
  useParallax(desk, fore);

  useLayoutEffect(() => {
    const el = fit.current; if (!el) return;
    const set = () => { const W = el.clientWidth, H = el.clientHeight, k = Math.min(W / CANVAS.w, H / CANVAS.h); setT({ k, x: (W - CANVAS.w * k) / 2, y: (H - CANVAS.h * k) / 2 }); };
    set();
    const ro = new ResizeObserver(set); ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { const t = document.title; document.title = 'Nitish Bhardwaj · Night desk'; return () => { document.title = t; }; }, []);

  return (
    <main className="it05">
      <div className="nd-fit" ref={fit}>
        {/* the place is part of the transform, not left/top: a half-pixel left or top is snapped to a whole pixel by the browser, a transform is not */}
        <div className={`nd-stage${ready && t.k ? ' on' : ''}`} role="img" aria-label="Nitish at his desk at night, beneath five framed prints of his design work"
          style={{ width: CANVAS.w, height: CANVAS.h, transform: `translate(${t.x}px, ${t.y}px) scale(${t.k})` }}>
          {DEPTHS.map(d => (
            <div className={`nd-depth nd-${d}`} key={d} ref={d === 'desktop' ? desk : d === 'foreground' ? fore : undefined}>
              {LAYERS.filter(l => PARENT[l.group] === d).map(l => <Img key={l.id} l={l} onDone={done} />)}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
