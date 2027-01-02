/* A case study's content, as blocks (Case04.tsx lays them out). Text runs are strings with bold spans. */
export type Rich = (string | { b: string })[];
/* a layer over a slot's picture — a Lottie or an image — placed by its box in percent of the slot (left, top, width, height);
   `over` lets it run past the slot's edges (his nudge pills stick out of the phone), drawn outside the slot's clipping */
export type Layer = { kind: 'lottie' | 'image'; src: string; box: [number, number, number, number]; over?: boolean };
/* a slot: its shape, and once filled, its picture or clip (`src`: an image, or an .mp4 with a `poster`), or a Lottie on its
   own (`lottie`, the slot clear behind it), and any layers. `screen`: a phone's top, cut (his FAQ panel's screens) */
export type Media = { k: 'media'; shape: 'wide' | 'video' | 'image' | 'phone' | 'phone-land' | 'small' | 'screen'; ratio?: string; label: string; cap?: string; src?: string; poster?: string; lottie?: string; layers?: Layer[]; crop?: number /* percent of the slot the picture runs past its edges, to hide a clip's own border */; bg?: string /* the slot's ground behind a Lottie (a screen's own white) */; fit?: { box: [number, number, number, number]; fade?: number } /* a clip placed by its box (left, top, width, height in percent of the slot) instead of covering it — a recording of a phone with its own screen lined up to the slot's — and its foot faded over `fade` percent of its height */; ios?: boolean /* the phone's own status bar and home indicator drawn over the clip, in the room the clip leaves for them (the RideQuest recordings, 28 Oct) */ };
/* a step of a flow: a heading, optional text at the left, its screens, optional notes at the right; the steps are wired */
export type Step = { title: string; text?: Block[]; media: Media[]; side?: Block[] };
export type Block =
  | { k: 'p'; t: Rich }
  | { k: 'h'; t: string; center?: boolean }
  | { k: 'ul'; items: Rich[] }
  | { k: 'ol'; items: { lead: string; t: Rich }[] }
  | Media
  | { k: 'figure'; of: Media; width?: 'half' | 'phone' | 'wide' }
  | { k: 'row'; of: Block[]; ratio?: string; align?: 'start' | 'center' }
  | { k: 'phones'; of: Media[]; close?: boolean /* the screens a step closer: three of one flow */; pair?: boolean /* two phones as a pair: half a phone apart (Case04 .cs4-phones.pair) */ }
  | { k: 'group'; of: Block[] }
  | { k: 'stats'; title?: string; tone?: 'dark'; items: { n: string; l: string }[]; more?: Rich /* on hover the numbers give way to this (his page) */ }
  | { k: 'legend'; items: string[]; colors?: string[] }
  | { k: 'cols'; of: { h: string; p: Rich; ul?: Rich[] }[] }
  | { k: 'flow'; steps: Step[]; tight?: boolean /* single phones beside their words, closer (the snap-on flow) */ }
  /* one phone with the screens taking turns in it, the other two floating at its sides (the B study's hero) */
  | { k: 'carousel'; of: Media[] }
  /* his FAQ panel: a cut screen over the questions it drew, each under a label */
  | { k: 'faq'; of: { m: Media; qs: { label: string; q: string[] }[] }[] }
  /* two phones seen only at their foot (`show`: the part of the phone in view, 25 by default), their tops fading into the
     card, each with its nudge Lottie near the bottom, running past the screen's sides, a pill between them (the B
     study's nudges, 24 Oct). `ratio`: the Lottie comp's width / height; `screen`: a 720 × 1600 picture behind */
  | { k: 'peek'; label: string; show?: number; screen?: string; at?: number /* the screen picture's fraction (0–1) at the top of the part in view; its foot by default */; of: { label: string; lottie: string; ratio: number; vis?: [number, number, number, number] /* the comp's drawn extent over its loop (x0, x1, y0, y1, fractions), for placing it by what shows */; k?: number /* its drawn width against the screen's less 16dp each side */ }[] }
  /* the loan journey on one home (the fintech study, 25 Oct; Journey in Case04.tsx): the phone's top with the entry point's
     icon Lottie on its tile (`tile`: the tile's middle x, y and side in the 720-wide home picture), its card at the left;
     the phone's foot with each stage's nudge rising from behind the bottom bar in turn, its card beside it; `text` (headings,
     paragraphs, lists) at the left of both. A stage: `ratio` its comp's width / height, `vis` its drawn card in the comp (x0, x1, y0, y1, fractions),
     `dur` the seconds it stays up */
  | { k: 'journey'; text: { h?: string; p?: Rich; ul?: Rich[] }[]; screen: string; bar: string; of: { label: string; q: string; lottie: string; ratio: number; vis: [number, number, number, number]; dur: number }[]; entry: { label: string; q: string; lottie: string; tile: [number, number, number] } }
  /* the loaders as they sit in the app (25 Oct): a phone each — its ground (a picture, or the app's white), the Lottie in its
     box (percent of the screen), the line under it (`title`, `sub`, at `at`% down; `tone` dark for light text on a dark
     ground) and the dots loader under the line when `dots` */
  | { k: 'loaders'; of: { label: string; cap: string; ground?: string; lottie: string; box: [number, number, number, number]; title: string; sub?: string; at: number; dots?: boolean; tone?: 'dark'; feather?: boolean /* its box's edges faded: a comp whose glows run to its edges */ }[] }
  /* success states, each in its panel: the screen and what it is — a chip (its product), a heading, a line or two; `wide`
     for a desktop screen, which takes the row */
  | { k: 'successes'; of: { m?: Media; machine?: boolean /* the coin's state machine (CoinMachine) in the media's place */; chip: string; h: string; p?: Rich; ul?: Rich[]; wide?: boolean; top?: boolean /* the media over the words, a pair side by side (the AR study's loading and success Lotties) */ }[] }
  /* a recording in a phone with a list beside it that keeps time with it (the Hustlr highlights, 26 Oct; Synced in
     Case04.tsx): each item lights from its second (`t`) to the next's — its view as a small picture (`thumb`), a name, a
     line; a tap plays the recording from there */
  | { k: 'synced'; src: string; poster: string; label: string; full?: boolean /* the whole screen shown (the Hustlr one fades its foot) */; of: { t: number; thumb: string; name: string; p: Rich }[] }
  /* what research found, a panel each: its heading and line, and the part of the study that answers it (`to`), when one does */
  | { k: 'gaps'; of: { h: string; p: Rich; to?: string }[] }
  /* a recording in a phone at the middle, toured feature by feature (the AR study's contact-lens try-on, 26 Oct; Tour in
     Case04.tsx): at each feature's first frame (`t`) the recording pauses, a node marks where it happens on the screen
     (`at`: x, y as fractions of the screen; 'track' is the slider's handle, whose x over time is `track`, at `ty` down) and
     the feature's card (one plain line, `p`) comes in at the phone's side (`side`); then the node goes and the feature plays to
     `end` — unless it `ride`s, when the node stays on the handle through the play. A card's tap plays its feature again */
  | { k: 'tour'; src: string; poster: string; label: string; track?: [number, number][]; ty?: number; guide?: [string, string] /* the slider's two sides, named above the phone on a short dotted line that rides the handle while the slider plays (28 Oct) */; of: { p: Rich; side: 'l' | 'r'; t: number; end: number; at: [number, number] | 'track'; ride?: boolean }[] }

  /* a recording in a phone with a list beside it that keeps time with it (the Hustlr highlights, 26 Oct; Synced in
     Case04.tsx): each item lights from its second (`t`) to the next's — its view as a small picture (`thumb`), a name, a
     line; a tap plays the recording from there */
  | { k: 'synced'; src: string; poster: string; label: string; full?: boolean /* the whole screen shown (the Hustlr one fades its foot) */; of: { t: number; thumb: string; name: string; p: Rich }[] }
  /* what research found, a panel each: its heading and line, and the part of the study that answers it (`to`), when one does */
  | { k: 'gaps'; of: { h: string; p: Rich; to?: string }[] }
  /* screens in a row, their wires converging on one screen under them (his nudges meeting the help menu) */
  | { k: 'converge'; of: Media[]; to: Media }
  /* a version of the feature: its number and name as chips, a line about it, its screens */
  | { k: 'version'; v: string; name: string; text: Rich; of: Media[] }
  /* the B study's state machine (BMachine.tsx): the framework and the rig, in tabs */
  | { k: 'machine' }
  /* a hero of his two phones in perspective, the screens drawn into them (Fintech3D.tsx: the fintech study's, the campaigns') */
  /* the SIM pick (the fintech study, 27 Oct; SimPick in Case04.tsx): his Android screen for choosing which SIM to verify the
     bank account from — the UPI set-up page blurred behind a bottom sheet with the two SIMs floating (his idle Lottie), then
     on a tap the pick, the fetch and the verified tick (his flow Lottie) with the sheet's words following each state */
  | { k: 'simpick' }
  /* the coin's payment as a state machine (27 Oct; CoinMachine in Case04.tsx): the Lottie plays its loading loop, then the
     bridge and the success when the payment is confirmed (a trigger: the button, or on its own after a while), the state
     lit in a strip; a switch shows the state machine itself — his map of it (`map`), a picture */
  | { k: 'coinmachine'; map?: string }
  /* a live prototype beside its words (the multi-store nav study, 28 Oct; Proto in Case04.tsx): its number and name, a tag,
     the paragraphs, what to try in it, and the prototype itself — his HTML, in a frame that takes the height it reports */
  | { k: 'proto'; n: string; h: string; tag?: string; p: Rich[]; tips?: Rich[]; src: string; title: string; cap: string; hint?: string /* the line about trying it, under the phone (his prototype's own line, moved out of it, 29 Oct) */ }
  /* a screen beside its words (the RideQuest study, 28 Oct; Shot in Case04.tsx): the Proto's layout with a recording in a
     phone in the prototype's place — its number and name, the paragraphs, a labelled list (`ulh`) of how it behaves */
  | { k: 'shot'; n?: string; h?: string /* none when the section's title says it (one screen to a section) */; tag?: string; p: Rich[]; ul?: Rich[]; ulh?: string; m: Media }
  /* a live prototype that is its own page on its own address, in the hero (Vela's, p528; Live in Case04.tsx): the page in a frame `w` × `h` px of its
     own, scaled to the hero's width, its page margins (`cut`: px off its top and foot) out of sight; `poster` shows until it has loaded. On the phone
     layout a page laid out for a wide window cannot be used at that size, so the recording (`film`) plays there with a link that opens the page */
  | { k: 'live'; src: string; title: string; w: number; h: number; cut: [number, number]; poster: string; film: string; label: string }
  | { k: 'fintech' } | { k: 'launches' };
export type Section = { id: string; title: string; blocks: Block[]; tone?: 'white' /* a white card, for a clip whose own background is white (the floating phone) */ };
export type Case = {
  /* a qualifying assignment in the handoff's style (p491): its page is Assign04 with this key, in place of the hero, the facts strip and the sections; the side column's second card becomes its section index */
  assign?: 's' | 'y' | 'd' | 'c';
  /* a Lab study in the Lab handoff's style (p517): its page is LabStudy04 with this key, hosted as an assignment's is */
  lab?: 'nav' | 'motion';
  id: string; title: string; sub: string; chips: string[];
  clientAs?: string; /* the facts strip's word for the project's `client`, when "Client" would say more than is known (Meal Box: "Brand", p524) */
  facts: { k: string; v: string }[];
  hero?: Media | Block;
  sections: Section[];
  /* a project made with another designer (26 Oct): the contact card becomes his credit — who, his photo, the project on his
     portfolio (`project`) and his portfolio (`site`) */
  collab?: { name: string; role: string; photo: string; project: string; site: string };
};
