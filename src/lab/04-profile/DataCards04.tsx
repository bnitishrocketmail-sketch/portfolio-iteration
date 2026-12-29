import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { BCell, type BState } from './BMachine';
import { Arrow04 } from './Arrow04';
import { MAIL, SOCIAL } from './social';
import { LINKS } from '../../lib/data';
import StackWidget04, { STACK_MOVE_MS, STACK_SHRINK, STACK_TRACK } from './StackWidget04';
import { HomeTiles } from './Iteration04';
import './profile.css';
import './case.css';
import './datacards.css';

/* Examples of a data card for the home (17 Dec, Nitish: "What kind of data on a card I can show on my portfolio
   homepage?" … "Leave the personal one. Can you show me examples of the remaining three? And this will go on place of
   the two square cards … instead of two square cards, it will be one rectangular card, including the width of both …
   show me first a few examples of all three, and then we'll decide what to go ahead with"). Nine cards in three kinds (P3 added the same day) —
   proof, status, motion — each the size of the two tiles and their gap (277 × 131 at 1440; 339 × 160 on a 390 phone),
   in the system's own container, type and rim. Shown together on /lab/04-cards, and one at a time in the tiles' place
   on the test home (?test=on&card=p1 … m3). Nothing here is on the live home.

   What is real and what is a stand-in: the B's figures are read off its files (listening.json: 8 KB, 60 fps, a 6 s
   loop); the sheet's 420 ms and cubic-bezier(.2,.8,.2,1) are the rig's own; the state cross-fade is the rig's 250 ms;
   "patent pending", the Lottie squad and Humans of Blinkit are on the site already. Anything in [square brackets] is a
   figure or a title only he has — not invented here. The motion in these is his own animations and his own values; the
   only timings picked here are the rests between loops (the state card's 2.6 s a state, the curve's 1.9 s cycle). */

/* One skeleton for the four cards of the multi-purpose card (17 Dec, Nitish: "At a few places, padding and spacing is
   inconsistent in the card. The layouting specifically with the CTA button. So analyze and fix it"). What was uneven,
   measured: the round button sat top right on two cards and bottom right on the other two, so it jumped corner as the
   card turned; where it sat in the foot, the foot's text was centred on it and so stood 31 px off the bottom while the
   other cards' last line stood 22; under it on the numbers card the "16" had 3 px of air; the Lottie Squad's headline
   was a size larger than the other cards' titles and alone had a rule under it; and the label-to-title gap was three
   different values. Now every card is: a head row — its label at the left, its button at the right, both starting on
   the inset, the row as tall as the button; the body one fixed gap under that row; the last line's baseline on the
   inset at the foot. Same button place, same title size, same gaps, card after card */
export const CARD_IDS = ['p1', 'p2', 'p3', 's1', 's2', 's3', 'm1', 'm2', 'm3'] as const;
export type CardId = (typeof CARD_IDS)[number];

/* 17 Dec, his figures: "7 years is fine"; four companies; and not the patent ("it is not my patent, it was Lenskart's …
   this could be replaced with something else") — the third is picked here from what the site already shows: the three
   AI assistants he has designed, B for Lenskart and his own Dew and Vela. His to swap. He swapped it the same day
   ("this should be number of projects delivered … this year … seven projects plus the ones that are already there in
   the portfolio"): 7 + the nine on the site (five case studies, four Lab pieces) = 16. Said to him: four of the case
   studies carry 2025 on their cards, and two Lab pieces may be among his seven — the count is his to confirm.
   29 Dec (Nitish: "drop 'in 2026' and say '16 projects' … four of the case studies are dated 2025, so the year is the part
   someone could question"): the label is "projects"; 16 stays, his 7 plus the nine on the site */
function Numbers() {
  return (
    <div className="dc4 dc-num">
      <span className="dc-head"><span className="dc-k">In numbers</span><a className="dc-go" href={LINKS.cv} target="_blank" rel="noopener" aria-label="View CV (a PDF, opens in a new tab)"><Arrow04 out /></a></span>
      <dl>
        <div><dt>7</dt><dd>years in design</dd></div>
        <div><dt>4</dt><dd>companies</dd></div>
        <div><dt>16</dt><dd>projects</dd></div>
      </dl>
    </div>
  );
}

function Recognition() {
  return (
    <ul className="dc4 dc-rec">
      <li><b>Patent pending</b><i>Magic Scale · Lenskart</i></li>
      <li><b>Lottie squad</b><i>LottieFiles</i></li>
      <li><b>My journey</b><i>Humans of Blinkit</i></li>
    </ul>
  );
}

/* P3 (17 Dec, Nitish: "one variant of this card about being a Lottie squad member, and the info about published lotties,
   lottie creator plugin … I am giving you the screenshot of the page where I am featured … just for a reference"). The
   headline is the membership; under a hairline, the two things he has put out there. Checked against the web the same
   day: lottiefiles.com/community lists him among the Lottie Squad (India; LinkedIn), and the Coin Rig's listing on
   LottieFiles' Creator extensions reads "version 1.0.0 — first release". How many Lotties he has published is not
   something found there (the site's own LottieFiles link is still a placeholder), so it is [N] until he gives it.
   The arrow opens the Squad page; "Coin Rig" opens its listing. LottieFiles' mark is the one the social links use, in
   the card's ink — no brand colour is added */
const SQUAD_URL = 'https://lottiefiles.com/community', RIG_URL = 'https://extensions.lottiefiles.com/plugin/nitish/coin-rig';
function Squad() {
  const lf = SOCIAL[2];
  return (
    <div className="dc4 dc-sq">
      <span className="dc-head"><span className="dc-k"><svg viewBox={lf.box} aria-hidden="true"><path d={lf.path} fill="currentColor" /></svg>LottieFiles</span><a className="dc-go" href={SQUAD_URL} target="_blank" rel="noreferrer" aria-label="The Lottie Squad on LottieFiles"><Arrow04 out /></a></span>
      <b className="dc-t">Lottie Squad member</b>
      <dl className="dc-foot">
        <div><dt>278</dt><dd>published Lotties</dd></div>
        <div><dt><a href={RIG_URL} target="_blank" rel="noreferrer">Coin Rig</a></dt><dd>Creator plugin · v1.0.0</dd></div>
      </dl>
    </div>
  );
}

const delhi = () => new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).format(new Date());
function Available() {
  const [t, setT] = useState(delhi);
  useEffect(() => { const i = window.setInterval(() => setT(delhi()), 20000); return () => clearInterval(i); }, []);
  return (
    <div className="dc4 dc-av">
      <span className="dc-head"><span className="dc-k"><i className="dc-dot" />Available</span><a className="dc-go" href={MAIL} aria-label="Email Nitish"><Arrow04 out /></a></span>
      <b className="dc-t">Open to product design roles</b>
      <span className="dc-m">Delhi NCR · Remote</span>
      <span className="dc-foot"><span className="dc-m">{t} in Delhi</span></span>
    </div>
  );
}

function Now() {
  return (
    <div className="dc4 dc-now">
      <video className="dc-thumb" src="/widget/dew.mp4" poster="/widget/dew.webp" muted playsInline loop autoPlay />
      <span className="dc-col">
        <span className="dc-k">Now building</span>
        <b className="dc-t">Dew</b>
        <span className="dc-m">A glass AI companion, in concept</span>
      </span>
    </div>
  );
}

/* his latest LinkedIn post, read off his own activity page on 17 Dec (he signed the app's browser in for it): its opening
   line in his words, the day it went up, its link. A post has no title, so the card shows the opening line and cuts it
   at two lines. Typed in here, not fetched: it changes when someone changes these three values */
const POST = {
  line: 'When you let someone scroll through an animation, every in-between frame can become a still.',
  date: '17 Dec 2026',
  href: 'https://www.linkedin.com/feed/update/urn:li:activity:7539288609955151872/',
};
function Post() {
  const li = SOCIAL[0];
  return (
    <div className="dc4 dc-post">
      <span className="dc-head"><span className="dc-k"><svg viewBox={li.box} aria-hidden="true"><path d={li.path} fill="currentColor" /></svg>Latest post</span><a className="dc-go" href={POST.href} target="_blank" rel="noreferrer" aria-label="Open the post on LinkedIn"><Arrow04 out /></a></span>
      <b className="dc-t">{POST.line}</b>
      <span className="dc-foot"><span className="dc-m">{POST.date}</span></span>
    </div>
  );
}

function Spec() {
  return (
    <div className="dc4 dc-spec">
      <span className="dc-b"><BCell state="listening" on /></span>
      <span className="dc-col">
        <span className="dc-k">B · Listening state</span>
        <dl>
          <div><dt>8 KB</dt><dd>file size</dd></div>
          <div><dt>60 fps</dt><dd>frame rate</dd></div>
          <div><dt>6 s</dt><dd>loop</dd></div>
          <div><dt>Vector</dt><dd>Lottie</dd></div>
        </dl>
      </span>
    </div>
  );
}

const FLOW: [BState, string][] = [['connecting', 'Connecting'], ['default', 'Default'], ['listening', 'Listening'], ['thinking', 'Thinking'], ['talking', 'Talking']];
function Machine() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setI(v => (v + 1) % FLOW.length), 2600);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="dc4 dc-sm">
      <span className="dc-b dc-bs">{FLOW.map(([s], k) => <span key={s} className={k === i ? 'on' : ''}><BCell state={s} on={k === i} /></span>)}</span>
      <span className="dc-col">
        <span className="dc-k">State machine · B</span>
        <span className="dc-chips">{FLOW.map(([s, n], k) => <i key={s} className={k === i ? 'on' : ''}>{n}</i>)}</span>
      </span>
    </div>
  );
}

function Curve() {
  /* cubic-bezier(.2,.8,.2,1) on a 100 × 100 graph, time across, progress up (y flipped) */
  return (
    <div className="dc4 dc-ease">
      <span className="dc-graph">
        <svg viewBox="0 0 100 100" aria-hidden="true"><path d="M0 100 C20 20 20 0 100 0" /></svg>
        <i className="dc-gx"><i className="dc-gy" /></i>
      </span>
      <span className="dc-col">
        <span className="dc-k">Sheet push-in · B</span>
        <b className="dc-t">420 ms</b>
        <span className="dc-m">cubic-bezier(.2, .8, .2, 1)</span>
        <span className="dc-track"><i /></span>
      </span>
    </div>
  );
}

const CARDS: Record<CardId, { kind: string; name: string; note: string; el: () => React.ReactNode }> = {
  p1: { kind: 'Proof', name: 'In numbers', note: '7 years, 4 companies, and 16 projects: your 7 plus the 9 on this site. The arrow opens your CV.', el: Numbers },
  p2: { kind: 'Proof', name: 'Recognition', note: 'Three things other people have said or granted. All three are already on the site.', el: Recognition },
  p3: { kind: 'Proof', name: 'Lottie Squad', note: 'You as a Lottie Squad member, your 278 published Lotties (your figure) and the Coin Rig plugin.', el: Squad },
  s1: { kind: 'Status', name: 'Availability', note: 'Whether you are open to roles, where, and the live time in Delhi. The arrow opens an email to you.', el: Available },
  s2: { kind: 'Status', name: 'Now building', note: 'The one thing you are on right now, with its clip playing. Dew has no page yet, so it opens nothing.', el: Now },
  s3: { kind: 'Status', name: 'Latest post', note: 'Your newest LinkedIn post: its opening line, date and link, read from your profile on 17 Dec. Updated by hand when you post again.', el: Post },
  m1: { kind: 'Motion', name: 'Spec sheet', note: 'A live animation with what it weighs. The figures are read off the Listening file itself.', el: Spec },
  m2: { kind: 'Motion', name: 'State machine', note: 'The B walks through its states and the current one lights up. Cross-fade is the rig\'s 250 ms.', el: Machine },
  m3: { kind: 'Motion', name: 'Easing curve', note: 'The curve and time of the B\'s sheet transition, with a pill moving on that exact curve.', el: Curve },
};

export function DataCard({ id }: { id: CardId }) { const C = CARDS[id].el; return <C />; }

/* The first card as a multi-purpose card (17 Dec, Nitish: "I'm planning to keep both the cards multi-purpose. The new
   one … will have first from the proof, in numbers … The other one should be the Lottie squad member card, and the
   third one … available and open to product design roles card, and one more should be the LinkedIn latest post … the
   transition of both the cards will happen at once … these dots will not be there in our new multi-purpose card").
   Four pages in that order, turned by the stack widget's clock (`tick` goes up each time that one turns by itself), so
   the two cards keep step — this one first, the widget a beat later ("one by one", the same day; at first in the same
   frame) — with the same motion (StackWidget04's STACK_* values): the pages travel upward, both a little smaller
   while they travel. No dots, no wheel: it only turns with the other. Under the pointer it asks the other to wait (onHover),
   so a link on it holds still. A page out of view is inert */
const STACK_IDS: CardId[] = ['p1', 'p3', 's1', 's3'];
const modn = (a: number, n: number) => ((a % n) + n) % n;
export function DataStack({ tick, onHover }: { tick: number; onHover?: (h: boolean) => void }) {
  const reduce = !!useReducedMotion();
  const abs = tick;                                /* the page is the clock's count itself, so it changes in the very commit the widget's does */
  const [moving, setMoving] = useState(false);
  const first = useRef(true), tMove = useRef(0);
  useLayoutEffect(() => {                          /* before that commit paints, so the pages shrink from the same frame too */
    if (first.current) { first.current = false; return; }
    if (!reduce) { setMoving(true); window.clearTimeout(tMove.current); tMove.current = window.setTimeout(() => setMoving(false), STACK_MOVE_MS); }
  }, [tick]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { window.clearTimeout(tMove.current); onHover?.(false); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section className="dcs4" aria-roledescription="carousel" aria-label="A few facts, one at a time"
      onPointerEnter={e => { if (e.pointerType === 'mouse') onHover?.(true); }} onPointerLeave={() => onHover?.(false)}>
      <motion.div className="sw4-track" initial={false} animate={{ y: `${-abs * 100}%` }} transition={reduce ? { duration: 0 } : STACK_TRACK}>
        {[abs - 1, abs, abs + 1].map(k => (
          <motion.div key={k} className="sw4-page" style={{ top: `${k * 100}%` }} aria-hidden={k !== abs} inert={k !== abs} initial={false}
            animate={{ scale: moving ? .9 : 1 }} transition={STACK_SHRINK}>
            <DataCard id={STACK_IDS[modn(k, STACK_IDS.length)]} />
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
function StackDemo() { /* on the variants page there is no widget to keep its clock: a turn every six seconds */
  const [tick, setTick] = useState(0), [hold, setHold] = useState(false);
  useEffect(() => { if (hold) return; const t = window.setInterval(() => setTick(v => v + 1), 6000); return () => clearInterval(t); }, [hold]);
  return <DataStack tick={tick} onHover={setHold} />;
}

/* One page for every variant of both cards (17 Dec, Nitish: "Show me all the variants that we have created for both the
   cards at one place"). Card 1 is the slot of the two square tiles: the tiles as they are on the test home, then the
   nine data cards by kind. Card 2 is the multi-purpose card (the stack widget): each of its pages held still in a
   box of its own, at the widget's size, and the widget once more running as it does on the home. */
const SLIDES: [string, string][] = [
  ['Photo', 'One of your photos with its caption, a different one each time round. This is the old Off duty card\'s content.'],
  ['Dew', 'A six-second clip of Dew from its prototype.'],
  ['Vela', 'A six-second clip of Vela from its prototype.'],
];
export default function Cards04() {
  const [light, setLight] = useState(() => { try { return localStorage.getItem('imakeuimove-theme') === 'light'; } catch { return false; } });
  const nav = useNavigate();
  const open = (lab: string) => nav(`/lab/04-profile/lab/${lab}`);
  const kinds = ['Proof', 'Status', 'Motion'];
  return (
    <div className={`it04 open4 ios edgelit cg4${light ? ' light' : ''}`}>
      <div className="cg4-frame">
        <header className="cg4-head">
          <div><h1 className="h2-4">Home cards: all variants</h1><p>Both cards from the test version in one place, each at its real size. Square brackets mark figures only you have.</p></div>
          <button type="button" className="cg4-theme" onClick={() => setLight(v => !v)}>{light ? 'Dark' : 'Light'}</button>
        </header>

        <section className="cg4-sec">
          <h2 className="h2-4">Card 1: in place of the two square tiles</h2>
          <h3 className="cg4-kind">On the test link now</h3>
          <div className="cg4-grid">
            <figure><StackDemo /><figcaption><b>C · Multi-purpose (now on the test link)</b><span>Four pages: In numbers, Lottie Squad, Availability, Latest post. No dots; on the home it turns together with card 2.</span><Link to="/lab/04-profile?test=on&card=stack">See it on the home page<Arrow04 /></Link></figcaption></figure>
            <figure><HomeTiles /><figcaption><b>T · The two tiles (before)</b><span>Tools on the left, companies on the right.</span><Link to="/lab/04-profile?test=on&card=tiles">See them on the home page<Arrow04 /></Link></figcaption></figure>
          </div>
          {kinds.map(k => (
            <div key={k}>
              <h3 className="cg4-kind">{k}</h3>
              <div className="cg4-grid">
                {CARD_IDS.filter(id => CARDS[id].kind === k).map(id => (
                  <figure key={id}>
                    <DataCard id={id} />
                    <figcaption><b>{id.toUpperCase()} · {CARDS[id].name}</b><span>{CARDS[id].note}</span><Link to={`/lab/04-profile?test=on&card=${id}`}>See it on the home page<Arrow04 /></Link></figcaption>
                  </figure>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="cg4-sec">
          <h2 className="h2-4">Card 2: the multi-purpose card</h2>
          <h3 className="cg4-kind">Its three slides, each held still</h3>
          <div className="cg4-grid">
            {SLIDES.map(([n, note], i) => (
              <figure key={n}><StackWidget04 onOpen={open} pin={i} /><figcaption><b>W{i + 1} · {n}</b><span>{note}</span></figcaption></figure>
            ))}
          </div>
          <h3 className="cg4-kind">As it runs on the home page</h3>
          <div className="cg4-grid">
            <figure><StackWidget04 onOpen={open} /><figcaption><b>W · All three, turning</b><span>A new slide every five to six seconds; the dots on the right jump to one. It waits while the pointer is on it.</span><Link to="/lab/04-profile?test=on">See it on the home page<Arrow04 /></Link></figcaption></figure>
          </div>
        </section>
      </div>
    </div>
  );
}
