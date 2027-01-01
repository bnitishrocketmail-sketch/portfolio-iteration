/* The home picture's test (p499): which picture shows and where the Night desk scene sits in the card. Kept apart from
   Desk04.tsx so the page can hold these values without loading the scene. */
export type DeskPic = 'current' | 'night';
export type DeskView = { x: number; y: number; zoom: number; below: number }; /* x, y: −100…100, the whole of the room the picture has to move in at that zoom, + to the right / down; zoom: 1 (the scene just covers the card) … 3; below (p503): how far the card looks past the first picture's foot into the part drawn under it, in the master's px, 0…1954 */
export const BELOW_MAX = 1954;
/* the framing the card opens on: his own (p504, 1 Jan 2027, pasted from "Copy values": "04 home night desk: x 0 · y 44 ·
   zoom 1.03 · below 852 … Let's make them default for now"), and again in p509 with below 704 ("let's make values
   default"). Before them, Claude's first pick: x 22, y −60, zoom 1.25, below 0. */
export const DESK_VIEW0: DeskView = { x: 0, y: 44, zoom: 1.03, below: 704 };
const PIC = 'it04-desk-pic', VIEW = 'it04-desk-view';
const num = (v: unknown, lo: number, hi: number, d: number) => (typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);
export const readDeskPic = (): DeskPic => { try { return localStorage.getItem(PIC) === 'current' ? 'current' : 'night'; } catch { return 'night'; } };
export const readDeskView = (): DeskView => { try { const v = JSON.parse(localStorage.getItem(VIEW) ?? 'null') ?? {}; return { x: num(v.x, -100, 100, DESK_VIEW0.x), y: num(v.y, -100, 100, DESK_VIEW0.y), zoom: num(v.zoom, 1, 3, DESK_VIEW0.zoom), below: num(v.below, 0, BELOW_MAX, DESK_VIEW0.below) }; } catch { return DESK_VIEW0; } };
export const saveDeskPic = (p: DeskPic) => { try { localStorage.setItem(PIC, p); } catch { /* private mode: it lasts for the visit */ } };
export const saveDeskView = (v: DeskView) => { try { localStorage.setItem(VIEW, JSON.stringify(v)); } catch { /* private mode */ } };

/* where the name's cut-out sits in the picture card (p500, a try): the bottom-left corner, as the site has it, or the top-left */
export type CutPos = 'bottom' | 'top';
const CUT = 'it04-cut-pos-2'; /* -2 (p501): the strip opens on the bottom-left again, for the one-line name's try, whatever was left from p500's */
export const readCutPos = (): CutPos => { try { return localStorage.getItem(CUT) === 'top' ? 'top' : 'bottom'; } catch { return 'bottom'; } };
export const saveCutPos = (p: CutPos) => { try { localStorage.setItem(CUT, p); } catch { /* private mode */ } };

/* the name in the cut-out (p501, a try): on two lines, as the site has it, or on one, sized to fit beside the photo */
export type NameLines = 'two' | 'one';
const NAME = 'it04-name-lines';
export const readNameLines = (): NameLines => { try { return localStorage.getItem(NAME) === 'two' ? 'two' : 'one'; } catch { return 'one'; } };
export const saveNameLines = (n: NameLines) => { try { localStorage.setItem(NAME, n); } catch { /* private mode */ } };

/* p507 — the home card's floating cards, under his own hand while the Night desk is tried (1 Jan 2027, Nitish: "The
   floating cards, I also want them to be reduced. Well, I'll do the reduction myself and add and remove the floating
   cards myself. Give me the control that the similar one that you have given me in the other portfolio … to move
   around the cards and also resize them, and hiding and showing them").
   The page has seven floating cards; each one's place, its layer (behind him or in front) and whether it shows are
   tokens in profile.css (`--c-<id>-x/-y/-z/-v`). `CARDS0` was those tokens as they stood, with a size of 1; since p509
   it is his own arrangement for the Night desk, pasted from "Copy cards" (1 Jan 2027: "04 home cards: gold 6.04,39.29
   ×0.65 front · ai 20.53,10.7 ×0.7 front · pers 74.78,30.68 ×0.65 behind · loader 75.16,43.78 ×0.65 behind · notif
   62.95,14.83 ×0.65 behind · micro 3,51 ×0.65 front hidden · coin 6.06,23.6 ×0.65 behind … let's make values default")
   — six cards shown at about two thirds of their size, Micro interactions hidden. The page without the Night desk
   keeps its tokens. What he sets is kept in his browser only (`CKEY`)
   and applies only with the Night desk picture on the test flag; "Copy cards" gives one line to paste into the chat,
   to be written here as `CARDS0` (and give `CKEY` a new number then, so a layout saved against the old one is not laid
   over the new). */
export const CARD_IDS = ['gold', 'ai', 'pers', 'loader', 'notif', 'micro', 'coin'] as const;
export type CardId = typeof CARD_IDS[number];
export type CardAt = { x: number; y: number; s: number; front: boolean; hide: boolean }; /* x, y: the card's top-left corner in % of the picture; s: its size (1 = as built) */
export type CardsAt = Record<CardId, CardAt>;
export const CARD_NAMES: Record<CardId, string> = { gold: 'Success state', ai: "Lenskart's AI assistant", pers: 'Persuasion nudges', loader: 'Brand loader', notif: 'Notification states', micro: 'Micro interactions', coin: 'Vector 3D plugin' };
export const CARDS0: CardsAt = {
  gold: { x: 6.04, y: 39.29, s: .65, front: true, hide: false }, ai: { x: 20.53, y: 10.7, s: .7, front: true, hide: false },
  pers: { x: 74.78, y: 30.68, s: .65, front: false, hide: false }, loader: { x: 75.16, y: 43.78, s: .65, front: false, hide: false },
  notif: { x: 62.95, y: 14.83, s: .65, front: false, hide: false }, micro: { x: 3, y: 51, s: .65, front: true, hide: true }, coin: { x: 6.06, y: 23.6, s: .65, front: false, hide: false },
};
export const CARD_S = [.4, 2.5] as const; /* how small and how large a card can be made */
const CKEY = 'it04-desk-cards-2'; /* -1 was against the page's own places (p507) */
const fin = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
export function readCards(): CardsAt {
  const l = JSON.parse(JSON.stringify(CARDS0)) as CardsAt;
  try {
    const got = JSON.parse(localStorage.getItem(CKEY) ?? 'null') as Partial<CardsAt> | null;
    for (const id of CARD_IDS) { const g = got?.[id]; if (g && fin(g.x) && fin(g.y) && fin(g.s)) l[id] = { x: g.x, y: g.y, s: Math.max(CARD_S[0], Math.min(CARD_S[1], g.s)), front: !!g.front, hide: !!g.hide }; }
  } catch { /* nothing saved, or not readable: the built places */ }
  return l;
}
export function saveCards(l: CardsAt | null) { try { if (l) localStorage.setItem(CKEY, JSON.stringify(l)); else localStorage.removeItem(CKEY); } catch { /* private mode: it lasts for this visit */ } }
