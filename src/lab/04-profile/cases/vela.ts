import type { Case, Media } from './types';

const A = '/cases/vela'; /* public/cases/vela: recorded from her prototype (the vela-prototype repo, v0.30 · rig v0.99) frame by frame, its clock stepped
   1/30 s at a time (2 Jan 2027; how, in LOG p525–p526): film.mp4 — the prototype's own film, the page whole with its follow camera; five states cut
   from the Lab card's clip and cropped to her (state-*.mp4, 480 × 480); three stills of her scenes (scene-*.webp) */
const st = (id: string, label: string, cap: string): Media => ({ k: 'media', shape: 'image', ratio: '1 / 1', label, cap, src: `${A}/state-${id}.mp4`, poster: `${A}/state-${id}-poster.webp` });
const scene = (id: string, label: string, cap: string): Media => ({ k: 'media', shape: 'image', ratio: '1440 / 791', label, cap, src: `${A}/scene-${id}.webp` });

/* Vela (p526; Nitish, 2 Jan 2027: "And same way we will add Vela also as a project in lab"). His fox-spirit assistant. Every line is something he
   decided while building her (memory: her two project files) — her character, what each state does, the rules he kept correcting the rig to (anchored
   body, eyes closing through a head turn, colours that hold, the hand-shaped tail), her scenes, and the Lottie state machine's hub design. The
   wording is Claude's, in his plain register, his to change. The hero is the live prototype (p528) */
export const vela: Case = {
  id: 'vela',
  title: 'Vela',
  sub: 'A fox-spirit assistant who listens, thinks, conjures and answers.',
  chips: ['Concept', 'Character animation', 'State machine'],
  facts: [
    { k: 'Role', v: 'Design & build' },
    { k: 'Project type', v: 'Concept · animated AI assistant' },
    { k: 'Focus', v: 'Character, state machine, Lottie' },
  ],
  /* p528 (Nitish, 2 Jan 2027: "for Vela, I think a live prototype makes more sense"): the hero is her prototype itself, live — his own page at
     velaprototype.vercel.app, framed (her source stays in its private repo; the portfolio's repo is public). It lays out at 1100 × 648 (its least
     height; its frame is then 1100 × 560 with 44 px of page above and below, cut). The film recorded in p526 is what shows while it loads, and what
     plays on the phone layout, where the button opens the page */
  hero: { k: 'live', src: 'https://velaprototype.vercel.app/', title: 'Vela, the live prototype', w: 1100, h: 648, cut: [44, 44], poster: `${A}/film-poster.webp`, film: `${A}/film.mp4`,
    label: 'Her prototype playing through its states: the introduction, then Listening, Thinking, Creating, Success and Responding, the camera following her' },
  sections: [
    {
      id: 'who', title: 'Who she is',
      blocks: [
        { k: 'p', t: ['Vela is an AI assistant drawn as a fox spirit: wise, polite, gentle, curious and quietly playful. She guides with warmth, and she loves sakura petals. The one thing she must not be is ', { b: 'a generic chatbot mascot' }, '.'] },
        { k: 'p', t: ['She has no nose and no opening mouth. Her ', { b: 'eyes, head tilt, ears, posture and tail' }, ' carry every expression.'] },
      ],
    },
    {
      id: 'states', title: 'Five states',
      blocks: [
        { k: 'p', t: ['Each state has its working name and a name in her own voice, which shows on the small tag beside her.'] },
        { k: 'row', of: [
          st('listening', 'Vela sitting upright, her head tilting, her ears following', 'Listening · All ears'),
          st('thinking', 'Her head turned and lifted, eyes closed, petals circling her on the wind', 'Thinking · Following a petal'),
          st('creating', 'Vela bowed, her tail curled round her, a petal above her head with energy gathering around it', 'Creating · Quiet conjuring'),
          st('success', 'The petal floating down to her tail; she watches it and blows it away', 'Success · A little delight'),
          st('responding', 'Her tail curled, her eyes happy and closed, a soft nod', 'Responding · Whispering it back'),
        ] },
        { k: 'ul', items: [
          [{ b: 'Listening' }, ': she sits upright; her head tilts and her ears follow'],
          [{ b: 'Thinking' }, ': her head turns and lifts, her eyes close, and petals come in on the wind and circle her'],
          [{ b: 'Creating' }, ': she bows; a petal settles above her head and energy gathers around it'],
          [{ b: 'Success' }, ': the petal floats down to her tail; she watches it and blows it away'],
          [{ b: 'Responding' }, ': her tail curled, her eyes happy and closed, a soft nod'],
        ] },
      ],
    },
    {
      /* p532 (2 Jan 2027, Nitish): the point here is consistency, not "one character" — "that is itself the main thing, because the character doesn't change
         and shouldn't change at the transitions … Consistency is more important here. That needs to be communicated rather than one character." Was
         'One character in every state' / 'Most of the work was keeping her the same character while she moves.' The new words are Claude's. */
      id: 'rules', title: 'Consistent in every state',
      blocks: [
        { k: 'p', t: ['Her style stays consistent in every state, and through every transition between them.'] },
        { k: 'ul', items: [
          ['Every change ', { b: 'starts from the pose she is in' }, '; colours, gradients and glow never jump'],
          ['Her body is ', { b: 'anchored at the ground' }, ': to rest, her upper body lowers; her legs never rise'],
          ['When she turns her head, her ', { b: 'eyes close on the way' }, ', slower than a blink, as people’s do'],
          ['Her ears share her tail’s colours, and the darker side is always the inside of the ear'],
          ['The tail’s curl was ', { b: 'shaped by hand' }, ', point by point, in a small editor built for it'],
        ] },
      ],
    },
    {
      id: 'home', title: 'A place to live',
      blocks: [
        { k: 'p', t: ['She lives in night scenes: Moon Gate and Canal Landing. The lanterns swing and their candlelight shimmers, and each scene has an outlined version.'] },
        { k: 'row', of: [
          scene('moon', 'Vela on the terrace of the Moon Gate scene, lanterns lit', 'Moon Gate'),
          scene('canal', 'Vela on the quay of the Canal Landing scene, a bridge and lit houses behind', 'Canal Landing'),
          scene('outline', 'The Moon Gate scene as a line drawing on paper, Vela in colour', 'Moon Gate, outlined'),
        ] },
      ],
    },
    {
      id: 'lottie', title: 'As a Lottie state machine',
      blocks: [
        { k: 'p', t: ['Her states were also rebuilt as a state machine in Lottie Creator, through the Creator MCP. ', { b: 'One input picks the state' }, '. Each state has one clip in from the Listening pose and one out to it, so any state can be reached from any other without a clip for every pair.'] },
      ],
    },
  ],
};
