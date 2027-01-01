import { useLayoutEffect, useRef, useState, type RefObject, type PointerEvent as ReactPointerEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { CARD_IDS, CARD_NAMES, CARD_S, type CardAt, type CardId, type CardsAt, BELOW_MAX, DESK_VIEW0, type CutPos, type DeskPic, type DeskView, type NameLines } from './deskView04';
import './desktools04.css';

/* OUT OF THE SITE since p513 — nothing imports this file, so none of it is in what visitors download.
   Nitish, 1 Jan 2027, with his picture values and his card arrangement made the defaults (p509): "we will remove these
   controls. We can bring them back. I will ask you in case if I need to bring those back … the idea is to keep the
   website as light as possible."
   These are the three tools he used to set the Night desk up in the home's picture card, kept whole so they can be
   put back in a few lines: the strip at the window's top (picture Current / Night desk, the name area's place, the
   name on one or two lines, X, Y, Zoom, Below, Reset, Copy values), the "Cards" pill at its foot, and the frames it
   lays over the floating cards (move, resize, in front / behind, hide / show).
   TO BRING THEM BACK: the wiring is in the commit before p513 (`git show 4156bfc:src/lab/04-profile/Iteration04.tsx`):
   the three `lazy(() => import('./DeskTools04')…)` lines, the states read from deskView04.ts (readDeskPic,
   readDeskView, readCards, readCutPos, readNameLines and their savers — all still there), `arr={arranging}` on each
   FloatCard with the `carr4` class on `.pic4`, and the two renders at the foot of the page. */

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
