/* The Lab list's two card pictures, made from the Lab handoff's own cover layers (p522).

   Nitish, 2 Jan 2027: "the thumbnails of these need to be updated on the labs page as well."

   The handoff's covers are wide (2200 × 1000) and carry their own headline; the Lab list's open card is about square and
   has its own title, line and list over its visual. Its README: "Use the cover artwork or the live layers in hero()".
   So each picture is the cover's artwork without the cover's words, set for the card: drawn by the page's own hero()
   layers (no redrawing), on a see-through ground — the card's ground is the cover's own gradient, in CSS (data.ts,
   LAB_COVERS04), so there is no edge where picture and card meet.
     swiggy-nav     the three bars (Dineout, Instamart, Food) and the rings behind them. The ball and its dashed path
                    are left out: in the card they would lie on the list of the five prototypes.
     motion-system  the three states of the button, their dotted links, the pointer, and the dot grid behind.
   The picture is square, as tall as the card, and sits at the card's right edge (profile.css, .pp4-art.fill).

   Run against a local preview of the built site (needs Playwright and Chrome, as tools/assignments/check-phones.mjs):
     npx vite build && npx vite preview --port 4173 &
     node tools/lab-study/card-art.mjs http://localhost:4173 public/cases/lab
   It writes PNGs next to the .webp names and prints where the art sits; the .webp files are made from them with
     cwebp -q 90 -alpha_q 100 card-<id>.png -o card-<id>.webp   (or any encoder that keeps the alpha) */
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const origin = process.argv[2], out = process.argv[3];
if (!origin || !out) throw new Error('give the preview origin and the folder to write to');
fs.mkdirSync(out, { recursive: true });

const P = 756;   /* the stage, CSS px; shot at 2× → 1512 × 1512 */
/* where the art goes in the square: its box's width and centre, as fractions of the square */
const SET = {
  'swiggy-nav': { key: 'nav', art: '.deck .strip', width: .52, cx: .695, cy: .52, hide: '.heroLabel,.coverTitle,.fiveDots,.dropOrb,.orbits path', fadeFrom: .34, fadeTo: .6 },
  'motion-system': { key: 'motion', art: '.coverFlow > div, .cvPointer', width: .62, cx: .56, cy: .52, hide: '.motionMark,.headingMotion', fadeFrom: .2, fadeTo: .62 },
};

const browser = await chromium.launch({ channel: 'chrome' });
for (const [slug, s] of Object.entries(SET)) {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, reducedMotion: 'reduce' })).newPage();
  await page.goto(`${origin}/lab/04-profile?desk=on`, { waitUntil: 'networkidle' });
  await page.goto(`${origin}/lab/04-profile/lab/${slug}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('.lab4s .hero'); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(800);
  const where = await page.evaluate(({ P, s }) => {
    const hero = document.querySelector('.lab4s .hero');
    const stage = document.createElement('div'); stage.id = 'cardart'; stage.className = `lab4s ${s.key}`;
    stage.style.cssText = `position:fixed;left:0;top:0;width:${P}px;height:${P}px;overflow:hidden;z-index:2147483647;background:transparent;margin:0`;
    /* two copies of the cover's layers: the ground's marks (rings, dots) faded out towards the card's text; the art whole */
    const make = () => { const h = hero.cloneNode(true); h.style.cssText = 'position:absolute;left:0;top:0;width:1100px;background:none;box-shadow:none;overflow:visible;border-radius:0;isolation:auto;animation:none'; h.querySelectorAll('*').forEach(e => { e.style.animation = 'none'; e.style.transition = 'none'; }); return h; };
    const back = document.createElement('div'); back.style.cssText = `position:absolute;inset:0;-webkit-mask-image:linear-gradient(90deg,transparent ${s.fadeFrom * 100}%,#000 ${s.fadeTo * 100}%);mask-image:linear-gradient(90deg,transparent ${s.fadeFrom * 100}%,#000 ${s.fadeTo * 100}%)`;
    const front = document.createElement('div'); front.style.cssText = 'position:absolute;inset:0';
    const a = make(), b = make(); back.appendChild(a); front.appendChild(b); stage.append(back, front); document.body.appendChild(stage);
    const st = document.createElement('style');
    st.textContent = `html,body{background:transparent!important} body *{visibility:hidden!important} #cardart,#cardart *{visibility:visible!important}
      #cardart :is(${s.hide}){display:none!important}
      #cardart .scene,#cardart .orbits{overflow:visible!important}
      #cardart .stateCover:after{display:none}`;
    document.head.appendChild(st);
    /* the art's box in a cover 1,100 px wide, then the size and place that put it where SET says */
    const box = els => { const r = els.map(e => e.getBoundingClientRect()); return { l: Math.min(...r.map(q => q.left)), t: Math.min(...r.map(q => q.top)), r: Math.max(...r.map(q => q.right)), b: Math.max(...r.map(q => q.bottom)) }; };
    const art0 = box([...b.querySelectorAll(s.art)]), w0 = art0.r - art0.l;
    const W = 1100 * (s.width * P) / w0, k = W / 1100;
    const left = s.cx * P - ((art0.l + art0.r) / 2) * k, top = s.cy * P - ((art0.t + art0.b) / 2) * k;
    for (const h of [a, b]) { h.style.width = W + 'px'; h.style.left = left + 'px'; h.style.top = top + 'px'; }
    /* back: only the ground's marks; front: only the art */
    if (s.key === 'nav') { a.querySelectorAll('.deck').forEach(e => e.remove()); b.querySelectorAll('.orbits').forEach(e => e.remove()); }
    else {
      a.querySelectorAll('.coverFlow').forEach(e => e.remove());
      /* the cover's dot grid, over the whole square at the cover's own pitch (its ::after is cut to the cover's box) */
      const u = W / 100, dots = document.createElement('div'); dots.style.cssText = `position:absolute;inset:0;background:radial-gradient(circle,#ebeefe3b ${.085 * u}px,transparent ${.105 * u}px) ${left % (2.04 * u)}px ${top % (2.04 * u)}px/${2.04 * u}px ${2.04 * u}px`; back.appendChild(dots);
    }
    const art = box([...b.querySelectorAll(s.art)]);
    return { art: [art.l, art.t, art.r, art.b].map(v => +(v / P).toFixed(4)), coverWidth: Math.round(W) };
  }, { P, s });
  await page.waitForTimeout(400);
  const file = path.join(out, `card-${slug}.png`);
  await page.screenshot({ path: file, clip: { x: 0, y: 0, width: P, height: P }, omitBackground: true });
  console.log(slug, '→', file, '| art box (left, top, right, bottom of the square):', where.art.join(', '), '| cover drawn', where.coverWidth, 'px wide');
  await page.close();
}
await browser.close();
