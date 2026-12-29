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
   everything standing on it, and him in his chair in front. Each is one box, so each can move as one piece. */

type Layer = { id: string; group: string; z: number; src: string; x: number; y: number; w: number; h: number; role: string; slot?: string; tile?: number };
const LAYERS = scene.layers as Layer[];
const PICTURES = LAYERS.filter(l => !l.tile).length; /* the pieces waited for before the scene shows */
const PARENT = Object.fromEntries(scene.groups.map(g => [g.id, g.parent])) as Record<string, string>;
const DEPTHS = ['gallery', 'desktop', 'foreground'] as const;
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
            <div className={`nd-depth nd-${d}`} key={d}>
              {LAYERS.filter(l => PARENT[l.group] === d).map(l => <Img key={l.id} l={l} onDone={done} />)}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
