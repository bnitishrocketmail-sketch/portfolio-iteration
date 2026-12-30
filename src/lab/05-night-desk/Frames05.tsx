import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Lottie } from '../../components/micro/Lottie';
import { LOTTIES } from '../../lib/lotties';
import { PROJECTS } from '../../lib/data';
import Fintech3D from '../04-profile/Fintech3D';
import scene from './scene.json';

/* The prints in the frames: the four project prints of the top row, and (5) the UI motion print in the lower-left one.

   The four top frames (30 Dec, Nitish: "the top line will be for projects"; the names on the package's
   prints — Vela, Spinny, Pace — "are not relevant. We will put the live projects here. And the layouting of the font
   and the style can be taken as a reference"; "all of the posters are going to be removed … replace them with our
   projects"). Left to right: B, Magic Scale, Loan & payment journeys, Launches & campaigns — each a link to its
   project.

   Each print is set the way the package's prints are: a sheet 1,000 units wide (`--u` is one unit, in the master's
   pixels), titles in Poppins Bold, small labels in Inter Bold capitals, 2-unit rules. The four frames are not one
   width (the first is 790 px of the master, the square 990, the two landscapes 1,241), so a print's unit sizes are
   chosen for the size they come to on the wall: titles about 100 px of the master, labels about 42, on every print.

   A print sits where the package's art layer sat, in a box bled 6 px under the bezel (the paper colour fills the
   bleed). Over it is the frame's shade — the shadow the frame throws just inside its edge and a light vignette, the
   artwork's own — and not the package's glass, whose grey veil he had taken off (30 Dec: "not the overlay for sure,
   because that is dimming the creatives a lot … the shadows around the frame inside are enough. A bit of vignetting
   is fine"). So a print's colours and whites are its own.

   At rest and under the pointer, as he set it: "the top four frames which are for projects will play on hover.
   Otherwise … in the default state or unhover state, they will be black and white and paused." A print is `on` while
   the mouse is over it or the keyboard is on it: its picture goes to colour and its clip or animation plays; off, it
   goes back to grey and pauses where it is. A clip is not fetched until its print is first played. On a touch screen
   there is no hover: a tap opens the project. */

type Slot = { id: string; rect: number[]; ground?: string; groundDark?: string };
const SLOTS = Object.fromEntries((scene.slots as Slot[]).map(s => [s.id, s.rect]));
const GROUNDS = Object.fromEntries((scene.slots as Slot[]).filter(s => s.ground).map(s => [s.id, `/d4/${s.ground}`]));
const DARK_GROUNDS = Object.fromEntries((scene.slots as Slot[]).filter(s => s.groundDark).map(s => [s.id, `/d4/${s.groundDark}`])); /* a print's other ground, on test beside its light one (the UI motion frame, p466) */
const P = Object.fromEntries(PROJECTS.map(p => [p.id, p]));
const u = (n: number) => `calc(var(--u) * ${n})`;

/* B's states, from the markers in its file (b_states: 614 × 614, 60 fps, 723 frames): the frame each one starts at */
const B_STATES: [number, string][] = [[0, 'Connecting'], [120, 'Connected'], [181, 'Listening'], [343, 'Thinking'], [508, 'Talking'], [640, 'Connecting']];
const B_STILL = 300; /* held while paused: Listening, as its card on the live portfolio is */
const stateAt = (f: number) => { let s = B_STATES[0][1]; for (const [at, n] of B_STATES) if (f >= at) s = n; return s; };

/* 1 · B — on the first print's ground as the approved still shows it, the grey its paper has there (he: "keep this
   grayish sort of a background … in BAI"; and, the glass gone: "the background of the bee … the one from the reference
   image, which was initially there" — ground.webp, made by the asset script; lightened in p458, when he found the
   still's own grey "very dark" beside the unveiled prints), the header and the two rules of that print; "the main animation of that asset will be there in the center, but lifted from below a
   little", for the name of the state it is in, which the live portfolio never showed ("that also needs to be added") */
function PrintB({ on }: { on: boolean }) {
  const [state, setState] = useState(stateAt(B_STILL));
  const onFrame = useCallback((f: number) => setState(s => { const n = stateAt(f); return n === s ? s : n; }), []);
  return <>
    <span className="pr-row" style={{ left: u(80), right: u(80), top: u(48) }}>
      <span className="pr-title" style={{ fontSize: u(126) }}>B AI</span>{/* p453 (30 Dec, Nitish: "the title B is not enough. I think you should mention BAI") — was "B" */}
      <span className="pr-label r" style={{ fontSize: u(53) }}>Lenskart</span>
    </span>
    <i className="pr-rule" style={{ top: u(215), height: u(3) }} />
    <div className="pr-media" style={{ left: u(180), top: u(262), width: u(640), height: u(640) }}>
      <Lottie src={LOTTIES.b} still={B_STILL} playing={on} holdFrame onFrame={onFrame} label="B, Lenskart's AI assistant, going through its states" />
    </div>
    <span className="pr-label c" style={{ left: 0, right: 0, top: u(944), fontSize: u(53) }} aria-live="off">{state}</span>
    <i className="pr-rule" style={{ top: u(1038), height: u(3) }} />
    <span className="pr-row" style={{ left: u(80), right: u(80), top: u(1120) }}>
      <span className="pr-label" style={{ fontSize: u(53) }}>AI assistant</span>
      <span className="pr-label r" style={{ fontSize: u(53) }}>{P['lenskart-b'].year}</span>
    </span>
  </>;
}

/* 2 · Magic Scale — he: "the font will be matched to what currently … is shown in the reference, with a separator
   line at the bottom, and the top as well. … above the separator line, at the top, the project name is mentioned …
   and the … extreme right side of it, the brand name". p449 set the name and a footer on black bands above and below
   the clip; he, on seeing it: "you've chosen to kept the top and bottom … area black, which it shouldn't be. I just
   asked you to put a separator there." So (p452) the cover clip is the whole print, on its own pale studio ground, and
   over it only what he named: the two separators, the name above the top one at the left, the brand at its right. Dark
   ink, since the clip's ground is light throughout (sampled along its length). Nothing was set under the lower line
   until he asked for the line that says what it is (p469, below). */
/* p461 (he, of p459: "the magic scale looks too zoomed out now. I think you need to add subjectivity of zooming in …
   after the glasses are gone, this phone screen seems too off centered vertically … try and fix it as much as you
   can"). The clip is shown whole (p459's size) only while the glasses are in the air; the rest of the time it is closer
   in, on the phone: 1.4 times the size, placed so the phone's middle is midway between the two separators (the phone is
   at 51%, 53% of the clip once it lies flat). Measured along the clip, anything but the phone is in the picture from
   3.8 s to 7.8 s and again from 41.6 s to its end; the clip pulls back 0.8 s before each and comes in again half a
   second after. Closer in, the phone's top stays 38 units under the top separator. */
const MAGIC_CLOSE: Close = { scale: 1.4, x: -214, y: -229, wide: [[3.0, 8.3], [40.8, 99]] };
function PrintMagic({ on }: { on: boolean }) {
  const c = P['magic-scale'].cover as { video: string };
  return <>
    {/* its opening frame, taken again from the clip at 1,600 px (p454): 04's poster is 1,280 px at a low quality, made for
        a small card, and showed its blocks at this size once the glass's veil was off. Taken at 0.6 s (p457), where the
        glasses are drawn on the phone as on 04's poster — the clip's very first frame, which p454 took, has an empty
        screen.
        The clip's size (p459; he: "we need to readjust the size of the footage inside Magic Scale because when the
        glasses come on the screen, it merges with the text above"): while it filled the print (p452), the glasses flew
        in through the name — measured along the clip, they come within 4% of its top edge and reach its right edge. So
        the whole clip now stands under the top separator: at the print's full width and its own 16:10, on the print's
        foot, its top 173 units down (the separator lies on that edge, the glasses at their highest about 200). Nothing of it is
        cut at the sides any more, so the phone is about a fifth smaller than it was */}
    <div className="pr-media fill"><ClipOnGround src={c.video} poster="/d4/prints/magic-scale-poster.webp" on={on} from={.6} close={MAGIC_CLOSE} /></div>
    <span className="pr-row" style={{ left: u(64), right: u(64), top: u(49) }}>
      <span className="pr-title" style={{ fontSize: u(80) }}>Magic Scale</span>
      <span className="pr-label r" style={{ fontSize: u(34) }}>Lenskart</span>
    </span>
    {/* the top separator lies on the clip's top edge (172; it was at 150), so where the glasses' arms leave the clip they go behind the line, not short of it */}
    <i className="pr-rule in" style={{ top: u(171), height: u(2), left: u(64), right: u(64) }} />
    <i className="pr-rule in" style={{ top: u(646), height: u(2), left: u(64), right: u(64) }} />
    {/* p469 (he: "the magic scale below the separator, a short line to explain what it is would be great. I think we will
        have something like that already on … the project page"): the project's own line from the live site (its card's
        blurb and its case study's subtitle, "A frame (glasses) size measuring tool — patent pending."), the part that
        says what it is, in the prints' label face, on one line midway between the separator and the print's foot. The
        whole line with "— patent pending" is 1,137 units wide at this size and the room is 872; and the patent is
        Lenskart's, which he has kept off his own figures before. p452 had taken out a footer here that he had not
        asked for; this one he asked for. */}
    <span className="pr-label" style={{ left: u(64), top: u(700), fontSize: u(32) }}>A frame (glasses) size measuring tool</span>
  </>;
}

/* 3 · Loan & payment journeys (MobiKwik) — he: "you can use the thumbnail, but the font … will be the same on it. If
   there is already some text on that thumbnail, we are not going to use it". Its thumbnail on the live portfolio is the
   two phones on the brand's ground (Fintech3D), so that scene is the print, without its "MobiKwik" wordmark; the name
   over it as the third print sets its title — large, centred at the top, the small label under it.
   p464 (he: "the loan and payment journeys heading can be right aligned, and the visual can zoom in as much as possible
   …, and can be a little left aligned … once the text will be right aligned, there will be space for the visual to zoom
   in as well. … Make sure that it doesn't look cramped up"). The name is set flush right at the top right, on three
   lines (on two, "Loan & payment" is 700 units wide and lies across the left phone's head), the brand under it, flush
   right too. That is the pocket the picture leaves free: above the right phone, beside the left one. The phones are
   1.63 times the size they were (the picture 1,188 units tall for 728; the sheet is 796), a little to the left: the
   left phone's foot corner runs off the left edge, its head 30 units under the top, the right phone's head 105 units
   under the brand. Both are cut at the foot, as they were. */
function PrintLoans({ on }: { on: boolean }) {
  return <>
    <div className="pr-media fill" style={{ '--ft-top': '5%' } as CSSProperties}><Fintech3D on={on} fit={1.468} at={44.05} /></div>
    <span className="pr-title r" style={{ right: u(64), top: u(56), fontSize: u(80) }}>Loan &amp;<br />payment<br />journeys</span>
    <span className="pr-label r" style={{ right: u(64), top: u(312), fontSize: u(34) }}>MobiKwik</span>
  </>;
}

/* 4 · Launches & campaigns — a new thumbnail (he: not "a copy of the MobiKwik project frame … We will use one screen …
   the phone screen … the one with the T20 video on it. That mobile screen will be there, which is being merged into the
   black … with a gradient a little, but the separator at the bottom … with the project name below, with some text on the
   right, this format will be followed"). The T20 hero clip's opening frame — the phone on black — running down into the
   black; the fourth print's rule, the name under it at the left, the brand at the right.
   p463 (he: "launch and campaign. Needs to be renamed with landing pages. And what can we do to make it not that dark?
   We can zoom in the phone screen more, and it's okay that it hides a little of the part below"). The name on the print
   is "Landing pages" (04's project is still "Launches & campaigns") — one line, so the separator and the name sit lower
   (the separator at 858 units, was 770; the name a little smaller, 74 units for 84, to stand clear of the brand) and the phone has that room too. The phone is 1.65 times the size it was: about
   780 units wide of the print's 1,000 (was 475), its top 40 units down, cut at the separator just under "Gear up in
   your team's color". The fade into the black is the last 90 units over the separator (was 270), so it no longer dims
   the screen's own text. */
function PrintLaunches({ on }: { on: boolean }) {
  return <>
    {/* the clip is 720 × 1,136 (the phone is 70…668 across it, its top 103 down); the box is cut at the rule, so the phone's foot is never under the name */}
    <div className="pr-media top" style={{ left: u(30), top: u(-94), width: u(940), height: u(952) }}>
      <Clip src="/cases/launches/t20-hero.mp4" poster="/cases/launches/t20-hero-poster.webp" on={on} />
    </div>
    <i className="pr-fade" style={{ top: u(769), height: u(90) }} />
    <i className="pr-rule in" style={{ top: u(858), height: u(2), left: u(65), right: u(65) }} />
    <span className="pr-row last" style={{ left: u(65), right: u(65), top: u(888) }}>
      <span className="pr-title" style={{ fontSize: u(74) }}>Landing pages</span>{/* 74, not the 84 the two-line name had: at 84 the one line ran up to the brand (18 units between them); at 74 there are about 90 */}
      <span className="pr-label r" style={{ fontSize: u(42) }}>Lenskart</span>
    </span>
  </>;
}

/* a clip in a print: its opening frame until it is first played, then the clip; paused in place when the print is left */
function Clip({ src, poster, on, from = 0 }: { src: string; poster: string; on: boolean; from?: number /* the moment its opening frame is taken from (s): the first play starts there, so the picture does not jump */ }) {
  const ref = useRef<HTMLVideoElement>(null), begun = useRef(false);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    if (on && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (!begun.current) { begun.current = true; if (from) v.currentTime = from; }
      v.play().catch(() => {});
    } else v.pause();
  }, [on, from]);
  return <video ref={ref} src={src} poster={poster} muted loop playsInline preload="none" aria-hidden="true" />;
}

/* a clip that does not fill its print: it stands at the print's foot at the print's full width and its own shape, and
   the room above it is filled with the clip's own ground — the clip's top edge, drawn out upwards, frame by frame — so
   there is no band and no seam over it, at rest or playing (Magic Scale, p459). The strip is a 96 × 1 canvas stretched
   over the print, redrawn only while the clip plays; at rest it is drawn once from the opening frame */
/* `close`: the clip is shown closer in — scaled about its top-left corner and moved, in the sheet's units — except in
   the spans of its own time listed in `wide`, where it is shown whole as above; it eases from one to the other (p461) */
type Close = { scale: number; x: number; y: number; wide: [number, number][] };
function ClipOnGround({ src, poster, on, from = 0, close }: { src: string; poster: string; on: boolean; from?: number; close?: Close }) {
  const vid = useRef<HTMLVideoElement>(null), cv = useRef<HTMLCanvasElement>(null), begun = useRef(false);
  const isWide = (t: number) => !!close && close.wide.some(([a, b]) => t >= a && t < b);
  const [wide, setWide] = useState(() => isWide(from));
  const draw = (pic: CanvasImageSource, w: number, h: number) => {
    const g = cv.current?.getContext('2d'); if (!g || !w || !h) return;
    g.drawImage(pic, 0, Math.round(h * .004), w, Math.max(2, Math.round(h * .012)), 0, 0, 96, 1); /* a thin strip just under the top edge, averaged down to one row */
  };
  useEffect(() => { const im = new Image(); im.onload = () => { if (!begun.current) draw(im, im.naturalWidth, im.naturalHeight); }; im.src = poster; }, [poster]);
  useEffect(() => {
    const v = vid.current; if (!v) return;
    if (!(on && !matchMedia('(prefers-reduced-motion: reduce)').matches)) { v.pause(); return; }
    if (!begun.current) { begun.current = true; if (from) v.currentTime = from; }
    v.play().catch(() => {});
    let raf = 0; const tick = () => { if (v.readyState >= 2) draw(v, v.videoWidth, v.videoHeight); const w = isWide(v.currentTime); setWide(x => x === w ? x : w); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, from]);
  return <>
    <canvas ref={cv} className="pr-ground" width={96} height={1} aria-hidden="true" />
    <video ref={vid} className="pr-foot" src={src} poster={poster} muted loop playsInline preload="none" aria-hidden="true"
      style={close && !wide ? { transform: `translate(${u(close.x)}, ${u(close.y)}) scale(${close.scale})` } : undefined} />
  </>;
}

/* 5 · UI motion, in the lower-left frame — he: "the left one for UI motion … I'm talking about the floating assets that
   we currently had on our portfolio, the lotties. So they will play here one by one in this frame"; "the BAI floating
   asset will not be a part of the UI motion frame, because it is already showing the same animation there"; and of the
   package's "UI Motion" poster: "Not keeping the poster as it is, but that space will be used for the floating UI
   motion that we had on our … portfolio … the one which is currently live".
   The floating cards the live home shows today are four (profile.css: its coin, bottom-nav and notification cards are
   switched off — the last by him, 27 Nov): B's, and these three, which play here in turn — the Gold success state,
   the persuasion nudge, Lenskart's loader. Each from its start, for its own length (the loader, a 2.1 s loop, three
   times round), then the next fades in over it. Under each, the caption its card carries on the live home.
   This frame is not one of "the top four frames which are for projects", so it is not held grey and paused: it plays by
   itself, in its colours. Not a link. Under reduced motion it shows the first one, still.
   The fades — 250 ms out, 350 ms in — are Claude's pick, as he asked for the motion; his to change.
   p462 (he: "the text style of the last frame from the top left, the one that is now held by launch and campaigns …
   took the reference from pace … you need to take the font reference and everything from that and the separator also
   and apply it to the UI motion … frame, and the background of that will also be light"). So the sheet is set as the
   fourth print is: a separator near the foot from inset to inset, the name under it at the left in the title face, a
   small label on its last line at the right — at the sizes those come to on the wall (this frame is 1,164 px of the
   master wide, that one 990, so the units here are smaller numbers). The ground is the first print's light grey, the
   ink dark. The label at the right is the caption of the animation that is playing, which p460 had centred under it:
   the same words, moved into the place that format gives "some text on the right". */
/* p467 (he: "there was a project … that we did for Lottie when we sent them our show reel. Almost all of the micro
   interactions we've added background screens to them … I'm thinking of showing these assets within their own screens
   … with a gradient overlay, so the screen is merging and fading out. It will look like that for the titles and heading
   of that specific Frame", with the Drive folder he sent LottieFiles). So each of the three is now shown in the screen
   it lives in, from his own recordings in that folder (Lenskart: "Gold membership cart.mov", "B ai Nudge.mov",
   "lenskart loader.mp4"): the cart with the Gold card, the listing with B's nudge over it, the wait between the listing
   and the product page with the loader. A recording is a whole phone screen; the frame is wide and small, so each is
   cut to a window around its animation at the frame's full width (780 × 524 of the recording's 780-wide screen:
   from 490 down for the cart, 1,160 for the listing, 640 for the loader), 720 px wide, 30 fps, 70 to 200 KB each
   (public/d4/motion). The screen fills the frame from its top and fades out over its lower third into the frame's
   ground, light or dark, before the separator. Each plays once through, then the next fades in; a clip is fetched when
   its turn is next. Under reduced motion: the first one's opening frame. The bare Lotties of p460 are no longer used
   here. */
/* p472 (he: the recordings "should be inside a phone, a phone that looks like the one that we have used in T20. So
   those phones zoomed in and of course merged with faded … with the … merging gradient. … even if the top part of the
   phone is visible, or the bottom part of the phone is visible, or the mid part of the phone is visible, based on what
   creative we are showing"). So each recording is on the screen of a drawn phone, made after the T20 clip's (measured
   off it: a thin grey metal rim 1.2% of the body's width, a black bezel 3.2%, the corner's radius 16%), 760 units wide
   of the sheet's 1,000 — about the size the T20 phone has on the wall, a little closer in. The phone is far taller than
   the frame (1,569 units for 673), so each turn shows the part of it where its animation is: the middle for the Gold
   card and for the loader — the phone runs out of the picture above and below — and the foot for B's nudge, with the
   phone's lower corners in view above the separator. Where the phone runs on past the picture it fades into the
   frame's ground: softly at the top, over the lower third at the foot (a mask on the turn, so it is the ground itself
   that shows, light or dark).
   The clips are cut to just the part of the screen each turn shows (public/d4/motion: 720 px wide, 71 to 235 KB). */
const PHONE = { w: 760, rim: 9, bezel: 24, r: 122, px: 1692 /* a recording's whole screen, at 780 px wide */ };
const PH_S = (PHONE.w - 2 * (PHONE.rim + PHONE.bezel)) / 780; /* units per recording pixel */
const PH_H = PHONE.px * PH_S + 2 * (PHONE.rim + PHONE.bezel);
/* `at`: where the animation's middle is on the recording's screen (px down, of 1,692) and where that goes in the frame
   (units down); `foot`: the phone's foot is in view, at this many units down, in place of `at`. `cut`: the clip's part
   of the screen — from this px down, this many px tall. */
type Turn = { id: string; cap: string; ms: number; label: string; part: 'mid' | 'foot'; at?: [number, number]; foot?: number; cut: [number, number] };
const TURNS: Turn[] = [
  { id: 'gold', cap: 'Success state', ms: 11030, part: 'mid', at: [710, 300], cut: [356, 790], label: "The Gold membership card in the cart: the offer turns into 'benefits unlocked' in a burst of gold confetti" },
  { id: 'nudge', cap: 'Persuasion nudges', ms: 7770, part: 'foot', foot: 612, cut: [1024, 668], label: "A product listing: B's nudge opens over a product — 'Ask B about these frames!' — and folds away" },
  { id: 'loader', cap: 'Brand loader', ms: 8330, part: 'mid', at: [845, 300], cut: [492, 790], label: "Between the listing and a product's page: Lenskart's infinity-glasses loader" },
];
const edge = PHONE.rim + PHONE.bezel;
const phoneTop = (m: Turn) => m.foot != null ? m.foot - PH_H : m.at![1] - m.at![0] * PH_S - edge; /* the body's top, units down the sheet */
function PrintMotion() {
  const still = typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [i, setI] = useState(0);
  const vids = useRef<(HTMLVideoElement | null)[]>([]);
  useEffect(() => {
    if (still) return;
    const v = vids.current[i]; if (!v) return;
    const next = () => setI(n => (n + 1) % TURNS.length);
    try { v.currentTime = 0; } catch { /* not loaded yet: it starts at its start anyway */ }
    v.play().catch(() => {});
    v.addEventListener('ended', next);
    const late = setTimeout(next, TURNS[i].ms + 4000); /* if a clip never comes, the round still goes on */
    const on = vids.current[(i + 1) % TURNS.length]; if (on) on.preload = 'auto'; /* the next one, fetched while this one plays */
    return () => { v.removeEventListener('ended', next); clearTimeout(late); v.pause(); };
  }, [i, still]);
  return <>
    <div className="pr-reel" style={{ height: `calc(${u(673)} + 8px)` }}>
      {TURNS.map((m, k) => (
        <div key={m.id} className={`pr-turn ${m.part}${k === i ? ' on' : ''}`} aria-hidden={k !== i}>
          {/* the reel starts 8 px up and left of the sheet (on under the bezel), so the phone's place has that added */}
          <div className="pr-phone" style={{ left: `calc(${u((1000 - PHONE.w) / 2)} + 8px)`, top: `calc(${u(phoneTop(m))} + 8px)`, width: u(PHONE.w), height: u(PH_H), borderRadius: u(PHONE.r), padding: u(PHONE.rim) }}>
            <div className="pr-phone-in" style={{ borderRadius: u(PHONE.r - PHONE.rim), padding: u(PHONE.bezel) }}>
              <div className="pr-phone-scr" style={{ borderRadius: u(PHONE.r - edge) }}>
                <video ref={e => { vids.current[k] = e; }} src={`/d4/motion/${m.id}.mp4`} poster={`/d4/motion/${m.id}.webp`} muted playsInline preload="none" aria-label={m.label}
                  style={m.part === 'foot' ? { bottom: 0, height: u(m.cut[1] * PH_S) } : { top: u(m.cut[0] * PH_S), height: u(m.cut[1] * PH_S) }} />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
    <i className="pr-rule in" style={{ top: u(673), height: u(2), left: u(55), right: u(55) }} />
    <span className="pr-row last" style={{ left: u(55), right: u(55), top: u(699) }}>
      <span className="pr-title" style={{ fontSize: u(71) }}>UI Motion</span>
      <span key={i} className="pr-label r pr-cap" style={{ fontSize: u(36) }}>{TURNS[i].cap}</span>
    </span>
  </>;
}

type PrintDef = { project?: string; name?: string /* the name the print carries, where it is not the project's title on 04 */; tone: 'paper' | 'ink' | 'scene' | 'photo'; draw: (on: boolean) => ReactNode };
const PRINTS: Record<string, PrintDef> = {
  intro: { project: 'lenskart-b', tone: 'paper', draw: on => <PrintB on={on} /> },
  vela: { project: 'magic-scale', tone: 'photo', draw: on => <PrintMagic on={on} /> },
  spinny: { project: 'fintech-motion', tone: 'scene', draw: on => <PrintLoans on={on} /> },
  pace: { project: 'launches', name: 'Landing pages', tone: 'ink', draw: on => <PrintLaunches on={on} /> },
  motion: { tone: 'paper', draw: () => <PrintMotion /> }, /* no project: it plays by itself and opens nothing */
};
export const hasPrint = (slot?: string) => !!slot && slot in PRINTS;

/* the box is the package's art layer's (bled under the bezel); the sheet inside it is the frame's opening */
export function Print({ slot, box, dark }: { slot: string; box: { x: number; y: number; w: number; h: number }; dark?: boolean /* its dark ground and light ink, where it has the two on test */ }) {
  const d = PRINTS[slot], r = SLOTS[slot], p = d.project ? P[d.project] : null;
  const [over, setOver] = useState(false), [key, setKey] = useState(false); /* the mouse over it; the keyboard on it */
  const on = over || key;
  const sheet = (
    <span className="nd-sheet" style={{ left: r[0] - box.x, top: r[1] - box.y, width: r[2], height: r[3], '--u': `${r[2] / 1000}px` } as CSSProperties}>
      {d.draw(on)}
    </span>
  );
  if (!p) return <div className={`nd-print ${dark ? 'ink' : d.tone} plain`} data-slot={slot} style={{ left: box.x, top: box.y, width: box.w, height: box.h, ...(dark && DARK_GROUNDS[slot] ? { backgroundImage: `url(${DARK_GROUNDS[slot]})`, backgroundSize: '100% 100%' } : {}) }}>{sheet}</div>;
  return (
    <Link className={`nd-print ${d.tone}${on ? ' on' : ''}`} data-slot={slot}
      onPointerEnter={e => { if (e.pointerType === 'mouse') setOver(true); }} onPointerLeave={() => setOver(false)}
      onFocus={e => setKey(e.currentTarget.matches(':focus-visible'))} onBlur={() => setKey(false)} to={`/lab/04-profile/projects/${p.id}`} aria-label={`${d.name ?? p.title} — ${p.client}. Open the project`}
      style={{ left: box.x, top: box.y, width: box.w, height: box.h, ...(GROUNDS[slot] ? { backgroundImage: `url(${GROUNDS[slot]})` } : {}) }}>
      {sheet}
    </Link>
  );
}
