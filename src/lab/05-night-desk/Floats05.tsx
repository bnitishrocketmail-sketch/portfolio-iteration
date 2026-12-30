import type { CSSProperties } from 'react';
import { Lottie } from '../../components/micro/Lottie';
import { LOTTIES, STILL, GOLD_RECT, dropLoaderText, LOADER_VIEWBOX } from '../../lib/lotties';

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
   Three Lotties play at once, as on the home. Under reduced motion each holds its still frame and nothing bobs. */
const W = 620; /* the Gold card's and the nudge's width, in the master's pixels (about 150 px on a 1440-wide window; on the home they are about 190) */
const CARDS = [
  { id: 'gold', x: 470, y: 1640, dur: '6.1s', dl: '-3.8s' },
  { id: 'pers', x: 880, y: 2170, dur: '6.6s', dl: '-.9s' },
  { id: 'loader', x: 4170, y: 1950, dur: '5.8s', dl: '-1.7s' },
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
          {c.id === 'loader' && <><div className="fc-box" style={{ width: W * 5.4 / 17, height: W * 5.4 / 17 * 34 / 72 }}><Lottie className="fc-l" src={LOTTIES.loader} drop={dropLoaderText} viewBox={LOADER_VIEWBOX} still={STILL.loader} playing label="Lenskart's infinity-glasses loader" /></div><span className="fc-cap">Brand loader</span></>}
        </div>
      </div>
    ))}
  </>;
}
