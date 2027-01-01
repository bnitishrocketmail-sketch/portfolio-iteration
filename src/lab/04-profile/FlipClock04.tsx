import { useEffect, useId, useRef, useState } from 'react';
import { useMinute } from '../05-night-desk/Screens05';

/* The iPad's face in the home card's Night desk: a flip clock that works (p506). Nitish, 1 Jan 2027: "inside the iPad,
   rather than playing the slideshow of pictures which was earlier there, we will create a clock, I mean the digital
   clock which is already there, taking reference from the style, and the flipped style … we'll make it a functional
   one, I mean a working one." (05's own iPad keeps its slideshow: he asked this for here.)

   "The digital clock which is already there" is the one painted into the artwork — tall grey figures on a dark leaf,
   split across the middle like a flip clock's, "PM 12 04". ChatGPT's package has that face as a drawing program
   (D4-Web/clock.js, "Optional iPad face"): the figures' outlines for 0 to 9 (0, 1, 2 and 4 are the artwork's own, the
   rest made to their proportions), where each stands, the greys, the light on the leaf, the dark line across the
   middle. This is that face, measure for measure, as a vector drawing that reads the visitor's own time — 12-hour,
   the hour with two figures (09 27) as the package's has it, AM or PM small at the first figure's foot.
   AM and PM are Bebas Neue's letters (the package's face for them, SIL Open Font License — public/d4/fonts) kept here as
   outlines, at the 44 px and the 37 px width the package sets them, so no font file is fetched.
   Where the hour starts with 0 the package sets AM/PM 11 units left of the figure, which lies over the 0's foot; here it
   stands 28 further left in that case, clear of it (in the artwork's own case, 12, it is where the artwork has it).

   The flip (his "flipped style"; the motion is Claude's pick, his to change): when a figure changes, its upper half
   falls — the old figure's top folds down to the middle line while the new one's top is already behind it — and then
   the new figure's lower half comes down over the old one's. Each half takes 0.26 s, the first gathering speed, the
   second slowing, and the falling leaf darkens as it turns away from the light. Only the figures that change flip.
   A leaf is a card, not a figure alone: it carries the face's own dark ground behind its half-figure (the same ground
   and light as the face, so at rest it cannot be told from it), and so covers what it falls over — without it the old
   figure's foot showed round the new one until the flip was done.
   A leaf seen from the front has no perspective to speak of at this size (the screen is about 130 to 190 px wide), so a
   fold is its height going to nothing about the middle line: transform and opacity only.
   Under reduced motion the figures change without the flip.

   It is one vector drawing, 1,200 × 828 units (the package's own canvas), laid over the iPad's flat sheet — which
   Screens05 lays out at the size it is shown (the rule since p488: nothing on that sheet is laid out larger than it is
   shown), so this is drawn once at that size and never shrunk. */
const FIG = [
  'M0 61 Q0 -2 55 -2 Q110 -2 110 61 V239 Q110 302 55 302 Q0 302 0 239 Z M43 59 L43 241 C43 255 46 262 55 262 C64 262 67 255 67 241 L67 59 C67 45 64 38 55 38 C46 38 43 45 43 59 Z',
  'M0 49 C29 47 45 32 48 0 L83 0 L83 300 L39 300 L39 85 L0 85 Z',
  'M1 93 L1 59 C1 20 21 -2 55 -2 C92 -2 111 18 111 58 C111 99 103 123 81 164 L59 207 C49 225 44 242 44 258 L110 258 V300 H0 V278 C0 241 4 214 23 180 L47 135 C62 105 67 87 67 60 C67 46 64 38 55 38 C45 38 43 46 43 60 L43 93 Z',
  'M1 82V58Q1 -2 55 -2Q110 -2 110 58V103Q110 137 91 147Q111 157 111 190V242Q111 302 55 302Q0 302 0 242V202H43V242Q43 262 55 262Q67 262 67 242V185Q67 166 52 166H39V126H51Q67 126 67 106V58Q67 38 55 38Q43 38 43 58V82Z',
  'M0 185 L51 0 H104 V184 H118 V222 H104 V300 H63 V222 H0 Z M36 184 H63 V69 Z',
  'M5 0H108V42H45L43 110Q50 98 70 98Q111 98 111 149V241Q111 302 55 302Q0 302 0 241V200H43V242Q43 262 55 262Q67 262 67 242V156Q67 138 55 138Q43 138 43 156V172H0Z',
  'M110 84H67V58Q67 38 55 38Q43 38 43 58V122Q54 107 71 107Q110 107 110 157V241Q110 302 55 302Q0 302 0 241V59Q0 -2 55 -2Q110 -2 110 59ZM43 165V242Q43 262 55 262Q67 262 67 242V165Q67 146 55 146Q43 146 43 165Z',
  'M0 0H110V46C80 140 68 196 68 300H22C22 195 42 111 68 42H0Z',
  'M0 60Q0 -2 55 -2Q110 -2 110 60V102Q110 135 92 145Q110 155 110 190V240Q110 302 55 302Q0 302 0 240V190Q0 155 18 145Q0 135 0 102ZM43 58V107Q43 126 55 126Q67 126 67 107V58Q67 38 55 38Q43 38 43 58ZM43 185V242Q43 262 55 262Q67 262 67 242V185Q67 165 55 165Q43 165 43 185Z',
  'M0 216H43V242Q43 262 55 262Q67 262 67 242V178Q56 193 39 193Q0 193 0 143V59Q0 -2 55 -2Q110 -2 110 59V241Q110 302 55 302Q0 302 0 241ZM67 135V58Q67 38 55 38Q43 38 43 58V135Q43 154 55 154Q67 154 67 135Z',
];
const AMPM: Record<string, { d: string; w: number }> = {
  AM: { w: 41.32, d: 'M5.5 -30.8H12.1L17.1 0H12.3L11.4 -6.1V-6H5.9L5 0H0.5ZM10.8 -10.2 8.7 -25.4H8.6L6.5 -10.2ZM19.4 -30.8H26.4L29.4 -8.8H29.5L32.6 -30.8H39.5V0H34.9V-23.3H34.8L31.3 0H27.3L23.8 -23.3H23.7V0H19.4Z' },
  PM: { w: 40.66, d: 'M1.8 -30.8H8.9Q12.5 -30.8 14.3 -28.9Q16.1 -26.9 16.1 -23.2V-20.2Q16.1 -16.4 14.3 -14.5Q12.5 -12.5 8.9 -12.5H6.6V0H1.8ZM8.9 -16.9Q10.1 -16.9 10.7 -17.6Q11.3 -18.3 11.3 -19.8V-23.5Q11.3 -25.1 10.7 -25.7Q10.1 -26.4 8.9 -26.4H6.6V-16.9ZM18.8 -30.8H25.7L28.8 -8.8H28.9L31.9 -30.8H38.9V0H34.3V-23.3H34.2L30.7 0H26.6L23.1 -23.3H23V0H18.8Z' },
};
const HALF = 260; /* ms a half takes to fold; the two follow one another (desk04.css has the same figure) */

type Face = { figs: string; pm: boolean };
const faceOf = (now: Date): Face => ({ figs: String(now.getHours() % 12 || 12).padStart(2, '0') + String(now.getMinutes()).padStart(2, '0'), pm: now.getHours() >= 12 });
/* where the figures stand, in the package's units: the first a little left unless it is a 1, and a 1 further on stands 13 to the right */
const start = (figs: string) => (figs[0] === '1' ? 0 : -22);
const xOf = (figs: string, i: number) => [start(figs), 99, 260, 379][i] + (i > 0 && figs[i] === '1' ? 13 : 0);

export function FlipClock() {
  const now = useMinute(), face = faceOf(now);
  const id = useId().replace(/:/g, '');
  const [shown, setShown] = useState(face);                  /* what the clock stands at */
  const [flip, setFlip] = useState<{ from: Face; n: number } | null>(null); /* the face it is leaving, while the leaves fall */
  const n = useRef(0);
  useEffect(() => {
    if (face.figs === shown.figs && face.pm === shown.pm) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setShown(face); return; }
    setFlip({ from: shown, n: ++n.current }); setShown(face);
    const t = setTimeout(() => setFlip(null), 2 * HALF + 80);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [face.figs, face.pm]);
  const fig = (figs: string, i: number, black = false) => <path d={FIG[+figs[i]]} transform={`translate(${xOf(figs, i)} 0)`} fillRule="evenodd" fill={black ? '#000' : `url(#${id}f)`} className={black ? 'dk4-fl-dark' : undefined} />;
  const from = flip?.from;
  /* a leaf's card: wide enough for the figure it leaves and the one it brings, which do not always stand in the same place (a 0 stands 22 left of a 1) */
  const card = (i: number, top: boolean) => { const a = xOf(from!.figs, i), b = xOf(shown.figs, i), x = Math.min(a, b) - 5;
    return <>{[`${id}cp`, `${id}cl`].map(g => <rect key={g} x={x} y={top ? -12 : 150} width={Math.max(a, b) + 120 - x} height="162" fill={`url(#${g})`} />)}</>; };
  const ap = AMPM[shown.pm ? 'PM' : 'AM'], apx = start(shown.figs) - (shown.figs[0] === '1' ? 11 : 39);
  return (
    <svg className="dk4-flipclock" viewBox="0 0 1200 828" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={`${id}p`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="828"><stop offset="0" stopColor="#303030" /><stop offset="1" stopColor="#121212" /></linearGradient>
        <radialGradient id={`${id}l`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="870" gradientTransform="translate(765 130) scale(1.75 .77)"><stop offset="0" stopColor="#fff" stopOpacity=".157" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}f`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="300"><stop offset="0" stopColor="#dadada" /><stop offset=".499" stopColor="#c8c8c8" /><stop offset=".501" stopColor="#b4b4b4" /><stop offset="1" stopColor="#a2a2a2" /></linearGradient>
        {/* the face's ground and light again, in the figures' own units, for the leaves' cards */}
        <linearGradient id={`${id}cp`} gradientUnits="userSpaceOnUse" x1="0" y1="-70.21" x2="0" y2="370.21"><stop offset="0" stopColor="#303030" /><stop offset="1" stopColor="#121212" /></linearGradient>
        <radialGradient id={`${id}cl`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="870" gradientTransform="scale(.560224 .531915) translate(607.68 -2) scale(1.75 .77)"><stop offset="0" stopColor="#fff" stopOpacity=".157" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <clipPath id={`${id}t`}><rect x="-200" y="-40" width="900" height="190" /></clipPath>
        <clipPath id={`${id}b`}><rect x="-200" y="150" width="900" height="190" /></clipPath>
      </defs>
      <rect x="-60" y="-60" width="1320" height="948" fill={`url(#${id}p)`} /> {/* past the sheet all round: the screen's mask is its edge */}
      <rect x="-60" y="-60" width="1320" height="948" fill={`url(#${id}l)`} />
      <g transform="translate(157.32 132) scale(1.785 1.88)">
        {[0, 1, 2, 3].map(i => {
          const turning = !!from && (from.figs[i] !== shown.figs[i] || xOf(from.figs, i) !== xOf(shown.figs, i));
          return turning ? (
            <g key={`${i}-${flip!.n}`}>
              <g clipPath={`url(#${id}t)`}>{fig(shown.figs, i)}</g>                                {/* the new figure's top, behind the falling leaf */}
              <g clipPath={`url(#${id}b)`}>{fig(from!.figs, i)}</g>                               {/* the old figure's foot, until the new one covers it */}
              <g className="dk4-fl-top">{card(i, true)}<g clipPath={`url(#${id}t)`}>{fig(from!.figs, i)}{fig(from!.figs, i, true)}</g></g>
              <g className="dk4-fl-foot">{card(i, false)}<g clipPath={`url(#${id}b)`}>{fig(shown.figs, i)}{fig(shown.figs, i, true)}</g></g>
            </g>
          ) : <g key={i}>{fig(shown.figs, i)}</g>;
        })}
        <path d={ap.d} transform={`translate(${apx} 300) scale(${+(37 / ap.w).toFixed(4)} 1)`} fill="#d1d1d1" />
        <rect x="-100" y="148.4" width="720" height="3.7" fill="#111" /> {/* the line the leaves part at */}
      </g>
    </svg>
  );
}
