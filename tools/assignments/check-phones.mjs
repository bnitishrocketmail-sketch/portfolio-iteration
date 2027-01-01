// Optional verification. Run from a project with Playwright and Chromium installed.
// node check-phones.mjs http://localhost:5173
import { pathToFileURL } from 'node:url';
const projects = {
  m: 'magic-scale', s:'spinny-test-drive', y:'yesmadam-babysitter',
  d:'oneapp-home-services', c:'cardgenius'
};
const counts = {s:16, y:17, d:19, c:9};
const sizes = [[1440,900],[1280,800],[1080,710],[1025,680],[1024,768],[768,1024],[641,900],[640,880],[430,932],[390,844],[360,800],[320,720]];

function measure({ref, gallery}) {
  const rect = el => el.getBoundingClientRect();
  const problems = [], ids = new Set(), heads = [], gaps = [], safe = [], yes = [];
  // Distances from the bottom of the source export to the bottom of its CTA.
  // Use only unchanged designs. Re-measure these landmarks if the UI changes.
  const actions = {
    's-car':11,'s-slot':24,'s-visit':24,'s-both':24,'s-direct':25,
    's-booked':11,'s-pending':11,'s-done':11,'s-short':11,'s-tomorrow':11,
    's-expiry':11,'s-sold':11,'s-payment':25,
    'y-open':26,'y-main':12,'y-form':12,'y-list':16,'y-profile':12,'y-call':28,
    'y-notes':12,'y-pay':94,'y-rebook':12,'y-after':12,
    'd-launch':46,'d-date':50,'d-gdate':50,'d-add':54,'d-eli':54,
    'd-pay':50,'d-eleni':50,'d-done':50,'c-final':73,'c-swipe':66
  };
  let occurrences = 0, states = 0, boards = 0;
  const check = (ok, message) => { if (!ok) problems.push(message); };
  const phone = el => {
    const id = el.dataset.zoom, g = el.querySelector('.af-glass'), r = rect(el);
    if (!r.width) return;
    if (['c-icons','c-wire'].includes(id)) {
      check(!g, id+' should stay unframed');
      boards++; return;
    }
    check(!!g, id+' missing frame');
    if (!g) return;
    occurrences++;
    ids.add(id);
    const ir = rect(g);
    const cs = getComputedStyle(el);
    const edge = [ir.left-r.left, ir.top-r.top, r.right-ir.right, r.bottom-ir.bottom];
    check(Math.max(...edge)-Math.min(...edge)<.1, id+' uneven bezel');
    check(Math.abs(ref.w-r.width)<.12 && Math.abs(ref.h-r.height)<.12,
      id+' wrong size '+r.width.toFixed(2)+' × '+r.height.toFixed(2));
    check(Math.abs(parseFloat(cs.borderRadius)-ref.radius)<.12, id+' wrong corner');
    check(cs.cornerShape===ref.shape, id+' different corner shape');
    check(getComputedStyle(el,'::after').content==='none',id+' overlay');
    check(r.left>=-1 && r.right<=innerWidth+1,id+' off screen');
    const parent = rect(el.closest('.screenFig'));
    check(Math.abs(r.x+r.width/2-parent.x-parent.width/2)<.45, id+' misaligned');
    const pic = g.querySelector('.af-page img');
    check(getComputedStyle(pic).objectFit==='contain', id+' cover crop');
    if(g.querySelector('.af-pin')) {
      const pin = g.querySelector('.af-pin');
      const pr = rect(pin), page = rect(g.querySelector('.af-page'));
      check(pr.height>0 && pr.bottom<=ir.bottom+.1 && pr.top>=ir.top-.1, id+' pin bounds');
      check(pr.top>=page.bottom-.2 || pr.bottom<=page.top+.2, id+' overlapping sections');
      check(pin.getAttribute('aria-hidden')==='true',id+' duplicate accessible content');
    }
    if(id.startsWith('d-')) {
      const tail = rect(g.querySelector('.af-pin img')||pic);
      heads.push(ir.bottom-tail.bottom);
    }
    if(g.classList.contains('af-start'))gaps.push(ir.bottom-rect(g.querySelector('.af-pin')).bottom);
    if(actions[id]){
      const art=rect(g.querySelector('.af-start .af-pin img')||pic);
      const width= id[0]==='c' ? 720 : id[0]==='s' ? 420 : 390;
      const gap=ir.bottom-art.bottom+actions[id]*art.width/width;
      safe.push(gap/ir.width);
      check(gap/ir.width>=.063,id+' close to corner, gap '+gap.toFixed(2));
      if(id.startsWith('y-'))yes.push(gap);
    }
  };
  const scan = node => {
    const byLine = new Map();
    for(const el of node.querySelectorAll('.screen[data-zoom]')) {
      phone(el);
      const r=rect(el);
      if(!r.width || !el.querySelector('.af-glass'))continue;
      const group=el.closest('.row,.twins,.bill,.yagain,.updates,.galleryBody');
      if(!group)continue;
      const tops=byLine.get(group)||[];
      check(tops.every(t=> Math.abs(r.top-t)<.5 || Math.abs(r.top-t)>r.height-.5),el.dataset.zoom+' row misaligned');
      tops.push(r.top);byLine.set(group,tops);
    }
  };
  if (gallery) scan(document.querySelector('.asg4 .galleryBody'));
  else {
    const story=document.querySelector('.asg4 .story');
    for(const el of story.querySelectorAll('.screen[data-zoom]'))if(!el.closest('.switcher'))phone(el);
    for(const sw of story.querySelectorAll('.switcher')) {
      const buttons=[...sw.querySelectorAll('button[data-state]')];
      const active=buttons.find(b=>b.getAttribute('aria-pressed')==='true');
      for(const btn of buttons) {
        btn.click();states++;
        check(btn.getAttribute('aria-pressed')==='true','inactive '+btn.textContent);
        scan(sw);
      }
      active?.click();
    }
    for(const group of story.querySelectorAll('.row,.twins,.updates,.bill,.yagain')) {
      const shown=[...group.querySelectorAll('.screen')].map(rect).filter(r=>r.width>0);
      for (let i=1;i<shown.length;i++){
        const dy=Math.abs(shown[i].top-shown[i-1].top);
        check(dy<.45 || dy>=shown[i].height,group.className+' vertical alignment');
      }
    }
  }
  const spread=heads.length?Math.max(...heads)-Math.min(...heads):0;
  check(spread<.14,'OneApp home indicator drift '+spread.toFixed(3));
  if(gaps.length)check(Math.min(...gaps)>1,'no bottom space');
  const baseline=yes.length?Math.max(...yes)-Math.min(...yes):0;
  check(baseline<.5,'YesMadam CTA drift '+baseline.toFixed(3));
  return {occurrences,unique:ids.size,states,boards,problems,indicatorSpread:+spread.toFixed(3),
    ctaSpreadYesMadam:+baseline.toFixed(3), minimumActionGapPercent:safe.length?+(100*Math.min(...safe)).toFixed(2):null};
}

export async function verifyPhones(open) {
  const report={sizes:{},projects:{},problems:[]};
  const resize=async(p,w,h)=>{
    await p.setViewportSize({width:w,height:h});
    await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    await p.waitForTimeout(100);
  };
  const m=await open('m',projects.m);
  await m.locator('.cs4-phones .cs4-fig.phone .cs4-media').first().waitFor({state:'attached'});
  for(const [w,h] of sizes) {
    await resize(m,w,h);
    report.sizes[w]=await m.locator('.cs4-phones .cs4-fig.phone .cs4-media').first().evaluate(el=>{
      const {width:w,height:h}=el.getBoundingClientRect(),c=getComputedStyle(el);
      return {w,h,radius:parseFloat(c.borderRadius),shape:c.cornerShape};
    });
  }
  await m.close();
  for(const [key,count] of Object.entries(counts)) {
    const p=await open(key,projects[key]);
    const results=report.projects[key]={};
    await p.locator('.asg4 .story .screen').first().waitFor({state:'attached'});
    await p.addStyleTag({content:'.asg4 *, .asg4 *::before, .asg4 *::after {animation:none!important;transition:none!important;scroll-behavior:auto!important}'});
    await p.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.querySelectorAll('.story .screen img')].map(i=>{i.loading='eager';return i.decode()}))});
    for (const [w,h] of sizes) {
      await resize(p,w,h);
      const ref=report.sizes[w];
      const story=await p.evaluate(measure,{ref,gallery:false});
      await p.locator('.asg4 .story button[data-zoom].screen').first().evaluate(e=>e.click());
      await p.locator('.asg4 .zoom .screenCount').evaluate(e=>e.click());
      await p.locator('.asg4 .galleryBody').waitFor();
      if(w===1440||w===390)await p.evaluate(async()=>Promise.all([...document.querySelectorAll('.galleryBody img')].map(i=>{i.loading='eager';return i.decode()})));
      const gallery=await p.evaluate(measure,{ref,gallery:true});
      if(gallery.unique+gallery.boards!==count) gallery.problems.push('incomplete gallery');
      let tested=0;
      if(w===1440 || w===390) {
        const ids=await p.locator('.galleryBody .screen').evaluateAll(a=>a.map(n=>n.dataset.zoom));
        await p.locator('.galleryBody .screen').first().evaluate(e=>e.click());
        for(const id of ids){
          const view=await p.locator('.zoomarea img').evaluate(async i=>{
            await i.decode();
            const r=i.getBoundingClientRect(),u=i.currentSrc.split('/').pop().split('.')[0];
            return [u,Math.abs(r.width/r.height-i.naturalWidth/i.naturalHeight)<.01, !i.closest('.af-glass'), getComputedStyle(i).borderRadius];
          });
          if (view[0]!==id||!view[1]||!view[2]||view[3]!=='0px')gallery.problems.push('viewer '+id+' '+view.join('/'));
          if(tested===0){
            await p.locator('.zoomarea button').evaluate(n=>n.click());
            if(!await p.locator('.zoomarea.fitted').count())gallery.problems.push('fit');
            await p.locator('.zoomarea button').evaluate(n=>n.click());
          }
          tested++;
          await p.keyboard.press('ArrowRight');
        }
        await p.keyboard.press('ArrowLeft');
        if(!await p.locator('.zoomarea img').evaluate((i,last)=>i.currentSrc.includes('/'+last+'.'),ids.at(-1)))gallery.problems.push('previous');
      }
      await p.keyboard.press('Escape');
      await p.locator('dialog[open].asg4v').waitFor({state:'detached'});
      for(let [label,r] of [['story',story],['gallery',gallery]]) {
        for(const msg of r.problems)report.problems.push(key+' '+w+' '+label+' '+msg);
      }
      results[w]={story,gallery,tested};
    }
    await p.close();
  }
  return report;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if(!process.argv[2])throw Error('Supply your local development origin');
  const {chromium}=await import('playwright');
  const b=await chromium.launch();
  try {
    const out=await verifyPhones(async(_,id)=>{
      const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});
      await p.goto(new URL('/lab/04-profile/projects/'+id+'?assignments=on',process.argv[2]).href,{waitUntil:'domcontentloaded'});
      return p;
    });
    console.log(JSON.stringify(out,null,2));
    if(out.problems.length)process.exitCode=1;
  } finally {await b.close();}
}
