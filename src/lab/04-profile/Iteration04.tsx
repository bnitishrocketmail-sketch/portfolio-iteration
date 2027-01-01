import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ASSIGNMENTS04, HOME04, LAB04, LINKS, NAV04 as NAV, PROJECT_TABS04, PROJECTS04, type ViewName } from '../../lib/data';
import { useTheme } from '../../lib/theme';
import Island from '../../components/island/Island';
import { PhotoStack } from '../../components/tiles/Tiles';
import illustration from '../../assets/nitish-desk-illustration.webp';
import desk from '../../assets/nitish-desk.webp';
import illustrationCutout from '../../assets/nitish-desk-illustration-cutout.webp';
import deskCutout from '../../assets/nitish-desk-cutout.webp';
import { Arrow04 } from './Arrow04';
import Controls04 from './Controls04';
import ThemeSwitch04 from './ThemeSwitch04';
import { useInView } from './inview';
import { Lottie } from '../../components/micro/Lottie';
import Projects04 from './Projects04';
import Workflow04 from './Workflow04';
import Notes04 from './Notes04';
import StackWidget04 from './StackWidget04';
import { DEPTH_K, DepthImg, useTilt, V147 } from './Spatial04';
import type { CardId } from './DataCards04';
import { usePhoneRims } from './PhoneRim04';
import { sCorner, sysCurve, type P2 } from './curve';
import { CLAUDE, FIGMA, LOTTIE_CURVE, RIVE_R } from './toolmarks';
import Case04 from './Case04';
import Signature04 from './Signature04';
import { NavIcon } from './NavIcons04';
import Fintech3D, { Launches3D } from './Fintech3D';
import Motion04 from './Motion04';
import PhoneNav04 from './PhoneNav04';
import Showcase04 from './Showcase04';
import { SigWall } from './Sig4';
import { GOLD_RECT, LOADER_VIEWBOX, LOTTIES, NOTIF_VIEWBOX, STILL, dropLoaderText } from '../../lib/lotties';
import { readTweaks, tweakKey, withPublished } from './tokens';
import { SOCIAL } from './social';
import { deskTest as readDeskTest } from './testFlags04';
import { CARDS0, readCards, readCutPos, readDeskPic, readDeskView, readNameLines, saveCards, saveCutPos, saveDeskPic, saveDeskView, saveNameLines, type CardAt, type CardId as FloatId, type CardsAt, type CutPos, type DeskPic, type DeskView, type NameLines } from './deskView04';
import './profile.css';

/* Iteration 04 — "Profile". One screen, after the hi-fi reference (ref 5) with Nitish's changes (13 Oct) and the lo-fi
   reference's right column (ref 4): a dark frame on the blurred picture; a narrow nav of icons on the left with a travelling
   highlighter (the assistant's button at its foot went on 27 Oct — not sure it is being built); the picture fills the middle, the assistant's notch hangs into it
   from the top, a line about him sits in the cutout at its bottom-left, his name in a glass box at its bottom-right; on
   the right, the projects as a stack of three cards, and Off duty as fanned cards. Greys where the
   reference is yellow; the dark grey stays. Decisions and placeholders: LOG.md, "04 Profile". */

type Tab = Exclude<ViewName, 'project'>;
/* a tab's container arriving (the pages since 22 Oct, the home's two since 27 Oct): in over .32 s, lifting from 8 px down.
   Nothing more (27 Oct, Nitish): a cross-fade with the leaving tab, and the home kept mounted under the pages, were tried
   and rolled back the same evening — "very weirdly glitchy… the transition that used to exist then was very simple" */
const PAGE_IN = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { duration: .32, ease: [.3, 1, .4, 1] as const } };
/* photo placeholders: close mid-greys, so in the fan the depth comes from the shading, not from the tints */
const GREYS: [string, string][] = [['var(--g5)', 'var(--g3)'], ['var(--g5)', 'var(--g4)'], ['var(--g6)', 'var(--g4)'], ['var(--g5)', 'var(--g3)'], ['var(--g6)', 'var(--g4)'], ['var(--g5)', 'var(--g4)']];

/* ---- the projects stack, as ref 4 draws it (Nitish, 13 Oct — "adapt this as it is"): three cards the column's full
   width at 165 × 127, the front one at the bottom, each one behind stepped up by 58% of a card and in shade; a vertical
   pill 3.6% in from the left on every card, centred on the front card and higher (28% from the top) on the ones behind,
   so it shows whole above the card in front; ref 4's greys (dark at the back, light in front) and its soft shadow. Static
   for now — scrolling and the dots come later. ---- */
/* the live home shows four since 5 Dec (Nitish: Launches & campaigns between Loan & payment journeys and B, so the Off duty box below gets back its own proportion) */
const OFFSET4 = .5175; /* each card peeks 51.75% of a card above the one in front (ref 4 had 58%; compressed to 50% on 21 Oct, then spread 15% the same day to 57.5%; 10% less on 5 Dec with the fourth card) */
const HOLE = true; /* the pill as a hole punched through the card (Nitish, 22 Oct: "not sure — if it looks good we keep it"); false draws it as a shape */
/* the pill's geometry, in the card's 165 × 113: 3.6% in, 9.7% wide (12.1% less a fifth, 22 Oct), 25.2% tall, at the middle of the
   front card and 28% down the ones behind. As a hole it is a mask on the card's face: everything but the pill */
const PILL = { x: 165 * .036, w: 165 * .097, h: 113 * .252 };
/* the hole's place (22 Oct): its left edge on the name's (the name sits 1.4cqw in, measured on the card and handed in as a
   fraction of the card's width); on the front card at the card's middle, on the ones behind at the middle of the strip
   they show under their name — from the name's foot (measured: the name's lines are fixed sizes, so where it ends moves
   with the frame) to where the next card begins (OFFSET of the height) */
/* a stack closed up past its own peek (29 Dec, a short screen): the hole stays where it sits on its card at the full peek
   (`full`), and the card in front covers its foot — it does not climb towards the name */
const holeMask = (back: boolean, nx = .036, nb = .24, off = OFFSET4, full = off) => { const r = PILL.w / 2, cy = 113 * (back ? (nb + Math.max(off, full)) / 2 : .5), top = cy - PILL.h / 2 + r, x = 165 * nx; const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 165 113'><path fill-rule='evenodd' d='M0 0H165V113H0Z M${x.toFixed(2)} ${top.toFixed(2)} a${r} ${r} 0 0 1 ${PILL.w} 0 v${(PILL.h - 2 * r).toFixed(2)} a${r} ${r} 0 0 1 -${PILL.w} 0 z'/></svg>`; return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`; };
/* the hover (Nitish, 22 Oct), by a card's place: the front one stays put and only comes alive — its clip plays and turns from
   black and white to colour; the middle one rises by half of what the front card hides of it; the back one cannot rise, so
   the middle one sinks instead, by 40% of what it shows, and more of the back card is seen */
function ProjectStack({ onOpen, items = HOME04 }: { onOpen: (id: string) => void; items?: typeof HOME04 }) {
  /* the cards it is given (15 Dec): the live home its four; the test version three (Nitish: "3 cards are enough… remove the launch and campaigns"), at the three-card stack's own 57.5% peek, where the pill has its room on every card */
  /* 29 Dec (Nitish: "overlap the project cards a little more on short screens, so the widget keeps its design"): on a short
     screen the column gives the stack less height (profile.css) and the peek read off the deck below falls under 57.5% */
  const SHOWN = items.length, OFFSET = SHOWN === 3 ? .575 : OFFSET4;
  const [hov, setHov] = useState<number | null>(null);
  /* how far each card peeks, read off the deck (7 Dec): the stack's own shape gives OFFSET as before; in the test version
     (?test=on) the stack is as tall as the column leaves it, and the cards close up or spread to fill it. The rise is
     capped so a tightly stacked card does not climb over the name behind it more than it must */
  const [off, setOff] = useState(OFFSET);
  const reduce = useReducedMotion();
  /* the phone (24 Oct, Nitish: "the three projects in a grid with a little horizontal scroll, as apps do"): the deck
     becomes a row that scrolls sideways, a card and a quarter in view, snapping card by card; the card in view comes
     alive as a hovered one does on the desktop (its clip plays, in colour) */
  const [rail, setRail] = useState(() => typeof window !== 'undefined' && matchMedia('(max-width: 1024px)').matches);
  useEffect(() => { const q = matchMedia('(max-width: 1024px)'), on = () => setRail(q.matches); q.addEventListener('change', on); return () => q.removeEventListener('change', on); }, []);
  useEffect(() => {
    const d = deck.current; if (!d || !rail) return;
    const seen = new Map<Element, number>();
    const io = new IntersectionObserver(es => { es.forEach(e => seen.set(e.target, e.intersectionRatio)); let best = -1, k = -1; [...d.querySelectorAll('.pcard4')].forEach((c, i) => { const v = seen.get(c) ?? 0; if (v > best) { best = v; k = i; } }); setHov(best > .6 ? k : null); }, { root: d, threshold: [0, .25, .5, .6, .75, .9, 1] });
    d.querySelectorAll('.pcard4').forEach(c => io.observe(c)); return () => io.disconnect();
  }, [rail]);
  /* where a card's name ends, handed to the card (--name-b): B's Lottie is centred in the band from there to the card's
     foot, the same room above it as below (Nitish, 22 Oct) */
  const deck = useRef<HTMLDivElement>(null);
  const [nm, setNm] = useState<{ x: number; b: number }>({ x: .036, b: .24 }); /* the name's left edge and foot, as fractions of the card, for the hole */
  /* how far a hovered card moves. On a closed-up stack (29 Dec) neither move goes past a name: the rising card stops at the
     foot of the name behind it, the sinking card with its own name still clear of the card in front. At the stack's own
     peek both caps are out of reach, so the hover there is as it was */
  const CLEAR = Math.max(.1, off - nm.b), RISE = -Math.min((1 - off) * .5, off * .6, CLEAR) * 100, SINK = Math.min(off * .4, CLEAR) * 100;
  useLayoutEffect(() => {
    const d = deck.current; if (!d) return;
    const set = () => {
      const cards = d.querySelectorAll<HTMLElement>('.pcard4');
      cards.forEach(c => { const n = c.querySelector<HTMLElement>('.pc-name'); if (n) c.style.setProperty('--name-b', `${n.offsetTop + n.offsetHeight}px`); });
      const c = cards[0], n = c?.querySelector<HTMLElement>('.pc-name'); if (c && n && c.offsetWidth) setNm({ x: n.offsetLeft / c.offsetWidth, b: (n.offsetTop + n.offsetHeight) / c.offsetHeight });
      if (c && c.offsetHeight && d.offsetHeight > c.offsetHeight && !d.classList.contains('rail')) { const o = (d.offsetHeight / c.offsetHeight - 1) / (SHOWN - 1); setOff(Math.abs(o - OFFSET) < .004 ? OFFSET : Math.max(.2, Math.min(.7, o))); }
    };
    set(); const ro = new ResizeObserver(set); ro.observe(d); return () => ro.disconnect();
  }, []);
  return (
    <div className="stack4">
      <div className={`deck4${rail ? ' rail' : ''}`} ref={deck} onPointerLeave={() => { if (!rail) setHov(null); }}>
        {items.map((p, k) => {
          const r = k; /* 0 = front (bottom), 2 = back (top): the list's first is the front card, as it is the row's first (22 Oct) */
          const y = rail ? '0%' : hov === r && r > 0 && r < SHOWN - 1 ? `${RISE}%` : hov === SHOWN - 1 && r === SHOWN - 2 ? `${SINK}%` : '0%'; /* a middle card rises when hovered; the back one cannot, so the card in front of it sinks */
          return (
            <motion.button key={p.id} type="button" className={`pcard4${r ? ' back' : ''}${hov === r ? ' hov' : ''}${p.cover && 'bg' in p.cover ? ' lit' : ''}`} style={rail ? undefined : { bottom: `calc(${r * off} * ${100 / (1 + (SHOWN - 1) * off)}%)`, zIndex: 10 - r }}
              animate={{ y }} transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 300, damping: 30 }}
              onPointerEnter={e => { if (e.pointerType !== 'touch' && !rail) setHov(r); }} onClick={() => onOpen(p.id)}>
              <span className="pc-face" style={{ background: `var(--card-${r === 0 ? 'front' : r === SHOWN - 1 ? 'back' : 'mid'})`, ...(HOLE && !rail && !(r > 0 && ((Math.max(off, OFFSET) - nm.b) * 113 < PILL.h - 6 || (off - (nm.b + Math.max(off, OFFSET)) / 2) * 113 + PILL.h / 2 < PILL.h / 3)) /* no hole on a back card whose strip at the stack's own peek is far too short for the pill (it would climb into the name), or where the card in front leaves less than a third of it in view. 15 Dec: the margin had been + 4, which took the hole off the back cards on the live home too (its strip is the pill's own height) — Nitish: "just the magic scale card has the punch hole". 29 Dec: on a short screen the stack closes up and the hole stays in place, its foot behind the card in front, so every card keeps it */ ? { WebkitMaskImage: holeMask(r > 0, nm.x, nm.b, off, OFFSET), maskImage: holeMask(r > 0, nm.x, nm.b, off, OFFSET) } : {}) /* no hole on the phone (24 Oct, Nitish) */ }} aria-hidden="true">
                {p.cover && ('video' in p.cover ? (p.cover.phone ? <span className="pc-ph"><Cover src={p.cover.video} poster={p.cover.poster} on={hov === r} /></span> /* a screen recording (the try-on's, 27 Nov): whole in a phone at the card's right on the card's own ground, as its Projects card shows it */ : <Cover src={p.cover.video} poster={p.cover.poster} on={hov === r} />) : 'lottie' in p.cover ? <span className="pc-video pc-lot" style={{ background: p.cover.bg }}><Lottie className="pc-lot-in" src={p.cover.lottie} still={p.cover.still} playing={hov === r} /></span> : 'image' in p.cover ? null /* a card's own picture is the Projects page's (p494); the home stack has no such card */ : <span className="pc-video pc-comp">{p.cover.comp === 'fintech' ? <Fintech3D mini on={hov === r} /> : <Launches3D mini on={hov === r} />}</span>)}
              </span>
              {!HOLE && !rail && <i className="tab4" aria-hidden="true" />}
              <span className="pc-name"><b>{p.title}</b><small>{p.client} · {p.year}</small></span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
/* on test (7 Dec, Nitish): two square tiles side by side under the project stack, no heading. Left, on the system's
   light ground, the tool stack — Claude, Lottie, Rive, Figma (its open state with the other tools comes later). Right,
   on the dark ground, the companies in his order — MobiKwik, Lenskart, Blinkit, Milkbasket.
   15 Dec (Nitish: "I meant these icons to be in their own square containers, not floating … the app icons generally we
   see on our phone screen … sizing and alignment equal"): every one is its app icon, a full square picture, all eight
   clipped to one shape at one size on one 2 × 2 grid. The pictures are the apps' own, not drawn here (public/tiles,
   192 px): the App Store's for Claude, LottieFiles, Figma, MobiKwik, Lenskart and Milkbasket; Blinkit's from Google Play
   (its App Store icon carried Christmas decoration that week); Rive's, which has no store app, from rive.app's own icon */
/* later that day (Nitish: "make the tool stack icons and the company icons 20% smaller … they look a little low
   resolution … I thought you would be using vector. And even the inside icons … I know you've used taking reference
   how they look inside the phone, but they should also be 20% smaller"): the containers are 20% smaller, and what is
   inside each is 20% smaller again against its container (--ic-in, profile.css), the container's ground carrying on
   round it. The tools are vectors now (toolmarks.ts), each placed in a 100 × 100 box as it sits in its app's icon —
   Claude's mark 72% wide on its clay, LottieFiles' curve on its green, Rive's R 66% wide on black, Figma's mark 68%
   tall on white. The companies' app icons exist only as pictures (no vector of them is published), so they stay the
   stores' own files, but sharp: cut from the full-size originals without loss, in six sizes, the browser taking the
   one nearest the pixels it needs (192 px scaled down 2× by the browser was the softness) */
const KIT4: [string, string, React.ReactNode][] = [
  ['Claude', '#D97757', <path key="m" transform="translate(13.85 13.85) scale(3.0125)" d={CLAUDE.path} fill="#FAF9F5" />],
  ['Lottie', '#00DDB3', <path key="m" transform="scale(4.1667)" d={LOTTIE_CURVE.path} fill="#fff" />],
  ['Rive', '#000', <path key="m" transform="translate(16.75 20.45) scale(2.9546)" d={RIVE_R.path} fill="#fff" />],
  ['Figma', '#fff', <g key="m" transform="translate(27.33 16) scale(.17708)" dangerouslySetInnerHTML={{ __html: FIGMA.body }} />],
];
const FIRMS4 = [['mobikwik', 'MobiKwik', '#0A4BFF'], ['lenskart', 'Lenskart', '#010045'], ['blinkit', 'Blinkit', '#F8CB46'], ['milkbasket', 'Milkbasket', '#fff']];
const TILE_W = [32, 48, 64, 96, 128, 192];
export function HomeTiles() { /* exported (17 Dec): the variants page shows the tiles beside the cards that would replace them */
  return (
    <div className="tiles4">
      <ul className="tile4 kit4" aria-label="Tools">
        {KIT4.map(([n, bg, mark]) => <li key={n} style={{ background: bg }}><svg viewBox="0 0 100 100" role="img" aria-label={n}>{mark}</svg></li>)}
      </ul>
      <ul className="tile4 firms4" aria-label="Companies">
        {FIRMS4.map(([f, n, bg]) => <li key={f} style={{ background: bg }}><img src={`/tiles/${f}-96.webp`} srcSet={TILE_W.map(w => `/tiles/${f}-${w}.webp ${w}w`).join(', ')} sizes="(min-width: 1025px) 29px, 38px" alt={n} width={96} height={96} decoding="async" draggable={false} /></li>)}
      </ul>
    </div>
  );
}
/* a floating Lottie card (28 Oct, Nitish: "the homepage of the phone layout has become a little laggy since we have added
   these Lotties"): its Lottie plays only while the card is on screen — not once the page is scrolled past the picture, and
   never while the card is hidden (a hidden card's player had kept drawing every frame, unseen) */
function FloatCard({ cls, depth, dur, dl, hold, at, arr, children }: { cls: string; depth: string; dur: string; dl: string; hold?: boolean; at?: CardAt | null /* placed and sized by hand (p507, the Night desk try); absent, the card is where its tokens put it */; arr?: boolean /* he is arranging: a hidden card is in view, dimmed */; children: (on: boolean) => React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const on = useInView(ref, 0);
  const set = at ? { left: `${at.x}%`, top: `${at.y}%`, bottom: 'auto', zIndex: at.front ? 3 : 1, display: at.hide && !arr ? 'none' : 'block', '--cs': at.s } : null;
  return <div ref={ref} className={`fl4 ${cls}${at ? ' cset4' : ''}${at?.hide ? ' chid4' : ''}`} data-depth={depth} style={{ '--dur': dur, '--dl': dl, ...set } as React.CSSProperties}><div className="fl4-in">{children(on && !hold)}</div></div>; /* hold (4 Nov): faded out behind the showcase, the card's Lottie rests */
}

/* a card's clip: held on its first frame in black and white; on hover it plays and turns to colour (the filter eases in CSS) */
function Cover({ src, poster, on }: { src: string; poster: string; on: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => { const v = ref.current; if (!v) return; if (on && !reduce) v.play().catch(() => {}); else v.pause(); }, [on, reduce]);
  return <video ref={ref} className="pc-video" src={src} poster={poster} muted loop playsInline preload="metadata" />;
}

/* the nav: the section names run along the bar reading bottom to top (01's side nav), names only (Nitish, 13 Oct — the
   icons went); the selected one sits in a pill in the frame's colour that travels between the names. The items are fixed
   in size, so the pill simply animates to the selected item's measured box on a spring. It is drawn over the list and
   carries the selected name itself — the old name goes out quickly, the new one comes in on the way — so the name is
   always inside the pill, and the pill hides the names it passes. */
const NAV_SPRING = { type: 'spring', stiffness: 400, damping: 38, mass: 1 } as const;
/* the cavity-ball selection (Nitish, 23 Oct; a control) — his Swiggy bottom nav's B1 "Cavity ball", turned to run down
   the bar: the bar's edge facing the page (the right; the Swiggy bar's top) dips into a smooth valley beside the selected
   tab and a small ball rides in it, sliding along the edge to the next tab, the highlight pill staying on the tab. The
   valley is his: two cubics, half-width HW, depth DP, handles at .45 / .55 of HW; the ball's centre 7.35 in from the
   edge, radius 5.75; the slide 340ms on an ease-out cubic. His sizes were for a 93.5-tall floating bar; here they scale
   by the bar's width / 93.5. The ball is the bar's colour (his ask here; on Swiggy it took the store's), lifted by a
   small shadow. The bar is drawn as this path, so the column's own fill and shadow step aside. */
const CAV = { HW: 19.5, DP: 15.6, BALLR: 5.75, BALLIN: 7.35, REF: 93.5, SLIDE: .34 };
/* on this bar (Nitish, 23 Oct: "the cavity is very small for the bar, and cramped round the ball"): the valley 1.7 × as
   long and 1.45 × as deep, the ball 1.3 ×, and the ball set so its gap to the valley's floor is a quarter of the depth
   (Swiggy's was a sixth) — more room round it */
const CAVX = { HW: 1.7, DP: 1.45, BALLR: 1.3, FLOOR: .26 };
function CavityBar({ w, h, x, y, cy }: { w: number; h: number; x: number; y: number; cy: number }) {
  const reduce = useReducedMotion();
  const k = w / CAV.REF, HW = CAV.HW * k * CAVX.HW, DP = CAV.DP * k * CAVX.DP, BR = CAV.BALLR * k * CAVX.BALLR, BIN = DP * (1 - CAVX.FLOOR) - BR, R = w / 2;
  /* his edge-item rule: the valley stays on the tab's exact centre and the bar's corner on that side flexes smaller as
     it comes near, rather than the valley drifting off-centre */
  const clamp = (v: number) => Math.max(HW + 2, Math.min(h - HW - 2, v));
  const mv = useMotionValue(clamp(cy));
  useEffect(() => { const c = animate(mv, clamp(cy), reduce ? { duration: 0 } : { duration: CAV.SLIDE, ease: [.33, 1, .68, 1] }); return () => c.stop(); }, [cy, h, w]); // eslint-disable-line react-hooks/exhaustive-deps
  const f = (n: number) => n.toFixed(2);
  const d = useTransform(mv, c => {
    const Rt = Math.min(R, Math.max(0, c - HW - 2)), Rb = Math.min(R, Math.max(0, h - c - HW - 2));
    return `M0 ${f(R)} A${f(R)} ${f(R)} 0 0 1 ${f(R)} 0 H${f(w - Rt)} A${f(Rt)} ${f(Rt)} 0 0 1 ${f(w)} ${f(Rt)} V${f(c - HW)}`
      + ` C${f(w)} ${f(c - HW * .45)} ${f(w - DP)} ${f(c - HW * .55)} ${f(w - DP)} ${f(c)}`
      + ` C${f(w - DP)} ${f(c + HW * .55)} ${f(w)} ${f(c + HW * .45)} ${f(w)} ${f(c + HW)}`
      + ` V${f(h - Rb)} A${f(Rb)} ${f(Rb)} 0 0 1 ${f(w - Rb)} ${f(h)} H${f(R)} A${f(R)} ${f(R)} 0 0 1 0 ${f(h - R)} Z`;
  });
  const pad = 12;
  return (
    <svg className="cav4" style={{ left: x - pad, top: y - pad }} width={w + 2 * pad} height={h + 2 * pad} viewBox={`${-pad} ${-pad} ${w + 2 * pad} ${h + 2 * pad}`} aria-hidden="true">
      <motion.path className="cav4-bar" d={d} />
      <motion.circle className="cav4-ball" cx={w - BIN} cy={mv} r={BR} />
    </svg>
  );
}

/* the nav bar (27 Oct, Nitish: his reference — a dark bar of solid icons, the selected one on a rounded square; then
   "two of the icons, the home and the works one… take that as it is… consider the spacing around it in the select
   state… center aligned… the corner radius based on our design system… a pill… sliding in from left to right… the name of
   that icon"): five Heroicons (NavIcons04: the house and the folder read off his page, the share nodes, the beaker, the
   document from the same set), each on a square tile at the reference's proportions — the icon 24 of the tile's 52, the
   tile 52 of the bar's 92, 20 between tiles — the tile's corners the system's (--r × --ios-k, continuous), not the
   reference's 14. The selection: the tile in the nav highlight's colour, sliding to the tab on the spring the pill had.
   On hover a tag with the tab's name slides in from the bar's right edge and fades, as his page's does. The words and
   the signature are gone from the bar. The cavity version keeps its ball, the icons stepping back when not selected */
const DataStack04 = lazy(() => import('./DataCards04').then(m => ({ default: m.DataStack }))); /* the first card as a multi-purpose card (17 Dec) */
const Desk04 = lazy(() => import('./Desk04')); /* the Night desk scene in the home's picture card: a try, only with ?desk=on (p499) */
const DeskControl04 = lazy(() => import('./Desk04').then(m => ({ default: m.DeskControl })));
const CardsControl04 = lazy(() => import('./Desk04').then(m => ({ default: m.CardsControl })));
const CardsArrange04 = lazy(() => import('./Desk04').then(m => ({ default: m.CardsArrange })));
const DataCard04 = lazy(() => import('./DataCards04').then(m => ({ default: m.DataCard }))); /* its own chunk: only the test home with ?card= loads it */
const CARD_LIST = ['p1', 'p2', 'p3', 's1', 's2', 's3', 'm1', 'm2', 'm3'] as const;
const HL_K = 1.135;
function Nav({ tab, go, cav }: { tab: Tab; go: (v: ViewName) => void; cav?: boolean }) {
  const reduce = useReducedMotion();
  const ulRef = useRef<HTMLUListElement>(null);
  const [boxes, setBoxes] = useState<Record<string, { top: number; height: number; width: number; left: number }> | null>(null);
  const [bar, setBar] = useState<{ w: number; h: number; x: number; y: number } | null>(null); /* the bar's box, from the list's corner (the cavity version draws the bar) */
  const [hov, setHov] = useState<string | null>(null);
  useLayoutEffect(() => {
    const ul = ulRef.current; if (!ul) return;
    const measure = () => {
      const b: Record<string, { top: number; height: number; width: number; left: number }> = {};
      const u = ul.getBoundingClientRect();
      ul.querySelectorAll<HTMLElement>('li[data-id]').forEach(li => { const r = li.querySelector('button')!.getBoundingClientRect(); b[li.dataset.id!] = { top: r.top - u.top, height: r.height, width: r.width, left: r.left - u.left }; });
      setBoxes(b);
      const col = ul.closest<HTMLElement>('.navcol4'); if (col) { const c = col.getBoundingClientRect(); setBar({ w: c.width, h: c.height, x: c.left - u.left, y: c.top - u.top }); }
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(ul); const col = ul.closest('.navcol4'); if (col) ro.observe(col); return () => ro.disconnect();
  }, []);
  const box = boxes?.[tab] ?? null;
  /* the highlight is centred on its icon's tile (15 Dec, Nitish: "the navigation bar icons are not centrally aligned with
     the container they are in … the top padding is not equal to the bottom padding"). It never was: the class "tile" also
     matches base.css's .tile, whose padding (1.7cqw a side) forced the highlight 13.5% larger than the tile it was
     given, and it grew downward only — so every icon sat 2.7 px above the highlight's middle. The padding is off now
     (profile.css) and the size he has been looking at is kept on purpose, HL_K, spread evenly round the tile */
  const tile = box ? { top: box.top - box.height * (HL_K - 1) / 2, height: box.height * HL_K, width: box.width * HL_K } : null;
  const tr = reduce ? { duration: 0 } : cav ? { duration: .34, ease: [.22, 1, .36, 1] as const } : NAV_SPRING;
  const tag = reduce ? { duration: 0 } : { duration: .28, ease: [.22, 1, .36, 1] as const };
  return (
    <nav className={`nav4 icons${cav ? ' cav' : ''}`} aria-label="Sections">
      <ul ref={ulRef}>
        {cav && bar && box && <CavityBar w={bar.w} h={bar.h} x={bar.x} y={bar.y} cy={box.top + box.height / 2 - bar.y} />}
        {tile && !cav && <motion.i className="hl4 tile" initial={false} animate={tile} transition={tr} aria-hidden="true" />}
        {NAV.map(n => {
          const on = n.id === tab;
          return (
            <li key={n.id} data-id={n.id} onMouseEnter={() => setHov(n.id)} onMouseLeave={() => setHov(h => (h === n.id ? null : h))}>
              <button type="button" className={on ? 'on' : ''} aria-current={on ? 'page' : undefined} aria-label={n.label} onClick={() => go(n.id)} onFocus={() => setHov(n.id)} onBlur={() => setHov(h => (h === n.id ? null : h))}>
                <NavIcon id={n.id} className="navico4" />
              </button>
              <AnimatePresence>
                {hov === n.id && <motion.span className="navtag4" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -6, transition: { duration: .16 } }} transition={tag} aria-hidden="true">{n.label}</motion.span>}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* the intro tile's shape: its rectangle with two pieces cut out — the bottom-left corner to the cut-out's size and the
   notch at the top-centre to the links' — every convex corner rounded with the tile's radius (the notch's top ends with
   the notch's smaller one) and the inner corners rounded the other way; measured from the boxes, as a clip path, so the
   tile and its shadow follow it. On the phone the cut-out sits below the picture, so there is none. */
/* and, since 4 Nov, the showcase's tag on the right edge (Nitish: "follow this adaptation hierarchy from the top nudge… the
   background color, the icon color… and the curves"): a second cut-out, the tag's box, its outer corners the tag's radius
   and its joins to the edge curving out as the notch's do — so the tag, too, is the frame showing through the tile */
function useNotchClip(wrap: React.RefObject<HTMLDivElement | null>, cut: React.RefObject<HTMLDivElement | null>, links: React.RefObject<HTMLDivElement | null>, tag: React.RefObject<HTMLButtonElement | null>, key: string) {
  useLayoutEffect(() => { /* re-run when the tile comes back after another tab (key) */
    const w = wrap.current, c = cut.current, l = links.current; if (!w || !c || !l) return;
    const tile = () => w.querySelector<HTMLElement>('.pic4-in'); /* the path goes straight onto the tile, not through state: the tag's pocket follows its height frame by frame as the tab resizes (4 Nov), and a render of the whole home for each frame is not wanted */
    const measure = () => {
      const el = tile(); if (!el) return;
      if (getComputedStyle(c).position !== 'absolute') { el.style.clipPath = ''; el.querySelector(':scope > .rim4')?.remove(); return; }
      const top = w.classList.contains('cut-top'); /* the cut-out at the top-left corner (p500, a try): the same box, measured from the tile's top */
      const W = w.clientWidth, H = w.clientHeight, cw = c.offsetLeft + c.offsetWidth, ch = top ? c.offsetTop + c.offsetHeight : H - c.offsetTop, r = parseFloat(top ? getComputedStyle(c).borderBottomRightRadius : getComputedStyle(c).borderTopRightRadius) || 0; /* the cut runs from the tile's left edge and foot to the box's right and top: the box may sit in from both (the light plate version lifts it with the plate's own edges, 27 Oct) */
      const wr = w.getBoundingClientRect(), lr = l.getBoundingClientRect(); const nx = lr.left - wr.left, nw = lr.width, nh = lr.height, rn = parseFloat(getComputedStyle(l).borderBottomLeftRadius) || 0;
      const t = tag.current, tr = t && getComputedStyle(t).position === 'absolute' ? t.getBoundingClientRect() : null; const ty = tr ? tr.top - wr.top : 0, th = tr ? tr.height : 0, tw = tr ? tr.width : 0, rt = t ? parseFloat(getComputedStyle(t).borderTopLeftRadius) || 0 : 0;
      const { K } = sysCurve(w); /* the radii are already the system's (× --ios-k, computed); the curve too (24 Oct: they were round arcs) */
      type Cn = [P2, P2, P2, number, boolean?]; /* a corner: where its two lines meet, the way in, the way out, its radius; and whether the rim leaves it out */
      const cs: Cn[] = [
        [[nx, 0], [1, 0], [0, 1], rn], [[nx, nh], [0, 1], [1, 0], rn], /* the top edge to the notch, down its left side */
        [[nx + nw, nh], [1, 0], [0, -1], rn], [[nx + nw, 0], [0, -1], [1, 0], rn], /* along its bottom, up its right side */
        [[W, 0], [1, 0], [0, 1], r], /* the top-right corner */
        ...(tr ? [[[W, ty], [0, 1], [-1, 0], rt, true], [[W - tw, ty], [-1, 0], [0, 1], rt, true], [[W - tw, ty + th], [0, 1], [1, 0], rt, true], [[W, ty + th], [1, 0], [0, 1], rt, true]] as Cn[] : []), /* down the right edge, in round the tag and out again */
        [[W, H], [0, 1], [-1, 0], r], /* the bottom-right corner */
        ...(top
          ? [[[0, H], [-1, 0], [0, -1], r], [[0, ch], [0, -1], [1, 0], r], [[cw, ch], [1, 0], [0, -1], r], [[cw, 0], [0, -1], [1, 0], r]] as Cn[] /* the bottom-left corner, up the left edge to the cut-out's foot, along it, and up its right side to the top edge: the inner corner is now at the cut-out's bottom-right */
          : [[[cw, H], [-1, 0], [0, -1], r], [[cw, H - ch], [0, -1], [-1, 0], r], [[0, H - ch], [-1, 0], [0, -1], r], /* the cut-out */
            [[0, 0], [0, -1], [1, 0], r]] as Cn[]),
      ];
      const d = [`M ${(top ? cw : 0) + r} 0`, ...cs.map(([V, d1, d2, R]) => sCorner(V, d1, d2, R, K)), 'Z'].join(' ');
      el.style.clipPath = `path("${d}")`;
      /* the open layout (15 Dec, Nitish: the iOS rim on "the main illustration container"; on test first, live since p423): the tile's shape is this path, not a
         box, so its rim is drawn along the same path — a 2px line, the outer half cut by the clip, so 1px inside the
         edge — and lit as the system's rim is, by each point's facing: cos(2 × its angle off the light's axis),
         clamped, to the power 1.5 (profile.css, the edge light). A straight edge is one value; through a corner the
         facing is the curve's own normal at each sample, laid as a gradient along the corner's chord */
      let rim = el.querySelector<SVGSVGElement>(':scope > .rim4');
      if (!w.closest('.open4.edgelit') || !matchMedia('(min-width: 1025px)').matches) { rim?.remove(); return; } /* the desktop only: the phone's tile has its box rim already */
      const la = (parseFloat(getComputedStyle(w).getPropertyValue('--la')) || 0) * Math.PI / 180, f = (nx: number, ny: number) => Math.max(0, Math.cos(2 * (Math.atan2(nx, -ny) - la))) ** 1.5; /* a facing (the outward normal; the path runs clockwise, so it is the way's left) */
      const n = 2 ** K, m = 2 / n, S = 14, fx = (v: number) => v.toFixed(2); let defs = '', body = '';
      cs.forEach(([V, d1, d2, R, off], i) => {
        /* no rim round the tag's pocket (15 Dec, Nitish: "some weird shape at the corners … poking out … on both sides"): the pocket is narrower than its two corners together, so their curves cross, and the rim drew both whole — a bright sliver past each join. The pocket is the frame showing through, and its long side is unlit anyway */
        if (off) return;
        const [pV, , pd2, pR, pOff] = cs[(i + cs.length - 1) % cs.length];
        const e0 = pOff ? 0 : f(d1[1], -d1[0]); if (e0 > .004) body += `<path d="M ${fx(pV[0] + pR * pd2[0])} ${fx(pV[1] + pR * pd2[1])} L ${fx(V[0] - R * d1[0])} ${fx(V[1] - R * d1[1])}" stroke="#fff" stroke-opacity="${e0.toFixed(3)}"/>`; /* the straight edge into this corner */
        const C: P2 = [V[0] - R * d1[0] + R * d2[0], V[1] - R * d1[1] + R * d2[1]]; let pts = '', stops = '', lit = false;
        for (let j = 0; j <= S; j++) {
          const t = (j / S) * Math.PI / 2, c = Math.cos(t), sn = Math.sin(t), a = c ** m, b = sn ** m;
          pts += `${j ? ' L' : 'M'} ${fx(C[0] + R * (-a * d2[0] + b * d1[0]))} ${fx(C[1] + R * (-a * d2[1] + b * d1[1]))}`;
          const k1 = j === S ? 0 : c * sn ** (m - 1), k2 = j === 0 ? 0 : sn * c ** (m - 1), tx = j === 0 ? d1[0] : k1 * d1[0] + k2 * d2[0], ty2 = j === 0 ? d1[1] : k1 * d1[1] + k2 * d2[1]; /* the curve's tangent there */
          const v = f(ty2, -tx); if (v > .004) lit = true;
          stops += `<stop offset="${(((b - a) + 1) / 2).toFixed(4)}" stop-color="#fff" stop-opacity="${v.toFixed(3)}"/>`;
        }
        if (!lit) return;
        defs += `<linearGradient id="rim4g${i}" gradientUnits="userSpaceOnUse" x1="${fx(V[0] - R * d1[0])}" y1="${fx(V[1] - R * d1[1])}" x2="${fx(V[0] + R * d2[0])}" y2="${fx(V[1] + R * d2[1])}">${stops}</linearGradient>`;
        body += `<path d="${pts}" stroke="url(#rim4g${i})"/>`;
      });
      if (!rim) { rim = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); rim.setAttribute('class', 'rim4'); rim.setAttribute('aria-hidden', 'true'); el.appendChild(rim); }
      rim.setAttribute('viewBox', `0 0 ${W} ${H}`); rim.innerHTML = `<defs>${defs}</defs>${body}`;
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(w); ro.observe(c); ro.observe(l); if (tag.current) ro.observe(tag.current); return () => { ro.disconnect(); const el = tile(); if (el) el.style.clipPath = ''; };
  }, [wrap, cut, links, tag, key]);
}

/* the name on one line (p501, a try): with `nm-one` on the wrap the name does not break (profile.css), and here it is sized to
   fit: at the type scale's own size it is wider than its column beside the photo, so its size is brought down by exactly
   what it is over — never up. Measured again when the card changes width and when the fonts arrive */
function useNameFit(wrap: React.RefObject<HTMLDivElement | null>, on: boolean, key: string) {
  useLayoutEffect(() => {
    const w = wrap.current, el = w?.querySelector<HTMLElement>('.cut4 .nm4'); if (!w || !el) return;
    if (!on) { el.style.fontSize = ''; return; }
    const fit = () => {
      el.style.fontSize = ''; /* the scale's size, to measure from */
      const base = parseFloat(getComputedStyle(el).fontSize), need = el.scrollWidth, room = el.clientWidth;
      if (need > room && room > 0) el.style.fontSize = `${Math.floor(base * room / need * 10) / 10}px`;
    };
    fit(); let lastW = w.clientWidth;
    const ro = new ResizeObserver(() => { if (w.clientWidth !== lastW) { lastW = w.clientWidth; fit(); } }); ro.observe(w);
    document.fonts?.ready.then(fit).catch(() => {});
    return () => { ro.disconnect(); el.style.fontSize = ''; };
  }, [wrap, on, key]);
}

/* the showcase's tag holds both its words (4 Nov): each is measured — its length along the tab and the line's width —
   and the tab's inner box takes the shown word's length (profile.css transitions it, and the two cut-outs follow the
   tab's box as it changes, by their observers) */
function useTagSize(tag: React.RefObject<HTMLButtonElement | null>, key: string) {
  useLayoutEffect(() => {
    const t = tag.current; if (!t) return;
    const ws = Array.from(t.querySelectorAll<HTMLElement>('.w'));
    /* each word's width and height, and the larger of each: the desktop's tab (vertical words) runs its height between the
       words' lengths; the phone's (horizontal, 13 Nov) runs its width */
    const set = () => { t.style.setProperty('--tag-w', `${Math.max(...ws.map(s => s.offsetWidth))}px`); t.style.setProperty('--tag-h', `${Math.max(...ws.map(s => s.offsetHeight))}px`); ws.forEach((s, i) => { t.style.setProperty(`--tag-w${i}`, `${s.offsetWidth}px`); t.style.setProperty(`--tag-h${i}`, `${s.offsetHeight}px`); }); };
    set(); const ro = new ResizeObserver(set); ws.forEach(s => ro.observe(s)); return () => ro.disconnect();
  }, [tag, key]);
}

/* sCorner and sysCurve: the system's corner curve as a path (curve.ts — the case page's head uses them too, 24 Oct) */

/* the phone's notch (24 Oct, Nitish: "on the phone the handles sit where they do on the desktop, but with no cavity —
   add one on the centre right of the image container and align the icons vertically"): the desktop's notch turned onto
   the picture's right edge — a pocket cut into the picture, vertically centred, its inner corners rounded and its joins
   curving out as the desktop's do, the links stacked in it on the container's own ground. */
function usePhoneNotch(wrap: React.RefObject<HTMLDivElement | null>, key: string) {
  /* drawn once, not measured (24 Oct, for the phone's scale): the pocket's shape as a mask image of a fixed size — the
     links' column (48 × 158px: 36px targets, 6px each side; four 34px rows, 2px apart, 8px above and below) and the
     curves at its ends (16 × --ios-k) — laid at the picture's right, centred on its height (profile.css) */
  useLayoutEffect(() => {
    const w = wrap.current; if (!w) return;
    const { k, K } = sysCurve(w), R = 16 * k, D = 48, NH = 158, HH = NH + 2 * R;
    const d = `M ${D} 0 ${sCorner([D, R], [0, 1], [-1, 0], R, K)} ${sCorner([0, R], [-1, 0], [0, 1], R, K)} ${sCorner([0, R + NH], [0, 1], [1, 0], R, K)} ${sCorner([D, R + NH], [1, 0], [0, 1], R, K)} Z`;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${D}' height='${HH.toFixed(2)}' viewBox='0 0 ${D} ${HH.toFixed(2)}'><path d='${d}'/></svg>`;
    w.style.setProperty('--pic-notch', `url("data:image/svg+xml,${encodeURIComponent(svg)}")`); w.style.setProperty('--pic-notch-h', `${HH.toFixed(2)}px`);
    /* the showcase's tag's pocket (4 Nov; on the right edge until 13 Nov): the same shape at the tag's size, drawn to the
       tag's measured box with its radius — re-measured as the picture resizes */
    const tag = w.querySelector<HTMLElement>('.sc4-tag');
    /* (13 Nov, Nitish: the tab's change "is a bit glitchy. The tab appears a little later") the pocket had been one SVG
       redrawn on every frame of the tab's width change — each a new image to decode, so the pocket lagged the tab. Now it
       is three pieces: the two ends (the join's curve and the inner corner, drawn once for the tab's height) and a plain
       rectangle between them, each placed and sized by numbers that follow the tab frame by frame. The pieces overlap a
       pixel and are added, then taken out of the picture together; they run 2px past the bottom edge, so no sliver of
       the picture shows under the tab (13 Nov: "a very thin white line at the bottom of this cavity") */
    let drawn = '';
    const place = () => {
      if (!tag || getComputedStyle(tag).position === 'absolute') return;
      const img = w.querySelector<HTMLElement>('.pic4-img'), tr = tag.getBoundingClientRect(), cell = img?.getBoundingClientRect(); if (!img || !cell || !tr.height) return;
      const z = cell.width / (img.offsetWidth || cell.width); /* the phone's page is zoomed (--ph-zoom): rects are screen px, the mask is drawn in the picture's own */
      const Rt = parseFloat(getComputedStyle(tag).borderTopLeftRadius) || R, TW = tr.width / z, TH = tr.height / z, W2 = TW + 2 * Rt, E = 2 * Rt, H = TH + 2;
      const key = `${Rt}:${TH.toFixed(2)}:${K}`;
      if (key !== drawn) {
        drawn = key;
        const left = `M 0 ${TH.toFixed(2)} ${sCorner([Rt, TH], [1, 0], [0, -1], Rt, K)} ${sCorner([Rt, 0], [0, -1], [1, 0], Rt, K)} L ${E} 0 L ${E} ${H.toFixed(2)} L 0 ${H.toFixed(2)} Z`;
        const right = `M 0 0 ${sCorner([Rt, 0], [1, 0], [0, 1], Rt, K)} ${sCorner([Rt, TH], [0, 1], [1, 0], Rt, K)} L ${E} ${TH.toFixed(2)} L ${E} ${H.toFixed(2)} L 0 ${H.toFixed(2)} Z`;
        const svg = (d: string) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${E}' height='${H.toFixed(2)}' viewBox='0 0 ${E} ${H.toFixed(2)}'><path d='${d}'/></svg>`)}")`;
        w.style.setProperty('--pic-tag-l', svg(left)); w.style.setProperty('--pic-tag-r', svg(right));
        w.style.setProperty('--pic-tag-e', `${E}px`); w.style.setProperty('--pic-tag-h', `${H.toFixed(2)}px`);
      }
      w.style.setProperty('--pic-tag-w', `${W2.toFixed(2)}px`); w.style.setProperty('--pic-tag-m', `${Math.max(0, W2 - 2 * E + 2).toFixed(2)}px`);
      w.style.setProperty('--pic-tag-left', `${((tr.left - cell.left) / z - Rt).toFixed(2)}px`);
    };
    place(); const ro = new ResizeObserver(place); ro.observe(w); if (tag) ro.observe(tag);
    return () => { ro.disconnect(); for (const k of ['--pic-notch', '--pic-notch-h', '--pic-tag-l', '--pic-tag-r', '--pic-tag-e', '--pic-tag-m', '--pic-tag-w', '--pic-tag-h', '--pic-tag-left']) w.style.removeProperty(k); };
  }, [wrap, key]);
}


/* the description under the title (29 Nov, Nitish: "I design experiences focusing on interaction design shaping product
   usability improving discovery, lower cognitive load, clear feedback at every state… replace it with the current
   description which is on homepage below product designer tag") — his sentence, punctuated. One text for both layouts:
   on the desktop it was "I design feedback-rich interfaces powered by motion."; on the phone that line after COPY.lede
   ("Interaction, state-machine motion and code-driven animation…"), as one paragraph */
const DESC = 'I design experiences with a focus on interaction design, shaping product usability through better discovery, lower cognitive load and clear feedback at every state.';

export default function Iteration04() {
  const { view: v0, pid: ppid, lid } = useParams();
  const view = v0 ?? (ppid ? 'projects' : lid ? 'lab' : undefined); /* /projects/:pid is a case study on the Projects tab, /lab/:lid one on the Lab tab (23 Oct) */
  const pid = ppid;
  const navigate = useNavigate();
  const { isDark, toggle } = useTheme();
  /* the Motion system has no nav entry (20 Oct: a Lab project) but keeps its route; while it is open the nav shows Lab */
  const tab: Tab = (NAV.some(n => n.id === view) || view === 'motion' ? view : 'home') as Tab;
  const navTab: Tab = tab === 'motion' ? 'lab' : tab;
  const home = tab === 'home'; /* a class on the page (the plate version's spacing and inks on the home tab) */
  const go = (v: ViewName, id?: string) => { if (v === 'project' && id) { navigate(`/lab/04-profile/projects/${id}`); return; } if (v === 'lab' && id) { navigate(`/lab/04-profile/lab/${id}`); return; } navigate(v === 'home' ? '/lab/04-profile' : `/lab/04-profile/${v}`); };
  /* the design system's values for this mode (tokens.ts; edited on /lab/04-system, kept in the browser) — read on mount, on a
     mode change, and when the system page writes them from another tab */
  const [stored, setTweaks] = useState<Record<string, string>>(() => readTweaks(isDark));
  const tweaks = useMemo(() => withPublished(isDark, stored), [isDark, stored]); /* the published set under this browser's own (tokens.ts, 5 Nov) */
  const picV = tweaks['--pic-v'] ?? 'illo-bw'; /* the drawing in black and white by default (28 Oct, his desktop settings, then his phone's) */
  const depthOn = (tweaks['--pic-depth'] ?? 'warp') === 'warp' && !(typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches); /* the spatial picture (Spatial04, 23 Oct; a control) */
  const ios = (tweaks['--corners'] ?? 'ios') === 'ios'; /* iOS corners (a control, 22 Oct) */
  const glass = tweaks['--frame-v'] === 'glass'; /* the main container as glass (a control, 22 Oct) */
  /* the open version (5 Dec): no main container — a control (Main container → Version), or ?frame=open in the address,
     remembered for the tab so it holds as the pages change */
  /* the open version is the default (5 Dec, Nitish: "make it default on the older link because that link is shared everywhere"); ?frame=solid shows the framed one for the visit (?frame=open back), then the Controls choice, then open */
  const [frameUrl] = useState<string | null>(() => { try { const q = new URLSearchParams(location.search).get('frame'); if (q) sessionStorage.setItem('it04-frame', q); return q ?? sessionStorage.getItem('it04-frame'); } catch { return null; } });
  const open = (frameUrl ?? tweaks['--frame-v'] ?? 'open') === 'open';
  /* the test version (7 Dec, Nitish: "we will not make it in the live version. We'll test it in the other version… we can keep for testing"): ?test=on shows what is being tried, for the visit (sessionStorage); ?test=off ends it. Now on test: the two square tiles under the home's project stack */
  /* the test version is the live one since 17 Dec (Nitish: "these changes look well. Let's make these live … there are only 3 projects in this version of the portfolio, which will stay as is in the live version as well"): it is on unless ?test=off asks for the earlier home (four cards, the tiles' slot empty, Off duty), kept to compare or roll back */
  const [test] = useState(() => { try { const q = new URLSearchParams(location.search).get('test'); if (q) sessionStorage.setItem('it04-test', q); return (q ?? sessionStorage.getItem('it04-test')) !== 'off'; } catch { return true; } });
  /* what stands in the tiles' place on the test home (17 Dec): nothing said, the multi-purpose card; ?card=p1 … m3, that one card held; ?card=tiles, the two tiles */
  /* on test (p489): ?assignments=on shows the Projects page with its two pills, "Company work" and "Qualifying assignments", for the visit (sessionStorage); ?assignments=off ends it. Without it the page is as it was */
  const [assign] = useState(() => { try { const q = new URLSearchParams(location.search).get('assignments'); if (q) sessionStorage.setItem('it04-assign', q); return (q ?? sessionStorage.getItem('it04-assign') ?? (readDeskTest() ? 'on' : null)) === 'on'; } catch { return false; } }); /* p511: also on in the test version as a whole (?desk=on; testFlags04.ts) unless this flag says otherwise */
  const asAssignment = !!pid && ASSIGNMENTS04.some(p => p.id === pid) && !PROJECTS04.some(p => p.id === pid); /* a case study opened from the assignments list: its "next" and its way back are that list's */
  useEffect(() => { if (asAssignment) try { sessionStorage.setItem('it04-ptab', 'assignments'); } catch { /* private mode */ } }, [asAssignment]); /* arriving at one by its link, Back still returns to the assignments' pill (Projects04 reads this key) */
  /* on test (p499): ?desk=on puts the Night desk scene (05's layered picture, without its frames) in the home's picture card, with
     its parallax, and shows a strip to switch it with the drawing and to move and zoom it; for the visit (sessionStorage), ?desk=off
     ends it. The desktop only for now. Without it the home is as it was and none of the scene loads */
  const [deskTest] = useState(readDeskTest); /* the flag itself is read in testFlags04.ts (p510), where the other tries ask for it too */
  const [deskPic, setDeskPicS] = useState<DeskPic>(readDeskPic), [deskView, setDeskViewS] = useState<DeskView>(readDeskView);
  const setDeskPic = (v: DeskPic) => { setDeskPicS(v); saveDeskPic(v); }, setDeskView = (v: DeskView) => { setDeskViewS(v); saveDeskView(v); };
  const [deskHold, setDeskHold] = useState(false), [deskFront, setDeskFront] = useState<HTMLDivElement | null>(null);
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && matchMedia('(min-width: 1025px)').matches);
  useEffect(() => { const q = matchMedia('(min-width: 1025px)'), on = () => setWide(q.matches); q.addEventListener('change', on); return () => q.removeEventListener('change', on); }, []);
  const night = deskTest && wide && deskPic === 'night';
  /* the floating cards under his hand, with the Night desk (p507; deskView04.ts) */
  const [cards, setCards] = useState<CardsAt>(readCards), [arrange, setArrange] = useState(false);
  const placeCard = (id: FloatId, to: Partial<CardAt>) => setCards(l => { const n = { ...l, [id]: { ...l[id], ...to } }; saveCards(n); return n; });
  const resetCards = () => { setCards(JSON.parse(JSON.stringify(CARDS0)) as CardsAt); saveCards(null); };
  const arranging = night && arrange, at = (id: FloatId) => (night ? cards[id] : null);
  /* on the same test (p500, Nitish, 1 Jan 2027: "This cavity that we have at bottom left, what if we shift it to top left with all the content
     there? And also the corner curve as well inverted … let's try that"): the name's cut-out at the card's top-left corner — a switch on the
     strip, kept on his machine; the desktop only */
  const [cutPos, setCutPosS] = useState<CutPos>(readCutPos);
  const setCutPos = (v: CutPos) => { setCutPosS(v); saveCutPos(v); };
  const cutTop = deskTest && wide && cutPos === 'top';
  /* and (p501, Nitish, 1 Jan 2027: "We'll keep the cavity where it was earlier, and try to readjust the font size of the name so that it can
     fit in one line rather than breaking. That way, whatever space we can, we'll reduce that in the height of that cavity area"): the name
     on one line — a third switch on the strip, which now opens on the bottom-left with the name on one line */
  const [nameLines, setNameLinesS] = useState<NameLines>(readNameLines);
  const setNameLines = (v: NameLines) => { setNameLinesS(v); saveNameLines(v); };
  const nameOne = deskTest && wide && nameLines === 'one';
  const [card] = useState<CardId | 'tiles' | null>(() => { try { const q = new URLSearchParams(location.search).get('card'); if (q) sessionStorage.setItem('it04-card', q); const v = q ?? sessionStorage.getItem('it04-card'); return v === 'tiles' ? 'tiles' : (CARD_LIST as readonly string[]).includes(v ?? '') ? (v as CardId) : null; } catch { return null; } });
  /* the two multi-purpose cards turn together (17 Dec): the stack widget keeps the clock and says when it has turned by itself; the card above turns on that, and asks it to wait while the pointer is on it */
  const [stackTick, setStackTick] = useState(0), [stackHold, setStackHold] = useState(false);
  const edge = tweaks['--edge-light'] ?? 'rim'; /* the container's edge light, iOS's rim or off (a control, 23 Oct) */
  const introCard = (tweaks['--intro-v'] ?? 'open') === 'card'; /* open by default (28 Oct, his desktop settings) */ /* the name area as a light card in the cut-out (a control, 27 Oct) */
  const plateDark = tweaks['--plate'] === 'dark'; /* the plate in the selection's dark, what is on it inverted (a control, 27 Oct) */
  const navFloat = (tweaks['--nav-bar'] ?? 'bar') === 'float'; /* the bar by default (28 Oct) */ /* the other pages' nav: the icons on the frame, no bar (a control, 27 Oct) */
  const sigBg = (tweaks['--sig-bg'] ?? 'on') === 'on'; /* his signature on the picture's wall, behind him (a control, 27 Oct) */
  const sigWord = (tweaks['--sig-v'] ?? 'word') === 'word'; /* PORTFOLIO on the wall instead of the signature (a control, 4 Nov; the word the default since 5 Nov, his copied values) */
  const frameRef = useRef<HTMLDivElement>(null);
  usePhoneRims(frameRef, parseFloat(tweaks['--edge-angle'] ?? '24') || 0); /* the phone's rims, at the Light angle (24 Oct); the phone keeps 24° unless it's set (the desktop's default is 20°, 28 Oct) */
  useEffect(() => { setTweaks(readTweaks(isDark)); const on = (e: StorageEvent) => { if (e.key === tweakKey(isDark)) setTweaks(readTweaks(isDark)); }; addEventListener('storage', on); return () => removeEventListener('storage', on); }, [isDark]);
  const wrapRef = useRef<HTMLDivElement>(null), cutRef = useRef<HTMLDivElement>(null), linksRef = useRef<HTMLDivElement>(null), tagRef = useRef<HTMLButtonElement>(null);
  useTagSize(tagRef, tab); /* before the cut-outs measure the tag: they read its box */
  useNameFit(wrapRef, nameOne && tab === 'home', tab); /* before the outline is measured: the cut-out's height follows the name */
  useNotchClip(wrapRef, cutRef, linksRef, tagRef, `${tab}${cutTop}${nameOne}`);
  usePhoneNotch(wrapRef, `${tab}${ios}`);
  /* the Lottie showcase (Showcase04, 4 Nov): open, the floating cards zoom past and the picture steps back, blurred and
     still — the tilt holds, the lean stops, the cards' Lotties rest. Closed again on its tag, on Escape, or on leaving Home */
  const [show, setShow] = useState(false);
  const hold = useRef(false);
  const tilt = useTilt(wrapRef, depthOn && tab === 'home', hold);
  useEffect(() => { hold.current = show; if (show) { tilt.current.tx = 0; tilt.current.ty = 0; wrapRef.current?.querySelectorAll<HTMLElement>('.fl4').forEach(c => { c.style.setProperty('--px', '0px'); c.style.setProperty('--py', '0px'); }); } }, [show, tilt]);
  useEffect(() => { if (tab !== 'home') setShow(false); }, [tab]);
  useEffect(() => { if (!show) return; const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setShow(false); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [show]);
  /* the build: the latest, or the milestone — p147 as it shipped, frozen (a control, 23 Oct) */
  const m147 = tweaks['--pic-depth-ver'] === 'v147';
  const depthK = (m147 ? V147.k : DEPTH_K)[(tweaks['--pic-depth-k'] ?? 'pronounced') === 'pronounced' ? 'pronounced' : 'subtle']; /* the strength (a control); unset, the phone takes the pronounced one — driven by the phone's tilt (24 Oct) */
  const dd = m147 ? V147.dir : '/depth/', dn = picV === 'photo' ? 'desk' : 'illustration'; /* the depth files' folder and name */
  const dfs = m147 ? { fs: V147.fs, focus: V147.focus } : {};
  const reduce = useReducedMotion();
  /* the cards lean with the pointer by their depth (the hero's chips) */
  const lean = (e: React.PointerEvent) => {
    const w = wrapRef.current; if (!w || reduce || e.pointerType === 'touch' || show || arranging) return;
    const r = w.getBoundingClientRect(); const dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
    w.querySelectorAll<HTMLElement>('.fl4').forEach(c => { const d = Number(c.dataset.depth); c.style.setProperty('--px', (dx * 26 * d).toFixed(1) + 'px'); c.style.setProperty('--py', (dy * 18 * d).toFixed(1) + 'px'); });
  };
  /* the Off duty box is a size container of its own, so the frame's type tokens (cqw) shrink inside it; the title and meta
     sizes the cards resolve to are measured on the column and handed to the box in pixels (21 Oct) */
  const colRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const col = colRef.current; if (!col) return;
    const set = () => { const cs = getComputedStyle(col); col.style.setProperty('--off-title', cs.getPropertyValue('--t-title') && `${parseFloat(getComputedStyle(col.querySelector('.pc-name b') ?? col).fontSize)}px`); col.style.setProperty('--off-meta', `${parseFloat(getComputedStyle(col.querySelector('.pc-name small') ?? col).fontSize)}px`); };
    set(); const ro = new ResizeObserver(set); ro.observe(col); return () => ro.disconnect();
  }, [tab]);
  const unlean = () => wrapRef.current?.querySelectorAll<HTMLElement>('.fl4').forEach(c => { c.style.setProperty('--px', '0px'); c.style.setProperty('--py', '0px'); });
  /* after the button's own click has finished bubbling — the island closes on any click outside itself */

  return (
    <div className={`it04${isDark ? '' : ' light'}${glass ? ' glassframe' : ''}${open ? ' open4' : ''}${test ? ' test4' : ''}${ios ? ' ios' : ''}${edge !== 'off' ? ' edgelit' : ''}${introCard ? ' intro-card' : ''}${plateDark ? ' plate-dark' : ''}${navFloat ? ' nav-float' : ''}${home ? ' home' : ''}${show ? ' sc-open' : ''}`} style={{ '--gx': GOLD_RECT.x, '--gy': GOLD_RECT.y, '--gw': GOLD_RECT.w, '--gh': GOLD_RECT.h, ...tweaks } as React.CSSProperties}>
      {/* the clip (5 Dec): on the phone the picture is fixed and 6% larger than the screen each way, for the blur's edges;
          its overhang let the page drift sideways under a finger. The clip holds it to the screen there; on the desktop it
          is no box at all */}
      <div className="bgclip4" aria-hidden="true"><div className="bg4" style={{ backgroundImage: `url(${picV === 'photo' ? desk : illustration})`, filter: picV === 'illo-bw' ? `blur(${glass ? 14 : 44}px) brightness(${glass && isDark ? .66 : isDark ? .45 : 1.02}) grayscale(1)` : undefined }} /></div>
      <div className="frame4" ref={frameRef}>
        <span className="edge4" aria-hidden="true" /> {/* the edge light (profile.css, 23 Oct) */}
        {/* nav: the icons, the highlighter travels, the tiles centred on the bar's height (27 Oct, Nitish: they started from
            the top). The assistant's button that sat at the foot is gone (27 Oct: not sure it is being built) */}
        <div className="navcol4">
          <Nav tab={navTab} go={go} cav={tweaks['--nav-sel'] === 'cavity'} />
          <PhoneNav04 items={NAV} tab={navTab} go={go} />
        </div>

        {/* the picture, with the notch hanging in from the top and the name box at the bottom-right, is the intro tile; the
            area at its bottom-left — the name, the title, the line, the CV, the photo — is not part of it but the frame
            showing through a corner cut out of the tile (Nitish, 13 Oct). So the tile is clipped to that shape and casts its
            shadow as that shape — onto the frame around it and onto the cut-out area — and the cut-out sits beside it. */}
        {tab === 'projects' ? (
          /* the project page takes the picture's and the column's place (Projects04.tsx); the nav stays */
          <motion.div key={pid ? `case-${pid}` : 'projects'} className="page4" {...PAGE_IN}>
            {pid ? <Case04 id={pid} card={tweaks[`--card-${pid}`]} back={() => go('projects')} {...(asAssignment ? { items: ASSIGNMENTS04, onOpen: (id: string) => (id === 'motion-system' ? go('motion') : go('project', id)) } : { onOpen: (id: string) => go('project', id) })} />
              : <Projects04 tabs={assign ? PROJECT_TABS04 : undefined} onOpen={id => (id === 'motion-system' ? go('motion') : go('project', id))} />}
          </motion.div>
        ) : tab === 'motion' ? (
          /* the motion system (Motion04.tsx), in the same place */
          <motion.div key="motion" className="page4" {...PAGE_IN}>
            <Motion04 />
          </motion.div>
        ) : tab === 'lab' ? (
          /* the experiments (Lab04.tsx); the Motion system's card opens its page */
          <motion.div key={lid ? `lab-${lid}` : 'lab'} className="page4" {...PAGE_IN}>
            {/* the Lab is the Projects page with the Lab's list (23 Oct); the Motion system's arrow opens its page */}
            {lid ? <Case04 id={lid} items={LAB04} backTo="Lab" back={() => go('lab')} onOpen={id => (id === 'motion-system' ? go('motion') : go('lab', id))} />
              : <Projects04 items={LAB04} title="Lab" note="Experiments: the rigs, the plugin, the systems and the concepts, built to be played with." onOpen={id => (id === 'motion-system' ? go('motion') : go('lab', id))} />}
          </motion.div>
        ) : tab === 'articles' ? (
          <motion.div key={tab} className="page4" {...PAGE_IN}>
            <Notes04 /> {/* the old site's recent articles, as Notes (23 Oct) */}
          </motion.div>
        ) : tab === 'workflow' ? (
          /* the "how I work" map (Workflow04.tsx), in the same place */
          <motion.div key="workflow" className="page4" {...PAGE_IN}>
            <Workflow04 />
          </motion.div>
        ) : (<>
        {/* the home's two containers arrive as the other tabs' pages do — a short fade, lifting a little (27 Oct, Nitish:
            coming back to Home "the white background… just appears just like that… adding a little fade in can work") */}
        <motion.div className={`picwrap4${cutTop ? ' cut-top' : ''}${nameOne ? ' nm-one' : ''}`} ref={wrapRef} onPointerMove={lean} onPointerLeave={unlean} {...PAGE_IN}>
          <section className={`pic4${picV === 'illo-bw' ? ' bw' : ''}${night ? ' dk4-on' : ''}${arranging ? ' carr4' : ''}`}> {/* the picture's version (22 Oct): the drawing, the drawing in black and white, or the photo — a control */}
            <div className="pic4-in">
              {night ? <Suspense fallback={null}><Desk04 area={wrapRef} front={deskFront} view={deskView} still={show || deskHold || arranging} /></Suspense> /* the room: the wall and the desk (p499) */
                : depthOn
                ? <DepthImg className="pic4-img" src={picV === 'photo' ? desk : illustration} depth={`${dd}${dn}.png`} plate={`${dd}${dn}-plate.webp`} layers={`${dd}${dn}-layers.png`} fg={`${dd}${dn}-fg.webp`} fgn={`${dd}${dn}-fgn.webp`} {...dfs} tilt={tilt} k={depthK} alt={picV === 'photo' ? 'Nitish at his desk' : 'Nitish at his desk, drawn'} />
                : <img className="pic4-img" src={picV === 'photo' ? desk : illustration} alt={picV === 'photo' ? 'Nitish at his desk' : 'Nitish at his desk, drawn'} />}
              {/* the floating Lottie cards (01/02b's three), in this page's glass (Nitish, 13 Oct): the coin and the loader
                  behind him — his cutout from the illustration lies over them, so they are a little masked — the assistant's
                  in front, over his hair; each one's place and layer are tokens (the Edit panel moves them). They float, and
                  lean with the pointer by their depth. */}
              {/* his signature on the wall behind him (27 Oct, Nitish: "the SVG… that we removed from the left navigation… in the
                  illustration container background, even behind my picture… like a silhouette… a little darker than the
                  background… not dominating"): the nav's old "Nitish", wide across the wall at his head's height, in the
                  dark at a low opacity so it reads as the wall a shade darker; behind him and the cards, leaning least */}
              {sigBg && <div className="fl4 sig-bg" data-depth=".2" aria-hidden="true">{sigWord ? <svg className="sig-word" viewBox="0 0 1000 200" aria-hidden="true"><text x="500" y="188" textAnchor="middle" textLength="1000" lengthAdjust="spacing" fill="currentColor">PORTFOLIO</text></svg> : <SigWall />}</div>}
              <FloatCard cls="coin-card" hold={show} at={at('coin')} arr={arranging} depth=".5" dur="7s" dl="-3.3s">{on => <><Lottie className="coin" src={LOTTIES.coin} still={STILL.coin} playing={on} label="A rupee coin turning, made with the Vector 3D plugin" /><span className="cap">Vector 3D plugin</span></>}</FloatCard>
              <FloatCard cls="loader-card" hold={show} at={at('loader')} arr={arranging} depth=".6" dur="5.8s" dl="-1.7s">{on => <><Lottie className="lk" src={LOTTIES.loader} drop={dropLoaderText} viewBox={LOADER_VIEWBOX} still={STILL.loader} playing={on} label="Lenskart's infinity-glasses loader" /><span className="cap">Brand loader</span></>}</FloatCard>
              {night ? <div className="pic4-img pic4-me dk4 dk4-front" ref={setDeskFront} aria-hidden="true" /> /* he in his chair, over the two cards that float behind him (Desk04 draws him here) */
                : depthOn
                ? <DepthImg className="pic4-img pic4-me" src={picV === 'photo' ? deskCutout : illustrationCutout} depth={`${dd}${dn}.png`} layers={`${dd}${dn}-layers.png`} fg={`${dd}${dn}-fg.webp`} {...dfs} tilt={tilt} k={depthK} alt="" />
                : <img className="pic4-img pic4-me" src={picV === 'photo' ? deskCutout : illustrationCutout} alt="" aria-hidden="true" />}
              <FloatCard cls="ai-card" hold={show} at={at('ai')} arr={arranging} depth="1.3" dur="5.6s" dl="-1s">{on => <><Lottie className="bl" src={LOTTIES.b} still={STILL.b} playing={on} label="B, Lenskart's AI assistant, cycling through its states" /><span className="cap">Lenskart's<br />AI assistant</span></>}</FloatCard>
              {/* the fifth card (Nitish, 13 Oct): the Gold membership reveal — the glass is padded to the rounded card inside the
                  Lottie (its canvas is laid with negative margins so that rectangle is the content box), and the confetti flies
                  past the glass; the Lottie's corners are its own */}
              <FloatCard cls="gold-card" hold={show} at={at('gold')} arr={arranging} depth="1.15" dur="6.1s" dl="-3.8s">{on => <><Lottie className="gm" src={LOTTIES.gold} still={STILL.gold} playing={on} label="A Gold membership card arriving in a burst of gold confetti" /><span className="cap">Success state</span></>}</FloatCard>
              {/* the sixth card (Nitish, 13 Oct): the persuasion animation, the whole canvas in the glass with the standard padding and
                  no rounding of its own */}
              <FloatCard cls="pers-card" hold={show} at={at('pers')} arr={arranging} depth="1.2" dur="6.6s" dl="-.9s">{on => <><Lottie className="pa" src={LOTTIES.persuasion} still={STILL.persuasion} effects playing={on} label="The persuasion animation" /><span className="cap">Persuasion nudges</span></>}</FloatCard>
              {/* the seventh card (Nitish, 26 Nov): the fintech study's Loan closed notification — the Lottie alone, without the
                  study's rise from behind the bottom bar or its turn-taking; the glass is padded to the pill (as the Gold card's is
                  to its card) and the coin flips over the glass's top edge. His name for it was "delightful notification system",
                  shortened at his asking */}
              <FloatCard cls="notif-card" hold={show} at={at('notif')} arr={arranging} depth="1.05" dur="6.3s" dl="-2.9s">{on => <><Lottie className="ln" src={LOTTIES.notif} viewBox={NOTIF_VIEWBOX} still={STILL.notif} playing={on} label="A loan-closed notification: a coin flips into a progress bar that fills and becomes a Download NOC button" /><span className="cap">Notification states</span></>}</FloatCard>
              {/* the fourth card (Nitish, 13 Oct): a wide Lottie with its own background, its corners rounded like the card's, the name below it */}
              <FloatCard cls="micro-card" hold={show} at={at('micro')} arr={arranging} depth="1.1" dur="6.4s" dl="-2.4s">{on => <><Lottie className="mli" src={LOTTIES.micro} still={STILL.micro} playing={on} label="A bottom navigation bar's tabs animating in turn" /><span className="cap">Micro interactions</span></>}</FloatCard>
              {/* the showcase itself, over everything in the picture; its tag sits outside the tile, in its cut-out (below) */}
              <Showcase04 open={show} />
              {arranging && <Suspense fallback={null}><CardsArrange04 wrap={wrapRef} cards={cards} place={placeCard} /></Suspense>}
              <div className="name4">
                {/* the one-liner only — the "I make UI move." line went (Nitish, 13 Oct: he may bring it back later) */}
                <p className="lede4">{DESC}</p> {/* the phone (24 Oct): the one-liner joins the description as one paragraph; hidden on the desktop, where it sits under the title */}
              </div>
            </div>
          </section>
          {/* the notch at the top: the links sit on the frame, in a second cut-out of the tile (Nitish, 13 Oct — no background
              of their own); the assistant lives behind the nav's button and opens here */}
          {/* the showcase's tag (4 Nov): on the picture's right edge, as the notch at the top — a cut-out of the tile the
              frame shows through (useNotchClip; the phone's mask, usePhoneNotch), its words up it in the links' ink */}
          <button type="button" className="sc4-tag" ref={tagRef} aria-expanded={show} onClick={() => setShow(s => !s)}>
            {/* both words in the tab, one shown: the tab's height runs from one's length to the other's and the words
                scroll along it, fading (4 Nov, Nitish: "the resizing of that nudge… should be smoother"; 5 Nov: "the word
                can scroll towards up… and the close can scroll in from below") — useTagSize measures them, profile.css
                moves them. "Monetisation creatives" (28 Nov, Nitish: "for now change monetization motion to monetization creatives" — the name to be settled later; it was "Monetisation motion" from 5 Nov, "Promotional motion" before) */}
            <span className="sc4-tag-in"><span className="w w0" aria-hidden={show}>Monetisation creatives</span><span className="w w1" aria-hidden={!show}>Close</span></span>
          </button>
          <div className="notch4">
            <div className="links4" ref={linksRef}>
              {SOCIAL.map(l => <a key={l.label} href={l.href} aria-label={l.label} title={l.label} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noopener"><svg viewBox={l.box} aria-hidden="true"><path d={l.path} fill="currentColor" /></svg></a>)}
            </div>
            <Island onGo={go} onToggleTheme={toggle} />
          </div>
          {/* the cut-out: the name, the title, the line, the CV, the photo */}
          <div className="cut4" ref={cutRef}>
            <i className="corner4" aria-hidden="true" /> {/* a small bracket on the blank area's bottom-left corner — the tile's corner, with its radius, round-capped (Nitish, 13 Oct) */}
            <span className="nm4">Nitish<br /><b>Bhardwaj</b></span>
            {/* his photo in a disc beside the name (Nitish, 13 Oct); the desk photo stands in until he sends the one he means */}
            <span className="me4"><img src={desk} alt="" /></span>
            <Signature04 className="sig4" label="Product, interaction and motion designer" /> {/* his written title (22 Oct), in the rolling word's place — the word's first letter on the name's edge, as on the case study's card */}
            <p className="sub4">{DESC}</p>
            <a className="cv4" href={LINKS.cv} target="_blank" rel="noopener" aria-label="View CV (a PDF, opens in a new tab)">View CV <Arrow04 out /></a> {/* the PDF in a new tab, the page kept behind it (27 Nov) */}
            <ThemeSwitch04 dark={isDark} toggle={toggle} /> {/* light / dark, on the CV's row: on the text's left edge, level with the CV's foot (28 Oct) */}
          </div>
        </motion.div>
        {/* the right column: the lo-fi's widgets — a pill, the three stacked cards, Off duty fanned */}
        <motion.aside className="col4" ref={colRef} {...PAGE_IN}>
          <div className="pill4">
            <h2 className="h2-4">Projects</h2>
            <button type="button" className="seeall4" onClick={() => go('projects')}>See all <span aria-hidden="true">→</span></button> {/* the phone only (24 Oct): a row that scrolls sideways gets an app's "See all", to the Projects tab */}
            <i className="corner4 tr" aria-hidden="true" /> {/* the bracket's mirror at the top right (Nitish, 21 Oct): its top leg on the picture's top line, its right leg on the column's right edge, the cards' */}
          </div>
          <ProjectStack onOpen={id => go('project', id)} items={test ? HOME04.filter(p => p.id !== 'launches') : HOME04} />
          {test && <div className="more4">{/* on test (17 Dec, Nitish: "a separator between the project cards and the cards below, and … a see more CTA, but not exactly a button, but a link … I'm more inclined towards left aligned as all of the headings are"): one row under the cards — the link on the headings' left edge, the rule taking the rest of the row, so the link and the separator are one line and cost the column one row */}
            <a className="more4-link" href="/lab/04-profile/projects" onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return; e.preventDefault(); go('projects'); }}>See more <Arrow04 /></a>
            <i className="more4-rule" aria-hidden="true" />
          </div>}
          {test && (card === 'tiles' ? <HomeTiles /> : <Suspense fallback={<div className="dcs4" />}>{card ? <DataCard04 id={card} /> : <DataStack04 tick={stackTick} onHover={setStackHold} />}</Suspense>)} {/* 17 Dec: the multi-purpose card by default; ?card=tiles the two tiles, ?card=p1 … m3 one card held */}
          <i className="sep4" aria-hidden="true" /> {/* the separation between the two sections: whatever the column has left */}
          {test ? <StackWidget04 onOpen={id => go('lab', id)} onAuto={() => setStackTick(t => t + 1)} hold={stackHold} /> /* on test (15 Dec): the stack widget in Off duty's place, without a heading */ : <>
          <div className="pill4 off"><h2 className="h2-4">Off duty</h2></div> {/* the heading outside the box, an H2 like Projects (Nitish, 21 Oct) */}
          <section className="off4"><PhotoStack fan tints={GREYS} caption /></section>
          </>}
        </motion.aside>
        </>)}
      </div>
      {/* the design system — the type, the colours, the cards' places, in both modes, with their controls — is its own page */}
      {/* the control centre (22 Oct, back from the first cut): a panel at the side of the page, with the way to the whole design-system page at its top */}
      {deskTest && wide && home && <Suspense fallback={null}><DeskControl04 pic={deskPic} setPic={setDeskPic} view={deskView} setView={setDeskView} onHold={setDeskHold} cut={cutPos} setCut={setCutPos} name={nameLines} setName={setNameLines} /></Suspense>}
      {night && home && <Suspense fallback={null}><CardsControl04 cards={cards} arrange={arrange} setArrange={setArrange} reset={resetCards} /></Suspense>}
      <Controls04 values={stored} onChange={setTweaks} dark={isDark} toggle={toggle} secret /> {/* hidden in place until tapped five times — first on Workflow (28 Oct), then on every page, phone and desktop (29 Oct, Nitish: "visible and interactive after tapping five times on the area where they are located") */}
      <Link className="labtag" to="/lab">Lab · 04 Profile</Link>
    </div>
  );
}
