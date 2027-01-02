/* Vela's clips for the Lab, recorded from her own prototype frame by frame (p525–p526).

   The prototype (the vela-prototype repo; serve its root: `python3 -m http.server 4180`) runs on the browser's clock. Here that clock is
   Playwright's: installed, then PAUSED (installed alone it still runs with the wall clock, and a slow screenshot lets the rig run ahead —
   the first take had Success over in a third of a second), and stepped 1/fps s before each frame; CSS animations and transitions, which the
   stepped clock does not move, are paused as they appear and moved on by the same step. So every frame is exactly one step after the last,
   however long the screenshot takes. Frames are written as f0000.jpg…; ffmpeg joins them (lines in LOG p525, p526).

   node tools/vela/record.js OUT_DIR VIEW_W VIEW_H SCALE "x,y,w,h" 'STEPS' FPS 'CSS' PREROLL_MS SCENE
     STEPS   JSON: [[seconds, "script run in the page" | null], …]; the last entry's time is where the take ends
     CSS     put into the page before the take (to leave the header and chips out)
     SCENE   0 Moon Gate, 1 Canal Landing
   Needs Playwright and Chrome (as tools/assignments/check-phones.mjs). */
const { chromium } = require('playwright');
const fs = require('fs');
const [, , outDir, W, H, DSF, clipS, script, fpsS, hideS, preS, sceneS] = process.argv;
const clip = clipS.split(',').map(Number), steps = JSON.parse(script), fps = +fpsS || 30, dt = 1000 / fps;
(async () => { fs.mkdirSync(outDir, { recursive: true }); for (const f of fs.readdirSync(outDir)) if (/^f\d+\.(png|jpg)$/.test(f)) fs.unlinkSync(outDir + '/' + f);
  const b = await chromium.launch({ channel: 'chrome' }); const p = await (await b.newContext({ viewport: { width: +W, height: +H }, deviceScaleFactor: +DSF })).newPage();
  await p.clock.install({ time: new Date('2026-12-01T20:00:00') });
  await p.goto('http://localhost:4180/index.html', { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready);
  await p.waitForLoadState('networkidle'); await p.clock.pauseAt(new Date('2026-12-01T20:00:20'));   /* from here the page's time moves only when it is stepped (installed alone, the clock still runs with the wall clock) */
  const anim = d => p.evaluate(d => { for (const a of document.getAnimations()) { if (!a.__held) { a.__held = true; a.pause(); } else if (a.currentTime != null) a.currentTime = a.currentTime + d; } }, d);
  await anim(0);
  if (hideS) await p.addStyleTag({ content: hideS });
  if (+sceneS) { await p.evaluate(i => window.__proto.showScene(i, true), +sceneS); }
  await p.evaluate(() => window.__proto.closeIntro());
  for (let w = 0; w < (+preS || 0); w += dt) { await p.clock.runFor(dt); await anim(dt); }   /* settle before the first frame: the intro gone, the scene's pictures in */
  let t = 0, k = 0, n = 0; const end = steps[steps.length - 1][0]; const log = [];
  while (t <= end * 1000 + 1) {
    while (k < steps.length && steps[k][0] * 1000 <= t + .5) { const a = steps[k][1]; if (a) await p.evaluate(a); k++; }
    if (n > 0) { await p.clock.runFor(dt); await anim(dt); }
    await p.screenshot({ path: `${outDir}/f${String(n).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 96, clip: { x: clip[0], y: clip[1], width: clip[2], height: clip[3] } });
    if (n % fps === 0) log.push((t / 1000).toFixed(0) + 's ' + await p.evaluate(() => { const c = document.querySelector('#talk [aria-pressed="true"], #talk .on, #talk [aria-current="true"]'); const tag = document.getElementById('tag'); return window.__vela.get().state + ' / tag: ' + (tag ? tag.textContent.trim() : '') + ' / film ' + JSON.stringify(window.__proto.cam().film); }));
    n++; t = n * dt; }
  console.log('frames', n, '\n' + log.join('\n')); await b.close(); })().catch(e => { console.log('ERR', String(e).slice(0, 400)); process.exit(1); });
