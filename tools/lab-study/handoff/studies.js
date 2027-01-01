'use strict';
const $=(q,root=document)=>root.querySelector(q), $$=(q,root=document)=>[...root.querySelectorAll(q)];
const pathData={
 arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',back:'<path d="M20 12H5m6-6-6 6 6 6"/>',
 up:'<path d="M12 20V4m-6 6 6-6 6 6"/>', diagonal:'<path d="M6 18 18 6M6 6h12v12"/>',
 close:'<path d="m5 5 14 14M19 5 5 19"/>',more:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
 home:'<path fill="currentColor" stroke="none" d="M1.7 10.7 11 1.8a1.4 1.4 0 0 1 2 0l9.3 8.9-1.4 1.5L12 3.9l-8.8 8.3zM4 13l8-7.4 8 7.4v7a2 2 0 0 1-2 2h-3v-6H9v6H6a2 2 0 0 1-2-2z"/>',
 folder:'<path fill="currentColor" stroke="none" d="M1.5 5.6A2.6 2.6 0 0 1 4 3h5l2.4 2.3H20c1.7 0 2.5 1.2 2.5 2.6H1.5zm0 3.7h21v9A2.7 2.7 0 0 1 20 21H4a2.7 2.7 0 0 1-2.5-2.7z"/>',
 flow:'<path d="m6 12 11-6M6 12l11 6"/><g fill="currentColor"><circle cx="5" cy="12" r="2.6"/><circle cx="18" cy="5" r="2.6"/><circle cx="18" cy="19" r="2.6"/></g>',
 lab:'<path d="M8 3h8m-6 0v7L3 19q-1 2 2 2h14q3 0 2-2l-7-9V3"/><path fill="currentColor" stroke="none" d="M3.4 20 7 14.6q3-2 5 0t5 0l4 5.4z"/>',
 note:'<path d="M5 2.5h9l5 5v14H5z" fill="currentColor"/><path d="M14 2.5v6h5M8 14h7m-7 3h4" stroke="#ddd" stroke-width="1.5"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 tick:'<path d="m5 12 5 5L20 7"/>'
};
const icon=k=>`<svg class="ico" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true">${pathData[k]}</svg>`;
pathData.play='<path fill="currentColor" stroke="none" d="M5 4q0-2 2-1l14 8q1.7 1 0 2L7 21q-2 1-2-1Z"/>';
pathData.pause='<path stroke-width="4" d="M8 5v14M16 5v14"/>';
pathData.replay='<path d="M3.5 11a8.6 8.6 0 1 1 2 7M3 4v7h7"/>';
pathData.sliders='<path d="M3 7h5m4 0h9M3 17h10m4 0h4"/><circle cx="10" cy="7" r="2.3"/><circle cx="15" cy="17" r="2.3"/>';
const host='https://portfolio-iteration-4ps8.vercel.app/lab/04-profile';
const projects={
 nav:{slug:'swiggy-nav',title:'Multi-store bottom nav',initial:'S',credit:'Swiggy · 2026',source:host+'/lab/swiggy-nav',summary:'A tap at the top changes the navigation at the bottom.',tags:['Interaction','Navigation','Motion system'],
 fields:[['App','Swiggy · 2026'],['Role','Product motion design'],['Project type','Interaction study'],['Focus','Switching between stores']],
 sections:['The store switch','Five prototypes','Anatomy of a drop','When the bar disappears']},
 motion:{slug:'motion-system',title:'Motion design system',initial:'M',credit:'Design & build · 2026',source:host+'/motion',summary:'How a single motion decision carries across screens.',tags:['Motion tokens','Interaction','System'],
 fields:[['Year','2026'],['Role','Design & build'],['Platform','Mobile first'],['Focus','Motion tokens and states']],
 sections:['The first tap','Component library','Trace a token','Calm or Brisk','Interruption']}
};
const keys=Object.keys(projects);
const view=$('#view'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const tags=p=>`<ul class="tags">${p.tags.map(t=>`<li>${t}</li>`).join('')}</ul>`;
const arrow=`<span class="round">${icon('arrow')}</span>`;
const stores={
 food:['Food','Bolt','Gourmet','Reorder','Eat Right'],
 instamart:['Instamart','Categories','Print','Reorder','Promo'],
 dineout:['Dineout','Bites','My Corner','Scenes','Promo'],
 scenes:[],giftables:['Giftables','All Categories']
};
const storeKeys=Object.keys(stores);
const storeName=k=>k[0].toUpperCase()+k.slice(1);
function bar(k,sel=0){
 return `<div class="strip ${k}" aria-label="${storeName(k)} navigation">${stores[k].map((v,i)=>`<div class="slot ${i===sel?'on':''}"><span>${marks[v==='Promo'?'promo':k[0]+(i+1)]}</span>${v}</div>`).join('')}</div>`
}
function hero(k){
 return `<div class="hero hero-${k}">${k==='nav'?`<div class="scene">
 <svg viewBox="0 0 1100 500" class="orbits" fill="none" aria-hidden="true"><g stroke="#ffe8cf"><circle cx="888" cy="251" r="345" stroke-width="148" opacity=".1"/><circle cx="888" cy="251" r="263" stroke-width="1.4" opacity=".55"/><circle cx="888" cy="251" r="425" opacity=".55"/></g>
 <path d="M 374 -48 C 517 70 326 154 442 218 S 656 202 591 358 S 380 473 469 572" stroke="#fff8db" stroke-width="2.7" stroke-dasharray="7 10" stroke-linecap="round" opacity=".82"/></svg>
 <div class="heroLabel swig">Swiggy</div><div class="coverTitle">One bar.<br>Five stores.</div>
 <div class="fiveDots">${storeKeys.map(k=>`<i class="${k}"></i>`).join('')}</div>
 <div class="deck">${bar('dineout')+bar('instamart')+bar('food')}</div><div class="dropOrb"></div>
 </div>`:coverStates()}</div>`
}
function rail(k){
 const items=[['home','Portfolio',host],['folder','Projects',host+'/projects'],['flow','Try the interaction',k?'jump':'nav'],['lab','Lab','lab'],['note','Original study',k?projects[k].source:'motion']];
 return `<nav class="rail" aria-label="Portfolio">${items.map(([id,title,action])=>{
 let attr=action.startsWith('https')?`href="${action}" target="_blank" rel="noopener"`:action==='jump'?'data-jump="2"':`data-go="${action}"`;
 let tag=attr.startsWith('href')?'a':'button';if(!k&&id==='flow')title=projects.nav.title;if(!k&&id==='note')title=projects.motion.title;
 return `<${tag} ${attr} class="${id==='lab'?'active':''}" aria-label="${title}" data-tip="${title}">${icon(id)}</${tag}>`
 }).join('')}</nav>`;
}
function side(k){
 const p=projects[k],nk=keys.find(n=>n!==k),next=projects[nk];
 return `<aside class="side"><button class="panel next" data-go="${nk}" aria-label="Next project, ${next.title}"><div class="muted">Next project</div><h2>${next.title}</h2><p>${next.summary}</p><div class="org">${next.credit}</div><span class="letter" aria-hidden="true">${next.initial}</span>${arrow}</button>
 <div class="panel toc"><h3>In this project</h3><nav>${p.sections.map((name,i)=>`<button data-jump="${i+1}"><span>0${i+1}</span>${name}</button>`).join('')}</nav><a class="all" href="${p.source}" rel="noopener" target="_blank">Open original study ${icon('diagonal')}</a></div></aside>`
}
function project(k){
 const p=projects[k];
 return `<div class="layout ${k}">${rail(k)}<div class="stage"><header class="head"><div><button class="back" data-go="lab">${icon('back')} Lab</button><h1>${p.title}</h1></div><div class="blurb"><p>${p.summary}</p>${tags(p)}</div></header>
 <div class="work"><div class="scroller-box"><div class="scroller" aria-label="${p.title} case study" tabindex="0"><article class="story">${hero(k)}<dl class="panel facts">${p.fields.map(([key,v])=>`<div><dt>${key}</dt><dd>${v}</dd></div>`).join('')}</dl>
 ${k==='nav'?navStory():motionStory()}
 <footer><a href="${p.source}" rel="noopener" target="_blank">Open original study ${icon('diagonal')}</a><button data-jump="0">Back to top ${icon('up')}</button></footer></article></div><div class="scroll-line" aria-hidden="true"><i></i></div></div>${side(k)}</div></div></div>`
}
function indexPage(){
 return `<div class="layout index">${rail()}<div class="stage"><header class="head"><h1>Lab</h1><p>Two experiments in product motion and interaction.</p></header><div class="tiles">${keys.map(k=>{let p=projects[k];return `<button class="indexTile ${k}" data-go="${k}">${hero(k)}<div class="tileintro"><small>${p.credit}</small><h2>${p.title}</h2><p>${p.summary}</p>${arrow}</div></button>`}).join('')}</div></div></div>`
}
const intro=(n,title,copy,content,cl='')=>`<section class="chapter panel ${cl}" data-section="${n}"><header><h2>${title}</h2><p>${copy}</p></header>${content}</section>`;
const range=(id,label,max,value)=>`<div class="time" data-clock="${id}"><button data-play="${id}" aria-label="Play ${label}">${icon('play')}<span>Play</span></button><input type="range" aria-label="Scrub ${label}" min="0" max="${max}" step="1" value="${value}"><output>${value} ms</output></div>`;


// Opening comparison and the full device share the same Lab experiments.
const demos=[
 ['p0','00','Foundation','The available width is split evenly. Switch from Food to Giftables to see five destinations become two.','Base'],
 ['a1','A1','Card shuffle','The incoming bar lifts as the old one slips behind it. Try a slight tilt to see how it changes the handoff.','Exchange'],
 ['a2','A2','Directional slide','The page and bar move together. Change the direction to see which way feels natural when you pick a store to the right.','Exchange'],
 ['b1','B1','Cavity ball','Tap the first and last items. The curve bends near the edge to keep the ball centred over the icon.','Transform'],
 ['b2','B2','Colour drop','Tap a store at the top. The page and the bar change together when the dot lands on the first icon.','Transform']
];
function livePair(){
 return `<div class="compareN" data-current="food">
  <div class="compareTools">
   <div class="pairTabs" role="group" aria-label="Switch both bars">
    <button data-pair="food" class="food" aria-pressed="true">Food</button>
    <button data-pair="instamart" class="instamart" aria-pressed="false">Instamart</button>
   </div>
   <button data-loop class="loopBtn"></button>
  </div>
  <div class="pairGrid">
  ${[['instant','Instant switch','The new bar replaces the old one.'],['shuffle','Card shuffle','Both bars are visible as they trade places.']].map(([id,title,note])=>`<figure class="pairFig">
   <div class="barWindow" data-mini="${id}"><iframe sandbox="allow-scripts" title="${title} · try the navigation items"></iframe></div>
   <figcaption><h3>${title} <small>${id==='instant'?'0':'520'} ms</small></h3><p>${note}</p></figcaption></figure>`).join('')}
  </div>
  <div class="pairHint"><svg viewBox="0 0 22 22" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8a4 4 0 1 1 7.6-2M7.7 10.8V6.4a1.45 1.45 0 1 1 2.9 0v4.1l1.7-1a1.5 1.5 0 0 1 2 1 1.55 1.55 0 0 1 2.5.9c.8-.3 2.3-.2 2 2l-.7 4.1a3 3 0 0 1-3 2.4H11c-1.4 0-2.1-.5-2.8-1.3L4.5 14a1.5 1.5 0 0 1 2.1-2l1.1.8z"/></svg>Tap a store or an icon in either bar to take over.</div>
 </div>`;
}
function navStory(){
 return intro(1,'Where did my tabs go?','When I switched from Food to Instamart, the bottom menu changed all at once. Would a brief overlap make the switch easier to follow?',livePair(),'comparePanel')+
 intro(2,'Does each store need its own bar?','I tried swapping the whole bar and changing individual items in place. Pick a prototype, switch stores at the top of the phone, then tap an icon at the bottom.',`
 <div class="labBench"><div class="controlBench">
 <div class="pickList" role="group" aria-label="Navigation prototype">${demos.map(([id,num,title,desc,group],i)=>`${[0,1,3].includes(i)?`<small>${group}</small>`:''}<button data-demo="${id}" aria-pressed="${i===1}"><span>${num}</span>${title} ${icon('arrow')}</button>`).join('')}</div>
 <p class="demoCopy" aria-live="polite">${demos[1][3]}</p>
 <div class="variations">${navOptions()}</div>
 <div class="benchBtns"><button class="snap" role="switch" aria-checked="true" data-floating><i></i>Floating bar</button><button class="snap" role="switch" aria-checked="${motion.matches}" data-reduce><i></i>Reduced motion</button></div></div>
 <div class="stagePhone"><div class="prototype"><iframe sandbox="allow-scripts" title="Interactive Swiggy navigation"></iframe></div></div>
 </div>
 <div class="storePicker" role="group" aria-label="Choose a store">${storeKeys.map(k=>`<button class="${k}" data-store="${k}" aria-pressed="${k==='food'}"><i></i>${storeName(k)}</button>`).join('')}</div>`,'navExperiment')+
 intro(3,'What happens in half a second?','For Colour drop, I wanted the dot to feel like it had weight. It slows to a stop above the tab, accelerates on the way down and disappears as the new bar arrives.',`
 <div class="arcPrint"><div class="arcArt">
 <div class="arcTab">Instamart</div>
 <svg viewBox="0 0 800 380" fill="none" aria-hidden="true">
 <path class="arcPath" stroke="#f6e9ff" stroke-opacity=".6" stroke-width="1.5" stroke-dasharray="5 7"/>
 <g class="arcMarks"></g><circle class="arcBall" r="13" fill="#b290ff" stroke="#dfcfff" stroke-width="2"/></svg>
 <div class="arcBar">${bar('food')+bar('instamart')}</div></div>
 <div class="arcText">${[['00','Lift','165 ms'],['01','Fall','345 ms'],['02','Land','510 ms total']].map(([n,title,detail])=>`<div><span>${n}</span><h3>${title}</h3><p>${detail}</p></div>`).join('')}</div>
 ${range('arc','colour drop',510,358)}</div>`,'arcPanel')+
 intro(4,'Five items, two, then none.','Food has five destinations. Giftables only needs two. Scenes takes over the screen, so I let the bar leave completely. The store tabs at the top are still the way back.',`<div class="edgeCases">
 ${['food','giftables','scenes'].map(k=>`<button data-try="${k}" class="edge ${k}"><div class="edgeArt"><div class="edgeScreen">${k!=='scenes'?bar(k):'<span>Scenes</span>'}<i></i></div></div><div class="edgeCap"><div><h3>${storeName(k)}</h3><small>${k==='scenes'?'Full screen':stores[k].length+' equal slots'}</small></div>${icon('up')}</div></button>`).join('')}
 </div><p class="edgeNote">Pick a store to open it in the prototype. On selection, the active icon grows 10% while its highlight stays the same size.</p>`,'edgePanel')
}
function arcPoint(p){
 const up=165/510;
 const y=p<=up?39+35*((up-p)/up)**2:39+231*((p-up)/(1-up))**2;
 return [356-232*p,y]
}
function prepArc(){
 $('.arcPath').setAttribute('d',Array.from({length:101},(_,i)=>(i?'L':'M')+arcPoint(i/100).join(' ')).join(''));
 $('.arcMarks').innerHTML=Array.from({length:13},(_,i)=>{let [x,y]=arcPoint(i/12);return `<circle cx="${x}" cy="${y}" r="4" fill="#cfbaff" opacity=".85"/>`}).join('');
}
function drawArc(t){
 const [x,y]=arcPoint(t/510),ball=$('.arcBall');
 ball.setAttribute('cx',x);ball.setAttribute('cy',y);
 ball.style.opacity=t===510||t===0?0:1;
 $('.arcBar').classList.toggle('landed',t===510);
 $$('.arcText>div').forEach((el,i)=>el.classList.toggle('lit',i===(t<165?0:t<510?1:2)));
}
function refreshProgress(){
 const box=$('.scroller'),line=$('.scroll-line i');if(!box||!line||box.clientHeight===0)return;
 const range=Math.max(box.scrollHeight-box.clientHeight,1),max=box.clientHeight-100;
 const handle=Math.min(1,max/(range+max));
 const progress=Math.min(1,Math.max(0,box.scrollTop/range));
 line.style.height=handle*100+'%';line.style.top=progress*(1-handle)*100+'%';
 const nav=$$('.toc nav button'),start=box.getBoundingClientRect().top+92;
 let current=0;
 for(const s of $$('.chapter,.storyEnd')){if(s.getBoundingClientRect().top<=start+max*.36)current=+s.dataset.section}
 if(progress>.98)current=nav.length;else if(box.scrollTop<3)current=0;
 nav.forEach((b,i)=>b.classList.toggle('here',current===i+1));
}
let watchLayout=new ResizeObserver(()=>requestAnimationFrame(refreshProgress));
function jump(n=0){
 let box=$('.scroller'),dest=$('[data-section="'+n+'"]');
 if(!box)return;
 const behavior=motion.matches?'instant':'smooth';
 if(n===2&&key==='nav'&&dest.offsetHeight>box.clientHeight-105)dest=$('.labBench');
 if(getComputedStyle(box).position==='static'){if(n&&dest)dest.scrollIntoView({block:"start",behavior});else window.scrollTo({top:0,behavior});return}
 box.scrollTo({top:n&&dest?dest.getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop-92:0,behavior})

}
let key='lab',playing={};
function drawTime(id,t){
 const row=$('[data-clock="'+id+'"]');if(!row)return;
 const input=$('input',row);
 t=Math.round(Math.max(0,Math.min(+input.max,t)));input.value=t;
 $('output',row).textContent=t+' ms';
 if(id==='arc')drawArc(t);
}
function stopTime(id){
 if(playing[id])cancelAnimationFrame(playing[id]);
 delete playing[id];
 let b=$('[data-play="'+id+'"]');
 if(b){let input=$('input',b.parentNode),done=+input.value===+input.max;
 b.innerHTML=icon(done?'replay':'play')+(done?'Replay':'Play');b.setAttribute('aria-label',(done?'Replay':'Play')+' '+input.getAttribute('aria-label').slice(6))}
}
function playTime(id){
 if(playing[id]){stopTime(id);return}
 const b=$('[data-play="'+id+'"]'),input=$('input',b.parentNode),max=+input.max;
 let start=performance.now(),from=+input.value===max||!input.dataset.started?0:+input.value;
 input.dataset.started=1;
 if(motion.matches){drawTime(id,max);stopTime(id);return}
 b.innerHTML=icon('pause')+'Pause';b.setAttribute('aria-label','Pause '+input.getAttribute('aria-label').slice(6));
 function step(now){
  const t=from+(now-start);drawTime(id,t);
  if(t>=max)stopTime(id);else playing[id]=requestAnimationFrame(step)
 }
 playing[id]=requestAnimationFrame(step)
}
function go(id){
 const hash='#'+(projects[id]?.slug||'lab');
 if(location.hash===hash)render();else location.hash=hash;
}
function render(){
 clearMotion();Object.keys(playing).forEach(stopTime);watchLayout.disconnect();resetNav();
 const slug=location.hash.slice(1);
 key=keys.find(k=>projects[k].slug===slug)||'lab';
 view.className='';view.innerHTML=key==='lab'?indexPage():project(key);
 document.title=(key==='lab'?'Lab':projects[key].title)+' · Nitish Bhardwaj';
 window.scrollTo({top:0,behavior:'instant'});void view.offsetWidth;view.className='newView';
 if(key==='lab')return;
 watchLayout.observe($('.story'));$('.scroller').addEventListener('scroll',refreshProgress,{passive:true});
 if(key==='nav'){prepArc();initNav()}else initMotion();
 $$('[data-clock]').forEach(el=>drawTime(el.dataset.clock,+$('input',el).value));
 requestAnimationFrame(refreshProgress);
}
view.addEventListener('input',e=>{if(e.target.matches('.time input')){let id=e.target.closest('.time').dataset.clock;e.target.dataset.started=1;drawTime(id,+e.target.value);stopTime(id)}});
view.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b){
  if(key==='motion'&&e.target.matches('[data-dismiss]'))changeSheet(e.target.closest('.shop').dataset.shop,false);
  return
 }
 const d=b.dataset;
 if(d.go){go(d.go);return}
 if(d.jump!==undefined){jump(+d.jump);return}
 if(d.play){playTime(d.play);return}
 if(key==='nav')navClick(b);
 if(key==='motion')motionClick(b);
});
window.addEventListener('resize',refreshProgress);
window.addEventListener('hashchange',render);
window.addEventListener('load',refreshProgress);
document.addEventListener('wheel',e=>{
 const win=$('.scroller');if(!win||e.target.closest('.scroller')||getComputedStyle(win).position==='static'||e.ctrlKey)return;
 win.scrollTop+=e.deltaY*(e.deltaMode===1?16:1)
},{passive:true});

// Motion design system
// Diagram links follow the portfolio token map. The timing presets below belong to its separate live example.
const links=[
 ['feedback','dur.xs','ease.settle',['touch.press','order.error'],'A button compresses on tap. A failed order reveals a retry action with the same short response.'],
 ['enter','dur.l','ease.settle',['drawer.open','nav.switch','switch.on','stepper.open'],'The drawer, switch and stepper take the full duration. The tab indicator uses three quarters of it.'],
 ['exit','dur.s','ease.launch',['drawer.dismiss','switch.off','stepper.close'],'Closing the drawer, turning off the switch and removing the last item all use the shorter exit.'],
 ['continuity','dur.m','ease.carry',['page.push','stepper.change'],'The direction of travel helps you follow a page change or see whether a quantity went up or down.'],
 ['celebrate','dur.l','ease.spring',['order.success'],'A completed order earns more emphasis than a tap someone repeats all day.']
];
const specs=Object.fromEntries([...Object.values(catalogue).sort((a,b)=>a.ms-b.ms).map(t=>[t.id,t.ms+' ms']),...Object.values(catalogue).map(t=>['ease.'+t.ease,''])]);
const influences=links.flatMap(row=>row[3]);
const graphColumns=[Object.keys(specs),links.map(row=>'motion.'+row[0]),influences];
function traceMap(){
 return `<div class="map"><div class="sockets"><svg class="wires" aria-hidden="true"></svg>${graphColumns.map((arr,i)=>`<div class="mapCol"><b>${['Primitives','Semantic tokens','Components'][i]}</b><div>${arr.map(id=>`<button data-token="${id}" aria-pressed="false"><code>${id}</code>${specs[id]?`<small>${specs[id]}</small>`:''}</button>`).join('')}</div></div>`).join('')}</div>
 <div class="mapResult" aria-live="polite"><span></span><p></p></div></div>`
}
function trace(name){
 const chosen=links.filter(([id,d,e,c])=>['motion.'+id,d,e,...c].includes(name));
 const lit=chosen.flatMap(([id,d,e,c])=>['motion.'+id,d,e,...c]);
 $$('[data-token]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.token===name));b.classList.toggle('hit',lit.includes(b.dataset.token))});
 $('.mapResult span').textContent=name;
 $('.mapResult p').textContent=chosen.length===1?chosen[0][4]:name==='dur.l'?'A drawer and an order confirmation both use 420 ms. Their easing curves give them different characters.':'The same settling curve gives a short press and a longer arrival a related feel.';
 wire();
}
function wire(){
 const box=$('.sockets');if(!box)return;
 const svg=$('.wires'),bounds=box.getBoundingClientRect();
 const rect=id=>$('[data-token="'+id+'"]').getBoundingClientRect();
 let markup=[];
 for(const [token,duration,ease,instances] of links){
  const centre='motion.'+token;
  const lit=$('[data-token="'+centre+'"]').classList.contains('hit');
  for(const [from,to] of [[duration,centre],[ease,centre],...instances.map(c=>[centre,c])]){
   const a=rect(from),b=rect(to),x1=a.right-bounds.left,x2=b.left-bounds.left,dx=(x2-x1)*.54;
   const y1=a.top+a.height/2-bounds.top,y2=b.top+b.height/2-bounds.top;
   markup[lit?'push':'unshift'](`<path d="M${x1} ${y1} C${x1+dx} ${y1},${x2-dx} ${y2},${x2} ${y2}" stroke="${lit?'#d2fa7a':'#44454b'}" stroke-width="${lit?1.9:1.1}"/>`)
  }
 }
 svg.innerHTML=markup.join('');
}
const graphWatch=new ResizeObserver(()=>wire());
function audioGraphic(i){
 // Product drawings are illustrative. All sheet examples use the same illustration.
 const name='paint'+i;
 return `<svg aria-hidden="true" class="shopArt" viewBox="0 0 400 192" fill="none">
 <defs>
 <linearGradient id="${name}1" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#f7ffce"/><stop offset=".35" stop-color="#d7fa71"/><stop offset=".8" stop-color="#a5bd48"/><stop offset="1" stop-color="#728038"/></linearGradient>
 <linearGradient id="${name}2"><stop stop-color="#37373b"/><stop offset=".22" stop-color="#696966"/><stop offset=".58" stop-color="#333330"/><stop offset=".86" stop-color="#0f1010"/><stop offset="1" stop-color="#252625"/></linearGradient>
 <linearGradient id="${name}3" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#ededed"/><stop offset=".46" stop-color="#b6b8bd"/><stop offset="1" stop-color="#747577"/></linearGradient>
 <radialGradient id="${name}4"><stop stop-color="#111" stop-opacity=".26"/><stop offset="1" stop-color="#111" stop-opacity="0"/></radialGradient>
 <pattern id="${name}p" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".82" fill="#181927"/></pattern>
 </defs>
 <rect width="194" height="192" rx="18" fill="#e8e9e4"/><rect x="206" width="194" height="192" rx="18" fill="#e3e1f2"/>
 <ellipse cx="96" cy="164" rx="83" ry="11" fill="url(#${name}4)"/><ellipse cx="306" cy="162" rx="83" ry="11" fill="url(#${name}4)"/>
 <g transform="translate(97 96) rotate(-18)">
 <path d="M-57 20V-6A57 57 0 1 1 57 -6V20" stroke="#6f8233" stroke-width="14"/><path d="M-57 16V-9A57 57 0 1 1 57 -9V16" stroke="url(#${name}1)" stroke-width="13"/>
 <path d="M-48 -41Q-11 -92 40 -53" stroke="#f9ffe8" stroke-width="1.5" stroke-linecap="round"/>
 ${[-1,1].map(side=>`<g transform="scale(${side} 1) translate(39 30) rotate(17)"><rect x="5" y="-28" rx="14" width="26" height="57" fill="url(#${name}1)"/><rect x="-14" y="-32" rx="13" width="25" height="63" fill="url(#${name}2)"/><rect x="16" y="-35" rx="4" width="9" height="33" fill="url(#${name}1)"/><circle cx="20.5" cy="-1" r="2.2" fill="#788141"/></g>`).join('')}</g>
 <g transform="translate(304 96) rotate(12)"><rect x="-46" y="-61" width="92" height="122" rx="25" fill="url(#${name}3)"/>
 <rect x="-46" y="-65" width="92" height="121" rx="25" fill="#303037"/><rect x="-43" y="-62" width="86" height="115" rx="22" fill="url(#${name}p)"/>
 <circle cy="4" r="31" stroke="#62626c" stroke-width="1.5"/><circle cy="4" r="27" stroke="#0c0c16" stroke-width="3"/>
 <circle cy="4" r="17" fill="url(#${name}2)"/><path d="M-11 -41h22" stroke="#ddff94" stroke-width="3" stroke-linecap="round"/></g></svg>`
}
function shop(i,group){
 return `<div class="shop" data-shop="${group}" id="sample-${i}">
 <div class="catalog"><div class="filterBar"><span>${icon('more')}Search 3,400 items</span><button data-filter="open" aria-expanded="false" aria-controls="filters-${i}">${icon('sliders')} Filters</button></div>
 <div class="productGrid">${audioGraphic(i)}<div class="productNames"><span>Headphones</span><span>Speaker</span></div></div>
 <div class="skeleton"></div></div>
 <div class="scrim" data-dismiss></div><div class="drawer" id="filters-${i}" inert>
 <div class="handle"></div><div class="drawerHeading">Filters <button data-filter="close" aria-label="Close filters">${icon('close')}</button></div>
 <p>Availability</p><div class="checks"><button data-stock="stock" aria-pressed="false">In stock ${icon('tick')}</button><button data-stock="all" aria-pressed="true">All items ${icon('tick')}</button></div>
 <button class="showResults" data-filter="apply">Show results</button></div>
 </div>`
}
function motionStory(){
 return intro(1,'Did my tap register?','Tap Filters on either screen. Without the system, a short pause leaves the tap unanswered. With it, the button responds immediately and the drawer settles into place.',`
 <div class="twins">${['Without the system','With the system'].map((v,i)=>`<div class="twin"><div class="twinLabel"><i></i>${v}</div>${shop(i,'compare')}</div>`).join('')}</div>
 <div class="compareFooter"><button class="blackbtn" data-both="compare" aria-expanded="false">${icon('sliders')} Open filters</button><p class="caption">The delay is simulated. Try selecting In stock on either screen.</p></div>`,'drawerPanel')+
 partsPanel()+
 intro(3,'Where does a duration come from?','I start with the intent. A press needs quick feedback, while an order confirmation needs time to register. Select a token to trace its duration, easing and the components that use it.',traceMap()+`<button class="backParts" data-jump="2">${icon('up')} Back to components</button>`,'tokenPanel')+
 intro(4,'How fast should the drawer open?','Choose a preset, open Filters and switch between Discover and Saved. The tab indicator takes three quarters of the drawer’s entry time, so one change affects both components.',`
 <div class="tuner"><div class="tuneControls">
 <div class="pillRow" role="group" aria-label="Entry timing">${['Calm','Brisk'].map((n,i)=>`<button data-pace="${i?300:420}" aria-pressed="${!i}">${n}</button>`).join('')}</div>
 <div class="paceName">motion.enter</div><div class="timing"><span>420</span><small>ms</small></div>
 <div class="meters">${['Drawer opens','Tab switches','Drawer closes'].map(n=>`<div class="meter"><div><span>${n}</span><strong></strong></div><i></i></div>`).join('')}</div>
 <button class="blackbtn" data-both="tune" aria-expanded="false">${icon('sliders')} Open filters</button>
 </div>
 <div class="tuneVisual">${shop(2,'tune')}<div class="sampleTabs"><div role="group" aria-label="Product collection"><i></i><button data-collection="discover" aria-pressed="true">Discover</button><button data-collection="saved" aria-pressed="false">Saved</button></div></div></div>
 </div>
 <p class="caption">The preset demo keeps the exit at 260 ms. The token map shows the separate 200 ms dismissal rule.</p>`,'tempoPanel')+
 intro(5,'What if I change my mind?','Open the drawer, then close it before it settles. It reverses from its current position. Try the same action with reduced motion.',`
 <div class="interrupt"><div class="interruptCopy"><small>Drawer behaviour</small><h3 aria-live="polite" class="status">Closed</h3>
 <button class="blackbtn" data-toggle-drawer data-both="interrupt" aria-expanded="false" aria-controls="drawerSample">Open drawer ${icon('up')}</button>
 <button class="snap" role="switch" data-snap aria-checked="${motion.matches}"><i></i>Reduced motion</button></div>
 <div id="drawerSample">${shop(3,'interrupt')}</div></div>
 <p class="caption">Reduced motion keeps the chosen filter and changes the drawer state immediately.</p>`,'interruptPanel')
}
const sheetState={},sheetRef=new WeakMap();
let pace=420,instant=false;
function setPace(n){
 pace=n;$$('[data-pace]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.pace===n)));
 $('.timing span').textContent=n;
 $$('.meter').forEach((el,i)=>{const ms=[n,n*.75,260][i];$('strong',el).textContent=ms+' ms';$('i',el).style.setProperty('--len',ms/420*100+'%')});
 $('.sampleTabs').style.setProperty('--tabTime',n*.75+'ms');
}
function clearMotion(){
 clearParts();graphWatch.disconnect();
 $$('.shop').forEach(el=>{const m=sheetRef.get(el);if(m){cancelAnimationFrame(m.job);clearTimeout(m.wait)}});
}
function displaySheet(el,p,dim=p,press=0){
 el.style.setProperty('--y',(1-p)*103+'%');el.style.setProperty('--shade',dim*.43);
 el.style.setProperty('--press',1-press*.08);
}
function syncStock(group){
 const state=sheetState[group];
 $$('[data-shop="'+group+'"]').forEach(el=>{
   $$('[data-stock]',el).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.stock===state.draft)));
   const limited=state.saved==='stock';
   el.classList.toggle('filtered',limited);
   $('[data-filter=open]',el).innerHTML=icon('sliders')+(limited?'Filters (1)':'Filters');
   $('.filterBar span',el).innerHTML=icon('more')+(limited?'In stock':state.collection==='saved'?'Saved items':'Search 3,400 items');
   $('[data-filter=apply]',el).textContent=state.draft==='stock'?'Show 1 result':'Show results';
 });
}
function changeSheet(group,open,apply=false,force=false){
 const state=sheetState[group],wasOpen=state.open;
 if(!force&&wasOpen===open)return;
 state.open=open;
 if(!open&&apply)state.saved=state.draft;
 if(open)state.draft=state.saved;
 syncStock(group);
 const btn=$('[data-both="'+group+'"]'),status=group==='interrupt'?$('.status'):null;
 btn.setAttribute('aria-expanded',String(open));
 btn.innerHTML=status?(open?'Close drawer '+icon('close'):'Open drawer '+icon('up')):icon(open?'close':'sliders')+(open?' Close filters':' Open filters');
 if(status)status.textContent=open?'Opening':'Closing';
 const reduced=motion.matches||(group==='interrupt'&&instant);
 $$('[data-shop="'+group+'"]').forEach((el,index)=>{
   const m=sheetRef.get(el),target=+open;
   clearTimeout(m.wait);cancelAnimationFrame(m.job);
   const from=m.p,start=performance.now(),dist=Math.abs(target-from);
   const delayed=group==='compare'&&index===0&&!reduced;
   const duration=reduced||delayed?0:dist*(open?(group==='tune'?pace:420):(group==='compare'?200:260));
   const sheet=$('.drawer',el),trigger=$('[data-filter=open]',el),scrim=$('.scrim',el);
   trigger.setAttribute('aria-expanded',String(open));
   scrim.style.pointerEvents=open?'auto':'none';
   if(!open&&sheet.contains(document.activeElement))trigger.focus({preventScroll:true});
   sheet.inert=!open;
   if(open&&document.activeElement===trigger)$('[data-filter=close]',el).focus({preventScroll:true});
   const step=now=>{
    const u=duration?Math.min(1,Math.max(0,(now-start)/duration)):1;
    m.p=from+(target-from)*(open?1-(1-u)**3:u*u);
    const pressure=open&&duration?Math.max(0,1-Math.abs(60-(now-start))/60):0;
    displaySheet(el,m.p,m.p,pressure);
    if(u<1)m.job=requestAnimationFrame(step);
    else if(status)status.textContent=open?'Open':'Closed';
   };
   if(delayed&&open)m.wait=setTimeout(()=>step(performance.now()),250);
   else step(start);
 });
}
function initMotion(){
 instant=motion.matches;
 for(const id of ['compare','tune','interrupt'])sheetState[id]={open:false,saved:'all',draft:'all',collection:'discover'};
 $$('.shop').forEach(el=>{sheetRef.set(el,{p:0,job:0,wait:0});displaySheet(el,0)});
 initParts();graphWatch.disconnect();graphWatch.observe($('.sockets'));trace('motion.enter');
 setPace(420);document.fonts.ready.then(wire);
}
function motionClick(b){
 const d=b.dataset,context=b.closest('.shop')?.dataset.shop;
 if(d.token)trace(d.token);
 if(d.pace)setPace(+d.pace);
 if(d.both)changeSheet(d.both,!sheetState[d.both].open);
 if(d.snap!==undefined){
  instant=!instant;b.setAttribute('aria-checked',String(instant));
  if(instant)changeSheet('interrupt',sheetState.interrupt.open,false,true)
 }
 if(d.filter&&context)changeSheet(context,d.filter==='open',d.filter==='apply');
 if(d.stock&&context){sheetState[context].draft=d.stock;syncStock(context)}
 if(d.collection){
  const saved=d.collection==='saved';
  sheetState.tune.collection=d.collection;
  const box=$('.sampleTabs');box.style.setProperty('--shift',saved?'100%':'0%');
  $$('[data-collection]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));
  $('.tuneVisual .shop').classList.toggle('savedOnly',saved);syncStock('tune');
  if(sheetState.tune.open)changeSheet('tune',false);
 }
 partClick(b);
}
document.addEventListener('keydown',e=>{
 if(key!=='motion'||e.key!=='Escape')return;
 const group=e.target.closest?.('.shop')?.dataset.shop||e.target.closest?.('[data-both]')?.dataset.both;
 if(group)changeSheet(group,false);
 else Object.keys(sheetState).forEach(g=>{if(sheetState[g].open)changeSheet(g,false)});
});
motion.addEventListener('change',ev=>{
 if(key!=='motion'||!ev.matches)return;
 if(!localReduce)$('[data-part-reduce]').click();
 if(!instant)$('[data-snap]').click();
 for(const group of Object.keys(sheetState))changeSheet(group,sheetState[group].open,false,true);
});
render();
