import type { Case, Media } from './types';

const A = '/cases/meal-box'; /* public/cases/meal-box: the reel he gave (2 Jan 2027, IMG_1833.mp4 — reel.mp4, the Lab card's) cut into its parts: his
   hand scrolling the page on his phone (hand), the toy's and the drink's turns in Lottie Creator cropped to the drawing (turn-toy, turn-drink), and
   three moments of the page recorded on its own, cropped to the page (build, sides, box: 444 × 950). Each has its first frame as its poster */
const scr = (id: string, label: string, cap: string): Media => ({ k: 'media', shape: 'phone', ratio: '444 / 950', label, cap, src: `${A}/${id}.mp4`, poster: `${A}/${id}-poster.webp` });
const turn = (id: string, label: string, cap: string): Media => ({ k: 'media', shape: 'image', ratio: '1 / 1', label, cap, src: `${A}/${id}.mp4`, poster: `${A}/${id}-poster.webp` });

/* Meal Box (p524; Nitish, 2 Jan 2027: "we will add um, our McDonald's scroll interaction project in labs … We will use this as a thumbnail on labs
   page, and you can figure out how to uh, use this as a thumbnail in inside the project page as well"). His scroll page for McDonald's, "What's in
   the Meal Box?". The reel is the page's pictures: three moments of it at the top, his hand scrolling it beside how the scroll behaves, the two
   turns he recorded in Lottie Creator beside how the turns are made. Every line is something he decided while building it (memory: the project's
   file) — the wording is Claude's, in his plain register, his to change. It names McDonald's as the brand and says nothing about a client, which
   he has not settled; the toy is "the toy". The live page itself is not embedded: it is not published */
export const mealBox: Case = {
  id: 'meal-box',
  title: 'Meal Box',
  sub: 'A meal that stacks, turns and packs itself as you scroll.',
  chips: ['Scroll interaction', 'Faux 3D', 'Lottie'],
  clientAs: 'Brand', /* not "Client": whether this is client work is his to say */
  facts: [
    { k: 'Role', v: 'Design & build' },
    { k: 'Project type', v: 'Scroll-based interactive page' },
    { k: 'Focus', v: 'Scroll interaction, faux 3D, Lottie' },
  ],
  hero: { k: 'phones', of: [
    scr('build', 'The page opens on the McAloo Tikki with its layers apart, and they stack as the scroll starts', 'The burger stacks'),
    scr('sides', 'The fries, the toy, the drink and the Pizza McPuff fly in, each turning, over the open box', 'The sides fly in'),
    scr('box', 'Everything sits in the box, the box closes, and the page ends on All in one box', 'The box closes'),
  ] },
  sections: [
    {
      id: 'idea', title: 'What’s in the Meal Box?',
      blocks: [
        { k: 'p', t: ['A scroll-based interactive page for McDonald’s. ', { b: 'Scrolling moves the story' }, ': the McAloo Tikki stacks layer by layer, the fries, the soft drink, the Pizza McPuff, the brownie sundae and the toy fly in, everything lands in the open box, and the box closes. ', { b: 'Scrolling back plays it in reverse' }, '.'] },
      ],
    },
    {
      id: 'scroll', title: 'One continuous move',
      blocks: [
        { k: 'shot', p: [
          ['The scroll position is the timeline, so the page moves as far and as fast as the finger does. The rule I held it to is ', { b: 'continuity' }, ': nothing waits, and the frame is never empty.'],
        ], ul: [
          ['The burger’s layers start lowering together and ', { b: 'land one by one' }, ', the top bun last'],
          ['The next item ', { b: 'enters before the last one settles' }],
          ['No item stops on the way: each goes from its entry straight into the box'],
          ['The box is already open when the scroll reaches it, and ', { b: 'closes with the scroll' }],
          ['The background builds with the story: the sky first, then the city and the Metro, then the red ground that arrives with the box'],
        ], m: { k: 'media', shape: 'phone', ratio: '9 / 16', label: 'His hand scrolling the page on his phone, forwards to the closed box and back', cap: 'Scrolling it on a phone', src: `${A}/hand.mp4`, poster: `${A}/hand-poster.webp` } },
      ],
    },
    {
      id: 'turns', title: 'Flat drawings that turn',
      blocks: [
        { k: 'p', t: ['Every item is a flat vector illustration. Each turn looks like 3D, but it is ', { b: 'vector morphing only, the shading included' }, ': faux 3D, with no 3D model behind it.'] },
        { k: 'ul', items: [
          ['The fries, the drink, the sundae and the toy make a ', { b: 'full turn' }, '; the Pizza McPuff is a wider object, so it turns only partway'],
          ['They turn ', { b: 'side to side' }, ', never top to bottom: the fries would fall out'],
          ['A turn is ', { b: 'already running when its item enters' }, ', keeps one speed, and finishes just before the item lands in the box'],
          ['The burger turns slowly from the start, as a whole'],
        ] },
        { k: 'row', of: [
          turn('turn-toy', 'The toy turning a full circle, a flat drawing morphing from one side to the next', 'The toy’s turn, as a looping Lottie'),
          turn('turn-drink', 'The soft drink turning, its straw and logo going round with it', 'The soft drink’s turn, as a looping Lottie'),
        ] },
        { k: 'p', t: ['On the page the turns run on the scroll. The toy’s and the soft drink’s turns are also made as ', { b: 'looping Lotties' }, ' in Lottie Creator, as here.'] },
      ],
    },
  ],
};
