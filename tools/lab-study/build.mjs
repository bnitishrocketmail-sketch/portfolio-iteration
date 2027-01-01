/* Brings ChatGPT's "Lab-Projects" handoff into 04 — the two Lab studies' pages (Multi-store bottom nav, Motion design
   system), in the same family of layout as the qualifying assignments' (tools/assignments/build.mjs does theirs).
   node tools/lab-study/build.mjs tools/lab-study/handoff
   Writes:
     src/lab/04-profile/labstudy/lab.css   the handoff's style.css, every rule scoped under .lab4s, the page shell left out
     src/lab/04-profile/labstudy/lab.js    the handoff's own scripts (marks, navigation, component-library, studies) as ONE
                                           function, mountLab(root, slug, host), that runs them on a page of the portfolio
   How the scripts are run: unchanged, inside a function in which `document`, `window`, `location`, `matchMedia`, the
   timers and the observers are the function's own stand-ins — so the preview's code finds its page in `root`, its
   listeners, timers and observers are all undone when the page is left, and nothing of it reaches the rest of the site.
   Its page shell (rail, header, columns, scroller, next-project card, projects index, routing) is the portfolio's:
   project(), jump(), refreshProgress() and go() are given the host's versions after the preview's code has been read.
   The five navigation prototypes are the SITE'S OWN files (public/cases/swiggy-nav/proto/*.html), as the handoff's
   README asks ("Use your current project code … There is no need to fork the interaction logic or import the offline
   player into the site"): configureFrame() points each frame at its file and, once loaded, puts the handoff's small
   control script (frameControls) and its few style lines into it. The handoff's offline copies (demos.js, rigs.js,
   player.js) are not brought in.
   Its custom properties are renamed --l-* in the stylesheet AND in the scripts (04 has its own --r, --ink, --y …);
   its keyframes are renamed lab-*. */
import fs from 'node:fs';
import path from 'node:path';
import postcss from 'postcss';

const src = process.argv[2]; if (!src) throw new Error('give the handoff folder');
const out = 'src/lab/04-profile/labstudy';
const read = f => fs.readFileSync(path.join(src, f), 'utf8');
const css = read('style.css');
const SCRIPTS = ['assets/marks.js', 'navigation.js', 'component-library.js', 'studies.js'];
let code = SCRIPTS.map(f => `/* ---- ${f} ---- */\n` + read(f)).join('\n');

/* every custom property the sheet declares or the scripts name */
const VARS = [...new Set([...css.matchAll(/(?<![\w-])--([a-zA-Z][\w-]*)/g), ...code.matchAll(/(?<![\w-])--([a-zA-Z][\w-]*)/g)].map(m => m[1]))].sort((a, b) => b.length - a.length);
const reVar = new RegExp(`(?<![\\w-])--(${VARS.join('|')})(?![\\w-])`, 'g');
const SHELL = /(^|[\s>+~,(])(html|body)(?![\w-])|#view(?![\w-])|\.(layout|rail|stage|work|scroller|scroller-box|scroll-line|newView|tiles|indexTile|index|head|back|side|next)(?![\w-])/;
const root = postcss.parse(css);
const frames = new Set(); root.walkAtRules('keyframes', a => { frames.add(a.params.trim()); });
const scope = sel => {
  sel = sel.trim();
  if (/^:root$/.test(sel)) return '.lab4s';
  if (/^(html|body)$/.test(sel)) return null;
  if (SHELL.test(sel)) return null;
  if (/^\.(nav|motion)(?![\w-])/.test(sel)) return '.lab4s' + sel;       /* the study's own class is on the wrapper */
  return '.lab4s ' + sel;
};
root.walkAtRules('font-face', a => a.remove());
root.walkAtRules('keyframes', a => { a.params = 'lab-' + a.params.trim(); });
const dropped = new Set();
root.walkRules(rule => {
  if (rule.parent.type === 'atrule' && /keyframes$/.test(rule.parent.name)) return;
  const wasRoot = rule.selectors.some(s => /^:root$/.test(s.trim()));
  const kept = [...new Set(rule.selectors.map(s => { const k = scope(s); if (!k) dropped.add(s.trim().slice(0, 60)); return k; }).filter(Boolean))];
  if (!kept.length) { rule.remove(); return; }
  rule.selectors = kept;
  if (wasRoot) rule.walkDecls(d => { if (['background', 'min-height', 'font-size'].includes(d.prop)) d.remove(); });
});
root.walkDecls(d => {
  d.prop = d.prop.replace(reVar, '--l-$1'); d.value = d.value.replace(reVar, '--l-$1');
  if (/^animation(-name)?$/.test(d.prop)) d.value = d.value.replace(/[\w-]+/g, w => (frames.has(w) ? 'lab-' + w : w));
  if (d.value.includes('url(')) throw new Error('a url() in the stylesheet: ' + d.value);
});
root.walkAtRules(a => { if (a.nodes && !a.nodes.length) a.remove(); });
const HOST = `
/* --- 04's own tokens for the panels (tools/lab-study/build.mjs): its card ground, shadow, corner and padding --- */
.lab4s{--l-sheet:var(--pcard-open);--l-drop:var(--shadow-el);--l-r:calc(var(--r) * var(--ios-k,1));--l-p:var(--s3);font-family:var(--f-copy);font-size:14px}
`;
/* the site's own global classes with the handoff's names start, inside a study, from the browser's defaults (see
   tools/assignments/build.mjs); the list is checked against the site's sheets below */
const CLASH = ['hero', 'seg', 'tags', 'micro', 'chips', 'row', 'chapter', 'panel', 'story', 'facts', 'time', 'strip', 'slot', 'deck', 'scene'];
const RESET = CLASH.map(c => `.lab4s .${c}`).join(',') + '{all:revert;box-sizing:border-box;margin:0;padding:0}\n';
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'lab.css'), '/* GENERATED by tools/lab-study/build.mjs from the handoff\'s style.css — do not edit by hand; edit lab-HOST4.css */\n' + RESET + root.toString() + HOST);

/* ---- the scripts, as one function ---- */
const must = (a, b, all = false) => { if (!code.includes(a)) throw new Error('not found: ' + a.slice(0, 60)); code = all ? code.split(a).join(b) : code.replace(a, b); };
must("'use strict';\n", '', true);
must('\nrender();', '\n');                                                           /* the host calls it, after its own versions are in */
must(" watchLayout.observe($('.story'));$('.scroller').addEventListener('scroll',refreshProgress,{passive:true});", " watchLayout.observe($('.story'));"); /* the page's scrolling is the host's */
must(" window.scrollTo({top:0,behavior:'instant'});void view.offsetWidth;view.className='newView';", " void view.offsetWidth;");
must(" view.className='';view.innerHTML=", " view.innerHTML=");                            /* the page's own classes stay on it */
must("  const box=document.querySelector('.scroller');if(!box)return;\n  if(getComputedStyle(box).position==='static')window.scrollBy({top:a.wheel,behavior:'instant'});else box.scrollTop+=a.wheel;", "  HOST4.wheel(a.wheel);"); /* a wheel over a prototype's frame scrolls the page */
must('<iframe sandbox="allow-scripts" ', '<iframe ', true);                          /* the frames are the site's own pages now: the host has to reach into them */
/* the small script that goes INTO a prototype's frame is taken out as text here: inside mountLab the names it uses
   (document, setTimeout, requestAnimationFrame …) are the function's own stand-ins, and a minifier renames them — the
   text has to keep the frame's own global names */
const fcA = code.indexOf('function frameControls(){'), fcB = code.indexOf('\nfunction configureFrame(');
if (fcA < 0 || fcB < fcA) throw new Error('no frameControls()');
const FRAME = code.slice(fcA, fcB).trimEnd();
code = code.slice(0, fcA) + 'const frameControls=null; /* kept as text: FRAME4 */' + code.slice(fcB);
code = code.replace(reVar, '--l-$1');
if (/\bfetch\s*\(|\beval\s*\(|new Function|\bimport\s*\(|XMLHttpRequest|localStorage|sessionStorage|document\.cookie/.test(code)) throw new Error('the scripts reach for the network, storage or eval');
const wrap = `/* GENERATED by tools/lab-study/build.mjs from the handoff's scripts (${SCRIPTS.join(', ')}) — do not edit by hand.
   The preview's code, unchanged but for the lines build.mjs names, run inside mountLab on a page of the portfolio. */
const FRAME4 = ${JSON.stringify(FRAME)};
export function mountLab(root, slug, HOST4) {
  const DOC4 = globalThis.document, WIN4 = globalThis.window, UNDO4 = [];
  const ON4 = (target, type, fn, opts) => { target.addEventListener(type, fn, opts); UNDO4.push(() => target.removeEventListener(type, fn, opts)); };
  const SIDE4 = () => (HOST4.side ? HOST4.side() : null);
  const document = {
    querySelector: q => (q === '#view' ? root : root.querySelector(q) || (SIDE4() ? SIDE4().querySelector(q) : null)),
    querySelectorAll: q => [...root.querySelectorAll(q), ...(SIDE4() ? SIDE4().querySelectorAll(q) : [])],
    addEventListener: (t, f, o) => { if (t !== 'wheel') ON4(DOC4, t, f, o); },   /* the preview's wheel helper is for its own scroller */
    get hidden() { return DOC4.hidden; }, get activeElement() { return DOC4.activeElement; }, set title(v) {}, get title() { return DOC4.title; },
    get fonts() { return DOC4.fonts; }, get documentElement() { return DOC4.documentElement; }, get body() { return DOC4.body; }, createElement: (...a) => DOC4.createElement(...a),
  };
  const location = { hash: '#' + slug };
  const window = {
    addEventListener: (t, f, o) => { if (t !== 'hashchange' && t !== 'load') ON4(WIN4, t, f, o); },
    scrollTo: () => {}, scrollBy: (...a) => WIN4.scrollBy(...a), get innerWidth() { return WIN4.innerWidth; }, get innerHeight() { return WIN4.innerHeight; },
  };
  const matchMedia = q => { const m = WIN4.matchMedia(q); return { get matches() { return m.matches; }, get media() { return m.media; }, addEventListener: (t, f, o) => ON4(m, t, f, o), removeEventListener: (t, f, o) => m.removeEventListener(t, f, o) }; };
  const TIMERS4 = new Set(), RAFS4 = new Set();
  const setTimeout = (f, ms, ...a) => { const id = WIN4.setTimeout(() => { TIMERS4.delete(id); f(...a); }, ms); TIMERS4.add(id); return id; };
  const clearTimeout = id => { TIMERS4.delete(id); WIN4.clearTimeout(id); };
  const requestAnimationFrame = f => { const id = WIN4.requestAnimationFrame(t => { RAFS4.delete(id); f(t); }); RAFS4.add(id); return id; };
  const cancelAnimationFrame = id => { RAFS4.delete(id); WIN4.cancelAnimationFrame(id); };
  const WATCH4 = C => class extends C { constructor(...a) { super(...a); UNDO4.push(() => this.disconnect()); } };
  const ResizeObserver = WATCH4(WIN4.ResizeObserver), IntersectionObserver = WATCH4(WIN4.IntersectionObserver);
  void location; void window; void matchMedia; void setTimeout; void clearTimeout; void requestAnimationFrame; void cancelAnimationFrame; void ResizeObserver; void IntersectionObserver;

${code}

  /* ---- the portfolio's page in place of the preview's shell ---- */
  project = k => { const p = projects[k]; return '<article class="story">' + hero(k) + '<dl class="panel facts">' + p.fields.map(([a, v]) => '<div><dt>' + a + '</dt><dd>' + v + '</dd></div>').join('') + '</dl>' + (k === 'nav' ? navStory() : motionStory()) + '<footer>' + (HOST4.original ? '<a href="' + HOST4.original + '">Open original study ' + icon('diagonal') + '</a>' : '<span></span>') + '<button data-jump="0">Back to top ' + icon('up') + '</button></footer></article>'; };
  refreshProgress = () => HOST4.mark();
  jump = (n = 0) => { let dest = n ? $('[data-section="' + n + '"]') : null; if (n === 2 && key === 'nav' && dest && HOST4.tall(dest)) dest = $('.labBench'); HOST4.jump(dest); };
  go = id => HOST4.go(id);
  /* a prototype's frame: the site's own page for it, with the handoff's control script put in once it has loaded */
  /* the bench's phone drawn as the portfolio's phone (p520; Nitish, 2 Jan 2027: "That standardization of phone size …
     should be done for these lab projects also"). The prototypes already take the host's phone — corner radius, corner
     curve, edge and ink, as custom properties (--hr, --hshape, --hedge, --hink; Case04's Proto posts them, here they
     are set straight on the frame's document). The edge is 3 px on the page, so 3 / scale in the prototype's own px;
     set again whenever the phone changes size */
  const dress = f => {
    const d = f.contentDocument, box = f.parentElement; if (!d || !d.documentElement || !box || !HOST4.phone) return;
    const k = (box.offsetWidth || 324) / 324, ph = HOST4.phone(), st = d.documentElement.style;
    st.setProperty('--hedge', (ph.edge / k).toFixed(2) + 'px'); st.setProperty('--hr', (ph.ratio * 324).toFixed(2) + 'px');
    st.setProperty('--hshape', ph.shape); st.setProperty('--hink', 'color-mix(in srgb, ' + ph.ink + ' 72%, transparent)');
  };
  const DRESS4 = new ResizeObserver(entries => entries.forEach(e => { const f = e.target.querySelector('iframe'); if (f) dress(f); }));
  configureFrame = (f, id, { small = false, still = false, initial = 'food', mode = 'flat', floating = true } = {}) => {
    f.dataset.serial = String(++deviceSerial); delete f.dataset.ready;
    const opts = { compact: small, serial: f.dataset.serial, store: initial, variant: mode, floating };
    const compact = 'html,body.embedded,body.embedded .phone{background:transparent;border-radius:0} body.embedded .phone{height:136px;overflow:hidden} .phone .topbar,.phone .homebar,.phone .island,.phone .screen,.phone .immersive,body.embedded .phone::after{display:none} .phone .barcard{bottom:31px} .phone .barcard.front{box-shadow:0 8px 17px -5px rgba(42,27,21,.14),0 2px 4px -1px rgba(42,27,21,.04)} .phone .barcard:not(.front){pointer-events:none}';
    /* the handoff's style lines for the prototype, less the ones that re-spaced his phone (p521; Nitish, 2 Jan 2027: "if
       this was better in the phone layout which we were using earlier, then if something got changed from there in the
       interaction perspective and the spacing of how these assets are placed, then that needs to be rethink"). The
       handoff set the store tabs at 11 px with 6.5 px of padding and spread all five across the phone, 8 px from its
       edges, and the bar's captions at 9.3 px. Taken out: the tabs and the captions are his prototype's own again
       (13 px bold, 14 px of padding, 6 px apart, 14 px in from the edge; 9.5 px) and the row scrolls sideways as he
       built it. Kept: the handoff's darker greys for the labels (the bars it draws elsewhere on the page use them),
       no scrolling of the frame itself, reduced motion, the keyboard's focus ring */
    const sheet = 'html,body{overflow:hidden;margin:0} .phone .ttab{color:#646b7c} .phone .cap{color:#646b7c}.phone .stitle{color:#65697a} .phone .item.on .cap{color:#232635} .still *, .still *::after{transition:none!important;animation:none!important} .phone .item:focus-visible,.phone .ttab:focus-visible{outline:2px solid #1976dd;outline-offset:-3px;border-radius:14px} ' + (small ? compact : '');
    const serial = f.dataset.serial;
    f.onload = () => {
      if (f.dataset.serial !== serial) return;
      const d = f.contentDocument; if (!d || !d.body || !d.querySelector('.phone')) return;
      /* the handoff's style lines reach the prototype after it has started (in the handoff's preview they are in the
         document before it starts). The Foundation prototype moves everything about a tab over .22 s, so its tabs
         would be seen shrinking; they take the lines at once (hold), and the hold is let go a frame later */
      const hold = d.createElement('style'); hold.textContent = '.phone .ttab{transition:none!important}'; d.head.appendChild(hold);
      const st = d.createElement('style'); st.textContent = sheet; d.head.appendChild(st);
      void d.body.offsetWidth;
      /* the selection pill behind the store tabs, put back on its tab (p519; Nitish, 2 Jan 2027: "it is not properly
         aligned to the selected one … Once I select something else and select food back, then it becomes okay"). The
         prototype has placed its pill by the time the lines arrive, and the tabs change size under it. Placed again
         now, and once its typeface is in (a tab is as wide as its letters); without a move, as its own first
         placement */
      const again = d.createElement('script'); again.textContent = '(function(){var put=function(){var t=document.querySelector(".ttab.active"),h=document.getElementById("tabhl");if(!t||!h||typeof placeTabHL!=="function")return;var was=h.style.transition;h.style.transition="none";placeTabHL(t);void h.offsetWidth;h.style.transition=was;};put();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(put);})();'; d.body.appendChild(again);
      (f.contentWindow || window).requestAnimationFrame(() => hold.remove());
      /* the chosen store's tab kept in view (p521): the row scrolls, and the page's own store buttons can choose a
         store whose tab is off the phone's edge (Giftables). When the active tab changes and is not wholly in the
         row, the row moves to show it with the row's own 14 px beside it; at once under reduced motion */
      if (!small) { const keep = d.createElement('script'); keep.textContent = '(function(){var bar=document.getElementById("topbar");if(!bar)return;var show=function(){var t=bar.querySelector(".ttab.active");if(!t||!bar.clientWidth)return;var m=14,l=t.offsetLeft-m,r=t.offsetLeft+t.offsetWidth+m,x=bar.scrollLeft,to=l<x?l:r>x+bar.clientWidth?r-bar.clientWidth:x;to=Math.max(0,to);if(Math.abs(to-x)>.5)bar.scrollTo({left:to,behavior:(typeof reduced!=="undefined"&&reduced)?"instant":"smooth"});};new MutationObserver(show).observe(bar,{subtree:true,attributes:true,attributeFilter:["class"]});show();})();'; d.body.appendChild(keep); }
      if (!small) dress(f);
      const sc = d.createElement('script'); sc.textContent = 'window.hostOptions=' + JSON.stringify(opts) + ';window.startReduced=' + (still ? 'true' : 'false') + ';(' + FRAME4 + ')();'; d.body.appendChild(sc);
    };
    f.src = HOST4.proto(id) + '?s=' + serial;
    navSize.observe(f.parentElement);
    if (!small) DRESS4.observe(f.parentElement);
  };
  render();
  const STOP4 = () => {
    try { clearMotion(); Object.keys(playing).forEach(stopTime); resetNav(); } catch (e) { /* the page is going */ }
    UNDO4.forEach(u => { try { u(); } catch (e) { /* already gone */ } }); TIMERS4.forEach(id => WIN4.clearTimeout(id)); RAFS4.forEach(id => WIN4.cancelAnimationFrame(id));
    root.querySelectorAll('iframe').forEach(f => { f.onload = null; f.src = 'about:blank'; });
  };
  return { stop: STOP4, jump: n => jump(n) };
}
export const LAB_STUDIES = { 'swiggy-nav': { key: 'nav', sections: ${JSON.stringify((code.match(/sections:\[([^\]]*)\]/g) || []).map(s => JSON.parse(s.slice(9).replace(/'/g, '"')))[0])} }, 'motion-system': { key: 'motion', sections: ${JSON.stringify((code.match(/sections:\[([^\]]*)\]/g) || []).map(s => JSON.parse(s.slice(9).replace(/'/g, '"')))[1])} } };
`;
fs.writeFileSync(path.join(out, 'lab.js'), wrap);
console.log('css', fs.statSync(path.join(out, 'lab.css')).size, 'js', fs.statSync(path.join(out, 'lab.js')).size, '| custom properties renamed:', VARS.length, '| keyframes', [...frames].join(' '));
console.log('rules left out (the preview\'s shell):', dropped.size, [...dropped].slice(0, 24).join(' ; '));
