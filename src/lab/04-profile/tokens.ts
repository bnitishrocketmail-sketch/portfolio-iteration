/* 04's design tokens under control (Nitish, 13–14 Oct): every value here is a custom property the screen reads. Two value
   sets — dark (`def`) and light (`light`; the dark one when none is given) — each kept apart in the browser as well, so
   edits on the design-system page carry to the profile and back. Grouped as the system page lays them out. */
import published from './published.json';

export type Control = { key: string; label: string; def: string; light?: string; group: string; sub: string } &
  ({ kind: 'color' } | { kind: 'range'; min: number; max: number; step: number; unit?: string } | { kind: 'select'; options: [string, string][] });

/* the faces on offer: the ones already in use, a few display faces, and the sans-serifs product UI leans on now (all
   variable-weight from Google Fonts, fetched only when picked) */
export const FONTS: [string, string][] = ['Josefin Sans', 'Outfit', 'Inter', 'Geist', 'Manrope', 'DM Sans', 'Plus Jakarta Sans', 'Figtree', 'Onest', 'Albert Sans', 'Urbanist', 'Sora', 'Space Grotesk', 'Bricolage Grotesque', 'Syne', 'Unbounded', 'Instrument Sans', 'Krona One', 'Poiret One', 'Limelight', 'Marcellus', 'Marcellus SC', 'Bodoni Moda'].map(f => [f, `'${f}'`]);

const w = (key: string, label: string, def: string, light = def, sub = 'Weights'): Control => ({ group: 'Type', sub, kind: 'range', key, label, def, light, min: 100, max: 900, step: 100 });
const size = (key: string, label: string, def: string): Control => ({ group: 'Type', sub: 'Sizes (of the frame’s width, %)', kind: 'range', key, label, def, light: def, min: .6, max: 4, step: .05 });
const col = (sub: string, key: string, label: string, def: string, light = def): Control => ({ group: 'Colours', sub, kind: 'color', key, label, def, light });
const layer: [string, string][] = [['In front of me', '3'], ['Behind me', '1']];
const shown: [string, string][] = [['Shown', 'block'], ['Hidden', 'none']];
const card = (id: string, name: string, x: string, y: string, z: string, v: string): Control[] => [
  { group: 'Intro cards', sub: name, kind: 'range', key: `--c-${id}-x`, label: 'x', def: x, light: x, min: -20, max: 90, step: 1, unit: '%' },
  { group: 'Intro cards', sub: name, kind: 'range', key: `--c-${id}-y`, label: 'y', def: y, light: y, min: -20, max: 90, step: 1, unit: '%' },
  { group: 'Intro cards', sub: name, kind: 'select', key: `--c-${id}-z`, label: 'Layer', def: z, light: z, options: layer },
  { group: 'Intro cards', sub: name, kind: 'select', key: `--c-${id}-v`, label: 'Shown', def: v, light: v, options: shown },
  /* the phone's own (28 Oct): its centre on the square picture, and shown or hidden there */
  { group: 'Intro cards', sub: name, kind: 'range', key: `--c-${id}-px`, label: 'x on the phone', def: PH[id][0], light: PH[id][0], min: 0, max: 100, step: 1, unit: '%' },
  { group: 'Intro cards', sub: name, kind: 'range', key: `--c-${id}-py`, label: 'y on the phone', def: PH[id][1], light: PH[id][1], min: 0, max: 100, step: 1, unit: '%' },
  { group: 'Intro cards', sub: name, kind: 'select', key: `--c-${id}-pv`, label: 'Shown on the phone', def: PH[id][2], light: PH[id][2], options: shown },
];
/* the showcase's containers (Showcase04, 4 Nov, Nitish: "the position controls of the campaign banner and a few more that we
   will add… should be there in the control sections, like the other floating containers have"): each one's centre — of
   the whole thing, the phone and its card together — in % of the picture, and shown or hidden; the phone's own too */
const show = (id: string, name: string, x: string, y: string, px: string, py: string, v = 'block', pv = 'block'): Control[] => [
  { group: 'Showcase cards', sub: name, kind: 'range', key: `--sc-${id}-x`, label: 'x', def: x, light: x, min: -20, max: 120, step: 1, unit: '%' },
  { group: 'Showcase cards', sub: name, kind: 'range', key: `--sc-${id}-y`, label: 'y', def: y, light: y, min: -20, max: 120, step: 1, unit: '%' },
  { group: 'Showcase cards', sub: name, kind: 'select', key: `--sc-${id}-v`, label: 'Shown', def: v, light: v, options: shown },
  { group: 'Showcase cards', sub: name, kind: 'range', key: `--sc-${id}-px`, label: 'x on the phone', def: px, light: px, min: -20, max: 120, step: 1, unit: '%' },
  { group: 'Showcase cards', sub: name, kind: 'range', key: `--sc-${id}-py`, label: 'y on the phone', def: py, light: py, min: -20, max: 120, step: 1, unit: '%' },
  { group: 'Showcase cards', sub: name, kind: 'select', key: `--sc-${id}-pv`, label: 'Shown on the phone', def: pv, light: pv, options: shown },
];
/* the phone's defaults (profile.css :root): centre x, y (% of the square picture) and shown */
const PH: Record<string, [string, string, string]> = { ai: ['17%', '64%', 'block'], loader: ['71%', '77%', 'block'], gold: ['27%', '30%', 'block'], pers: ['67%', '23%', 'none'], coin: ['66%', '33%', 'none'], micro: ['40%', '85%', 'none'], notif: ['33%', '12%', 'none'] };

/* the defaults are his desktop settings (28 Oct, Nitish: "These are the desktop layout values, and I want you to make them
   default"): the name area open on the frame, the bar, the drawing in black and white, the depth pronounced, the name box
   hidden, the coin hidden, the persuasion card behind him, the loader at 64 / 63%, the signature at 48 / 46%, 109% wide,
   0.35 thinner, the edge light at 20°. The phone keeps what it had where these would have changed it (profile.css,
   Iteration04.tsx) */
export const CONTROLS: Control[] = [
  /* type */
  { group: 'Type', sub: 'Faces', kind: 'select', key: '--name-font', label: 'Headings (the name’s face)', def: "'Outfit'", light: "'Outfit'", options: FONTS },
  { group: 'Type', sub: 'Faces', kind: 'select', key: '--copy-font', label: 'Copy', def: "'Outfit'", light: "'Outfit'", options: FONTS },
  w('--name-w1', 'H1 (the first name)', '800'), w('--name-w2', 'The surname, the H1 light', '300'), w('--h2-w', 'H2', '500'),
  w('--copy-w', 'Body', '400'), w('--title-w', 'Title (and the title line’s rolling word)', '500'), w('--role-w2', 'The title line’s fixed word', '800'),
  size('--s-h1', 'H1 — the name (H2 is three-quarters of it)', '2.8'), size('--s-body', 'Body', '1.05'), /* Title (13px) and Meta (11px) are fixed (21 Oct), so they have no slider; Body sits a step under Title at 1440 */
  /* the phone's scale (24 Oct): px, Apple's iPhone text styles as the reference; the body a weight heavier there */
  ...([['--ph-t-h1', 'H1 — the name', '32px', 24, 40], ['--ph-t-h2', 'H2 — page and section headings', '28px', 20, 34], ['--ph-t-display', 'Display — card titles, a study’s headings', '24px', 18, 30], ['--ph-t-title', 'Title', '19px', 14, 22], ['--ph-t-body', 'Body', '19px', 14, 22], ['--ph-t-meta', 'Meta', '13px', 11, 16]] as const).map(([key, label, def, min, max]): Control => ({ group: 'Type', sub: 'Phone sizes (px)', kind: 'range', key, label, def, light: def, min, max, step: 1, unit: 'px' })),
  w('--ph-copy-w', 'Body on the phone', '400', '400', 'Phone sizes (px)'),
  { group: 'Type', sub: 'Phone sizes (px)', kind: 'select', key: '--ph-zoom', label: 'Phone scale (the content; the bar stays)', def: '.85', light: '.85', options: [['85% (Safari one step down)', '.85'], ['75% (two steps down)', '.75'], ['100%', '1']] },
  /* colours: surfaces */
  col('Surfaces', '--bg', 'Page background', '#141416', '#d4d4d7'),
  col('Surfaces', '--frame', 'Main container', '#121212', '#b5b5b5'),
  col('Surfaces', '--nav-bg', 'Nav bar', '#e0e0e0'),
  col('Surfaces', '--glass-bg', 'Glass', '#000000'),
  { group: 'Colours', sub: 'Surfaces', kind: 'range', key: '--glass-a', label: 'Glass opacity', def: '0.2', light: '0.2', min: 0, max: 1, step: .05 },
  col('Surfaces', '--pcard-open', 'Project card, open', '#e0e0e0'),
  col('Surfaces', '--pcard-fold', 'Project card, folded', '#2f2e30'),
  /* colours: text */
  col('Text', '--name-ink', 'Name', '#dfdfdf', '#2f2e30'),
  col('Text', '--title-ink', 'Title word', '#e0e0e0', '#2f2e30'),
  col('Text', '--role-ink2', '“designer”', '#59575b', '#2f2e30'),
  col('Text', '--line-ink', 'Line about me', '#e0e0e0', '#2f2e30'),
  col('Text', '--glass-ink', 'Glass text', '#c9c9cc'),
  col('Text', '--ink', 'Headings and other text', '#f5f5f5', '#dbdbdb'),
  col('Text', '--muted', 'Secondary text', '#d1d1d6', '#e0e0e0'),
  col('Text', '--nav-ink', 'Nav names', '#2f2e30'),
  col('Text', '--nav-hl-ink', 'Nav name, highlighted', '#c9c9c9'),
  col('Text', '--pcard-open-ink', 'Project card, open', '#121212'),
  col('Text', '--pcard-fold-ink', 'Project card, folded', '#e0e0e0'),
  /* colours: controls and marks */
  col('Controls and marks', '--nav-hl', 'Nav highlight', '#2f2e30'),
  col('Controls and marks', '--ai-bg', 'Assistant button', '#2f2e30'),
  col('Controls and marks', '--ai-ink', 'Assistant icon', '#c9c9c9'),
  col('Controls and marks', '--cv-bg', 'View CV button', '#d6d6d6', '#2f2e30'),
  col('Controls and marks', '--cv-ink', 'View CV text and arrow', '#2b2b2e', '#b5b5b5'),
  col('Controls and marks', '--social-ink', 'Social icons', '#a6a6a6', '#2f2e30'),
  col('Controls and marks', '--corner-ink', 'Corner bracket', '#bababa', '#2f2e30'),
  /* the intro's floating cards */
  /* the tag that opens the showcase: its height on the picture's right edge (4 Nov) */
  { group: 'Showcase cards', sub: 'Tag', kind: 'range', key: '--sc-tag-y', label: 'top (on the right edge)', def: '10%', light: '10%', min: 0, max: 100, step: 1, unit: '%' },
  { group: 'Showcase cards', sub: 'Tag', kind: 'range', key: '--sc-tag-px', label: 'centre on the phone (from the left)', def: '25%', light: '25%', min: 0, max: 100, step: 1, unit: '%' }, /* the tab on the picture's bottom edge (13 Nov, Nitish: "at 25% from the left") */
  ...show('camp', 'Campaign banners', '50%', '36%', '56%', '40%'),
  /* the six round it, at his places (4 Nov, his copied values made the defaults); the phone shows two, under the phone */
  ...show('splash', 'Splash screen', '56%', '80%', '13%', '12%', 'block', 'none'),
  ...show('t20', 'Campaign landing page', '21%', '46%', '20%', '12%', 'block', 'none'),
  ...show('avatars', '3D avatars', '83%', '59%', '30%', '86%', 'block', 'none'),
  ...show('insta', 'Instagram store', '83%', '83.3%', '20%', '58%'),
  ...show('view360', '360° view feature', '12%', '18%', '64%', '86%', 'block', 'none'),
  ...show('sale1', 'Sale banner', '31%', '30%', '82%', '82%', 'none', 'block'),
  /* the note on the work (4 Nov): the one-liner box's glass with a few lines on these pieces, their making and their weight; top right, where he made room */
  ...show('note', 'About the work', '80%', '34%', '50%', '20%', 'block', 'none'),
  ...card('ai', 'Assistant', '11%', '35%', '3', 'block'), ...card('coin', 'Coin', '59%', '10%', '1', 'none'), ...card('micro', 'Micro', '3%', '51%', '3', 'none'),
  ...card('gold', 'Success', '18%', '12%', '3', 'block'), ...card('pers', 'Persuasion', '68%', '40%', '1', 'block'), ...card('loader', 'Loader', '64%', '63%', '1', 'block'), ...card('notif', 'Notification', '66%', '22%', '1', 'none'),
  /* the name box — the one-liner on the picture (Nitish, 21 Oct: "a control to hide that tile") */
  { group: 'Intro cards', sub: 'Name box (the one-liner)', kind: 'select', key: '--name-box-v', label: 'Shown', def: 'none', light: 'none', options: [['Shown', 'flex'], ['Hidden', 'none']] },
  /* the intro's picture (Nitish, 22 Oct): the drawing as it is, the drawing in black and white, or his photo — the cutout
     and the cards in front and behind the same in each */
  { group: 'Intro picture', sub: 'Picture', kind: 'select', key: '--pic-v', label: 'Version', def: 'illo-bw', light: 'illo-bw', options: [['The drawing', 'illo'], ['The drawing, black and white', 'illo-bw'], ['The photo', 'photo']] },
  /* the picture as a spatial scene (23 Oct): the depth-map warp, or still; the layered version is to come */
  { group: 'Intro picture', sub: 'Picture', kind: 'select', key: '--pic-depth', label: 'Depth', def: 'warp', light: 'warp', options: [['Depth-map warp', 'warp'], ['Still', 'off']] },
  { group: 'Intro picture', sub: 'Picture', kind: 'select', key: '--pic-depth-k', label: 'Depth strength', def: 'pronounced', light: 'pronounced', options: [['Subtle, like iOS', 'subtle'], ['Pronounced', 'pronounced']] },
  /* which build of the spatial picture: the latest, or the milestone — the first pronounced build (p147), frozen (23 Oct) */
  { group: 'Intro picture', sub: 'Picture', kind: 'select', key: '--pic-depth-ver', label: 'Depth build', def: 'latest', light: 'latest', options: [['Latest (face held, p151)', 'latest'], ['Milestone: first pronounced (p147)', 'v147']] },
  /* the first tab of the nav: his photo, or his signature from the Framer site (22 Oct) */
  /* (27 Oct) the home tab's photo / signature versions are gone: the bar is icons now (NavIcons04) */
  /* the intro's name area (27 Oct, Nitish: "give it a background, which is the lighter colour in our design system… the
     content above it inverted, including the corner stroke… standard spacing with the edges of the illustration
     container"): the light card in the picture's cut-out, or the open cut-out as before, the frame showing through */
  { group: 'Intro picture', sub: 'Name area', kind: 'select', key: '--intro-v', label: 'Version', def: 'open', light: 'open', options: [['Light card', 'card'], ['Open, on the frame', 'open']] },
  /* the plate's colour (27 Oct, Nitish: "another switch to make it darker as well… the colour which is the select state
     background of the icon… whatever above it will also be inverted"): the nav's light grey, or the selection's dark */
  { group: 'Intro picture', sub: 'Name area', kind: 'select', key: '--plate', label: 'Plate', def: 'light', light: 'light', options: [['Light (the nav’s grey)', 'light'], ['Dark (the selection’s colour)', 'dark']] },
  /* his signature on the picture's wall, behind him (27 Oct) */
  { group: 'Intro picture', sub: 'Signature on the wall', kind: 'select', key: '--sig-bg', label: 'Shown', def: 'on', light: 'on', options: [['Shown', 'on'], ['Hidden', 'off']] },
  /* what is written on the wall (4 Nov, Nitish: "one more version… instead of that SVG, we will have portfolio written in the
     background… a font which is taller"): his signature, or PORTFOLIO in Oswald — a condensed face with tall letters, not an
     extreme one; it takes the same place, size and opacity, level rather than tilted */
  { group: 'Intro picture', sub: 'Signature on the wall', kind: 'select', key: '--sig-v', label: 'Written', def: 'word', light: 'word', options: [['The signature', 'sig'], ['PORTFOLIO (Oswald)', 'word']] },
  /* its place, size and weight (27 Oct, Nitish: "its position, size, and the stroke width… even thinner than what it is"):
     the centre and the width as percent of the picture; the weight added to (or, below zero, taken off) each side of the
     strokes, in the drawing's units — its strokes are about 1.7 wide, so −.5 leaves them about two-fifths as thick */
  { group: 'Intro picture', sub: 'Signature on the wall', kind: 'range', key: '--sig-x', label: 'x', def: '50%', light: '50%', min: 0, max: 100, step: 1, unit: '%' },
  { group: 'Intro picture', sub: 'Signature on the wall', kind: 'range', key: '--sig-y', label: 'y', def: '39%', light: '39%', min: 0, max: 100, step: 1, unit: '%' },
  { group: 'Intro picture', sub: 'Signature on the wall', kind: 'range', key: '--sig-w', label: 'Size (width)', def: '90%', light: '90%', min: 30, max: 180, step: 1, unit: '%' },
  { group: 'Intro picture', sub: 'Signature on the wall', kind: 'range', key: '--sig-weight', label: 'Stroke (thinner ← → thicker)', def: '-0.25', light: '-0.25', min: -0.7, max: 1, step: 0.05 },
  /* corners: plain round, or iOS's continuous curve (22 Oct) */
  { group: 'Main container', sub: 'Corners', kind: 'select', key: '--corners', label: 'Curve', def: 'ios', light: 'ios', options: [['iOS (continuous)', 'ios'], ['Round', 'round']] },
  /* the selection: the dark pill, or a ball in the bar's colour in a cavity (23 Oct) */
  { group: 'Nav bar', sub: 'Selection', kind: 'select', key: '--nav-sel', label: 'Version', def: 'pill', light: 'pill', options: [['The pill', 'pill'], ['Cavity ball', 'cavity']] },
  /* the bar (27 Oct, Nitish: the floating icons "on the [open] version as well, but give me the control to turn it off
     and on"; then: on the home tab too): the icons and the selection on the frame, on every tab, or the bar */
  { group: 'Nav bar', sub: 'Bar', kind: 'select', key: '--nav-bar', label: 'Version', def: 'bar', light: 'bar', options: [['Floating icons, no bar', 'float'], ['The bar', 'bar']] },
  /* the main container solid, as it was, or glass: the picture behind showing through it, blurred (22 Oct) */
  { group: 'Main container', sub: 'Background', kind: 'select', key: '--frame-v', label: 'Version', def: 'solid', light: 'solid', options: [['Solid', 'solid'], ['Glass', 'glass'], ['No container (open)', 'open']] }, /* open (5 Dec, Nitish): the container taken away, the page its colour edge to edge, the middle taking the extra width */
  /* the container's edge lit as iOS 26 lights its cards (23 Oct): a 1pt rim on the edges facing the light's axis, measured
     on his iPhone's screenshots — or the plain hairline as before; and the axis turned, as tilting the phone turns it */
  { group: 'Main container', sub: 'Edge light', kind: 'select', key: '--edge-light', label: 'Version', def: 'rim', light: 'rim', options: [['iOS rim', 'rim'], ['Off (as before)', 'off']] },
  { group: 'Main container', sub: 'Edge light', kind: 'range', key: '--edge-angle', label: 'Light angle', def: '20deg', light: '20deg', min: 0, max: 180, step: 1, unit: 'deg' },
  /* the card at the foot of a case study's side column (26 Oct, Nitish: "a control to select what kind of… sticky container
     I have on the bottom right… for which project… up to me to switch it on or off"): a project made with another designer
     carries his credit (the case's `collab`); each such project can show that credit or the contact card instead */
  { group: 'Case study', sub: 'Bottom-right card', kind: 'select', key: '--card-ar-try-on', label: 'Interactive experiences', def: 'collab', light: 'collab', options: [['Ashish’s credit', 'collab'], ['Contact (Let’s talk)', 'contact']] },
  { group: 'Case study', sub: 'Bottom-right card', kind: 'select', key: '--card-magic-scale', label: 'Magic Scale', def: 'collab', light: 'collab', options: [['Ashish’s credit', 'collab'], ['Contact (Let’s talk)', 'contact']] },
];

export const tweakKey = (dark: boolean) => `it04-colours-${dark ? 'dark' : 'light'}`;
export function readTweaks(dark: boolean): Record<string, string> { try { return JSON.parse(localStorage.getItem(tweakKey(dark)) || '{}'); } catch { return {}; } }
export function writeTweaks(dark: boolean, v: Record<string, string>) { try { if (Object.keys(v).length) localStorage.setItem(tweakKey(dark), JSON.stringify(v)); else localStorage.removeItem(tweakKey(dark)); } catch { /* fine */ } }

/* The published values (5 Nov, Nitish: "a publish feature and a button in the controls tab… rather than asking you to make
   them default, I can just publish those changes from there and they become default for anyone who goes to that link"):
   published.json holds, for each mode, the controls he set differently from the code's defaults above, written by the
   Publish button through /api/publish (a commit on main; Vercel builds it in). They sit under a browser's own tweaks, so
   his edits-in-progress stay on top and everyone else sees the published set; a control absent from the file keeps the
   code's default — so the phone's own fallbacks hold where he hasn't set a value. */
type Published = { at: string | null; dark: Record<string, string>; light: Record<string, string> };
export const PUBLISHED = published as Published;
export const pubOf = (dark: boolean) => (dark ? PUBLISHED.dark : PUBLISHED.light);
/* the code's own default, before anything published */
export const rawDef = (c: Control, dark: boolean) => (dark ? c.def : (c.light ?? c.def));
/* the default as the controls show it: the published value, else the code's */
export const defOf = (c: Control, dark: boolean) => pubOf(dark)[c.key] ?? rawDef(c, dark);
/* what the page wears: the published set under the browser's own tweaks */
export const withPublished = (dark: boolean, tweaks: Record<string, string>): Record<string, string> => ({ ...pubOf(dark), ...tweaks });
/* the same value? sliders compare as numbers (the stored '0.94' is the default '.94'), the rest as text */
const same = (c: Control, a: string, b: string) => c.kind === 'range' ? parseFloat(a) === parseFloat(b) && a.replace(/[\d.-]/g, '') === b.replace(/[\d.-]/g, '') : a === b;
/* what Publish sends for a mode: every control as this browser shows it (its tweak, else the published value, else the
   code's), kept only where it differs from the code's default */
export function publishable(dark: boolean): Record<string, string> {
  const tweaks = readTweaks(dark), pub = pubOf(dark), out: Record<string, string> = {};
  for (const c of CONTROLS) { const v = tweaks[c.key] ?? pub[c.key] ?? rawDef(c, dark); if (!same(c, v, rawDef(c, dark))) out[c.key] = v; }
  return out;
}
