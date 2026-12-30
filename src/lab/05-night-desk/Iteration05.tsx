import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import scene from './scene.json';
import { Print, hasPrint } from './Frames05';
import { Screen, hasScreen, SCREEN_ON } from './Screens05';
import { Smoke } from './Smoke05';
import { Floats } from './Floats05';
import './nightdesk.css';

/* 05 Night desk (30 Dec 2026). A new iteration of the portfolio, built on the layered scene Nitish made and handed
   over as "Night desk · D4": him at his desk at night, five framed prints on the wall above the monitor.

   The scene is his artwork, in pieces: 43 layers on a 5,917 × 3,963 canvas (scene.json, made by
   tools/d4/build-web-assets.py from the master package; the bitmaps are half size, the numbers are the master's own).
   The page draws them in the handoff's order, each at its own place, on a stage of the master's size, and scales the
   whole stage to fit — one transform for everything, so no layer is rounded on its own and no seam opens between
   two of them (the handoff: "Rounding each layer after scaling can introduce seams").

   Three boxes, as the handoff groups them and as the room is built: the wall with its frames, the desk with
   everything standing on it, and him in his chair in front. Each is one box, so each moves as one piece (the parallax,
   below). */

type Layer = { id: string; group: string; z: number; src: string; x: number; y: number; w: number; h: number; role: string; slot?: string; tile?: number };
/* p473 (30 Dec, Nitish, of the lower-left frame after the phones went into it: "I'm not sure about this whole frame
   itself. Let's hold on to this for a while. By that I mean let's hide it, the whole frame, and move on to the next").
   The whole frame is left out of the scene — its shadow on the wall, its print, its shade and its rails — and with it
   the "UI Motion" test switch. Nothing of it is deleted: the print (Frames05: PrintMotion, the phones, the clips in
   public/d4/motion), both grounds and the switch are all still here; take 'frame-motion' out of this set and it is back
   as p472 left it. While it is hidden none of its pictures or clips are fetched. */
const HIDDEN = new Set<string>(['frame-motion']);
const SHOWN = (group: string) => !HIDDEN.has(group);
const LAYERS = (scene.layers as Layer[]).filter(l => SHOWN(l.group));
const PICTURES = LAYERS.filter(l => !l.tile && !hasPrint(l.slot) && !hasScreen(l.slot)).length; /* the pieces waited for before the scene shows (not the runs, nor the art layers the prints stand in for, nor a device's own content where a screen stands in for it) */
const PARENT = Object.fromEntries(scene.groups.map(g => [g.id, g.parent])) as Record<string, string>;
const DEPTHS = ['gallery', 'desktop', 'foreground'] as const;
const BASE = '/d4/';
export const CANVAS = scene.canvas; /* { w: 5917, h: 3963 } */

/* The parallax (30 Dec, Nitish: "what layer should be fixed with what? … it is easier to decide with the realistic
   physics logic"; and light — "the last parallax that we made … became really heavy … All it is about [here is]
   moving different pieces of images").

   p447 used the handoff's own figures (the desk ±9 px, him ±23, of a 5,917 px picture: 2 and 5 px on a laptop). He
   tried it the same day: "I don't see a lot of difference. It doesn't move much … The only reason of creating these
   different layers at different depths is … that they look more like 3D sort of a parallax." So (p448) the depths are
   worked out as a camera would see the room, and there are four of them, not three.

   The room, by distance from the eye (metres, read off the picture):
     - the wall and the five frames hanging on it, 3.0 — the farthest;
     - the monitor with its light bar and stand, 2.75 — it stands at the back of the desk, a hand from the wall;
     - the desk and everything else standing on it, 2.4 — the organizer with the watch and AirPods, the iPad, the cup,
       the phone, the ashtray, the sign, the cactus and headphones. They move as one piece: their contact shadows and
       the sign's green spill are painted on the desk, so a thing moved by itself would slide off its own shadow;
     - he and his chair, 1.7 — the nearest. The shadow his sleeves leave on the desk goes sideways with him (it is
       where his arms are) and up and down with the desk (it lies on it).
   The camera slides sideways with the pointer and keeps looking at a point just in front of the monitor (PIVOT). A
   thing's shift on screen is then TRAVEL × (1/its distance − 1/PIVOT): what is nearer than the pivot goes against
   the pointer, what is farther goes with it, each by as much as its distance says — which is what makes it read as
   depth and not as layers sliding. Move your head right in a real room and the same happens.
   With TRAVEL at 417 (the master's px): the wall +21, the monitor +9, the desk −13, he −85 — he against the wall 106,
   where p447 had 23. Up and down is RISE (0.45) of that. Nothing opens up at these: behind him the package's desk,
   monitor and wallpaper are painted in full, and his chair runs 96 px below the canvas.
   Eased with a 140 ms time constant (Claude's pick, as he asked for the motion: "let's go with your first"; the handoff's
   was 95, which at this travel reads as stuck to the pointer).
   What it costs: a transform on five boxes while the pointer moves, nothing redrawn — no picture is touched. Still on
   a touch screen and for anyone who asks for reduced motion, as the handoff says. */
const DIST = { wall: 3.0, monitor: 2.75, desk: 2.4, float: 2.0, him: 1.7 }, PIVOT = 2.6, RISE = .45, TAU = 140; /* float: his floating cards (Floats05), in the air between the desk and him */
/* Two strengths (p455, 30 Dec, Nitish: "The parallax is good. We can although create one more iteration of it a little
   stronger than this, but which can be changed with a control of going back to what it is currently"). `current` is
   p448's travel, unchanged. `stronger` is a third more: the wall +29 px, the monitor +12, the desk −18, he −114 — he
   against the wall 143 where `current` has 106 (about 32 px on a 1440-wide window, from 24). The page opens on the
   stronger one; the switch at the foot of the page goes back, and the choice is kept on his machine. */
const TRAVEL = { current: 417, stronger: 560 } as const;
type Strength = keyof typeof TRAVEL;
const shiftsFor = (t: number) => Object.fromEntries(Object.entries(DIST).map(([k, d]) => [k, -t * (1 / d - 1 / PIVOT)])) as Record<keyof typeof DIST, number>; /* px per unit of pointer (−1…1), + with the pointer */
const KEY = 'nd-parallax';
/* the UI motion frame's ground, on test in two (p466, 30 Dec, Nitish: "we'll try one of the darker variant as well. Let's
   see which one looks better among the light and dark"): `light` is p462's grey; `dark` is the charcoal the approved
   still shows in that frame. p466 opened on the light one. p468 (he, having seen both: "UI motion background … can be
   dark now that I think. But we can try the light one too"): the page opens on the dark one; the second switch at the
   foot goes to the light one, and the choice is kept on his machine (also ?motion=light) */
type Ground = 'light' | 'dark';
const GKEY = 'nd-motion-ground-2';
const GKEY_OLD = 'nd-motion-ground'; /* p466's key, when the page opened on Light: a choice saved under it is not read any more, so the page opens on Dark for him too */
const savedGround = (): Ground => { try { localStorage.removeItem(GKEY_OLD); const q = new URLSearchParams(location.search).get('motion') ?? localStorage.getItem(GKEY); return q === 'light' ? 'light' : 'dark'; } catch { return 'dark'; } };
const savedStrength = (): Strength => { try { const q = new URLSearchParams(location.search).get('parallax') ?? localStorage.getItem(KEY); return q === 'current' ? 'current' : 'stronger'; } catch { return 'stronger'; } };

type Planes = Record<'wall' | 'desk' | 'float' | 'him' | 'monitor' | 'sleeves', React.RefObject<HTMLElement | null>>;
function useParallax(el: Planes, strength: Strength) {
  const travel = useRef(TRAVEL[strength]); travel.current = TRAVEL[strength]; /* read as it draws, so the switch takes effect without starting over */
  useEffect(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(hover: hover) and (pointer: fine)');
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, last = 0;
    const put = (e: HTMLElement | null, dx: number, dy: number) => { if (e) e.style.transform = x || y ? `translate3d(${(dx * x).toFixed(3)}px, ${(dy * RISE * y).toFixed(3)}px, 0)` : ''; };
    const pose = () => {
      const SHIFT = shiftsFor(travel.current);
      put(el.wall.current, SHIFT.wall, SHIFT.wall); put(el.desk.current, SHIFT.desk, SHIFT.desk); put(el.float.current, SHIFT.float, SHIFT.float); put(el.him.current, SHIFT.him, SHIFT.him);
      /* these two sit inside the desk's box, so they are given only what they move beyond it */
      put(el.monitor.current, SHIFT.monitor - SHIFT.desk, SHIFT.monitor - SHIFT.desk); put(el.sleeves.current, SHIFT.him - SHIFT.desk, 0);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

function Img({ l, onDone, at }: { l: Layer; onDone: () => void; at?: React.Ref<HTMLImageElement> }) {
  /* the desk's run past the canvas (a window wider than the scene): a tile repeated sideways, at the table's own pixel scale */
  if (l.tile) return <div className="nd-l nd-run" data-id={l.id} style={{ left: l.x, top: l.y, width: l.w, height: l.h, backgroundImage: `url(${BASE + l.src})`, backgroundSize: `${l.tile}px 100%` }} />;
  return <img className={`nd-l${at ? ' nd-own' : ''}`} ref={at} data-id={l.id} src={BASE + l.src} alt="" draggable={false} decoding="async" onLoad={onDone} onError={onDone}
    style={{ left: l.x, top: l.y, width: l.w, height: l.h }} />;
}

export default function Iteration05() {
  const fit = useRef<HTMLDivElement>(null);
  const [t, setT] = useState({ k: 0, x: 0, y: 0 }); /* the stage's scale and place: the whole scene inside the window, centred, never cropped */
  const left = useRef(PICTURES);
  const [ready, setReady] = useState(false); /* shown once every piece is in, so the scene never builds up in view */
  const done = () => { if (--left.current <= 0) setReady(true); };
  const planes: Planes = { wall: useRef<HTMLDivElement>(null), desk: useRef<HTMLDivElement>(null), float: useRef<HTMLDivElement>(null), him: useRef<HTMLDivElement>(null), monitor: useRef<HTMLImageElement>(null), sleeves: useRef<HTMLImageElement>(null) };
  const [strength, setStrength] = useState<Strength>(savedStrength);
  const pick = (v: Strength) => { setStrength(v); try { localStorage.setItem(KEY, v); } catch { /* private mode: the choice lasts for this visit */ } };
  const [ground, setGround] = useState<Ground>(savedGround);
  const pickGround = (v: Ground) => { setGround(v); try { localStorage.setItem(GKEY, v); } catch { /* as above */ } };
  useParallax(planes, strength);
  const BOX = { gallery: planes.wall, desktop: planes.desk, foreground: planes.him } as Record<string, React.RefObject<HTMLDivElement | null>>;
  const OWN = { monitor: planes.monitor, 'sleeve-contact': planes.sleeves } as unknown as Record<string, React.RefObject<HTMLImageElement | null>>; /* pieces of the desk's box with a move of their own */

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
          {DEPTHS.map(d => (<Fragment key={d}>
            {d === 'foreground' && <div className="nd-depth nd-float" ref={planes.float as React.RefObject<HTMLDivElement | null>}><Floats /></div> /* his floating cards: over the wall and the desk, behind him */}
            <div className={`nd-depth nd-${d}`} ref={BOX[d]}>
              {LAYERS.filter(l => PARENT[l.group] === d).map(l => hasPrint(l.slot)
                ? <Print key={l.id} slot={l.slot!} box={l} dark={l.slot === 'motion' && ground === 'dark'} /> /* a project's print, where the package's art layer was: under the glass, over the shadow */
                : hasScreen(l.slot) ? <Screen key={l.id} slot={l.slot!} /> /* a device's screen, where the package's content for it was */
                : SCREEN_ON[l.id] && OWN[l.id] ? <div key={l.id} className="nd-own nd-grp" ref={OWN[l.id] as React.RefObject<HTMLDivElement | null>}><Img l={l} onDone={done} /><Screen slot={SCREEN_ON[l.id]} /></div> /* the monitor and what is on it, which move together by the monitor's own amount */
                : SCREEN_ON[l.id] ? <Fragment key={l.id}><Img l={l} onDone={done} /><Screen slot={SCREEN_ON[l.id]} /></Fragment> /* a screen on a device painted into this layer (the watch on the organizer, the phone) */
                : l.id === 'ashtray' ? <Fragment key={l.id}><Img l={l} onDone={done} /><Smoke /></Fragment> /* the live smoke, over the ashtray, where the package's still smoke was */
                : <Img key={l.id} l={l} onDone={done} at={OWN[l.id]} />)}
            </div>
          </Fragment>))}
        </div>
      </div>
      {/* for him, while 05 is on test: which ground the UI motion frame has (p466) and which parallax plays (p455). Not part of the design; each to be taken out once he has chosen */}
      {SHOWN('frame-motion') && <div className="nd-ctl up" role="group" aria-label="UI motion frame's ground">
        <span className="nd-ctl-k">UI Motion</span>
        {(['light', 'dark'] as const).map(v => <button key={v} type="button" aria-pressed={ground === v} onClick={() => pickGround(v)}>{v === 'light' ? 'Light' : 'Dark'}</button>)}
      </div>}
      <div className="nd-ctl" role="group" aria-label="Parallax strength">
        <span className="nd-ctl-k">Parallax</span>
        {(['current', 'stronger'] as const).map(v => <button key={v} type="button" aria-pressed={strength === v} onClick={() => pick(v)}>{v === 'current' ? 'Current' : 'Stronger'}</button>)}
      </div>
    </main>
  );
}
