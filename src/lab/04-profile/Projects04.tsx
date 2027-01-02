import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { deskTest } from './testFlags04';
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { PROJECTS04, type Project } from '../../lib/data';
import { Lottie } from '../../components/micro/Lottie';
import Fintech3D, { FIN_BG, LAU_BG, Launches3D } from './Fintech3D';
import { MotionThumb } from './MotionV2_04';
import { LEAD, TRAIL } from './PhoneNav04';
import './lab.css';

/* 04's project page, first iteration (Nitish, 14 Oct), after ref 7: "Projects" at the top-left, a line and the CV at the
   right; below, every project in one row — the selected one open wide, laid out as the reference's wide card (the cover,
   the title and blurb at the top-left, the tags in a panel at the bottom-left, a round arrow at the bottom-right corner),
   the others folded narrow to its right in their order, each with its title, client and year, and tags set vertically at
   its bottom-left (01's card's information, turned). The rules (Nitish, 14 Oct): the cards keep their sequence; the
   selected one opens in place and the one that was open folds — the open card in the theme's light grey with dark text,
   the folded ones in its dark grey with light text (no pictures or colours yet). With the first card open, the two after it show whole
   and the third half, fading under the mask at the right end — three and a half cards in view; so the folded width
   follows from the viewport: open + 2½ folded + 3 gaps = the width. The row stays put for the first two cards; from the
   third, the card two before the open one goes half into the left edge (see `shift`). The
   geometry is explicit — the row is measured, each card's x and width are animated on a spring — so nothing scales:
   covers are cropped by their cards and reveal as they widen. The arrow opens the case study (Case04.tsx), in the page's place. */
/* the open card's visual (Nitish, 23 Oct): the project's main visual — the one its card in the home stack plays, or
   the Lab's for the coin projects — in the background of the open card, under everything (the text, the chips, the big
   letter, the arrow), playing while the card is open. A clip fills the card; a Lottie or the two-phone scene sits in
   its right part, clear of the text; RideQuest and the Swiggy nav have no visual of their own yet, so they keep the
   letter alone. */
function Visual({ p, on, mid = false }: { p: Project; on: boolean; mid?: boolean /* the phone: a scene centred in its own box, no text beside it */ }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = useReducedMotion();
  const c = p.cover;
  useEffect(() => { const v = ref.current; if (!v) return; if (on && !reduce) v.play().catch(() => {}); else v.pause(); }, [on, reduce]);
  /* a clip of a phone on its own ground (RideQuest's, `side`) sits whole at the right on that ground, clear of the text */
  /* a screen recording (the try-on's, 28 Oct) in a phone at the right, on the card's own ground */
  if (c && 'video' in c && c.phone) return <div className="pp4-vl"><div className="pp4-ph"><video ref={ref} src={c.video} poster={c.poster} muted loop playsInline preload="metadata" /></div></div>;
  /* a clip that has a taller cut of itself (Magic Scale's, p515) shows that one here, on test: the open card is about square and takes a
     clip by its height, so the taller cut is the clip shown smaller, on its own ground. In the phone's 16:10 box it is taken by its width
     and looks as the other does */
  const tall = c && 'video' in c && c.tall && deskTest() ? c.tall : null;
  if (tall) return <video ref={ref} className="pp4-vid" src={tall.video} poster={tall.poster} muted loop playsInline preload="metadata" />;
  if (c && 'video' in c) return c.side
    ? <div className="pp4-vl" style={{ background: c.bg }}><video ref={ref} className={`pp4-vid side${c.film ? ' film' : ''}`} src={c.video} poster={c.poster} muted loop playsInline preload="metadata" style={c.size ? { '--vid-h': `${c.size * 100}%` } as React.CSSProperties : undefined} /></div>
    : <video ref={ref} className="pp4-vid" src={c.video} poster={c.poster} muted loop playsInline preload="metadata" style={c.at ? { objectPosition: c.at } : undefined} />;
  /* a still picture made for the card (the qualifying assignments' thumbnails, p494): the open card's visual, on its own ground —
     shown and faded as every project's visual is. The handoff's small picture on the folded card and its hover were taken out in p497 (Nitish:
     "Let's keep it the way that we have been handling till now with other projects. We'll keep the thumbnail image") */
  if (c && 'image' in c) return <div className={`pp4-vl pp4-art${c.flat ? ' flat' : ''}${c.fill ? ' fill' : ''}`} style={{ background: c.bg, ...(c.fill ? { '--art-x': c.fill.x, '--art-y': c.fill.y } : null) } as React.CSSProperties}><img src={c.image} alt="" draggable={false} decoding="async" /></div>;
  if (c && 'lottie' in c) return <div className="pp4-vl" style={{ background: c.bg }}><Lottie className="pp4-vl-in" src={c.lottie} still={c.still} playing={on && !reduce} /></div>;
  if (c && 'comp' in c && c.comp === 'motion') return <div className="pp4-vms"><MotionThumb on={on} /></div>;
  if (c && 'comp' in c) return <div className="pp4-vc">{c.comp === 'fintech' ? <Fintech3D on={on} fit={.95} at={mid ? 50 : 66} /> : <Launches3D on={on} fit={.95} at={mid ? 50 : 66} />}</div>;
  return null;
}

/* is the visual dark? (Nitish, 23 Oct: on a dark visual the card's text, chips, letter and arrow go to the lighter,
   inverted colours, automatically.) Read from the visual itself: a ground's colours (the scenes' gradients, a Lottie's
   ground) averaged, or a clip's poster averaged in a small canvas; dark when the relative luminance is under .35. A
   visual with no ground of its own sits on the card's light grey. */
const lum = (hex: string) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const lumOf = (css: string) => { const hs = css.match(/#[0-9a-f]{6}/gi) ?? []; return hs.length ? hs.reduce((a, h) => a + lum(h), 0) / hs.length : 1; };
function useDark(p: Project) {
  const c = p.cover;
  const known = c && 'comp' in c ? c.comp !== 'motion' && lumOf(c.comp === 'fintech' ? FIN_BG : LAU_BG) < .35 : c && 'lottie' in c && c.bg ? lumOf(c.bg) < .35 : c && 'image' in c ? lumOf(c.bg) < .35 : c && 'video' in c && c.film && c.bg ? lumOf(c.bg) < .35 /* a film on its own ground (p523): the text is on the ground, so the ground says */ : false;
  const [dark, setDark] = useState(known);
  useEffect(() => {
    if (!(c && 'video' in c) || c.phone || (c.film && c.bg)) return; /* a phone sits on the card's own light ground; a film's ground is known */
    const img = new Image(); img.src = c.poster;
    img.onload = () => { try { const cv = document.createElement('canvas'); cv.width = cv.height = 16; const g = cv.getContext('2d')!; g.drawImage(img, 0, 0, 16, 16); const d = g.getImageData(0, 0, 16, 16).data; let L = 0; for (let i = 0; i < d.length; i += 4) { const h = '#' + [d[i], d[i + 1], d[i + 2]].map(v => v.toString(16).padStart(2, '0')).join(''); L += lum(h); } setDark(L / (d.length / 4) < .35); } catch { /* a cross-origin poster can't be read: keep light */ } };
  }, [c]);
  return dark;
}
function Card({ children, p, open, flat = false, ...rest }: { children: React.ReactNode; p: Project; open: boolean; flat?: boolean /* the phone: the text sits under the visual, not on it, so it keeps its ink */ } & React.ComponentProps<typeof motion.article>) {
  const dark = useDark(p);
  const ink = p.cover && 'image' in p.cover ? p.cover.ink : undefined; /* a picture that brings its text colour (p522) */
  return <motion.article {...rest} style={ink ? { ...rest.style, '--art-ink': ink } as typeof rest.style : rest.style} data-id={p.id} className={`pp4-card${open ? ' open' : ''}${open && dark && !flat ? ' inv' : ''}${p.cover && 'image' in p.cover ? ' art' : ''}${p.cover && 'video' in p.cover && p.cover.film ? ' filmc' : ''}`}>{children}</motion.article>;
}

const OPEN = .58; /* the open card, of the viewport's width (ref 7: 66% with two folded; five here) */
const SPRING = { type: 'spring', stiffness: 260, damping: 32, mass: 1 } as const;

/* the Lab uses this page as it is (23 Oct): `items`, `title` and `note` are its list and its words */
/* `tabs` (p489, on test): the page's lists as pills beside its title — Projects' "Shipped work" (p496; "Product work" in p495, "Company work" before) and "Qualifying
   assignments" (PROJECT_TABS04). A pill swaps the row's cards, the note at the right and the open card (the list's
   first); the pill last picked is kept for the visit, so coming back from a case study returns to its list. The pills
   are the system's view switcher (the motion system page's `.ms4-views`), at the title's side. The new list's cards fade
   in at their places with the page's own fade; nothing else moves. */
type Tabs = { id: string; label: string; items: Project[]; note: string }[];
/* the pills (p498). Nitish, 1 Jan 2027: "the pills, their switching between doesn't follow the convention that we have used for this kind of
   interaction in our portfolio. The selected state background should travel to the one once the other one is selected. So that is how it's
   done in the bottom navigation, and I mean the main navigation also." Until now the selected pill's ground faded out on one and in on the
   other. Now it is one shape that travels: measured from the buttons, as both navigations' selections are, and moved the bottom
   navigation's way (PhoneNav04, whose two springs these are) — the edge heading for the new pill on the quick spring, the edge leaving the
   old one on the slower, so the shape stretches across and settles to the new pill's width (the two pills are not the same width). It
   only travels on a switch: on first paint, on a resize and under reduced motion it is simply at its pill. */
function Pills({ tabs, tab, pick, label }: { tabs: Tabs; tab?: string; pick: (id: string) => void; label: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Record<string, { left: number; width: number }> | null>(null);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const measure = () => { const b: Record<string, { left: number; width: number }> = {}; el.querySelectorAll<HTMLElement>('button[data-id]').forEach(bt => { b[bt.dataset.id!] = { left: bt.offsetLeft, width: bt.offsetWidth }; }); setBox(b); };
    measure(); const ro = new ResizeObserver(measure); ro.observe(el); el.querySelectorAll('button').forEach(bt => ro.observe(bt)); return () => ro.disconnect();
  }, []);
  /* the shape's two edges, and its width kept from them as they move (set at once, not a frame later: a derived value starts a frame behind,
     which showed as one frame with no selected ground when the page opens) */
  const L = useMotionValue(0), R = useMotionValue(0), width = useMotionValue(0);
  useEffect(() => { const up = () => width.set(Math.max(0, R.get() - L.get())); const a = L.on('change', up), c = R.on('change', up); return () => { a(); c(); }; }, [L, R, width]);
  const prev = useRef<string | undefined>(undefined);
  const b = tab ? box?.[tab] : undefined;
  if (b && prev.current === undefined) { L.set(b.left); R.set(b.left + b.width); width.set(b.width); } /* the shape mounts in this render: it starts at its pill, not at nothing for a frame */
  useLayoutEffect(() => {
    if (!b) return;
    const left = b.left, right = b.left + b.width;
    if (prev.current === undefined || prev.current === tab || reduce) { L.set(left); R.set(right); prev.current = tab; return; } /* first paint, a resize, or reduced motion */
    const toRight = left >= L.get();
    const a1 = animate(L, left, toRight ? TRAIL : LEAD), a2 = animate(R, right, toRight ? LEAD : TRAIL);
    prev.current = tab;
    return () => { a1.stop(); a2.stop(); };
  }, [b?.left, b?.width, tab, reduce]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="pp4-tabs" role="tablist" aria-label={label} ref={ref}>
      {b && <motion.i className="pp4-tab-hl" aria-hidden="true" style={{ left: L, width }} />}
      {tabs.map(t => <button key={t.id} type="button" role="tab" data-id={t.id} aria-selected={t.id === tab} className={t.id === tab ? 'on' : ''} onClick={() => pick(t.id)}>{t.label}</button>)}
    </div>
  );
}
const TAB_KEY = 'it04-ptab';
export default function Projects04({ onOpen, items = PROJECTS04, title = 'Projects', note = 'Product work: features, motion and campaigns for the companies I’ve worked with.', tabs }: { onOpen: (id: string) => void; items?: Project[]; title?: string; note?: string; tabs?: Tabs }) {
  const [tab, setTab] = useState(() => { try { const t = sessionStorage.getItem(TAB_KEY); return tabs?.some(x => x.id === t) ? t! : tabs?.[0].id; } catch { return tabs?.[0].id; } });
  const cur = tabs?.find(t => t.id === tab);
  const PROJECTS = cur?.items ?? items;
  if (cur) note = cur.note;
  const reduce = useReducedMotion();
  const [sel, setSel] = useState(PROJECTS[0].id);
  const [swapped, setSwapped] = useState(false); /* a pill has been used: from then on a list's cards fade in */
  const pickTab = (id: string) => {
    if (id === tab || !tabs) return;
    setTab(id); setSel(tabs.find(t => t.id === id)!.items[0].id); setSwapped(true);
    try { sessionStorage.setItem(TAB_KEY, id); } catch { /* private mode: it lasts while the page is open */ }
    rowRef.current?.scrollTo({ left: 0, top: 0 });
  };
  /* the phone (24 Oct, Nitish: "the projects page — spacing hygiene and the layouting"): every card whole, one under
     another, as an app's content card — its visual on top in a box of its own, then the title with the arrow, the line,
     the Lab cards' parts, the meta and the tags; the card most in view plays its visual */
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && matchMedia('(max-width: 1024px)').matches);
  useEffect(() => { const q = matchMedia('(max-width: 1024px)'), on = () => setPhone(q.matches); q.addEventListener('change', on); return () => q.removeEventListener('change', on); }, []);
  const [live, setLive] = useState<string | null>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const [geo, setGeo] = useState<{ w: number; gap: number } | null>(null);
  useLayoutEffect(() => {
    const row = rowRef.current; if (!row) return;
    const measure = () => setGeo({ w: row.clientWidth, gap: parseFloat(getComputedStyle(row).columnGap) || 0 });
    measure(); const ro = new ResizeObserver(measure); ro.observe(row); return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const row = rowRef.current; if (!row || !phone) return;
    const seen = new Map<string, number>();
    const io = new IntersectionObserver(es => { es.forEach(e => seen.set((e.target as HTMLElement).dataset.id!, e.intersectionRatio)); let best = .5, id: string | null = null; seen.forEach((v, k) => { if (v > best) { best = v; id = k; } }); setLive(id); }, { threshold: [0, .25, .5, .6, .75, .9, 1] });
    const watch = () => row.querySelectorAll('.pp4-card').forEach(c => io.observe(c)); watch(); const mo = new MutationObserver(watch); mo.observe(row, { childList: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [phone]);
  const tr = reduce ? { duration: 0 } : SPRING;
  const fade = reduce ? { duration: 0 } : { duration: .28, ease: 'easeOut' as const };
  /* widths from the rule: open + 2.5 folded + 3 gaps = the viewport */
  const E = geo ? Math.round(geo.w * OPEN) : 0, C = geo ? Math.round((geo.w - E - 3 * geo.gap) / 2.5) : 0;
  let x = 0; const k = PROJECTS.findIndex(p => p.id === sel);
  const laid = PROJECTS.map((p, i) => { const open = i === k; const w = open ? E : C; const at = x; x += w + (geo?.gap ?? 0); return { p, open, x: at, w }; });
  /* the row scrolls sideways (Nitish, 5 Nov: "this whole page should be horizontally scrollable… it scrolls till the limit
     of the last unexpanded project with the same gap on the right side of it as it has in between these cards"): the cards
     sit at their places in the row and the row is a scroller, its reach the last card plus one gap (`.pp4-end`). The open
     one stays open wherever the row is scrolled. (Until now the row itself moved — the card two before the open one going
     half into the left edge — and nothing past its end could be reached.) A mouse's wheel scrolls it too: the page has no
     vertical scroll to give the wheel to. */
  const total = x - (geo?.gap ?? 0);
  const wheel = (e: React.WheelEvent<HTMLDivElement>) => { if (phone || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; e.currentTarget.scrollLeft += e.deltaY; };
  /* a card picked while part of it is past an edge comes into view as it opens: the row scrolls just as far as shows it whole,
     with its gap after it (a card picked after the open one grows leftward — its right edge keeps — so this is for one
     picked before it, or one that was half out at the right) */
  useEffect(() => {
    const row = rowRef.current; if (!row || !geo || phone) return;
    const c = laid[k]; if (!c) return;
    const s = row.scrollLeft, vw = row.clientWidth, max = Math.max(0, total + geo.gap - vw);
    const to = c.x < s ? c.x : c.x + c.w + geo.gap > s + vw ? c.x + c.w + geo.gap - vw : s;
    /* the last card is never left hidden with no sign of it (Nitish, 27 Nov: "the fifth project doesn't show… the fifth
       project should show on the extreme right end, as it should be if it was scrolled all the way"): opening the fourth
       put its gap on the right edge, so the fifth began exactly where the row was cut. When no more than one folded card
       is left past the right edge, and the picked card still shows whole from the row's end, the row goes to its end */
    const end = max - to <= C + geo.gap + 1 && c.x >= max - 1;
    const left = Math.max(0, Math.min(max, end ? max : to));
    if (Math.abs(left - s) > 1) row.scrollTo({ left, behavior: reduce ? 'auto' : 'smooth' });
  }, [sel, geo, phone]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <section className="pp4 navpage4" aria-label={title}> {/* navpage4: a nav tab's page (24 Oct), for the tabs' own spacing */}
      <header className="pp4-head">
        <div className="pp4-titles">
          <h2 className="h2-4">{title}</h2>
          {tabs && <Pills tabs={tabs} tab={tab} pick={pickTab} label={`${title}: which list`} />}
        </div>
        <div className="pp4-right">
          <p className="pp4-note">{note}</p>
        </div>
      </header>
      <div className="pp4-row" ref={rowRef} onWheel={wheel}>
        {geo && !phone && <div className="pp4-end" aria-hidden="true" style={{ width: total + geo.gap }} />} {/* the row's reach: the last card and one gap */}
        {geo && laid.map(({ p, open, x, w }) => (
          <Card key={`${tab ?? ''}:${p.id}`} p={p} open={open} flat={phone} initial={swapped ? { opacity: 0, x, width: w } : false} animate={{ opacity: 1, x, width: w }} transition={{ ...tr, opacity: fade }}>
            <div className="pp4-cover" aria-hidden="true">
              <motion.div className="pp4-vis" initial={false} animate={{ opacity: open || phone ? 1 : 0 }} transition={open ? { ...fade, delay: reduce ? 0 : .16 } : { ...fade, duration: .14 }}>{(open || phone) && <Visual p={p} on={phone ? live === p.id : open} mid={phone} />}</motion.div>
              <span className="pletter">{p.letter}</span>
            </div>
            {/* the open layout: ref 7's wide card */}
            <motion.div className="pp4-open" initial={false} animate={{ opacity: open ? 1 : 0 }} transition={open ? { ...fade, delay: reduce ? 0 : .16 } : { ...fade, duration: .14 }}>
              {/* the project's parts in the text's flow, under the title and its line (28 Oct, Nitish: they were centred on the
                  card's height — "top align them… maintaining the spacing hierarchy"; RideQuest's first, 23 Oct) */}
              <div className="pp4-top"><h3 className="pp4-title">{p.title}</h3><p className="pp4-blurb">{p.blurb}</p>
                {p.features && <div className="pp4-feat">{p.featuresTitle && <b>{p.featuresTitle}</b>}<ol>{p.features.map(f => <li key={f}>{f}</li>)}</ol></div>}</div>
              {/* the meta above the chips' panel, stacked from the foot, so the gap holds however many rows the chips take (23 Oct) */}
              <div className="pp4-foot">
                <span className="pp4-meta">{[p.client, p.role, p.year].filter(Boolean).join(' · ')}</span>
                <ul className="pp4-chips">{p.tags.map(t => <li key={t}>{t}</li>)}</ul>
              </div>
              {/* a project that lives elsewhere is a link out (Coin Rig's plugin page, 28 Oct): the same round control, the arrow
                  turned up-right as the system's links out are, opening in a new tab */}
              {p.href
                ? <a className="pp4-arrow out" href={p.href} target="_blank" rel="noopener" aria-label={`${p.title}, on LottieFiles (opens in a new tab)`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></a>
                : <button type="button" className="pp4-arrow" aria-label={`Open ${p.title}`} onClick={() => onOpen(p.id)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></button>}
            </motion.div>
            {/* the folded layout: 01's card's lines, set vertically at the bottom-left */}
            <motion.div className="pp4-fold" initial={false} animate={{ opacity: open ? 0 : 1 }} transition={open ? { ...fade, duration: .14 } : { ...fade, delay: reduce ? 0 : .12 }} aria-hidden={open}>
              <span className="pp4-vt">{p.title}</span>
              <span className="pp4-vm">{[p.client, p.year].filter(Boolean).join(' · ')}</span>
              <span className="pp4-vm dim">{p.tags.join(' · ')}</span>
            </motion.div>
            {/* the whole card is the control (Nitish, 5 Nov): folded, a click shows it; open (or any card on the phone, where all are),
                a click does what the arrow does — opens the project, or a project that lives elsewhere in its tab. The arrow keeps
                its place on top as the control with a name; this one is the mouse's, out of the tab order */}
            {!(open || phone) ? <button type="button" className="pp4-hit" aria-label={`Show ${p.title}`} onClick={() => setSel(p.id)} />
              : p.href ? <a className="pp4-hit go" href={p.href} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true" />
              : <button type="button" className="pp4-hit go" tabIndex={-1} aria-hidden="true" onClick={() => onOpen(p.id)} />}
          </Card>
        ))}
      </div>
    </section>
  );
}
