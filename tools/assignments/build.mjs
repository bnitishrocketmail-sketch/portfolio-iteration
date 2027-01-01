/* Brings ChatGPT's "Portfolio-Assignments" handoff into 04 — the four qualifying assignments' pages. The handoff in
   tools/assignments/handoff is its second draft (v2, 1 Jan 2027, p493): six chapters a page in the presentations' own
   reading order; its Projects listing and the live layers of its card thumbnails are left out (04 has its own Projects
   page, and the cards use the handoff's rendered thumbnails — tools/assignments/assets.py).
   node tools/assignments/build.mjs <handoff folder>   (the folder with style.css, studies.js, assets/)
   Writes:
     src/lab/04-profile/assign/assign.css   the handoff's style.css, every rule scoped under .asg4, the page shell left out
     src/lab/04-profile/assign/studies.js   the handoff's studies.js: its data and its markup builders, as a module
   The pictures are made by tools/assignments/assets.py.
   What is left out of the stylesheet: the preview's own shell (rail, header, columns, scroller, next-project card, the
   projects index and its tiles) — the portfolio has its own; the font face (04 loads Outfit); page-level resets.
   What is changed: its custom properties are renamed --a-* (04 has its own --r, --ink …) and the panel's ground,
   shadow, radius and padding are pointed at 04's tokens, so the panels are 04's cards in both themes; its keyframes are
   renamed asg-*; `dialog` and `#viewer` become .asg4v. */
import fs from 'node:fs';
import path from 'node:path';
import postcss from 'postcss';

const src = process.argv[2]; if (!src) throw new Error('give the handoff folder');
/* every picture's width and height (assets.py writes it): a picture that waits to load keeps its place at its own
   proportion, so the page does not grow under the reader and the index lands where it points (p493) */
const SIZES = JSON.parse(fs.readFileSync(new URL('./sizes.json', import.meta.url), 'utf8'));
/* and the size each was designed at (p502): the pages were laid out round the first handoffs' pictures, at their own pixel
   sizes. The replacements of 1 Jan 2027 are the same pictures at up to three times that (assets.py). A picture's place is
   kept by its design proportion, as before, and the browser is told how dense the file is — `srcset="… 3x"`, with no
   `src` beside it, which the browser would take as the same file at 1x on a 1x screen — so its natural size is still the
   design size: nothing that was sized by the picture itself (the viewer's fitted view) changes. */
const DESIGN = JSON.parse(fs.readFileSync(new URL('./design-sizes.json', import.meta.url), 'utf8'));
const AR = Object.fromEntries(Object.entries(SIZES).map(([k, [w, h]]) => { const [dw, dh] = DESIGN[k] ?? [w, h]; return [k, dw + '/' + dh]; }));
const DENS = Object.fromEntries(Object.entries(SIZES).filter(([k, [w]]) => DESIGN[k] && w / DESIGN[k][0] > 1.01).map(([k, [w]]) => [k, +(w / DESIGN[k][0]).toFixed(3)]));
const out = 'src/lab/04-profile/assign';
const VARS = ['ink', 'sheet', 'drop', 'p', 'r', 'y', 'h', 'left', 'space', 'max', 'accent', 'pale', 'deep'];
const reVar = new RegExp(`--(${VARS.join('|')})(?![\\w-])`, 'g');
const SHELL = /(^|[\s>+~,(])(html|body)(?![\w-])|#view(?![\w-])|\.(layout|rail|stage|work|scroller|scroller-box|scroll-line|newView|expanded|tiles|indexTop|indexTile|tilewide|tilenarrow|tileintro|tilefoot|tileHero|index|viewMode|allFour|opentile|artCrop|thumbnail|artwork|art-[sydc]|street|deviceArt|holdArt|family|doodle|messageArt|living|houseLockup|orbitRing|bankCard|jet|meal|pump)(?![\w-])|\.(head|back|side|next)(?![\w-])/;
const root = postcss.parse(fs.readFileSync(path.join(src, 'style.css'), 'utf8'));
const frames = new Set(); root.walkAtRules('keyframes', a => { frames.add(a.params.trim()); });
const scope = sel => {
  sel = sel.trim();
  if (/^:root$/.test(sel)) return '.asg4';
  if (/^html:has\(dialog/.test(sel)) return null;
  if (/^(html|body)$/.test(sel)) return null;
  sel = sel.replace(/#viewer(?![\w-])/g, '.asg4v').replace(/(^|[\s>+~,(])dialog(?![\w-])/g, '$1.asg4v');
  if (SHELL.test(sel)) return null;
  if (/^\.[sydc](?![\w-])/.test(sel)) return '.asg4' + sel;               /* the project's own class is on the wrapper */
  if (/^\.asg4v(\.[sydc])(?![\w-])/.test(sel)) return '.asg4 ' + sel;
  return '.asg4 ' + sel;
};
root.walkAtRules('font-face', a => a.remove());
root.walkAtRules('keyframes', a => { a.params = 'asg-' + a.params.trim(); });
root.walkRules(rule => {
  if (rule.parent.type === 'atrule' && /keyframes$/.test(rule.parent.name)) return;
  const wasRoot = rule.selectors.some(s => /^:root$/.test(s.trim()));
  const kept = [...new Set(rule.selectors.map(scope).filter(Boolean))];
  if (!kept.length) { rule.remove(); return; }
  rule.selectors = kept;
  if (wasRoot) rule.walkDecls(d => { if (['background', 'min-height'].includes(d.prop)) d.remove(); });
});
root.walkDecls(d => {
  d.prop = d.prop.replace(reVar, '--a-$1'); d.value = d.value.replace(reVar, '--a-$1');
  if (/^animation(-name)?$/.test(d.prop)) d.value = d.value.replace(/[\w-]+/g, w => (frames.has(w) ? 'asg-' + w : w));
  if (d.value.includes('url(')) throw new Error('a url() in the stylesheet: ' + d.value);
});
root.walkAtRules(a => { if (a.nodes && !a.nodes.length) a.remove(); });
const HOST = `
/* --- 04's own tokens for the panels (tools/assignments/build.mjs): its card ground, shadow, corner and padding --- */
.asg4{--a-sheet:var(--pcard-open);--a-drop:var(--shadow-el);--a-r:calc(var(--r) * var(--ios-k,1));--a-p:var(--s3);font-family:var(--f-copy)}
`;
/* The site has a few global classes of its own with the handoff's names (base.css .tags; views.css .micro, .chips, .row;
   widgets.css .seg; hero.css .hero): whatever they set and the handoff does not would leak in — it made two labels on
   the CardGenius page dark blocks. First in the sheet, so every rule of the handoff's after it still wins: those names,
   inside a page, start from the browser's own defaults. Found with a scan of the site's single-class rules against the
   handoff's class names; run it again if either side gains classes. */
const CLASH = ['hero', 'seg', 'tags', 'micro', 'chips', 'row'];
const RESET = CLASH.map(c => `.asg4 .${c}`).join(',') + '{all:revert;box-sizing:border-box;margin:0;padding:0}\n';
const PLACE = ':where(.asg4) img{aspect-ratio:var(--ar,auto)}\n'; /* no weight of its own: any rule of the handoff's that sizes a picture wins */
fs.writeFileSync(path.join(out, 'assign.css'), '/* GENERATED by tools/assignments/build.mjs from the handoff\'s style.css — do not edit by hand; edit assign-host.css */\n' + RESET + PLACE + root.toString() + HOST);

/* studies.js: the data and the markup builders (its lines up to the page shell), as a module */
let js = fs.readFileSync(path.join(src, 'studies.js'), 'utf8').split('\n');
const cut = (from, to) => { const a = js.findIndex(l => l.startsWith(from)), b = js.findIndex((l, i) => i > a && l.startsWith(to)); if (a < 0 || b < 0) throw new Error('not found: ' + from); js.splice(a, b - a); };
cut('function rail(', 'function side(');           /* the preview's own left rail */
cut('function side(', 'function facts(');          /* its right column: 04's next-project card and the index panel (Assign04.tsx) take its place */
const end = js.findIndex(l => l.startsWith('function project(')); if (end < 0) throw new Error('no project()'); js = js.slice(0, end);
let code = js.join('\n');
const must = (a, b) => { if (!code.includes(a)) throw new Error('not found: ' + a.slice(0, 50)); code = code.replace(a, b); };
must("'use strict';\n", '');
/* CardGenius's year: the handoff leaves it out ("absent from the source"); Nitish, 1 Jan 2027: "Cash Karo assignment was in last year, August somewhere, I think" — so 2026, as the other three show their year (p495) */
must('company:"CashKaro",year:""', 'company:"CashKaro",year:"2026"');
must("const $=(q,root=document)=>root.querySelector(q), $$=(q,root=document)=>[...root.querySelectorAll(q)];\n", '');
must("function img(id,cl='',alt=''){return `<img class=\"${cl}\" src=\"assets/${id}.${id==='y-hero'?'jpeg':'png'}\" alt=\"${alt}\" draggable=\"false\">`}",
  "const BASE='/cases/assignments/',AR=" + JSON.stringify(AR) + ",DENS=" + JSON.stringify(DENS) + ";\nexport function img(id,cl='',alt='',eager=false){return `<img class=\"${cl}\" ${DENS[id]?'srcset=\"'+BASE+id+'.webp '+DENS[id]+'x\"':'src=\"'+BASE+id+'.webp\"'} alt=\"${alt}\" draggable=\"false\" decoding=\"async\"${AR[id]?' style=\"--ar:'+AR[id]+'\"':''}${eager?'':' loading=\"lazy\"'}>`}");
{ const ids = new Set([...code.matchAll(/'([sydc]-[a-z0-9-]+)'|"([sydc]-[a-z0-9-]+)"/g)].map(m => m[1] || m[2])); const lost = [...ids].filter(i => !SIZES[i]); if (lost.length) throw new Error('no picture for: ' + lost.join(' ') + ' — run tools/assignments/assets.py'); }
/* the cover's own pictures load at once (the rest wait until they are near the view): inside hero(), img → imgE */
{ const a = code.indexOf('function hero('), b = code.indexOf('const captions='); if (a < 0 || b < a) throw new Error('no hero()');
  code = code.slice(0, a) + "const imgE=(id,cl='',alt='')=>img(id,cl,alt,true);\n" + code.slice(a, b).replace(/\$\{img\(/g, '${imgE(') + code.slice(b); }
for (const name of ['pathData', 'projects', 'keys', 'captions', 'stories']) must(`const ${name}=`, `export const ${name}=`);
must('const icon=k=>', 'export const icon=k=>');
for (const name of ['facts', 'hero', 'shot']) must(`function ${name}(`, `export function ${name}(`);
/* the phone frames (ChatGPT's correction, 1 Jan 2027: tools/assignments/handoff/phone-frames-README.md): every screen the
   figure helper shows goes into a frame of the portfolio's own phone size, by the handoff's helper — the one change it
   asks for, in the one place (shot()); the enlarged viewer's picture is not wrapped */
must("${img(id,'',name)}<span>${icon('more')}</span>", "${assignmentPhone(id,img(id,'',name))}<span>${icon('more')}</span>");
if (/\b(document|window|location|globalThis|localStorage)\s*[.\[]|\b(fetch|eval|Function|import)\s*\(/.test(code)) throw new Error('the builders touch the page or the network');
fs.writeFileSync(path.join(out, 'studies.js'), '/* GENERATED by tools/assignments/build.mjs from the handoff\'s studies.js: its project data and the functions that\n   build each page\'s markup, unchanged but for the picture paths. The page around them is Assign04.tsx. */\n' + "import { assignmentPhone } from './assignment-phones.mjs';\n" + code + '\n');
console.log('css', fs.statSync(path.join(out, 'assign.css')).size, 'js', fs.statSync(path.join(out, 'studies.js')).size, 'keyframes', [...frames].join(' '));
