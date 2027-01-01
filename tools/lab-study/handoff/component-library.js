'use strict';
// Each example owns its events, reachable states and motion rules.
// The graph, transition rows and actual CSS / Web Animations share this dictionary.
const catalogue={
 feedback:{id:'dur.xs',ms:120,ease:'settle',bezier:'cubic-bezier(.2,.8,.28,1)'},
 enter:{id:'dur.l',ms:420,ease:'settle',bezier:'cubic-bezier(.2,.8,.28,1)'},
 exit:{id:'dur.s',ms:200,ease:'launch',bezier:'cubic-bezier(.55,0,.86,.45)'},
 continuity:{id:'dur.m',ms:300,ease:'carry',bezier:'cubic-bezier(.42,0,.2,1)'},
 celebrate:{id:'dur.l',ms:420,ease:'spring',bezier:'cubic-bezier(.18,1.54,.36,1)'}
};
const pieces={
 button:{
  name:'Button', title:'Place order', purpose:'Acknowledge one tap, wait for a response and let the buyer retry a failed order.',
  start:'Ready', states:['Ready','Pending','Success','Error'],
  rules:[
   ['Tap or retry','Compress the button and show progress.','feedback'],
   ['Order accepted','Draw the tick and settle into success.','celebrate'],
   ['Order failed','Reveal a retry action and explain the error.','feedback']
  ],
  edges:{Ready:{tap:['Pending',0]},Pending:{ok:['Success',1],fail:['Error',2]},Error:{tap:['Pending',0]},Success:{}}
 },
 switch:{
  name:'Switch',title:'Stock alerts',purpose:'The setting changes immediately. Tap again during travel to reverse the thumb from its current position.',
  start:'Off',states:['Off','On'],
  rules:[
   ['Press','Widen the thumb under the pointer.','feedback'],
   ['Turn on','Move the thumb right and reveal a tick.','enter'],
   ['Turn off','Move left and restore the neutral track.','exit']
  ],
  edges:{Off:{toggle:['On',1]},On:{toggle:['Off',2]}}
 },
 stepper:{
  name:'Stepper',title:'Quantity',purpose:'Start with one Add button. Once the cart has an item, show the count and keep both controls in place.',
  start:'Empty',states:['Empty','In cart','Limit'],
  rules:[
   ['Add first item','Expand the button to reveal the controls.','enter'],
   ['Change quantity','Move the number in the direction of the change.','continuity'],
   ['Remove last item','Collapse the control back to Add.','exit']
  ],
  edges:{Empty:{add:['In cart',0]},'In cart':{add:['In cart',1],limit:['Limit',1],remove:['In cart',1],last:['Empty',2]},Limit:{remove:['In cart',1]}}
 }
};
function buttonIcon(n){
 const data={
   cart:'<path d="M4 7.5h16l1 12a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/>',
   check:'<path pathLength="1" d="m4 12 5.5 5.5L20 6.8"/>',
   wait:'<circle cx="12" cy="12" r="8.6" opacity=".22"/><path d="M12 3.4a8.6 8.6 0 0 1 8.6 8.6"/>',
   plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
   undo:'<path d="M4 10a8 8 0 1 1 1.35 7M3.5 4v6h6"/>',
   error:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 3.7v.15"/>'
 };
 return `<svg aria-hidden="true" class="symbol ${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${data[n]}</svg>`;
}
function coverStates(){
 return `<div class="scene stateCover">
  <div class="motionMark"><svg width="1.24em" height="1.24em" viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" stroke="#d9fd89"><path d="m12 2 10 5-10 5L2 7z" fill="#d9fd89" stroke="none"/><path d="m3 12 9 4.5 9-4.5M3 16.5l9 4.5 9-4.5"/></svg>Component states</div>
  <div class="headingMotion">From tap<br><em>to success.</em></div>
  <div class="coverFlow" aria-hidden="true">
   <svg class="coverLinks" viewBox="0 0 1100 500" fill="none" stroke="#bfc1bd" stroke-width="2.25">
    <path d="M658 142v17q0 15 15 15h111q15 0 15 15v19M799 294v18q0 15 15 15h103q15 0 15 15v20" stroke-dasharray="5 6"/>
   </svg>
   <div class="cvReady">${buttonIcon('cart')}Place order</div>
   <div class="cvPending">${buttonIcon('wait')}Placing order</div>
   <div class="cvDone">${buttonIcon('check')}Order placed</div>
   <svg class="cvPointer" viewBox="0 0 46 50" aria-hidden="true"><path d="M5 4 41 24 24 28 17 45Z" stroke-linejoin="round" stroke-width="3" stroke="#18191c" fill="#fff"/></svg>
  </div>
 </div>`
}
function diagram(which){
 const nodes=[],paths=[],id='ar-'+which;
 function node(x,y,w,txt){
  nodes.push(`<g data-node="${txt}"><rect x="${x}" y="${y}" width="${w}" height="37" rx="10"/><text x="${x+w/2}" y="${y+23.4}">${txt}</text></g>`)
 }
 function edge(d,x,y,label,rule){
  paths.push(`<g data-edge="${rule}"><path d="${d}" fill="none" stroke-width="1.4" marker-end="url(#${id})"/><text x="${x}" y="${y}">${label}</text></g>`)
 }
 if(which==='button'){
  node(2,49,71,'Ready');node(119,49,86,'Pending');node(266,6,90,'Success');node(266,98,90,'Error');
  edge('M74 67.5H114',94,58,'Tap','start');
  edge('M206 67.5H219Q231 67.5 231 55V36Q231 24.5 243 24.5H261',225,15,'OK','ok');
  edge('M206 67.5H219Q231 67.5 231 80V105Q231 116.5 243 116.5H261',211,105,'Fail','fail');
  edge('M310 136V148Q310 158 300 158H172Q162 158 162 148V91',196,146,'Retry','retry');
 }else if(which==='switch'){
  node(23,64,82,'Off');node(253,64,82,'On');
  edge('M106 74H248',178,60,'Tap to enable','on');edge('M252 92H110',178,115,'Tap to disable','off');
 }else{
  node(0,64,76,'Empty');node(137,64,84,'In cart');node(283,64,74,'Limit');
  edge('M77 74H132',106,60,'Add','first');edge('M136 92H81',106,115,'Remove','last');
  edge('M222 74H278',252,60,'Add 3rd','limit');edge('M282 92H226',252,115,'Remove','back');
  edge('M155 63V39Q155 28 166 28H192Q203 28 203 39V58',179,16,'1 ↔ 2','count');
 }
 return `<svg class="stateMap" viewBox="-1 0 360 169" aria-hidden="true">
 <defs><marker id="${id}" orient="auto" markerWidth="5" markerHeight="6" refX="4" refY="3"><path d="M.5 .5 4 3 .5 5.5" stroke="#74747c" stroke-linecap="round" stroke-linejoin="round" fill="none"/></marker></defs>
 ${paths.join('')}${nodes.join('')}</svg>`
}
function partView(which){
 if(which==='button')return `<button class="orderBtn" data-act="tap"><span></span></button>`;
 if(which==='switch')return `<button class="stockToggle" data-act="toggle" role="switch" aria-label="Stock alerts" aria-checked="false"><span>${buttonIcon('check')}</span></button>`;
 return `<div class="countBox" role="group" aria-label="Cart quantity"><button data-act="remove" aria-label="Remove one">${buttonIcon('minus')}</button><div class="quantity" aria-hidden="true">0</div><button data-act="add" aria-label="Add one"><span>Add</span>${buttonIcon('plus')}</button></div>`
}
function partsPanel(){
 return intro(2,'Motion belongs with the component.','Each component has a visual design and a set of responses. Try the control to see its state change, then select a motion token to trace the rule behind it.',`
 <div class="partBook">
  <div class="partTop">
   <div class="partPick" role="group" aria-label="Components">${Object.entries(pieces).map(([id,o])=>`<button data-piece="${id}" aria-pressed="${id==='button'}">${o.name}</button>`).join('')}</div>
   <button class="snap" role="switch" data-part-reduce aria-checked="${motion.matches}"><i></i>Reduced motion</button>
  </div>
  <div id="componentDoc"></div>
 </div>`,'partsPanel')
}
function docCard(which){
 const def=pieces[which];
 return `<div class="partDetail" data-doc="${which}">
 <div class="specimen">
   <div class="livePart"><div class="liveHead"><span>${def.title}</span><button class="resetBtn" data-act="reset" aria-label="Reset ${def.name.toLowerCase()}">${buttonIcon('undo')} Reset</button></div>
    <div class="componentArea">${partView(which)}</div><div class="partMessage" role="status" aria-live="polite"></div>
    ${which==='button'?`<div class="outcomes" role="group" aria-label="Simulated order response"><small>Simulate</small><button data-outcome="ok" aria-pressed="true">Success</button><button data-outcome="fail" aria-pressed="false">Error</button></div>`:''}
   </div>
   <div class="machine"><div class="machineTitle"><strong>State machine</strong><span class="stateBadge"></span></div>
   ${diagram(which)}<p>${def.purpose}</p></div>
 </div>
 <div class="ruleTable" role="table" aria-label="${def.name} motion rules">
 <div class="ruleHead" role="row"><span role="columnheader">Event</span><span role="columnheader">Behaviour</span><span role="columnheader">Motion token</span></div>
 ${def.rules.map(([event,text,token],idx)=>{
 const t=catalogue[token];
 return `<div class="rule" role="row" data-rule="${idx}"><span role="cell">${event}</span><span role="cell">${text}</span><div role="cell"><button data-follow="${token}" aria-label="Trace motion.${token} in the token map"><code>motion.${token} ${icon('diagonal')}</code><small>${t.ms} ms · ${t.ease}</small></button></div></div>`
 }).join('')}
 </div></div>`
}
const demoState={};
let localReduce=false;
function newPart(which){
 return {state:pieces[which].start,via:'',rule:-1,response:'ok',count:0,timer:0};
}
function loadPart(which){
 const def=pieces[which],state=demoState[which];
 if(!def||!state)return;
 $$('[data-piece]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.piece===which)));
 $('#componentDoc').innerHTML=docCard(which);displayPart(which);
}
function displayPart(which,anim=false,direction=1){
 const root=$('[data-doc="'+which+'"]');if(!root)return;
 const model=demoState[which],st=model.state,def=pieces[which];
 root.dataset.state=st;root.classList.toggle('noMoves',localReduce);
 const reduced=localReduce||motion.matches;
 const el=$('.componentArea',root);
 for(const [css,k] of [['--tap','feedback'],['--arrival','enter'],['--departure','exit'],['--spring','celebrate']])
   el.style.setProperty(css,catalogue[k].ms+'ms');
 el.style.setProperty('--ease',catalogue.enter.bezier);el.style.setProperty('--launch',catalogue.exit.bezier);
 const txt=$('.partMessage',root);
 $('.stateBadge',root).textContent=st;
 $$('[data-node]',root).forEach(g=>g.classList.toggle('activeNode',g.dataset.node===st));
 $$('[data-edge]',root).forEach(g=>g.classList.toggle('activeEdge',g.dataset.edge===model.via));
 $$('.rule',root).forEach(row=>row.classList.toggle('currentRow',+row.dataset.rule===model.rule));
 if(which==='button'){
   const button=$('[data-act="tap"]',root);
   const [pic,word,help]={
    Ready:['cart','Place order','Tap to simulate an order.'],
    Pending:['wait','Placing order','Waiting for confirmation…'],
    Success:['check','Order placed','Order confirmed. Reset to try again.'],
    Error:['error','Try again','Order failed. Retry to complete it.']
   }[st];
   button.setAttribute('aria-disabled',String(st==='Pending'||st==='Success'));button.setAttribute('aria-busy',String(st==='Pending'));
   if(button.dataset.step!==st){
    button.dataset.step=st;
    $('span',button).innerHTML=buttonIcon(pic)+word;
    if(anim&&!reduced){
     const t=catalogue[def.rules[model.rule][2]],frames=st==='Success'?[.87,1]:[.95,1];
     button.animate(frames.map(v=>({transform:`scale(${v})`})),{duration:t.ms,easing:t.bezier});
    }
   }
   txt.textContent=help;
   $$('[data-outcome]',root).forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.outcome===model.response));b.disabled=st==='Pending'});
 }else if(which==='switch'){
   $('[data-act="toggle"]',root).setAttribute('aria-checked',String(st==='On'));
   txt.textContent=st==='On'?'Stock alerts on. Tap again to turn off.':'Tap the switch to get stock alerts.';
 }else{
   const add=$('[data-act="add"]',root),del=$('[data-act="remove"]',root),num=$('.quantity',root);
   if(!model.count&&document.activeElement===del)add.focus({preventScroll:true});
   del.disabled=!model.count;del.setAttribute('aria-hidden',String(!model.count));
   add.setAttribute('aria-disabled',String(model.count===3));
   add.setAttribute('aria-label',model.count?'Add one':'Add to cart');
   num.textContent=String(model.count);
   if(anim&&!reduced&&model.rule===1){
    num.getAnimations().forEach(a=>a.cancel());
    num.animate([{opacity:0,transform:'translateY('+direction*13+'px)'},{opacity:1,transform:'translateY(0)'}],{duration:catalogue.continuity.ms,easing:catalogue.continuity.bezier})
   }
   txt.textContent=!model.count?'Tap Add to put one item in the cart.':model.count===3?'3 in cart. You’ve reached the limit.':model.count+' in cart. Use + or − to change it.';
 }
}
function partEvent(which,evt){
 const m=demoState[which];if(!m)return;
 if(evt==='reset'){
   clearTimeout(m.timer);const response=m.response;
   demoState[which]=newPart(which);demoState[which].response=response;displayPart(which);return
 }
 if(which==='stepper'){
  if(evt==='add'&&m.count===2)evt='limit';
  if(evt==='remove'&&m.count===1)evt='last';
 }
 const next=pieces[which].edges[m.state][evt];if(!next)return;
 const retry=m.state==='Error';
 if(which==='button')m.via=evt==='tap'?(retry?'retry':'start'):evt;
 if(which==='switch')m.via=m.state==='Off'?'on':'off';
 if(which==='stepper')m.via=m.state==='Empty'?'first':m.state==='Limit'?'back':['last','limit'].includes(evt)?evt:'count';
 [m.state,m.rule]=next;
 if(which==='stepper')m.count+=evt==='last'||evt==='remove'?-1:1;
 if(m.state==='Pending'){
  if(retry)m.response='ok';
  m.timer=setTimeout(()=>{if(demoState[which]===m)partEvent(which,m.response)},1250);
 }
 displayPart(which,true,evt==='remove'?-1:1);
}
function partClick(b){
 const d=b.dataset,which=$('.partDetail')?.dataset.doc;if(!which)return;
 if(d.piece&&d.piece!==which)loadPart(d.piece);
 if(d.act)partEvent(which,d.act);
 if(d.outcome&&demoState.button.state!=='Pending'){
  demoState.button.response=d.outcome;partEvent('button','reset');
 }
 if(d.partReduce!==undefined){
  localReduce=!localReduce;b.setAttribute('aria-checked',String(localReduce));
  if(localReduce)$$('.livePart *').forEach(el=>el.getAnimations().forEach(a=>a.cancel()));
  displayPart(which);
 }
 if(d.follow){trace('motion.'+d.follow);jump(3);$('[data-token="motion.'+d.follow+'"]').focus({preventScroll:true})}
}
function clearParts(){Object.values(demoState).forEach(m=>clearTimeout(m.timer))}
function initParts(){
 localReduce=motion.matches;
 for(const id of Object.keys(pieces))demoState[id]=newPart(id);
 loadPart('button');
}

// Highlight tactile feedback while the switch is held, then show the selection.
for(const ev of ['pointerdown','pointerup','pointercancel','keydown','keyup','focusout']){
 document.addEventListener(ev,e=>{
   const root=e.target.closest?.('[data-doc="switch"]');
   if(!root||!e.target.closest('[data-act="toggle"]')||(e.type.startsWith('key')&&!['Enter',' '].includes(e.key)))return;
   if(ev==='pointerdown')root.querySelector(".stockToggle").setPointerCapture?.(e.pointerId);
   const idx=['pointerdown','keydown'].includes(ev)?0:demoState.switch.rule;
   $$('.rule',root).forEach(row=>row.classList.toggle('currentRow',+row.dataset.rule===idx));
 });
}
