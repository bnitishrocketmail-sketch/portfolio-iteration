import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { LIFE } from '../../lib/data';
import scene from './scene.json';
import { MonitorScreen } from './Monitor05';

/* What the devices on the desk show. A device's screen is a slot of the package (scene.json): where it lies in the
   picture, the flat size its content is drawn at, the four corners that flat sheet is carried to where the screen is
   seen at an angle, and the mask that cuts it to the glass's rounded shape. The package's own content layer for the
   slot (the iPad's clock) is left out where a screen here stands in for it.

   A screen is one box in the desk's depth box, so it moves with the desk and the device it lies on, and costs what a
   picture costs: its content moves by transform and opacity only. */

type Slot = { id: string; rect: number[]; designSize: number[]; quad?: number[][]; mask?: { src: string; x: number; y: number; w: number; h: number } };
/* The watch has no slot in the package: it is painted into the organizer's picture. Its display was measured off that
   layer (brightened five times, the glass's four corners read at eight times the size, then the display taken 10% in
   from the glass at the sides and 11% at the top and foot, where a watch's lit area ends) — in the master's pixels,
   like the package's own slots. The watch lies on its side and is turned a little to the right, so the display is seen
   nearly square though it is wider than tall: the flat sheet is 440 × 380. */
const MEASURED: Slot[] = [
  { id: 'watch', rect: [2020, 2969, 89, 87], designSize: [440, 380], quad: [[2022.4, 2973.0], [2100.4, 2971.7], [2106.7, 3049.9], [2028.3, 3053.2]] },
  /* the phone on its stand: also painted whole into one layer (desk/phone). It leans back and is turned a little, so its
     front is a slanted four-sided shape.
     p475 read the body's corners by eye and took the display well in from them; he saw the result: "the content inside
     was also not matched with the screen properly. The iPhone Air has very thin bezels, and the bezels are a little much
     on right and left side, but even uneven on top and bottom, and too much as well". So (p476) the glass itself was
     measured: the brightness read across each edge, row by row and column by column, to where the metal rim ends and the
     black glass begins, a line fitted to each of the four edges, and their crossings taken as the glass's corners (in the
     layer's pixels: 103.6, 8.8 · 303.9, 10.9 · 228.0, 511.7 · 25.4, 503.6 — the top edge is nearly level, which the
     first reading had 10 px wrong at the right, and the foot was 20 px short). The display is that glass less a thin,
     even border: 1.6% of the width at each side and 0.65% of the height at top and foot (about 3 px of the master all
     round). Drawn over the picture and checked. The flat sheet is a phone's screen, 460 × 996.
     Its edge is a mask picture — the sheet's rounded shape as it lies on the glass, made from these same numbers by
     tools/d4/make-screen-mask.py — because drawn straight onto the page at this angle the screen's edge was hard and
     stepped (he: "on the edges, it looks very rough, and some sort of ditherness"). The clips run a little past the
     sheet all round, so the mask alone is the edge, as the package's mask is for the iPad. */
  { id: 'phone', rect: [4254, 2756, 278, 504], designSize: [460, 996], quad: [[4334.3, 2759.1], [4528.2, 2761.1], [4453.3, 3255.3], [4257.1, 3247.5]],
    mask: { src: 'screens/phone-mask.webp', x: 4254, y: 2756, w: 278, h: 504 } },
];
const SLOTS = Object.fromEntries([...(scene.slots as Slot[]), ...MEASURED].map(s => [s.id, s]));

/* the flat sheet (w × h, its origin at the top left) carried to the slot's four corners — the package's own projection
   (scene.js), measured from the mask's corner, which is where the screen's box stands */
function projection(s: Slot, ox: number, oy: number) {
  const [w, h] = s.designSize;
  if (!s.quad) return `translate(${s.rect[0] - ox}px, ${s.rect[1] - oy}px) scale(${s.rect[2] / w}, ${s.rect[3] / h})`;
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = s.quad.map(([x, y]) => [x - ox, y - oy]);
  const a = x1 - x2, b = x3 - x2, c = x0 - x1 + x2 - x3, d = y1 - y2, e = y3 - y2, f = y0 - y1 + y2 - y3;
  const det = a * e - b * d, u = (c * e - f * b) / det, v = (a * f - d * c) / det;
  return `matrix3d(${[(x1 * (1 + u) - x0) / w, (y1 * (1 + u) - y0) / w, 0, u / w, (x3 * (1 + v) - x0) / h, (y3 * (1 + v) - y0) / h, 0, v / h, 0, 0, 1, 0, x0, y0, 0, 1].map(n => +n.toFixed(8)).join(', ')})`;
}

/* 1 · the iPad — his photos as a slideshow (30 Dec, Nitish: "inside the iPad, I'm thinking of … playing my vacation
   images … as a slideshow, the Apple slideshow … how the information is overlaid on it, and … how the images move around
   inside of that UI"). As Photos plays a memory: each photo fills the screen and drifts slowly — closer in or further
   out, and a little sideways — the next one dissolves in over it, and its line is set over the photo at the lower left,
   bold, on the photo's own darkened foot.
   The photos are the ones his live portfolio already carries (LIFE, public/off-duty), with the captions they have
   there — he was asked which to use and went on to "the next thing" without saying, so these stand until he sends
   others. The kitchen one is left out: it is not a trip.
   A photo is fetched when its turn is next, not before: two are fetched at the start (the first and the one after it), not ten.
   Six seconds a photo, a dissolve of 1.2 s, the drift 4% to 12% over a photo's whole stay — Claude's picks, as he asked
   for the motion ("let's go with your first"); his to change. Under reduced motion: the first photo, still.
   The reflection of the room's light on the glass, which he named as the second priority ("An overlay probably of the
   light on it … that's the second priority"), is not made yet. */
const PHOTOS = LIFE.filter(p => !p.src.includes('cooking'));
const STAY = 6000; /* ms a photo is shown before the next arrives; the dissolve (1.2 s) and the drift's length (7.2 s: the stay and the dissolve) are in nightdesk.css */
/* the drifts, taken in turn: where a photo starts and ends — its size, and how far off centre (% of the screen) */
const DRIFTS = [
  { s0: 1.04, x0: -1.2, y0: .8, s1: 1.12, x1: 1.2, y1: -.8 },
  { s0: 1.12, x0: 1.4, y0: 0, s1: 1.04, x1: -1, y1: .6 },
  { s0: 1.04, x0: 1, y0: -1, s1: 1.12, x1: -1.2, y1: .8 },
  { s0: 1.12, x0: -1.2, y0: -.6, s1: 1.05, x1: .8, y1: .8 },
];
function IpadSlideshow() {
  const still = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [at, setAt] = useState<{ i: number; prev: number | null }>({ i: 0, prev: null });
  useEffect(() => {
    if (still) return;
    const next = (at.i + 1) % PHOTOS.length;
    const im = new Image(); im.src = PHOTOS[next].src; /* fetched while this one is shown */
    const t = setTimeout(() => setAt({ i: next, prev: at.i }), STAY);
    return () => clearTimeout(t);
  }, [at, still]);
  /* two at most are in the page: the one leaving stays whole underneath while the one arriving dissolves in over it */
  return <>
    {(at.prev == null ? [at.i] : [at.prev, at.i]).map(k => {
      const p = PHOTOS[k], d = DRIFTS[k % DRIFTS.length];
      return (
        <div key={k} className={`sc-slide${k === at.i ? (at.prev == null ? ' first' : ' in') : ' out'}`}>
          <div className="sc-ph"><img src={p.src} alt="" draggable={false} decoding="async"
            style={{ '--k0': `translate(${d.x0}%, ${d.y0}%) scale(${d.s0})`, '--k1': `translate(${d.x1}%, ${d.y1}%) scale(${d.s1})` } as CSSProperties} /></div>
          <span className="sc-cap">{p.caption}</span>
        </div>
      );
    })}
  </>;
}

/* the time over the photos, at the upper right (p471; he: "since the images that you're showing in the iPad, I think the
   top right area can be there for a merged clock sort of a thing that Apple also has and UI like that"). As the iPad's
   lock screen sets it over a photo: the day and date small, the time large under it, in white the photo shows through a
   little, flush right. It is the visitor's own time, 12-hour without AM or PM as Apple shows it, and it changes on the
   minute. It stays put while the photos change under it; each photo is darkened a little at its top so the time reads
   on a bright one (the snow). The typeface is Inter (the site's), semi-bold, with figures of one width. */
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function IpadClock() {
  const now = useMinute(); /* on the minute (declared with the watch, below) */
  return (
    <div className="sc-clock" aria-hidden="true">
      <span className="sc-date">{DAYS[now.getDay()]} {now.getDate()} {MONTHS[now.getMonth()]}</span>
      <span className="sc-time">{now.getHours() % 12 || 12}:{String(now.getMinutes()).padStart(2, '0')}</span>
    </div>
  );
}

/* 2 · the watch — the time as a watch shows it on its charger at night (30 Dec, Nitish: "inside the watch … we will be
   able to see the live time … in the mode of Apple's nightstand … feature on Apple Watch"; and, with a picture of it,
   "instead of alarm in this, it will reflect the date"). As in his picture: the time large in green, the charging mark
   in a green ring at the upper right, a green line under the time and a grey line under that, all flush right. His
   picture has the day with the day's number on the green line ("Wednesday 1") and the alarm on the grey one; here the
   green line is the day and the grey line, where the alarm was, is the date ("30 December"). It is the visitor's own
   time, 12-hour without AM or PM, changing on the minute. Nothing is drawn behind the words: they lie on the watch's own
   black glass, so the reflection the picture has on it stays. Inter (the site's face), figures of one width.
   The watch's display is about 21 px across on a 1440-wide window: the time can be read there, the two lines under it
   only on a large screen. */
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export function useMinute() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let t = 0;
    const tick = () => { setNow(new Date()); t = window.setTimeout(tick, 60000 - (Date.now() % 60000) + 50); };
    t = window.setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
    return () => clearTimeout(t);
  }, []);
  return now;
}
function WatchNightstand() {
  const now = useMinute();
  return (
    <div className="sc-watch" aria-hidden="true">
      <svg className="sc-w-charge" viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" fill="none" stroke="currentColor" strokeWidth="5" /><path d="M33 12 L19 33 H29 L26 48 L41 26 H31 Z" fill="currentColor" /></svg>
      <span className="sc-w-time">{now.getHours() % 12 || 12}:{String(now.getMinutes()).padStart(2, '0')}</span>
      <span className="sc-w-day">{WEEKDAYS[now.getDay()]}</span>
      <span className="sc-w-date">{now.getDate()} {MONTHS_LONG[now.getMonth()]}</span>
    </div>
  );
}

/* 3 · the phone — a prototype on its screen, changing (30 Dec, Nitish: "inside the phone, a prototype is visible", one
   that changes; then, to three proposed from his site: "Go with your three", and for the motion "your pick first").
   Three of his prototypes play in turn, each once through:
   · Swiggy's bottom navigation (04's Lab clip, cut to its screen, its first 9.2 s: the sub-apps changing and the bar
     following; the island that clip draws for itself is painted out, since the phone has its own);
   · RideQuest's way in (04's "entry" clip: the map tips up into the 3D world);
   · Magic Scale's way in from a product page — NOT from 04: Magic Scale's own measuring screens are landscape (the phone
     lies flat under the glasses), and would stand sideways on this upright phone, so this is his recording "Ruler PDP
     entry point (personal favourite)" from his showreel Drive folder, portrait. Said to him; his to swap.
   The clips are 300 px wide (the display is about 46 px across on a 1440-wide window), 57 to 225 KB (public/d4/phone),
   each with its opening frame as a still, and a clip is fetched while the one before it plays. One gives way to the
   next as an app does to another: the new screen comes up from 96% of its size while it fades in over 350 ms — Claude's
   pick; his to change. The screen has a phone's rounded corners (its mask) and its island, drawn here, since the content
   covers the ones in the picture; the island is where the picture has it (its middle 5% down the screen). Under reduced motion: the first one's opening frame. */
const PROTOS = [
  { id: 'swiggy', ms: 9200, label: "His Swiggy bottom-navigation prototype: switching between Food, Instamart, Dineout and Scenes, the bar changing with each" },
  { id: 'ridequest', ms: 4600, label: 'His RideQuest prototype: the route map tipping up into a 3D world' },
  { id: 'magic', ms: 6900, label: "Magic Scale's entry point on a Lenskart product page" },
];
function PhonePrototypes() {
  const still = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [i, setI] = useState(0);
  const vids = useRef<(HTMLVideoElement | null)[]>([]);
  useEffect(() => {
    if (still) return;
    const v = vids.current[i]; if (!v) return;
    const next = () => setI(n => (n + 1) % PROTOS.length);
    try { v.currentTime = 0; } catch { /* not loaded yet: it starts at its start anyway */ }
    v.play().catch(() => {});
    v.addEventListener('ended', next);
    const late = setTimeout(next, PROTOS[i].ms + 4000); /* if a clip never comes, the round still goes on */
    const on = vids.current[(i + 1) % PROTOS.length]; if (on) on.preload = 'auto';
    return () => { v.removeEventListener('ended', next); clearTimeout(late); v.pause(); };
  }, [i, still]);
  return (
    <div className="sc-phone">
      {PROTOS.map((m, k) => (
        <video key={m.id} ref={e => { vids.current[k] = e; }} className={k === i ? 'on' : ''} src={`/d4/phone/${m.id}.mp4`} poster={`/d4/phone/${m.id}.webp`}
          muted playsInline preload="none" aria-label={m.label} aria-hidden={k !== i} />
      ))}
      <i className="sc-island" />
    </div>
  );
}

/* 4 · the monitor — the apps he works in, switched by Command-Tab (Monitor05.tsx). The package gives this one a slot
   and a mask; it is flat, with no corners to carry it to. Its menu bar's clock shares the minute tick. */
function Monitor() { return <MonitorScreen now={useMinute()} />; }

const SCREENS: Record<string, { label: string; bare?: boolean /* no black behind it: the content lies on the device's own glass */; draw: () => ReactNode }> = {
  watch: { label: 'His watch on its charger, showing the time, the day and the date', bare: true, draw: () => <WatchNightstand /> },
  phone: { label: 'His phone on its stand, playing three of his prototypes in turn', bare: true, draw: () => <PhonePrototypes /> },
  monitor: { label: 'His monitor: Claude, Figma, LottieFiles Creator and Rive, switched one to the next', draw: () => <Monitor /> },
  ipad: { label: 'His iPad, playing a slideshow of his travel photos under the time', draw: () => <><IpadSlideshow /><IpadClock /></> },
};
export const hasScreen = (slot?: string) => !!slot && slot in SCREENS;
/* screens that stand on a device painted into another layer, drawn straight after that layer: its id → the screen */
export const SCREEN_ON: Record<string, string> = { organizer: 'watch', phone: 'phone', monitor: 'monitor' };

/* p487 — a screen drawn at the size it is shown (31 Dec, Nitish, of the iPad: "the text seems a little low resolution,
   or the all over picture looks like it is grainy. Some sort of weird effect is going on there").
   The cause: the iPad's flat sheet is 2,420 px wide and is shown about 150 to 190 px wide. A sheet carried by a
   perspective transform is a picture of its own to the browser, drawn at the sheet's full size and then shrunk about
   fifteen times by the graphics card, which shrinks by sampling a few pixels and skipping the rest: letters lose parts
   of their strokes and a photo turns to grain.
   The cure, for the slots in `FIT`: the sheet is laid out at about the size it has on the page — the design's size
   times `--z` — and enlarged back by the same factor in front of the projection, so where it stands is unchanged and
   nothing is shrunk afterwards. `--z` follows the stage's scale (`--k`, set on the stage by Iteration05) and is the
   shown size times `OVER` (1): one pixel of the design is `--z` pixels of the sheet.
   p488 — everything on such a sheet is sized in the sheet's own small pixels: a design measure n is written
   `calc(n px * var(--z))`, type included (the date line comes to 4 to 8 px). p487 had kept the type in the design's
   pixels inside a box scaled down by `--z`; he still saw the clock and the text rough, and so did a close-up taken in
   the Claude app's browser on his Mac. The reason: the clock lies over the moving photo, so the browser keeps it as a
   picture of its own too, and it made that picture at the box's full 2,420 px and shrank it — the same fault, one
   level down. So: no box on a fitted sheet may be laid out larger than it is shown, whatever transform it carries. */
const FIT = new Set(['ipad']);
const OVER = 1; /* how much larger than shown the sheet is laid out. Tried at 1, 1.25 and 2 (close-ups at three window sizes): 1 gives the cleanest type; at 2 the letters start to break up again on an ordinary-density screen. The photos grow up to 12% as they drift, which at this size does not show */

/* `children` and `label`: another page's own content for the slot, in place of this page's (04's home card puts a flip
   clock on the iPad, p506); the slot's place, mask and fitting are the same */
export function Screen({ slot, children, label }: { slot: string; children?: ReactNode; label?: string }) {
  const s = SLOTS[slot], m = s.mask ?? { src: '', x: s.rect[0], y: s.rect[1], w: s.rect[2], h: s.rect[3] };
  const mask = m.src ? `url(/d4/${m.src}) 0 0 / 100% 100% no-repeat` : undefined;
  const [w, h] = s.designSize, fit = FIT.has(slot);
  return (
    <div className={`nd-l nd-screen${SCREENS[slot].bare ? ' bare' : ''}`} data-slot={slot} role="img" aria-label={label ?? SCREENS[slot].label}
      style={{ left: m.x, top: m.y, width: m.w, height: m.h, WebkitMask: mask, mask, ...(fit ? { '--z': `calc(var(--k, 1) * ${+(OVER * m.w / w).toFixed(5)})` } : {}) } as CSSProperties}>
      <div className="sc-flat" style={fit
        ? { width: `calc(${w}px * var(--z))`, height: `calc(${h}px * var(--z))`, transform: `${projection(s, m.x, m.y)} scale(calc(1 / var(--z)))` }
        : { width: w, height: h, transform: projection(s, m.x, m.y) }}>
        {children ?? SCREENS[slot].draw()}
      </div>
    </div>
  );
}
