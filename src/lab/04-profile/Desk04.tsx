import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject, type PointerEvent as ReactPointerEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import scene from '../05-night-desk/scene.json';
import { Screen, SCREEN_ON } from '../05-night-desk/Screens05';
import { Smoke } from '../05-night-desk/Smoke05';
import { FlipClock } from './FlipClock04';
import '../05-night-desk/nightdesk.css'; /* the screens' and the smoke's own styles (class-scoped: .nd-…, .sc-…) */
import { CARD_IDS, CARD_NAMES, CARD_S, type CardAt, type CardId, type CardsAt, BELOW_MAX, DESK_VIEW0, type CutPos, type DeskPic, type DeskView, type NameLines } from './deskView04';
import './desk04.css';

/* The Night desk scene in the home's picture card — a try (p499). Nitish, 1 Jan 2027: "On this new design of the portfolio
   that we were creating earlier, I want to try something. I want to use the images with main interactions as in the
   parallax interaction … adapted into the main homepage illustration card, but that will not have the frame projects as a
   part of it. So no frames and no floating cards, only the floating cards which are already there in the current one, but
   the illustration without the frames, the photo frames on the wall, with parallax effect. I want one iteration to see
   how it looks on this portfolio. And you can give me the controls to switch plus move around the whole image on X and Y
   axis and zoom in and zoom out."

   What is taken from 05 (src/lab/05-night-desk): the scene's pictures and their places (scene.json, the same files under
   /d4) and the parallax as he settled it there — the room's four distances (the wall, the monitor, the desk and what
   stands on it, he in his chair), the camera sliding with the pointer and looking at a point just in front of the
   monitor, the stronger of the two travels, the 140 ms ease. What is left in 05: the four framed prints and their
   shadows (every layer of a `frame-…` group) and 05's own floating cards.

   What is alive in it (p504). Nitish, 1 Jan 2027: "let's implement all those animations that we have done for specific
   parts of that illustration … Other things will remain the same as we have finalized on other portfolio." So the parts
   05 draws live are drawn here by 05's own components, unchanged — the monitor's apps switched by Command-Tab
   (Monitor05), the phone's three prototypes and the watch's nightstand face (Screens05), the cigarette's smoke
   (Smoke05) — each standing on its device and moving with it. p499 had left them out (the devices showed what the
   artwork has painted on them). The iPad is the one thing he changes (p506): "rather than playing the slideshow of
   pictures … the digital clock which is already there … a working one" — FlipClock04, on 05's iPad slot, in place of the
   artwork's painted clock layer (`ipad-clock`), which is not fetched here.

   Where it goes: the picture card keeps its shape, its cut-outs and its floating cards. The scene takes the drawing's
   two places in the card — the room (wall and desk) where the drawing was, and he in his chair where the drawing's
   cut-out of him was, so the two cards that float behind him (the coin and the loader) are behind him here too. The two
   are one stage, cut in two: same size, same place, moved by the same pointer.

   The pointer is read over the picture card, as the drawing's own depth effect and the cards' lean are, and the scene
   goes back to its still pose when the pointer leaves the card. Still on a touch screen, under reduced motion, while the
   Lottie showcase is open and while the pointer is on the test controls (so he places the picture from its still pose). */

type Layer = { id: string; group: string; z: number; src: string; x: number; y: number; w: number; h: number; role: string; slot?: string; tile?: number };
/* The scene drawn further down (p503). Nitish, 1 Jan 2027, with ChatGPT's "Night Desk D4 · Lower canvas extension": "There are
   a few changes that I got done with this illustration, the new illustration that we're trying on homepage" … "Now let's fix
   this." The first picture stopped midway down the chair; the wall and he-with-the-chair are drawn 1,954 px further down
   (the seat, his legs, the chair's lift, base and casters), every other layer as it was. Two new files, each the old one
   with more below it — the wall identical in the old rectangle, he identical but for the last row, which was a soft
   edge and is now drawn through. They are here under names of their own (…-tall): 05's page draws the same two layers
   from the old files at the old heights, and a taller file under the old name would be squeezed into them. */
const TALL: Record<string, { src: string; h: number }> = { wall: { src: 'room/wall-tall.webp', h: 5918 }, portrait: { src: 'foreground/nitish-and-chair-tall.webp', h: 4290 } };
const LAYERS = (scene.layers as Layer[]).filter(l => !l.group.startsWith('frame-') && l.id !== 'ipad-clock' /* the working clock stands in for it */).map(l => (TALL[l.id] ? { ...l, ...TALL[l.id] } : l)); /* no frames on the wall */
const PARENT = Object.fromEntries(scene.groups.map(g => [g.id, g.parent])) as Record<string, string>;
const OF = (d: string) => LAYERS.filter(l => PARENT[l.group] === d);
const WALL = OF('gallery'), DESK = OF('desktop'), HIM = OF('foreground');
const PICTURES = LAYERS.filter(l => !l.tile).length;
const CANVAS = scene.canvas, BASE = '/d4/';

/* 05's parallax, its figures unchanged (Iteration05.tsx has the reasoning): px of the master per unit of pointer (−1…1) */
const DIST = { wall: 3.0, monitor: 2.75, desk: 2.4, him: 1.7 }, PIVOT = 2.6, RISE = .45, TAU = 140, TRAVEL = 560;
const SHIFT = Object.fromEntries(Object.entries(DIST).map(([k, d]) => [k, -TRAVEL * (1 / d - 1 / PIVOT)])) as Record<keyof typeof DIST, number>;
/* the wall is exactly the canvas and moves by up to 29 px sideways and 13 up and down: the card never looks nearer than
   this to the canvas's edge, so no edge of the wall can come into view */
const MX = 34, MY = 16;

/* the stage's scale and place for a card of this size: zoom 1 is the scene just covering the card; x and y move it
   through whatever room is left at that zoom. The framing is still worked out on the first picture's size (CANVAS,
   5,917 × 3,963), as the extension's handoff asks — "Using the new height to re-centre or rescale the camera would move
   every visible object" — so x, y and zoom mean what they meant, and with `below` at 0 the card shows exactly what it
   showed. `below` then lowers the card's view into the new part, by that many of the master's px, both halves together. */
function place(W: number, H: number, v: DeskView) {
  const k = Math.max(W / (CANVAS.w - 2 * MX), H / (CANVAS.h - 2 * MY)) * v.zoom, vw = W / k, vh = H / k;
  const rx = Math.max(0, (CANVAS.w - vw) / 2 - MX), ry = Math.max(0, (CANVAS.h - vh) / 2 - MY);
  const cx = CANVAS.w / 2 - v.x / 100 * rx, cy = CANVAS.h / 2 - v.y / 100 * ry; /* + x: the picture goes right, so the card looks further left */
  const below = Math.max(0, Math.min(BELOW_MAX, v.below || 0));
  return { k, x: W / 2 - cx * k, y: H / 2 - (cy + below) * k };
}

function Img({ l, onDone, at }: { l: Layer; onDone: () => void; at?: RefObject<HTMLElement | null> }) {
  if (l.tile) return <div className="dk4-l dk4-run" style={{ left: l.x, top: l.y, width: l.w, height: l.h, backgroundImage: `url(${BASE + l.src})`, backgroundSize: `${l.tile}px 100%` }} />;
  return <img className="dk4-l" ref={at as RefObject<HTMLImageElement | null>} src={BASE + l.src} alt="" draggable={false} decoding="async" onLoad={onDone} onError={onDone} style={{ left: l.x, top: l.y, width: l.w, height: l.h }} />;
}

export default function Desk04({ area, front, view, still }: { area: RefObject<HTMLElement | null>; front: HTMLElement | null /* the place in the card for him, over the cards that float behind him */; view: DeskView; still: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = box.current; if (!el) return;
    const set = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    set(); const ro = new ResizeObserver(set); ro.observe(el); return () => ro.disconnect();
  }, []);
  const left = useRef(PICTURES);
  const [ready, setReady] = useState(false); /* shown once every piece is in, so the scene never builds up in view */
  const done = () => { if (--left.current <= 0) setReady(true); };

  const wall = useRef<HTMLDivElement>(null), desk = useRef<HTMLDivElement>(null), him = useRef<HTMLDivElement>(null), monitor = useRef<HTMLDivElement>(null), sleeves = useRef<HTMLImageElement>(null);
  const hold = useRef(still); hold.current = still;
  const rest = useRef(() => {});
  useEffect(() => {
    const el = area.current; if (!el) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(hover: hover) and (pointer: fine)');
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, last = 0;
    const put = (e: HTMLElement | null, dx: number, dy: number) => { if (e) e.style.transform = x || y ? `translate3d(${(dx * x).toFixed(3)}px, ${(dy * RISE * y).toFixed(3)}px, 0)` : ''; };
    const pose = () => {
      put(wall.current, SHIFT.wall, SHIFT.wall); put(desk.current, SHIFT.desk, SHIFT.desk); put(him.current, SHIFT.him, SHIFT.him);
      /* these two sit inside the desk's box, so they are given only what they move beyond it: the monitor stands further
         back; the shadow his sleeves leave goes sideways with him and up and down with the desk */
      put(monitor.current, SHIFT.monitor - SHIFT.desk, SHIFT.monitor - SHIFT.desk); put(sleeves.current, SHIFT.him - SHIFT.desk, 0);
    };
    const tick = (now: number) => {
      const t = 1 - Math.exp(-Math.min(50, now - (last || now - 16)) / TAU);
      x += (tx - x) * t; y += (ty - y) * t; last = now;
      if (Math.abs(x - tx) + Math.abs(y - ty) < .0004) { x = tx; y = ty; pose(); raf = last = 0; return; }
      pose(); raf = requestAnimationFrame(tick);
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const back = () => { tx = ty = 0; if (x || y) go(); };
    const move = (e: PointerEvent) => {
      if (reduce.matches || !fine.matches || e.pointerType === 'touch') return;
      if (hold.current) { back(); return; }
      const r = el.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - .5) * 2)); ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - .5) * 2)); go();
    };
    const stop = () => { cancelAnimationFrame(raf); raf = last = x = y = tx = ty = 0; pose(); };
    rest.current = back;
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', back); window.addEventListener('blur', back);
    reduce.addEventListener('change', stop); fine.addEventListener('change', stop);
    return () => { stop(); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', back); window.removeEventListener('blur', back); reduce.removeEventListener('change', stop); fine.removeEventListener('change', stop); };
  }, [area]);
  useEffect(() => { if (still) rest.current(); }, [still]);

  const t = size && size.w && size.h ? place(size.w, size.h, view) : null;
  /* the place is part of the transform, not left/top: a half-pixel left or top is snapped to a whole pixel, a transform is not (05) */
  const stage = { width: CANVAS.w, height: CANVAS.h, transform: t ? `translate(${t.x}px, ${t.y}px) scale(${t.k})` : undefined, '--k': t?.k ?? 1 /* the stage's scale, for what is drawn at the size it is shown (Screens05) */ } as CSSProperties;
  const on = ready && t ? ' on' : '';
  return (<>
    <div className="pic4-img dk4" ref={box} role="img" aria-label="Nitish at his desk at night, seen from behind, in front of his monitor">
      <div className={`dk4-stage${on}`} style={stage}>
        <div className="dk4-depth" ref={wall}>{WALL.map(l => <Img key={l.id} l={l} onDone={done} />)}</div>
        <div className="dk4-depth" ref={desk}>
          {DESK.map(l => l.id === 'monitor' ? <div key={l.id} className="nd-grp dk4-own" ref={monitor}><Img l={l} onDone={done} /><Screen slot="monitor" /></div> /* the monitor and what is on it, moved together by the monitor's own amount */
            : SCREEN_ON[l.id] ? <Fragment key={l.id}><Img l={l} onDone={done} /><Screen slot={SCREEN_ON[l.id]} /></Fragment> /* a screen on a device painted into this layer: the watch on the organizer, the phone */
            : l.id === 'ipad' ? <Fragment key={l.id}><Img l={l} onDone={done} /><Screen slot="ipad" label="His iPad, showing the time as a flip clock"><FlipClock /></Screen></Fragment> /* the iPad's working clock */
            : l.id === 'ashtray' ? <Fragment key={l.id}><Img l={l} onDone={done} /><Smoke /></Fragment> /* the live smoke, over the ashtray */
            : <Img key={l.id} l={l} onDone={done} at={l.id === 'sleeve-contact' ? sleeves : undefined} />)}
        </div>
      </div>
    </div>
    {front && createPortal(<div className={`dk4-stage${on}`} style={stage}><div className="dk4-depth" ref={him}>{HIM.map(l => <Img key={l.id} l={l} onDone={done} />)}</div></div>, front)}
  </>);
}

/* For him, while this is on test: which picture the card shows, and the Night desk's place and size in it. Not part of
   the design. "Copy values" puts the three numbers on the clipboard as one line to paste back, so the framing he
   settles on can be made the default. */
export function DeskControl({ pic, setPic, view, setView, onHold, cut, setCut, name, setName }: { pic: DeskPic; setPic: (p: DeskPic) => void; view: DeskView; setView: (v: DeskView) => void; onHold: (h: boolean) => void; cut: CutPos; setCut: (c: CutPos) => void; name: NameLines; setName: (n: NameLines) => void }) {
  const [copied, setCopied] = useState(false);
  const line = `04 home night desk: x ${view.x} · y ${view.y} · zoom ${view.zoom.toFixed(2)} · below ${view.below}`;
  const copy = () => { navigator.clipboard?.writeText(line).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }).catch(() => {}); };
  const range = (name: string, key: keyof DeskView, min: number, max: number, step: number, show: string) => (
    <label className="dk4-r"><span>{name}</span><input type="range" min={min} max={max} step={step} value={view[key]} onChange={e => setView({ ...view, [key]: Number(e.target.value) })} aria-label={`Night desk, ${name}`} /><output>{show}</output></label>
  );
  return (
    <div className="dk4-ctl" role="group" aria-label="Home picture (test)" onPointerEnter={() => onHold(true)} onPointerLeave={() => onHold(false)}>
      <div className="dk4-row">
        <span className="dk4-k">Picture</span>
        {(['current', 'night'] as const).map(v => <button key={v} type="button" aria-pressed={pic === v} onClick={() => setPic(v)}>{v === 'current' ? 'Current' : 'Night desk'}</button>)}
      </div>
      {/* where the name's cut-out sits in the card (p500): the site's bottom-left corner, or the top-left */}
      <div className="dk4-row">
        <span className="dk4-k">Name area</span>
        {(['bottom', 'top'] as const).map(v => <button key={v} type="button" aria-pressed={cut === v} onClick={() => setCut(v)}>{v === 'bottom' ? 'Bottom' : 'Top'}</button>)}
      </div>
      {/* the name on two lines, as the site has it, or on one (p501) */}
      <div className="dk4-row">
        <span className="dk4-k">Name</span>
        {(['two', 'one'] as const).map(v => <button key={v} type="button" aria-pressed={name === v} onClick={() => setName(v)}>{v === 'two' ? '2 lines' : '1 line'}</button>)}
      </div>
      {pic === 'night' && <div className="dk4-row">
        {range('X', 'x', -100, 100, 1, String(view.x))}
        {range('Y', 'y', -100, 100, 1, String(view.y))}
        {range('Zoom', 'zoom', 1, 3, .01, `${view.zoom.toFixed(2)}×`)}
        {range('Below', 'below', 0, BELOW_MAX, 2, String(view.below))}
        <button type="button" onClick={() => setView(DESK_VIEW0)}>Reset</button>
        <button type="button" onClick={copy}>{copied ? 'Copied' : 'Copy values'}</button>
      </div>}
    </div>
  );
}

/* p507 — Arrange, for the home card's floating cards (deskView04.ts has the why and the data). Like 05's: a pill at the
   foot of the window, "Cards · Arrange". While it is on, the scene and the cards stand still, every card is in view
   (a hidden one dimmed), and each has a frame drawn over the picture — over him too, so a card that floats behind him
   can still be taken hold of:
   · drag the frame to move the card; the arrow keys nudge it (0.2% of the picture, 2% with Shift);
   · drag the round grip at its lower-right corner to resize it, or − and + (5% a step; the − and + keys too);
   · "In front" / "Behind" puts it over or under him — the layer each card already has as a token; 05's tool had no
     such switch because nothing there stands in front of the cards;
   · "Hide" / "Show".
   A drag moves the card and its frame directly and is written to the layout when it ends, so the page is not rendered
   again on every pointer move. */
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const r2 = (v: number) => Math.round(v * 100) / 100;
export function CardsControl({ cards, arrange, setArrange, reset }: { cards: CardsAt; arrange: boolean; setArrange: (v: boolean) => void; reset: () => void }) {
  const [copied, setCopied] = useState<'' | 'Copied' | 'Could not copy'>('');
  const copy = () => {
    const text = '04 home cards: ' + CARD_IDS.map(id => { const c = cards[id]; return `${id} ${c.x},${c.y} ×${c.s} ${c.front ? 'front' : 'behind'}${c.hide ? ' hidden' : ''}`; }).join(' · ');
    const say = (m: 'Copied' | 'Could not copy') => { setCopied(m); setTimeout(() => setCopied(''), 1600); };
    navigator.clipboard.writeText(text).then(() => say('Copied'), () => say('Could not copy'));
  };
  return (
    <div className="dk4-ctl foot" role="group" aria-label="Floating cards">
      <span className="dk4-k">Cards</span>
      <button type="button" aria-pressed={arrange} onClick={() => setArrange(!arrange)}>{arrange ? 'Done' : 'Arrange'}</button>
      {arrange && <>
        <button type="button" onClick={reset}>Reset</button>
        <button type="button" onClick={copy}>{copied || 'Copy cards'}</button>
        <span className="dk4-hint">Drag a card to move it, its corner to resize it</span>
      </>}
    </div>
  );
}

export function CardsArrange({ wrap, cards, place }: { wrap: RefObject<HTMLElement | null>; cards: CardsAt; place: (id: CardId, to: Partial<CardAt>) => void }) {
  const lay = useRef<HTMLDivElement>(null);
  const el = (id: CardId) => wrap.current?.querySelector<HTMLElement>(`.fl4.${id}-card`) ?? null;
  /* each card's own size as laid out (before its scale), for its frame */
  const [size, setSize] = useState<Partial<Record<CardId, [number, number]>>>({});
  useLayoutEffect(() => {
    const read = () => setSize(Object.fromEntries(CARD_IDS.map(id => { const e = el(id); return [id, e ? [e.offsetWidth, e.offsetHeight] : [0, 0]]; })));
    read();
    const ro = new ResizeObserver(read); CARD_IDS.forEach(id => { const e = el(id); if (e) ro.observe(e); });
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const act = useRef<{ id: CardId; kind: 'move' | 'size'; box: HTMLElement; card: HTMLElement; px: number; py: number; W: number; H: number; at: CardAt; ox: number; oy: number; d0: number; w: number; h: number; next: Partial<CardAt> } | null>(null);
  const down = (e: ReactPointerEvent<HTMLElement>, id: CardId, kind: 'move' | 'size') => {
    if (e.button !== 0 || (kind === 'move' && (e.target as HTMLElement).closest('button, .ca4-grip'))) return;
    const box = (e.currentTarget.closest('.ca4-box') as HTMLElement), card = el(id), l = lay.current; if (!card || !l) return;
    e.stopPropagation(); e.currentTarget.setPointerCapture(e.pointerId);
    const R = l.getBoundingClientRect(), b = box.getBoundingClientRect(), [w, h] = size[id] ?? [0, 0];
    act.current = { id, kind, box, card, px: e.clientX, py: e.clientY, W: R.width, H: R.height, at: cards[id], ox: b.left, oy: b.top, d0: Math.hypot(e.clientX - b.left, e.clientY - b.top) || 1, w, h, next: {} };
  };
  const move = (e: ReactPointerEvent<HTMLElement>) => {
    const a = act.current; if (!a) return;
    if (a.kind === 'move') {
      const x = r2(clamp(a.at.x + (e.clientX - a.px) / a.W * 100, -20, 100)), y = r2(clamp(a.at.y + (e.clientY - a.py) / a.H * 100, -10, 100));
      a.next = { x, y };
      for (const n of [a.card, a.box]) { n.style.left = `${x}%`; n.style.top = `${y}%`; }
    } else {
      const s = r2(clamp(a.at.s * Math.hypot(e.clientX - a.ox, e.clientY - a.oy) / a.d0, CARD_S[0], CARD_S[1]));
      a.next = { s };
      a.card.style.setProperty('--cs', String(s)); a.box.style.width = `${a.w * s}px`; a.box.style.height = `${a.h * s}px`;
      const o = a.box.querySelector('output'); if (o) o.textContent = `${Math.round(s * 100)}%`;
    }
  };
  const up = () => { const a = act.current; if (!a) return; act.current = null; if (Object.keys(a.next).length) place(a.id, a.next); };
  const key = (e: ReactKeyboardEvent<HTMLElement>, id: CardId) => {
    if (e.target !== e.currentTarget) return;
    const c = cards[id], by = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key], n = e.shiftKey ? 2 : .2;
    if (by) { e.preventDefault(); place(id, { x: r2(clamp(c.x + by[0] * n, -20, 100)), y: r2(clamp(c.y + by[1] * n, -10, 100)) }); }
    else if (e.key === '+' || e.key === '=' || e.key === '-') { e.preventDefault(); place(id, { s: r2(clamp(c.s + (e.key === '-' ? -.05 : .05), CARD_S[0], CARD_S[1])) }); }
  };
  return (
    <div className="ca4" ref={lay}>
      {CARD_IDS.map(id => { const c = cards[id], [w, h] = size[id] ?? [0, 0]; return (
        <div key={id} className={`ca4-box${c.hide ? ' off' : ''}`} tabIndex={0} style={{ left: `${c.x}%`, top: `${c.y}%`, width: w * c.s, height: h * c.s }}
          aria-label={`${CARD_NAMES[id]} card${c.hide ? ', hidden' : ''}. Drag it, or move it with the arrow keys; plus and minus resize it`}
          onPointerDown={e => down(e, id, 'move')} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={e => key(e, id)}>
          <div className="ca4-bar">
            <b>{CARD_NAMES[id]}</b>
            <button type="button" aria-label="Smaller" onClick={() => place(id, { s: r2(clamp(c.s - .05, CARD_S[0], CARD_S[1])) })}>−</button>
            <output>{Math.round(c.s * 100)}%</output>
            <button type="button" aria-label="Larger" onClick={() => place(id, { s: r2(clamp(c.s + .05, CARD_S[0], CARD_S[1])) })}>+</button>
            <button type="button" onClick={() => place(id, { front: !c.front })}>{c.front ? 'In front' : 'Behind'}</button>
            <button type="button" aria-pressed={c.hide} onClick={() => place(id, { hide: !c.hide })}>{c.hide ? 'Show' : 'Hide'}</button>
          </div>
          <i className="ca4-grip" aria-hidden="true" onPointerDown={e => down(e, id, 'size')} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
        </div>
      ); })}
    </div>
  );
}
