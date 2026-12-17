import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BCell, type BState } from './BMachine';
import { Arrow04 } from './Arrow04';
import { MAIL, SOCIAL } from './social';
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

export const CARD_IDS = ['p1', 'p2', 'p3', 's1', 's2', 's3', 'm1', 'm2', 'm3'] as const;
export type CardId = (typeof CARD_IDS)[number];

function Numbers() {
  return (
    <div className="dc4 dc-num">
      <span className="dc-k">In numbers</span>
      <dl>
        <div><dt>[X]</dt><dd>years in design</dd></div>
        <div><dt>4</dt><dd>companies</dd></div>
        <div><dt>1</dt><dd>patent pending</dd></div>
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
      <span className="dc-k"><svg viewBox={lf.box} aria-hidden="true"><path d={lf.path} fill="currentColor" /></svg>LottieFiles</span>
      <a className="dc-go" href={SQUAD_URL} target="_blank" rel="noreferrer" aria-label="The Lottie Squad on LottieFiles"><Arrow04 out /></a>
      <b className="dc-t">Lottie Squad member</b>
      <dl className="dc-foot">
        <div><dt>[N]</dt><dd>published Lotties</dd></div>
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
      <span className="dc-k"><i className="dc-dot" />Available</span>
      <b className="dc-t">Open to product design roles</b>
      <span className="dc-m">Delhi NCR · Remote</span>
      <span className="dc-foot"><span className="dc-m">{t} in Delhi</span><a className="dc-go" href={MAIL} aria-label="Email Nitish"><Arrow04 out /></a></span>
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

function Post() {
  const li = SOCIAL[0];
  return (
    <div className="dc4 dc-post">
      <span className="dc-k"><svg viewBox={li.box} aria-hidden="true"><path d={li.path} fill="currentColor" /></svg>Latest post</span>
      <b className="dc-t">[The title of your latest LinkedIn post goes here]</b>
      <span className="dc-foot"><span className="dc-m">[date]</span><a className="dc-go" href={li.href} target="_blank" rel="noreferrer" aria-label="Open LinkedIn"><Arrow04 out /></a></span>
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
  p1: { kind: 'Proof', name: 'In numbers', note: 'Three figures about you. [X] is yours to give; 4 companies and the patent are already on the site.', el: Numbers },
  p2: { kind: 'Proof', name: 'Recognition', note: 'Three things other people have said or granted. All three are already on the site.', el: Recognition },
  p3: { kind: 'Proof', name: 'Lottie Squad', note: 'You as a Lottie Squad member, your published Lotties and the Coin Rig plugin. [N] is the count of your public Lotties, yours to give.', el: Squad },
  s1: { kind: 'Status', name: 'Availability', note: 'Whether you are open to roles, where, and the live time in Delhi. The arrow opens an email to you.', el: Available },
  s2: { kind: 'Status', name: 'Now building', note: 'The one thing you are on right now, with its clip playing. Dew has no page yet, so it opens nothing.', el: Now },
  s3: { kind: 'Status', name: 'Latest post', note: 'Your newest LinkedIn post. The title and date are stand-ins; they would be typed in by hand each time.', el: Post },
  m1: { kind: 'Motion', name: 'Spec sheet', note: 'A live animation with what it weighs. The figures are read off the Listening file itself.', el: Spec },
  m2: { kind: 'Motion', name: 'State machine', note: 'The B walks through its states and the current one lights up. Cross-fade is the rig\'s 250 ms.', el: Machine },
  m3: { kind: 'Motion', name: 'Easing curve', note: 'The curve and time of the B\'s sheet transition, with a pill moving on that exact curve.', el: Curve },
};

export function DataCard({ id }: { id: CardId }) { const C = CARDS[id].el; return <C />; }

export default function Cards04() {
  const [light, setLight] = useState(() => { try { return localStorage.getItem('imakeuimove-theme') === 'light'; } catch { return false; } });
  const kinds = ['Proof', 'Status', 'Motion'];
  return (
    <div className={`it04 open4 ios edgelit cg4${light ? ' light' : ''}`}>
      <div className="cg4-frame">
        <header className="cg4-head">
          <div><h1 className="h2-4">Data card: examples</h1><p>One card in place of the two square tiles, at their combined size. Square brackets mark figures only you have.</p></div>
          <button type="button" className="cg4-theme" onClick={() => setLight(v => !v)}>{light ? 'Dark' : 'Light'}</button>
        </header>
        {kinds.map(k => (
          <section key={k} className="cg4-sec">
            <h2 className="h2-4">{k}</h2>
            <div className="cg4-grid">
              {CARD_IDS.filter(id => CARDS[id].kind === k).map(id => (
                <figure key={id}>
                  <DataCard id={id} />
                  <figcaption><b>{id.toUpperCase()} · {CARDS[id].name}</b><span>{CARDS[id].note}</span><Link to={`/lab/04-profile?test=on&card=${id}`}>See it on the home page<Arrow04 /></Link></figcaption>
                </figure>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
