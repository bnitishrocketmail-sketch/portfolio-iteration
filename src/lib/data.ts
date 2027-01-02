/* Content. Everything marked PLACEHOLDER is to be replaced with real material. */

export type ViewName = 'home' | 'projects' | 'project' | 'workflow' | 'motion' | 'lab' | 'articles' | 'micro' | 'campaign' | 'writing' | 'experience';
export const VIEW_ORDER: ViewName[] = ['home', 'projects', 'project', 'micro', 'campaign', 'writing', 'experience'];

export type Project = {
  id: string; title: string; client: string; role: string; year: string;
  letter: string; m1: string; m2: string; wide?: boolean; blurb: string; tags: string[];
  features?: string[]; /* listed beside the visual where there's room (RideQuest's, 23 Oct) */
  featuresTitle?: string; /* the list's heading */
  href?: string; /* a project that lives elsewhere: its card's arrow is a link out to it (Coin Rig's plugin page, 28 Oct) */
  cover?: { video: string; poster: string; at?: string /* where a full-card clip is held when the card's shape crops it (CSS object-position; the middle by default) — Vela's, whose feet are low in her square (p525) */; tall?: { video: string; poster: string } /* the same clip with more of its own ground above and below, for a card that is about square (p515) */; side?: boolean; bg?: string; size?: number /* a side clip's height, a fraction of the card's (.92 by default) */; film?: boolean /* a side clip that is a film of its own, not a recording cropped round a phone (the Meal Box reel, p523): a tile with the phone's corners, whole, no fade at its foot */; phone?: boolean /* a screen recording, shown in a phone at the card's right, on the card's own ground (28 Oct) */ } | { lottie: string; still?: number; bg?: string } | { comp: 'fintech' | 'launches' | 'motion' } | { image: string; bg: string; flat?: boolean; ink?: string /* the colour of the card's text over this picture, when the picture's own source has one (the Lab covers' text colours, p522); otherwise the card's usual light ink */; fill?: { x: number; y: number } /* a square picture on a see-through ground, as tall as the card and at its right edge, the card's ground (`bg`) showing through (the Lab's two cards, p522); x, y: where its art's middle is in the square (0–1), for the phone's box, which centres the art */ } /* a still picture made for the card (the qualifying assignments' thumbnails, p494): the open card's visual, on `bg`; `flat`: its top and bottom edges are the ground's own colour, so they need no dissolve */; /* the home stack's card plays this on hover (22 Oct): a clip, a Lottie on a ground of its own, or a composed scene (Fintech3D) */
};

/* PLACEHOLDER set: these are projects I know exist; confirm which are showable. */
/* the order is the stack's and the row's: Magic Scale in front, B behind it, Coin Rig at the back for now (Nitish, 22 Oct;
   the other company projects to come) */
export const PROJECTS: Project[] = [
  { id: 'magic-scale', title: 'Magic Scale', client: 'Lenskart', role: 'Product designer — interaction', year: '2025', letter: 'M', m1: '#5B8C85', m2: '#CFE0DC',
    blurb: 'A frame (glasses) size measuring tool — patent pending.', tags: ['App feature', 'UI/UX', 'Interaction & motion'],
    cover: { video: '/cases/magic-scale/cover.mp4', poster: '/cases/magic-scale/cover-poster.webp',
      /* p515 (Nitish, 1 Jan 2027: "The magic scale video in the projects page thumbnail, the expanded version. That's a little too big
         there. It looks a little pixelated. We need to reduce the size of it without adding any other color padding or area at top and
         bottom"). The open Projects card is about square and shows the clip by its height, so it drew the 1,200-row clip at 121% of its own
         pixels on a 2x screen at 1440 x 900 (147% at 1920 x 1080). The same clip with its ground carried 120 rows further above and
         below (1920 x 1440, made by tools/magic-cover/extend.py; no bars, the ground is the clip's own) is shown 16.7% smaller there: at
         its own pixels at 1440 x 900. On test (Projects04 takes it only with the test flag); the home's card and 05's print keep cover.mp4. */
      tall: { video: '/cases/magic-scale/cover-tall.mp4', poster: '/cases/magic-scale/cover-tall-poster.webp' } } }, /* the hero clip with its grey ground carried 60 px further above and below (16:10), so the cards show it 10% smaller without bars (28 Oct, Nitish: "zoom it out a little… by 10%"); the case page keeps hero.mp4 */
  { id: 'lenskart-b', title: "B — Lenskart's AI assistant", client: 'Lenskart', role: 'Product designer — interaction', /* as its case study's Role (5 Dec, Nitish) */ year: '2026', letter: 'B', m1: '#7B7EE4', m2: '#DFB3F3', wide: true,
    blurb: 'An AI copilot for smarter eyewear decisions and an assisted flow.', tags: ['App feature', 'AI', 'UI/UX', 'Interaction & motion'], /* as its case study says it (5 Dec, the type audit: the card had its own blurb and tags) */
    cover: { lottie: 'https://lottie.host/9e427624-628c-46d0-a92d-fc7ca43e2836/VMVaaAYm3M.lottie', still: 300, bg: '#fff' } }, /* B's states back to back (LOTTIES.b), on white, held listening (Nitish, 22 Oct) */
  { id: 'fintech-motion', title: 'Loan & payment journeys', client: 'MobiKwik', role: 'Product designer', year: '2025', letter: 'M', m1: '#2F55E6', m2: '#7A4DF0', wide: true,
    blurb: 'Adaptive loan-journey notifications: contextual motion for every stage of a loan.', tags: ['App feature', 'UI/UX', 'Interaction & motion'],
    cover: { comp: 'fintech' } }, /* the two phones of its hero, in small (22 Oct) */
  { id: 'launches', title: 'Launches & campaigns', client: 'Lenskart', role: 'Product designer — motion & visual', year: '2025', letter: 'L', m1: '#0B2A15', m2: '#0A1230', wide: true,
    blurb: 'Landing pages, campaign visuals, a 3D product guide and GenAI characters for launches.', tags: ['Promotional', 'Visual communication', 'UI', 'Interaction & motion'],
    cover: { comp: 'launches' } }, /* the two phones of its hero, in small (22 Oct) */
  { id: 'ar-try-on', title: 'Interactive experiences', client: 'Lenskart', role: 'Product designer — interaction', year: '2025', letter: 'I', m1: '#0E6B5C', m2: '#BFEDE2',
    blurb: 'Interactive features for Lenskart, starting with the AR try-on: a contact-lens try-on with a slider, and frame removal.', tags: ['App feature', 'AR', 'UI/UX', 'Interaction & motion'], /* the year to confirm */
    /* its thumbnail (28 Oct, Nitish: "the animation that we are using for contact lens try on with the slider… we can use that in our thumbnail"): the try-on's recording — the slider and its nudge, zoom, the praise, the colours — in a phone */
    cover: { video: '/cases/ar-try-on/lens-tour.mp4', poster: '/cases/ar-try-on/lens-tour-poster.webp', phone: true } },
  { id: 'coin-rig', title: 'Coin Rig', client: 'Lottie Creator plugin', role: 'Design & build', year: '2026', letter: 'C', m1: '#F5BD56', m2: '#C94A3A', /* the plugin named where the client was (23 Oct: "mention it is a Lottie Creator plugin") */
    blurb: 'A faux-3D rig as a native Lottie Creator plugin, published on the Bazaar.', tags: ['Lottie Creator plugin', 'Faux 3D', 'Tool'],
    /* his recording of the plugin in Creator, cropped to its panel at square pixels (the recording's are 571:640) (23 Oct) */
    cover: { video: '/cases/coin-rig/panel.mp4', poster: '/cases/coin-rig/panel-poster.webp', side: true, bg: '#111111' },
    href: 'https://extensions.lottiefiles.com/plugin/nitish/coin-rig', /* its page on LottieFiles' Creator Bazaar (28 Oct, Nitish: "it will direct us to the coin rig plugin page from Lottie") */
    featuresTitle: 'A Lottie Creator plugin',
    features: ['A live preview drawn with the projection the build uses', 'Any viewing angle: front, isometric, below', 'Spin or tumble, from any start to any end', 'Timing: once or ping-pong, duration and easing', 'Builds native, editable Creator layers; nothing is baked'] },
  { id: 'ridequest', title: 'RideQuest', client: 'Concept', role: 'Interaction & prototype', year: '2026', letter: 'R', m1: '#2E5E8E', m2: '#9A82D6',
    blurb: 'A gamified in-ride experience for a rideshare app, prototyped as a playable concept.', tags: ['Concept', 'Prototype', 'Gamification'],
    cover: { video: '/cases/ridequest/thumb.mp4', poster: '/cases/ridequest/thumb-poster.webp', side: true, bg: '#fff' }, /* his screen recording of the prototype, cropped to the phone on white at its true proportion (the recording's pixels are not square: 27:32) (23 Oct) */
    /* its five parts, as he set them out for the case study (Aug) */
    featuresTitle: 'Gamified Uber ride experience', /* his heading for the list (23 Oct) */
    features: ['Your route as a 3D street-view world', 'A garage: choose, customise and flex your car', 'Riders nearby: wave, challenge, play', 'Route chat rooms: travel updates, nearby picks', 'Live ads: hoardings, banners and store signs from real locations'] },
  /* renamed (28 Oct, Nitish: "this project was about fixing interaction hygiene of a multi bottom nav experience, which
     happens to be of Swiggy… add Swiggy somewhere, but it shouldn't be starting with Swiggy"); its letter N, for the nav
     (M is the Motion system's, the card beside it in the Lab) */
  { id: 'swiggy-nav', title: 'Multi-store bottom nav', client: 'Swiggy', role: 'Interaction design', year: '2026', letter: 'N', m1: '#4A4C56', m2: '#F5BD56',
    blurb: 'The interaction hygiene of a bottom nav that changes with every store, fixed through motion, for Swiggy’s super app.', tags: ['Interaction', 'Navigation', 'Motion system'],
    /* his recording of the case study's A1 card shuffle prototype, cropped to the phone on its frame's ground (23 Oct) */
    cover: { video: '/cases/swiggy-nav/nav.mp4', poster: '/cases/swiggy-nav/nav-poster.webp', side: true, bg: '#f3f5f9', size: .69 }, /* a quarter smaller (28 Oct, Nitish: "make the phone 1.5x smaller… it's too big") */
    /* the case study's heading and its pieces: the hygiene base and the four explorations (A1, A2, B1, B2) */
    featuresTitle: 'One bar, five stores',
    features: ['Interaction hygiene first: the base every idea sits on', 'Card shuffle: the new bar comes forward from the stack', 'Directional slide: bars exchange the way you moved', 'Cavity ball: one element that never leaves', 'Colour drop: the store’s colour crosses the gap'] },
];

/* 04's two lists (Nitish, 23 Oct): Projects holds only the work done on products he worked for; the experiments move to
   the Lab, which takes the Projects page's layout and interaction as they are, in this order. The rupee coin is gone (no
   such project); the Motion system joins the Lab as a project (its page is the Motion system tab) */
const pick = (ids: string[]) => ids.map(id => PROJECTS.find(p => p.id === id)!);
/* the order (27 Nov, Nitish: "put interactive experiences after BAI assistant project"): Interactive experiences third,
   where it was last. The home's stack no longer reads the first three of this list: it has its own (HOME04) */
export const PROJECTS04: Project[] = pick(['magic-scale', 'lenskart-b', 'ar-try-on', 'fintech-motion', 'launches']);
export const HOME04: Project[] = pick(['magic-scale', 'lenskart-b', 'launches', 'fintech-motion']); /* the home's four cards, front to back (Launches & campaigns added third on 5 Dec, Nitish: between Loan & payment journeys and B). Before: Third: Loan & payment journeys again (27 Nov, Nitish: "let's swap back", once Fintech motion had its new name); Interactive experiences held the place for an afternoon and its phone cover (.pc-ph) stays in the code for a card that wants it */
export const MOTION_SYSTEM: Project = { id: 'motion-system', title: 'Motion design system', client: 'Motion & interaction system', role: 'Design & build', year: '2026', letter: 'M', m1: '#2f2e30', m2: '#e0e0e0',
  blurb: 'One set of motion decisions, defined once and inherited by every screen.', tags: ['Motion tokens', 'Interaction', 'System'],
  cover: { comp: 'motion' } }; /* its open card plays the system's journey phone beside the three levels (MotionThumb) */
export const LAB04: Project[] = [pick(['swiggy-nav'])[0], MOTION_SYSTEM, ...pick(['coin-rig', 'ridequest'])];
/* The Lab list's new thumbnails for the two studies in the Lab handoff's style, on test (p522; Nitish, 2 Jan 2027: "the thumbnails of
   these need to be updated on the labs page as well"). Each is the handoff cover's artwork without the cover's own words (the card has its
   title, line and list), drawn from the cover's live layers by tools/lab-study/card-art.mjs on a see-through ground; `bg` is the cover's own
   ground, word for word from the handoff's sheet (.hero-nav, .hero-motion), so picture and card meet without an edge; `ink` is the colour the cover sets its own words in on that ground. Iteration04 puts
   these in LAB04's place when the test flag is on; the live Lab keeps the recording and the MotionThumb scene. */
/* New Lab projects, on test until he says (Nitish, 2 Jan 2027: "we will add our McDonald's scroll interaction project in labs … We will use
   this as a thumbnail on labs page … And same way we will add Vela also as a project in lab"). Iteration04 adds these after LAB04 when the
   test flag is on; the live Lab's list does not have them.
   Meal Box (p523): his scroll page for McDonald's ("What's in the Meal Box?"). The thumbnail is the reel he gave (IMG_1833.mp4: 9:16, 45.6 s —
   his hand scrolling the page on his phone, the toy's and the drink's turns in Lottie Creator, then the page recorded start to end and back),
   whole, at 608 × 1080 without its sound. The name, line, tags and list are Claude's, from what he has said about the project (his three
   points for its LinkedIn post: scroll interaction, Lottie, flat illustrations animated as 3D) — his to change; McDonald's is named as the
   brand the way Swiggy is on its card, with no word about a client, which he has not settled. */
export const LAB_TEST04: Project[] = [
  { id: 'meal-box', title: 'Meal Box', client: 'McDonald’s', role: 'Design & build', year: '2026', letter: 'M', m1: '#FFC72C', m2: '#DA291C',
    blurb: 'A scroll-based interactive page for McDonald’s: the meal stacks, turns and packs into its box as you scroll.', tags: ['Scroll interaction', 'Faux 3D', 'Lottie'],
    cover: { video: '/cases/meal-box/reel.mp4', poster: '/cases/meal-box/reel-poster.webp', side: true, film: true, bg: '#0e0e0e' },
    featuresTitle: 'What’s in the Meal Box?',
    features: ['Scrolling moves the story, forwards and back', 'Flat vector illustrations that turn as faux 3D', 'The burger stacks, the sides fly in, the box closes', 'The turns also made as looping Lotties'] },
  /* Vela (p525): his fox-spirit assistant. He gave no clip for her, so the thumbnail is recorded from her own prototype (the vela-prototype repo, v0.30 · rig
     v0.99; as the home widget's six-second clip of her was, 17 Dec): the Moon Gate scene with the page's header, chips and build line left out and her
     tag kept, a 720 px square round her, frame by frame on a stepped clock — Listening, Thinking, Creating, Success, Responding and back to Listening,
     each at its own pace, 28.5 s, ending on the pose it starts from. It fills the card as Magic Scale's clip does. No list: the clip is the card.
     The words are Claude's from what he has said of her ("Fox-spirit assistant · Concept" is the widget's line for her), his to change. */
  { id: 'vela', title: 'Vela', client: 'Concept', role: 'Design & build', year: '2026', letter: 'V', m1: '#F26A4B', m2: '#EC258E',
    blurb: 'A fox-spirit AI assistant, animated state by state: she listens, thinks, conjures and answers.', tags: ['Concept', 'Character animation', 'State machine'],
    cover: { video: '/cases/vela/cover.mp4', poster: '/cases/vela/cover-poster.webp', at: '50% 72%' } },
];
/* The Lab's order on test (p527; Nitish, 2 Jan 2027: "Bring mailbox" — Meal Box — "as a first project in the sequence of the lab projects page"):
   Meal Box first, the Lab's four as they were, then Vela. An id not named here keeps its place after the named ones. */
export const LAB_ORDER_TEST04 = ['meal-box', 'swiggy-nav', 'motion-system', 'coin-rig', 'ridequest', 'vela'];
export const LAB_COVERS04: Record<string, Project['cover']> = {
  'swiggy-nav': { image: '/cases/lab/card-swiggy-nav.webp', bg: 'radial-gradient(circle at 95% 0%, #ffac53, transparent 62%), linear-gradient(120deg, #ff6d12, #fb4900 52%, #ec4000)', ink: '#fff8ed', fill: { x: .695, y: .52 } },
  'motion-system': { image: '/cases/lab/card-motion-system.webp', bg: 'radial-gradient(ellipse at 88% 85%, #32382c, transparent 35%), radial-gradient(ellipse at 56% 5%, #303238, transparent 48%), linear-gradient(140deg, #222328, #111216 75%)', ink: '#fafafa', fill: { x: .56, y: .52 } },
};
/* The Projects page's second list, on test (p489; 1 Jan 2027, Nitish: "I am planning to add the assignments that I have
   done in previous months… this will live in projects page, but then now there are two pills on the top near projects.
   So one about the projects that are already there… with the companies that I've worked with… and the other one is about
   the qualifying assignments. I want to specify that the assignments were qualifying… to give it … a little bit more
   trust"). Asked where the two interview assignments already in the Lab should live, he chose "Show them in both": so
   they are here too, and stay in LAB04. The four he sent (Deutsche Telekom, YesMadam, Spinny, CashKaro) join this list
   as their pages are built. */
/* the four qualifying assignments' cards (p491), named and worded as ChatGPT's handoff has them; their pages are the
   handoff's (lab/04-profile/assign). Kept out of PROJECTS on purpose: the older iterations (02, 03) list and count that.
   No picture of their own on the card yet — the letter alone. CardGenius has no year: it was not established. */
/* their cards' pictures (p494): the thumbnails of ChatGPT's second handoff ("the thumbnail information and implementation
   is also there", Nitish, 1 Jan 2027) — one composed picture a project, 700 × 756, which is the open card at 1363 × 936;
   `bg` is the handoff's own ground for the card, shown round the picture until it loads */
const thumb = (slug: string, bg: string, flat = false) => ({ image: `/cases/assignments/thumb-${slug}.webp`, bg, flat });
const assignment = (id: string, title: string, client: string, year: string, letter: string, m1: string, m2: string, blurb: string, tags: string[], cover?: Project['cover']): Project => ({ id, title, client, role: 'Product designer', year, letter, m1, m2, blurb, tags, cover });
export const QUALIFYING04: Project[] = [
  assignment('spinny-test-drive', 'Test drive & car booking', 'Spinny', '2026', 'S', '#64229F', '#F3EDFC', 'A timeline for the test drive, the reservation and the loan check.', ['Design challenge', 'UI/UX', 'Interaction design'], thumb('spinny', 'linear-gradient(150deg, #fbf7ff, #e4d4ff 47%, #f8f4ff)')),
  assignment('yesmadam-babysitter', 'Babysitter at home', 'YesMadam', '2026', 'Y', '#9F104B', '#FCEEF1', 'Helping parents choose a sitter and book someone familiar next time.', ['Design challenge', 'User research', 'UI/UX'], thumb('yesmadam', '#ffede4', true)),
  assignment('oneapp-home-services', 'OneApp in Germany & Greece', 'DTDL', '2026', 'O', '#C70062', '#FCE9F3', 'Exploring a home services partnership with Urban Company.', ['Design challenge', 'Product design', 'Localisation'], thumb('oneapp', '#d5066e', true)),
  assignment('cardgenius', 'CardGenius', 'CashKaro', '2026', 'C', '#205577', '#E8F0F5', 'Matching credit cards to the way people spend each month.', ['Design challenge', 'UI/UX', 'Interaction design'], thumb('cardgenius', 'radial-gradient(ellipse at 53% 51%, #385782 0%, #1a2e49 40%, #101b2e 79%)')),
];
/* p516 (Nitish, 2 Jan 2027, with the Lab projects' own handoff: "we will keep the lab projects that we are talking about here in the
   lab section only. We'll not bring them to qualifying assignments"): the Swiggy navigation and the Motion design system are no longer
   in this list — they are Lab projects (LAB04) and nothing else. This takes back his earlier "Show them in both" (p489). */
export const ASSIGNMENTS04: Project[] = [...QUALIFYING04];
export const PROJECT_TABS04 = [
  /* the first pill's name: "Shipped work" (p496) — Nitish, 1 Jan 2027, picking from the options after "Product work" (p495's draft; "Company
     work" before it, which he was not satisfied with): "The first pill name could be Shipped work" (dictated; it arrived as "Shaped Work").
     With the pill no longer saying "Product work", the note is the page's own again, as on the live page. */
  { id: 'work', label: 'Shipped work', items: PROJECTS04, note: 'Product work: features, motion and campaigns for the companies I’ve worked with.' },
  { id: 'assignments', label: 'Qualifying assignments', items: ASSIGNMENTS04, note: 'Assignments from the qualifying rounds of hiring for senior product design roles.' },
];

export const TOOLS = ['After Effects', 'Lottie', 'Rive', 'Figma', 'Framer', 'Blender', 'JavaScript', 'Spline']; // PLACEHOLDER list

export const SKILLS = ['Interaction design', 'State-machine motion', 'Lottie · Rive', 'Code-driven animation', 'Motion systems & tokens', 'Prototyping'];

export const CLIENTS = ['Blinkit', 'Lenskart', 'MobiKwik'];

/* PLACEHOLDER gradients until the photos arrive */
/* Off duty (Nitish, 22 Oct): his own photos — the mountains and the road, Vietnam, the gang, the kitchen — cropped to the
   cards' 4:3 with the subject anchored (public/off-duty). The captions are first drafts to rename; the tints stay for
   the iterations that draw the cards as gradients. */
export const LIFE = [
  { src: '/off-duty/husky.webp', g1: '#4A4C56', g2: '#DFB3F3', caption: 'A husky and the hill lights' }, /* first (Nitish, 24 Oct: "the one of me with the husky the default first") */
  { src: '/off-duty/spiti-road.webp', g1: '#5A7BD6', g2: '#DFB3F3', caption: 'A breather on the Spiti road' },
  { src: '/off-duty/chandratal.webp', g1: '#2E5E8E', g2: '#BDE6D9', caption: 'Chandratal, sat still' },
  { src: '/off-duty/summit.webp', g1: '#8CA6C9', g2: '#F4F1FA', caption: 'Summit, first light' },
  { src: '/off-duty/shimla-dusk.webp', g1: '#C94A3A', g2: '#F5BD56', caption: 'Tailing a bus at dusk, Shimla' },
  { src: '/off-duty/orchard.webp', g1: '#1F8A70', g2: '#F5BD56', caption: 'Chasing light in an orchard' },
  { src: '/off-duty/ninh-binh.webp', g1: '#5A7BD6', g2: '#BDE6D9', caption: 'Feet up, Ninh Bình' },
  { src: '/off-duty/non-la.webp', g1: '#2E5E8E', g2: '#F4F1FA', caption: 'Kung fu in a nón lá' },
  { src: '/off-duty/karst-cave.webp', g1: '#1F8A70', g2: '#DFB3F3', caption: 'Ducking through a karst cave' },
  { src: '/off-duty/the-gang.webp', g1: '#C94A3A', g2: '#F4F1FA', caption: 'The gang, one lazy afternoon' },
  { src: '/off-duty/cooking.webp', g1: '#F5BD56', g2: '#C94A3A', caption: 'Two bowls, one experiment' },
];

export const REELS = [ // PLACEHOLDER
  { a: '#F5BD56', b: '#7B7EE4', letter: 'B', name: 'Blinkit', meta: 'promotional set · 0:15', wide: true },
  { a: '#2BC48A', b: '#DFB3F3', letter: 'L', name: 'Lenskart', meta: 'launch film · 0:30' },
  { a: '#5A7BD6', b: '#C94A3A', letter: 'M', name: 'MobiKwik', meta: 'campaign loop · 0:12' },
];

export const WRITING = [ // PLACEHOLDER entries based on real items; links to add
  { title: 'Faux 3D inside Lottie', meta: 'Write-up · LinkedIn', year: '2026', href: '#' },
  { title: 'Coin Rig, a rig as a Creator plugin', meta: 'Published · LottieFiles Bazaar', year: '2026', href: '#' },
  { title: 'Featured on the LottieFiles showreel', meta: 'Feature · LottieFiles', year: '2026', href: '#' },
];

export const EXPERIENCE = [ // PLACEHOLDER roles and dates
  { company: 'Blinkit', role: 'Role · placeholder', years: '20xx–20xx' },
  { company: 'Lenskart', role: 'Role · placeholder', years: '20xx–20xx' },
  { company: 'MobiKwik', role: 'Role · placeholder', years: '20xx–20xx' },
];

export const LINKS = {
  linkedin: 'https://www.linkedin.com/in/nitish-bhardwaj92',
  lottiefiles: '#', // PLACEHOLDER
  instagram: '#',   // PLACEHOLDER
  email: 'email · placeholder', // PLACEHOLDER
  cv: '/Nitish-Bhardwaj-CV.pdf', /* his CV (27 Nov, "Resume 3.0"), in public/: it opens in the browser's own PDF view, which has the download */
};

export const COPY = {
  eyebrow: 'Motion · Interaction · Code-driven animation',
  lede: 'Interaction, state-machine motion and code-driven animation for products people use every day.',
  aboutTitle: 'Motion is how a product talks.',
  about: "I'm a product designer who works in motion: the transitions, states and micro-interactions that make an interface feel like one thing. Most of it is scripted — expressions, state machines, code-driven rigs — so what ships is what was designed. Lately: faux-3D rigs inside Lottie, a Creator plugin, and assistants with states of their own.", // DRAFT copy
};

export const NAV: { id: Exclude<ViewName, 'project'>; label: string }[] = [
  { id: 'home', label: 'Intro' },
  { id: 'projects', label: 'Projects' },
  { id: 'micro', label: 'Micro' },
  { id: 'campaign', label: 'Campaign' },
  { id: 'writing', label: 'Writing' },
  { id: 'experience', label: 'Experience' },
];
/* 04's nav (Nitish, 16 Oct): Intro, Projects, Workflow (the how-I-work map), Motion system (in Micro's place — the
   micro-interactions are its components), Lab (experiments, the plugin, explorations you can play with) and Articles
   (what he wrote and what was written about him; was Writing). Campaign and Experience are off for now — the CV may
   open a page of where he has worked later. 04 only; the other iterations keep NAV. */
export const NAV04: typeof NAV = [NAV[0], NAV[1], { id: 'workflow', label: 'Workflow' }, { id: 'lab', label: 'Lab' }, { id: 'articles', label: 'Notes' }]; /* Articles renamed Notes (23 Oct): it holds his research, a how-to and the Blinkit feature */
/* (20 Oct) the Motion system left the nav, on both layouts: it is a Lab project now, its page opening from the Lab's card (/lab/04-profile/motion still works) */

export function contextFor(view: ViewName, pid?: string): string {
  if (view === 'project') { const p = PROJECTS.find(p => p.id === pid); return 'Project · ' + (p ? p.title : ''); }
  return ({
    home: 'Home · intro',
    projects: `Projects · ${PROJECTS.length} case studies`,
    micro: 'Micro-interactions · 3 live',
    campaign: `Campaign · ${REELS.length} reels`,
    writing: `Writing · ${WRITING.length} notes`,
    experience: `Experience · ${EXPERIENCE.length} roles`,
  } as Record<string, string>)[view] ?? 'Home';
}
