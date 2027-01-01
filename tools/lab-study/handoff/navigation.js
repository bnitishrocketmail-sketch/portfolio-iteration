'use strict';
// Host the five original interaction studies. The two compact views use A1's
// real cards and item handlers. Only the left view skips the transition.
const variantLabels={
 a1:['Card shuffle',['flat','Flat'],['tilt','Tilted pivot']],
 a2:['Bar enters from',['spec','Opposite side'],['filmstrip','Same side']],
 common:['Content entry',['rise','Rise'],['scale','Scale'],['glideL','Glide left']]
};
let selected='a1', store='food', snap=false, floatBar=true, variants={};
let deviceSerial=0, pairStore='food', cycling=false, inView=false, pairTimer=0;
const pairs=()=>[...document.querySelectorAll('.barWindow iframe')];
const labPhone=()=>document.querySelector('.prototype iframe');
function navOptions(){
 const [label,...choices]=variantLabels[selected]||variantLabels.common;
 return `<small>${label}</small><div class="variantRow" role="group" aria-label="${label}">${choices.map(([id,name])=>`<button data-variant="${id}" aria-pressed="${variants[selected]===id}">${name}</button>`).join('')}</div>`
}

// Runs in a sandbox next to the original prototype. Forward actions to the
// existing buttons rather than recreating motion or dispatching fake pointer paths.
function frameControls(){
 const first=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 const opts=window.hostOptions;
 const send=message=>parent.postMessage({project:'navFrame',serial:opts.serial,...message},'*');
 const root=document.documentElement;
 let mirroring=false, suspendPromo=false, refreshHandle;
 const refresh=()=>{
   const bar=first('.nav'); if(bar)bar.inert=currentKey==='scenes';
   all('.ttab,.item').forEach(item=>{
     item.setAttribute('aria-pressed',String(item.classList.contains('active')||item.classList.contains('on')));
     if(item.classList.contains('item')){
       const card=item.closest('.barcard');
       item.tabIndex=card&&card.dataset.key!==currentKey?-1:0;
       item.setAttribute('role','button');
       item.setAttribute('aria-label',item.querySelector('.cap')?.textContent||'Menu item');
       if(item._kind==='promo'&&item._anim){
         if(reduced||suspendPromo)item._anim.pause();else item._anim.play();
       }
     }
   });
 };
 const sync=()=>{refresh();clearTimeout(refreshHandle);refreshHandle=setTimeout(refresh,740)};
 const setVariant=v=>{const choice=all('.seg button').find(b=>b.dataset.m===v||b.dataset.s===v);if(choice)choice.click()};
 const setFloating=v=>{if(typeof v==='boolean'&&v!==floating)first('#float').click()};
 const setReduced=v=>{
  if(v!==reduced)first('#reduce').click();
  root.classList.toggle('still',reduced);
 };
 const choose=s=>{
  if(s!==currentKey&&ORDER.includes(s))first('.ttab[data-k="'+s+'"]').click();
 };
 const pick=i=>{
  const list=all('.barcard[data-key="'+currentKey+'"] .item');
  if(!list[i])return;
  mirroring=true;list[i].click();mirroring=false;
 };
 document.addEventListener('keydown',ev=>{
  if(ev.target.matches('.item')&&['Enter',' '].includes(ev.key)){ev.preventDefault();ev.target.click()}
 });
 document.addEventListener('focusin',ev=>{if(opts.compact&&ev.target.closest('.item'))send({takeover:true})});
 document.addEventListener('click',ev=>{
  const item=ev.target.closest('.item'),tab=ev.target.closest('.ttab');
  if(!item&&!tab)return;
  if(opts.compact&&item&&!mirroring&&item.closest('.barcard')?.dataset.key===currentKey)send({pick:+item.dataset.i,store:currentKey});
  if(!opts.compact)send({store:currentKey});
  sync();
 });
 document.addEventListener('wheel',ev=>{
  if(Math.abs(ev.deltaY)>Math.abs(ev.deltaX)&&!ev.ctrlKey)send({wheel:Math.min(450,Math.max(-450,ev.deltaY*(ev.deltaMode===1?16:1)))})
 },{passive:true});
 addEventListener('message',e=>{
  const a=e.data;if(e.source!==parent||a?.project!=='navPanel'||opts.serial!==a.serial)return;
  if(a.variant)setVariant(a.variant);
  if(typeof a.reduced==='boolean')setReduced(a.reduced);
  if(typeof a.sleep==='boolean')suspendPromo=a.sleep;
  setFloating(a.floating);
  if(a.store)choose(a.store);
  if(opts.compact&&Number.isInteger(a.pick))pick(a.pick);
  sync();
 });
 setVariant(opts.variant);
 setFloating(opts.floating);
 setReduced(window.startReduced);
 if(opts.store!=='food'){
  const prev=reduced;reduced=true;switchStore(opts.store);reduced=prev;
 }
 // P0's initial tab placement is also queued for the first paint.
 requestAnimationFrame(()=>{if(currentKey!=='food')markTabs(currentKey);sync();send({ready:true,store:currentKey})});
}
function configureFrame(f,id,{small=false,still=false,initial='food',mode='flat',floating=true}={}){
 const {template,run}=navExperiments[id];
 const raw=run.toString(),code=raw.slice(raw.indexOf('{')+1,raw.lastIndexOf('}'));
 const lib=id==='p0'?'':navPlayer;
 const art=id==='p0'?{}:small?Object.fromEntries(Object.entries(navRigs).filter(([k])=>/^[fi][1-5]$|^promo$/.test(k))):navRigs;
 f.dataset.serial=String(++deviceSerial);
 delete f.dataset.ready;
 const opts={compact:small,serial:f.dataset.serial,store:initial,variant:mode,floating};
 const compact=`html,body.embedded,body.embedded .phone{background:transparent;border-radius:0}
 body.embedded .phone{height:136px;overflow:hidden}
 .phone .topbar,.phone .homebar,.phone .island,.phone .screen,.phone .immersive,body.embedded .phone::after{display:none}
 .phone .barcard{bottom:31px}
 .phone .barcard.front{box-shadow:0 8px 17px -5px rgba(42,27,21,.14),0 2px 4px -1px rgba(42,27,21,.04)}
 .phone .barcard:not(.front){pointer-events:none}`;
 const css=`<style>
 html,body{overflow:hidden;margin:0}
 .phone .ttab{font-size:11px;padding:9px 6.5px;font-weight:600;color:#646b7c}
 .topbar#topbar{gap:2px;justify-content:space-between;padding:0 8px}
 .phone .cap{font-size:9.3px;color:#646b7c}.phone .stitle{color:#65697a}
 .phone .item.on .cap{color:#232635}
 .still *, .still *::after{transition:none!important;animation:none!important}
 .phone .item:focus-visible,.phone .ttab:focus-visible{outline:2px solid #1976dd;outline-offset:-3px;border-radius:14px}
 ${small?compact:''}
 </style>`;
 const content=`window.hostOptions=${JSON.stringify(opts)};window.startReduced=${still};const ANIM=${JSON.stringify(art)};\n${code}\n(${frameControls.toString()})();`;
 f.srcdoc=template+css+'<script>'+lib+'<'+'/script><script>'+content+'<'+'/script></body></html>';
 navSize.observe(f.parentElement);
}
const navSize=new ResizeObserver(entries=>entries.forEach(e=>{
 const f=e.target.querySelector('iframe');if(f)f.style.transform='scale('+e.contentRect.width/324+')';
}));
function postNav(f,message){
 if(f?.contentWindow&&f.dataset.ready)f.contentWindow.postMessage({project:'navPanel',serial:f.dataset.serial,...message},'*');
}
function mountNav(){
 const f=labPhone();if(!f)return;
 f.title=demos.find(d=>d[0]===selected)[2]+' · interactive Swiggy navigation';
 configureFrame(f,selected,{initial:store,mode:variants[selected],still:snap,floating:floatBar});
 syncStore();
}
function syncStore(){
 document.querySelectorAll('[data-store]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.store===store)));
}
function changeStore(s){
 if(!storeKeys.includes(s))return;
 store=s;syncStore();postNav(labPhone(),{store:s});
}
function showPair(s){
 if(!['food','instamart'].includes(s))return;
 pairStore=s;
 const container=document.querySelector('.compareN');if(!container)return;
 container.dataset.current=s;
 container.querySelectorAll('[data-pair]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pair===s)));
 pairs().forEach(f=>postNav(f,{store:s}));
}
function clockLoop(first=false){
 clearTimeout(pairTimer);
 const active=inView&&cycling&&!document.hidden;
 const frames=pairs();
 frames.forEach(f=>postNav(f,{sleep:!active}));
 if(!active||frames.length!==2||!frames.every(f=>f.dataset.ready))return;
 pairTimer=setTimeout(()=>{
  if(!cycling||!inView||document.hidden)return;
  showPair(pairStore==='food'?'instamart':'food');clockLoop();
 },first?1450:2800);
}
function setLoop(on,user=false){
 cycling=on;
 const b=document.querySelector('[data-loop]');if(!b)return;
 b.innerHTML=icon(on?'pause':'replay')+(on?'Pause loop':'Start loop');
 if(user&&on)postNav(pairs()[1],{reduced:false});
 clockLoop(true);
}
const pairWatch=new IntersectionObserver(entries=>{
 for(const entry of entries){
  if(!entry.target.isConnected)continue;
  inView=entry.isIntersecting&&entry.intersectionRatio>.35;
  clockLoop(true);
 }
},{threshold:[0,.36,.6]});
document.addEventListener('visibilitychange',()=>{if(pairs().length)clockLoop(true)});
window.addEventListener('message',e=>{
 const a=e.data;
 if(a?.project!=='navFrame')return;
 const f=[labPhone(),...pairs()].find(frame=>frame&&frame.contentWindow===e.source);
 if(!f||f.dataset.serial!==a.serial)return;
 if(Number.isFinite(a.wheel)){
  const box=document.querySelector('.scroller');if(!box)return;
  if(getComputedStyle(box).position==='static')window.scrollBy({top:a.wheel,behavior:'instant'});else box.scrollTop+=a.wheel;
  return;
 }
 const mini=f.parentElement.dataset.mini;
 if(a.ready){
  f.dataset.ready='true';
  if(mini){postNav(f,{store:pairStore});clockLoop(true)}
  else postNav(f,{store,variant:variants[selected],floating:floatBar,reduced:snap});
  return;
 }
 if(mini){
  if(a.takeover||Number.isInteger(a.pick)){
   setLoop(false);
   if(Number.isInteger(a.pick)&&a.store===pairStore)pairs().forEach(sibling=>{if(sibling!==f)postNav(sibling,{pick:a.pick})});
  }
 }else if(storeKeys.includes(a.store)){store=a.store;syncStore()}
});
function resetNav(){
 clearTimeout(pairTimer);pairWatch.disconnect();navSize.disconnect();cycling=inView=false;
 selected='a1';store=pairStore='food';snap=motion.matches;floatBar=true;
 variants={p0:'rise',a1:'flat',a2:'spec',b1:'rise',b2:'rise'};
}
function initNav(){
 mountNav();
 pairs().forEach(f=>configureFrame(f,'a1',{small:true,still:f.parentElement.dataset.mini==='instant'||motion.matches}));
 setLoop(!motion.matches);pairWatch.observe(document.querySelector('.pairGrid'));
}
function navClick(b){
 const d=b.dataset;
 if(d.loop!==undefined){setLoop(!cycling,true);return}
 if(d.pair){setLoop(false);showPair(d.pair);return}
 if(d.demo&&d.demo!==selected){
  selected=d.demo;
  document.querySelectorAll('[data-demo]').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));
  document.querySelector('.demoCopy').textContent=demos.find(n=>n[0]===selected)[3];
  document.querySelector('.variations').innerHTML=navOptions();mountNav();
 }
 if(d.variant){
  variants[selected]=d.variant;
  document.querySelectorAll('[data-variant]').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));
  postNav(labPhone(),{variant:d.variant});
 }
 if(d.floating!==undefined){
  floatBar=!floatBar;b.setAttribute('aria-checked',String(floatBar));postNav(labPhone(),{floating:floatBar});
 }
 if(d.reduce!==undefined){
  snap=!snap;b.setAttribute('aria-checked',String(snap));postNav(labPhone(),{reduced:snap});
 }
 if(d.store)changeStore(d.store);
 if(d.try){
  changeStore(d.try);
  if(innerWidth<=610)document.querySelector('.stagePhone').scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});else jump(2)
 }
}
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{
 if(!pairs().length||!e.matches)return;
 setLoop(false);postNav(pairs()[1],{reduced:true});
 snap=true;postNav(labPhone(),{reduced:true});document.querySelector('[data-reduce]')?.setAttribute('aria-checked','true');
});
