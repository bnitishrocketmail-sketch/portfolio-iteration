import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { LIFE } from '../../lib/data';
import scene from './scene.json';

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
          <img src={p.src} alt="" draggable={false} decoding="async"
            style={{ '--k0': `translate(${d.x0}%, ${d.y0}%) scale(${d.s0})`, '--k1': `translate(${d.x1}%, ${d.y1}%) scale(${d.s1})` } as CSSProperties} />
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
function useMinute() {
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

const SCREENS: Record<string, { label: string; bare?: boolean /* no black behind it: the content lies on the device's own glass */; draw: () => ReactNode }> = {
  watch: { label: 'His watch on its charger, showing the time, the day and the date', bare: true, draw: () => <WatchNightstand /> },
  ipad: { label: 'His iPad, playing a slideshow of his travel photos under the time', draw: () => <><IpadSlideshow /><IpadClock /></> },
};
export const hasScreen = (slot?: string) => !!slot && slot in SCREENS;
/* screens that stand on a device painted into another layer, drawn straight after that layer: its id → the screen */
export const SCREEN_ON: Record<string, string> = { organizer: 'watch' };

export function Screen({ slot }: { slot: string }) {
  const s = SLOTS[slot], m = s.mask ?? { src: '', x: s.rect[0], y: s.rect[1], w: s.rect[2], h: s.rect[3] };
  const mask = m.src ? `url(/d4/${m.src}) 0 0 / 100% 100% no-repeat` : undefined;
  return (
    <div className={`nd-l nd-screen${SCREENS[slot].bare ? ' bare' : ''}`} data-slot={slot} role="img" aria-label={SCREENS[slot].label}
      style={{ left: m.x, top: m.y, width: m.w, height: m.h, WebkitMask: mask, mask }}>
      <div className="sc-flat" style={{ width: s.designSize[0], height: s.designSize[1], transform: projection(s, m.x, m.y) }}>
        {SCREENS[slot].draw()}
      </div>
    </div>
  );
}
