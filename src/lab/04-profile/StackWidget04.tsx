import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { LIFE } from '../../lib/data';
import Globe04 from './Globe04';
import { deskTest } from './testFlags04';

/* The home's stack widget, on test (15 Dec, Nitish: "we'll not call it the off-duty anymore… a multi-purpose widget, the
   one that we generally see on iOS… the top one shows multiple things with three dots on the right side… auto scroll in
   every 5 to 6 seconds"). One box, several pages, one at a time: a photo of his with its title (a different one each time
   round, in the list's order from the husky), then Dew, Vela and RideQuest as six-second clips — Dew and Vela recorded
   from their own prototypes with the buttons left out, RideQuest cut from his screen recording without the phone.

   The scroll is his reference recording's: the pages travel vertically, both shrink a little while they travel (so a
   band of the tray shows between them) and grow back as the new one lands, about 0.45 s in all; the dots sit at the
   right while it moves and a moment after. It also turns with the wheel over it and with a dot's tap, waits while the
   pointer is on it or the tab is hidden, and for anyone who asks for reduced motion it neither turns by itself nor
   plays the clips. */

type Clip = { id: string; title: string; sub: string; src: string; poster: string; at?: string; open?: string };
const CLIPS0: Clip[] = [
  { id: 'dew', title: 'Dew', sub: 'AI companion · Concept', src: '/widget/dew.mp4', poster: '/widget/dew.webp' },
  { id: 'vela', title: 'Vela', sub: 'Fox-spirit assistant · Concept', src: '/widget/vela.mp4', poster: '/widget/vela.webp', at: '50% 88%' }, /* 17 Dec (Nitish: "zoom out Vela a little more in that card. It's too close"): the clip taken again from the prototype over a 700 px square of the scene (was 540), so Vela is about three-quarters the size she was; placed so she sits whole above the caption's foot */
];
/* Meal Box's page, on test (p529; Nitish, 2 Jan 2027: "add a preview of the mailbox video … in our homepage multi-purpose viewer at the right bottom"):
   six seconds of his reel's own recording of the page — the burger stacking, the sides flying in, everything in the box (27.9–33.9 s) — cut to a band
   across the middle of the page (888 × 640 at 94, 500 of the 1080 × 1920 frame → 720 × 520), because this box is wide and the reel is upright. It is
   the last page, and a press on it opens the project in the Lab (as RideQuest's page did). Only with the test flag, like the project itself. */
const MEAL: Clip = { id: 'meal-box', title: 'Meal Box', sub: 'Scroll interaction · McDonald’s', src: '/widget/meal-box.mp4', poster: '/widget/meal-box.webp', at: '50% 58%', open: 'meal-box' };
const CLIPS: Clip[] = deskTest() ? [...CLIPS0, MEAL] : CLIPS0;
/* 17 Dec (Nitish: "I want to add one more thing … a globe … rotating, and the data related to my location and where I
   am from … the local time as well … don't clutter it too much"): a last page, where he is — the globe (Globe04), and in
   the caption's place three lines: New Delhi, India; From West Delhi (both his answers); the time there, live, with its
   offset from UTC for someone reading from another country */
/* the globe's page is set aside (17 Dec, later, Nitish: "remove the globe card from the second multi-purpose card. We'll
   add it if we need it later"): WITH_GLOBE brings it back as the last page; Globe04 and its dots stay in the code */
const WITH_GLOBE = false;
const N = CLIPS.length + 1 + (WITH_GLOBE ? 1 : 0); /* the photo, the clips (and, when it is on, where he is) */
const GLOBE = WITH_GLOBE ? N - 1 : -1;
const DWELL = [5500, 6000, 6000, 6000, 6000];           /* ms each page stays: the clips their own length */
/* RideQuest's clip is out (17 Dec, Nitish: "let's remove the RideQuest from this multi-purpose card"): four pages —
   the photo, Dew, Vela, where he is. A clip that opens a Lab page is still supported (`open`), none has one now */
const delhiTime = () => new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).format(new Date());
function Where({ active, still }: { active: boolean; still: boolean }) {
  const [t, setT] = useState(delhiTime);
  useEffect(() => { const i = window.setInterval(() => setT(delhiTime()), 20000); return () => clearInterval(i); }, []);
  return <><Globe04 on={active} still={still} /><span className="sw4-cap"><b>New Delhi, India</b><i>From West Delhi</i><i>{t} · UTC+5:30</i></span></>;
}
const mod = (a: number, n: number) => ((a % n) + n) % n;
/* The turn's motion, shared by both of the home's multi-purpose cards. 17 Dec (Nitish: "the transition is too fast … for
   both of the cards. It should be smooth, and a little slower. And we can actually do the transition one by one"). He
   gave the direction, not numbers, so these are picked here and are his to change: the travel a spring of .8 s with a
   .1 bounce (was .5 s, .14); the pages' shrink to .9 a spring of .45 s, held for 380 ms (was .32 s, 250 ms); and the two
   cards one after the other — the card above first, this one STACK_LAG later (they turned in the same frame at first) */
export const STACK_TRACK = { type: 'spring', duration: .8, bounce: .1 } as const;
export const STACK_SHRINK = { type: 'spring', duration: .45, bounce: 0 } as const;
export const STACK_MOVE_MS = 380, STACK_LAG = 600;

function ClipPage({ clip, active, still }: { clip: Clip; active: boolean; still: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    if (active && !still) { try { v.currentTime = 0; } catch { /* not ready yet */ } v.play().catch(() => {}); } else v.pause();
  }, [active, still]);
  return <video ref={ref} src={clip.src} poster={clip.poster} muted playsInline loop preload={active ? 'auto' : 'metadata'} style={{ objectPosition: clip.at }} aria-hidden="true" tabIndex={-1} />;
}

/* `pin` (17 Dec, the variants page): held on one page — it does not turn by itself, by the wheel or by dots (none are
   drawn), and that page plays as it does when it is the one in view */
/* `onAuto` and `hold` (17 Dec, Nitish: "the transition of both the cards will happen at once"): this widget keeps the
   clock for the home's two multi-purpose cards. Each time it turns by itself it says so (onAuto), and the card above
   turns on that word, in the same frame, with the same motion; while that card is under the pointer it asks this one
   to wait (hold), so neither moves. A turn by a dot or the wheel is this card's alone; the next turn is shared again */
export default function StackWidget04({ onOpen, pin, onAuto, hold = false }: { onOpen: (lab: string) => void; pin?: number; onAuto?: () => void; hold?: boolean }) {
  const reduce = !!useReducedMotion();
  const held = pin != null;
  const [abs, setAbs] = useState(pin ?? 0);       /* the page in view, counted on and never wrapped, so the track only ever moves one page */
  const [moving, setMoving] = useState(false);
  const [dots, setDots] = useState(false);
  const [hover, setHover] = useState(false);
  const [seen, setSeen] = useState(() => typeof document === 'undefined' || !document.hidden);
  const box = useRef<HTMLElement>(null), tMove = useRef(0), tDots = useRef(0), tLag = useRef(0), lock = useRef(0), absRef = useRef(0);
  absRef.current = abs;
  const autoRef = useRef(onAuto); autoRef.current = onAuto;

  const turn = (to: number) => {
    if (to === absRef.current) return;
    setAbs(to);
    if (!reduce) { setMoving(true); window.clearTimeout(tMove.current); tMove.current = window.setTimeout(() => setMoving(false), STACK_MOVE_MS); }
    setDots(true); window.clearTimeout(tDots.current); tDots.current = window.setTimeout(() => setDots(false), 1900);
  };

  useEffect(() => { const f = () => setSeen(!document.hidden); document.addEventListener('visibilitychange', f); return () => document.removeEventListener('visibilitychange', f); }, []);
  useEffect(() => {                                /* by itself, every five to six seconds */
    if (held || hold || reduce || hover || !seen) return;
    const t = window.setTimeout(() => { /* with a card above keeping step: that one now, this one a beat later */
      if (autoRef.current) { autoRef.current(); window.clearTimeout(tLag.current); tLag.current = window.setTimeout(() => turn(absRef.current + 1), STACK_LAG); } else turn(absRef.current + 1);
    }, DWELL[mod(abs, N)]);
    return () => window.clearTimeout(t);
  }, [abs, hover, hold, seen, reduce]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {                                /* the wheel over it turns one page a gesture; the page behind doesn't scroll */
    const el = box.current; if (!el || held) return;
    const f = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      e.preventDefault();
      const now = performance.now(); if (now < lock.current || Math.abs(e.deltaY) < 8) return;
      lock.current = now + 700; turn(absRef.current + (e.deltaY > 0 ? 1 : -1));
    };
    el.addEventListener('wheel', f, { passive: false }); return () => el.removeEventListener('wheel', f);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { window.clearTimeout(tMove.current); window.clearTimeout(tDots.current); window.clearTimeout(tLag.current); }, []);

  const cur = mod(abs, N);
  const page = (k: number) => {
    const i = mod(k, N), on = k === abs;
    const body = i === 0
      ? (() => { const ph = LIFE[mod(Math.floor(k / N), LIFE.length)]; return <><img src={ph.src} alt="" draggable={false} /><span className="sw4-cap"><b>{ph.caption}</b><i>Off duty</i></span></>; })()
      : i === GLOBE ? <Where active={on} still={reduce} />
      : (() => { const c = CLIPS[i - 1]; return <><ClipPage clip={c} active={on} still={reduce} /><span className="sw4-cap"><b>{c.title}</b><i>{c.sub}</i></span></>; })();
    const open = i > 0 && i !== GLOBE ? CLIPS[i - 1].open : undefined; /* p529: was `i < GLOBE`, which is never true while the globe's page is off (GLOBE is -1), so no clip could open its page */
    return (
      <motion.div key={k} className="sw4-page" style={{ top: `${k * 100}%` }} aria-hidden={!on} initial={false}
        animate={{ scale: moving ? .9 : 1 }} transition={STACK_SHRINK}>
        {open ? <button type="button" className="sw4-hit" tabIndex={on ? 0 : -1} onClick={() => onOpen(open)} aria-label={`${CLIPS[i - 1].title}: open it in the Lab`}>{body}</button> : <div className="sw4-hit">{body}</div>}
      </motion.div>
    );
  };

  return (
    <section className={`stackw4${dots || hover ? ' sw4-on' : ''}`} ref={box} aria-roledescription="carousel" aria-label="A few things, one at a time"
      onPointerEnter={e => { if (e.pointerType === 'mouse') setHover(true); }} onPointerLeave={() => setHover(false)}>
      <motion.div className="sw4-track" initial={false} animate={{ y: `${-abs * 100}%` }} transition={reduce ? { duration: 0 } : STACK_TRACK}>
        {[abs - 1, abs, abs + 1].map(page)}
      </motion.div>
      {!held && <div className="sw4-dots" role="tablist" aria-label="Pages">
        {Array.from({ length: N }, (_, i) => (
          <button key={i} type="button" role="tab" aria-selected={i === cur} aria-label={i === 0 ? 'A photo' : i === GLOBE ? 'Where I am' : CLIPS[i - 1].title} onClick={() => turn(abs + (i - cur))}><i /></button>
        ))}
      </div>}
    </section>
  );
}
