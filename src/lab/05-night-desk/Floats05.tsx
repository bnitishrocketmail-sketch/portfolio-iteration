import type { CSSProperties } from 'react';
import { Lottie } from '../../components/micro/Lottie';
import { LOTTIES, STILL, GOLD_RECT, dropLoaderText, LOADER_VIEWBOX, NOTIF_VIEWBOX } from '../../lib/lotties';

/* His micro-interaction cards, floating in the room (30 Dec, Nitish, with the lower-left frame hidden: "let's try
   bringing in the floating cards of micro interactions rather than putting them in the frame here from our portfolio").
   On test, his word being "try".

   These are the live home's floating cards (04: the cards round his photo), the same three that p460 had put in the
   frame — the Gold success state, the persuasion nudge, the Lenskart loader; B's is left out here as it was there, since
   B has its own print above — built as 04 builds them: a glass card, the Lottie playing in it, its name under it at the
   left in the card's own caption face (Outfit semi-bold), each card bobbing slowly on its own time. The Lotties are the
   bare ones from his LottieFiles links, not the screen recordings the frame ended with: that is what the home's cards
   are. Sizes follow 04's proportions (the Gold card and the nudge one width, the loader about a third of it; padding,
   gap, caption and corner in the same ratios to that width).

   Where: on the bare wall. Two at the left, where the frame hung — the Gold card upper left, the nudge lower and to the
   right of it — and the loader alone at the right, over the phone, so the wall is weighted on both sides of him.
   Claude's placing; his to move (`CARDS`: x, y in the master's pixels).

   How they sit in the room: in a depth box of their own between the desk and him (Iteration05: `float`), so in the
   parallax they move against the pointer more than the desk and less than he does, clear of the wall behind them — which
   is what makes them float. The glass is a faint light pane with the 04 cards' one line round it; 04's blur of what is
   behind the glass is left off (nothing is behind these but the dark wall, and that blur is the costly part).
   The Lotties play at once, as on the home. Under reduced motion each holds its still frame and nothing bobs.

   p481 (he, having seen the three: "Cards do definitely work better than the frame"; "We can bring the bottom nav, the
   notification card, and the coin plugin floating card"): the home's other three cards join them, each built as 04
   builds it — Micro interactions (the bottom navigation's tabs; the file paints its own ground, so its corners are
   rounded), Notification states (the loan-closed notification, cut to its box), and the
   Vector 3D plugin's coin (centred over its name, drawn 1.8 times its box as on the home). On the live home these three
   are switched off; here all six show.

   p484, where they sit (he: "The horizontal containers of notifications … should be aligned on the left side, and the
   flip coin … the plugin floating card, put it on the right near loader because that matches its size ratio as well.
   And since … success state is little to the left and persuasion is little to the right, both on the left side only. So
   the third one could also go below persuasion nudges, but a little towards the left, and the spacing between them
   vertically should be aligned properly"). The four wide cards are at the left of the monitor in two columns 96 px
   apart, stepping down left, right, left, right — Success state, Persuasion nudges, Notification states, Micro
   interactions — each one's top level with the foot of the one before (their heights: 314, 311, 319, 270). The two small
   ones are at the right of the monitor, set the same way and mirrored: the coin outer and upper, its top level with
   Success state's, the loader inner and lower, starting where the coin ends (the coin is 432 × 377, the loader
   353 × 239). The inner column of each side is 110 px from the monitor. If a card's height changes, the `y`s below
   have to be worked out again. */
const W = 620; /* the Gold card's and the nudge's width, in the master's pixels (about 150 px on a 1440-wide window; on the home they are about 190) */
const CARDS = [
  { id: 'gold', x: 290, y: 1552, dur: '6.1s', dl: '-3.8s' },
  { id: 'pers', x: 1110, y: 1866, dur: '6.6s', dl: '-.9s' },
  { id: 'notif', x: 290, y: 2177, dur: '6.3s', dl: '-2.9s' },
  { id: 'micro', x: 1110, y: 2496, dur: '6.4s', dl: '-2.4s' },
  { id: 'coin', x: 4525, y: 1552, dur: '7s', dl: '-3.3s' },
  { id: 'loader', x: 4076, y: 1929, dur: '5.8s', dl: '-1.7s' },
] as const;

export function Floats() {
  const cw = W / GOLD_RECT.w; /* the Gold Lottie's whole square canvas, of which the card is a band: laid with negative margins so the glass is padded to the card and the confetti flies past it (04's way) */
  return <>
    {CARDS.map(c => (
      <div key={c.id} className={`nd-float-card f-${c.id}`} style={{ left: c.x, top: c.y, '--dur': c.dur, '--dl': c.dl } as CSSProperties}>
        <div className="fc-in">
          {c.id === 'gold' && <><div className="fc-box" style={{ width: cw, height: cw, margin: `${-GOLD_RECT.y * cw}px ${-(1 - GOLD_RECT.x - GOLD_RECT.w) * cw}px ${-(1 - GOLD_RECT.y - GOLD_RECT.h) * cw}px ${-GOLD_RECT.x * cw}px` }}>
            <Lottie className="fc-l" src={LOTTIES.gold} still={STILL.gold} playing label="A Gold membership card arriving in a burst of gold confetti" /></div><span className="fc-cap">Success state</span></>}
          {c.id === 'pers' && <><div className="fc-box" style={{ width: W, height: W * 80 / 360 }}><Lottie className="fc-l" src={LOTTIES.persuasion} still={STILL.persuasion} effects playing label="The persuasion animation" /></div><span className="fc-cap">Persuasion nudges</span></>}
          {c.id === 'micro' && <><div className="fc-box" style={{ width: W, height: W * 300 / 1920 }}><Lottie className="fc-l" src={LOTTIES.micro} still={STILL.micro} playing label="A bottom navigation bar's tabs animating in turn" /></div><span className="fc-cap">Micro interactions</span></>}
          {c.id === 'notif' && <><div className="fc-box" style={{ width: W, height: W * 120 / 340, marginTop: -W * 40 / 340 }}><Lottie className="fc-l" src={LOTTIES.notif} viewBox={NOTIF_VIEWBOX} still={STILL.notif} playing label="A loan-closed notification: a coin flips into a progress bar that fills and becomes a Download NOC button" /></div><span className="fc-cap">Notification states</span></>}
          {c.id === 'coin' && <><div className="fc-box" style={{ width: W * 5.6 / 17, height: W * 5.6 / 17 }}><Lottie className="fc-l" src={LOTTIES.coin} still={STILL.coin} playing label="A rupee coin turning, made with the Vector 3D plugin" /></div><span className="fc-cap">Vector 3D plugin</span></>}
          {c.id === 'loader' && <><div className="fc-box" style={{ width: W * 5.4 / 17, height: W * 5.4 / 17 * 34 / 72 }}><Lottie className="fc-l" src={LOTTIES.loader} drop={dropLoaderText} viewBox={LOADER_VIEWBOX} still={STILL.loader} playing label="Lenskart's infinity-glasses loader" /></div><span className="fc-cap">Brand loader</span></>}
        </div>
      </div>
    ))}
  </>;
}
