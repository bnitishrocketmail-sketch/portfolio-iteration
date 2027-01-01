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
function img(id,cl='',alt=''){return `<img class="${cl}" src="assets/${id}.${id==='y-hero'?'jpeg':'png'}" alt="${alt}" draggable="false">`}
const projects={
s:{slug:"spinny",title:"Test drive & car booking",company:"Spinny",year:"2026",summary:"A timeline for the test drive, the reservation and the loan check.",tags:["Design challenge","UI/UX","Interaction design"],focus:"Booking states & loan decisions",initial:"S",sections:["The booking choice","After the drive","When plans change","What I’d test"],
gallery:[["s-car","Car details"],["s-slot","Choose a slot"],["s-visit","Free test drive"],["s-both","Test drive and booking"],["s-direct","Booking checkout"],["s-test","Visit confirmed"],["s-locked","Car reserved"],["s-home","Home reminder"],["s-booked","Car page with both steps complete"],["s-pending","Loan check in progress"],["s-done","Loan offer available"],["s-short","Offer below the amount needed"],["s-tomorrow","Booking ends tomorrow"],["s-expiry","Booking expired"],["s-sold","Booked by someone else"],["s-payment","Booked during payment"]]},
y:{slug:"yesmadam",title:"Babysitter at home",company:"YesMadam",year:"2026",summary:"Helping parents choose a sitter and book someone familiar next time.",tags:["Design challenge","User research","UI/UX"],focus:"Trust, care notes & repeat bookings",initial:"Y",sections:["The first booking","During the visit","Booking again","What I’d test"],
gallery:[["y-open","Service introduction"],["y-main","Babysitter service"],["y-form","Visit preferences"],["y-list","Available sitters"],["y-profile","Sunita’s profile"],["y-call","Meet on video"],["y-notes","Aanya’s care notes"],["y-pay","Review and pay"],["y-eta","On the way"],["y-alert","A photo update"],["y-sit","Aanya’s afternoon"],["y-end","Visit complete"],["y-after","How it went"],["y-again","Rebooking reminder"],["y-rebook","Book Sunita again"],["y-change","A change of plan"],["y-unavailable","Backup options"]]},
d:{slug:"oneapp",title:"OneApp in Germany & Greece",company:"Deutsche Telekom Digital Labs",short:"DTDL",year:"2026",summary:"Exploring a home services partnership with Urban Company.",tags:["Design challenge","Product design","Localisation"],focus:"Service discovery & visit approval",initial:"O",sections:["Two ways in","Booking a visit","Approving extra work","What I’d test"],
gallery:[["d-entry","Germany · Launch"],["d-launch","Greece · Launch"],["d-germany","Germany · Wohnen"],["d-greece","Greece · Home services"],["d-pick","Germany · Selected jobs"],["d-grjob","Greece · Selected jobs"],["d-date","Germany · Address and time"],["d-gdate","Greece · Address and time"],["d-order","Germany · Order review"],["d-gorder","Greece · Order review"],["d-wait","Unavailable area"],["d-invite","Waiting list"],["d-stay","Booking on the overview"],["d-visit","Track the visit"],["d-add","Germany · Extra work"],["d-eli","Greece · Extra work"],["d-pay","Germany · Final bill"],["d-eleni","Greece · Instalments"],["d-done","Review completed work"]]},
c:{slug:"cardgenius",title:"CardGenius",company:"CashKaro",year:"",summary:"Matching credit cards to the way people spend each month.",tags:["Design challenge","UI/UX","Interaction design"],focus:"Spend inputs & card comparison",initial:"C",sections:["Choosing categories","One less step","Comparing cards","What I’d test"],
gallery:[["c-entry","Select spending categories"],["c-spend","Monthly spend sliders"],["c-swipe","Recommendation drawer"],["c-final","Card details"],["c-error","Error and retry"],["c-wire","Early confirmation steps"],["c-early","Early category selection"],["c-mid","Earlier slider design"],["c-icons","3D category studies"]]}
};
const keys=Object.keys(projects), label=p=>(p.short||p.company)+(p.year?" · "+p.year:"");
const tags=p=>`<ul class="tags">${p.tags.map(t=>`<li>${t}</li>`).join('')}</ul>`;
const arrow=`<span class="round">${icon('arrow')}</span>`;
function rail(index=false){
 const options=[['home','Back to top','data-action="top"'],['folder','Projects','data-go="projects"'],['flow','Project sections','data-action="chapters"'],['lab','Screen gallery','data-action="gallery"'],['note','Closing decisions','data-jump="6"']];
 return `<nav class="rail" aria-label="Project preview">${options.map(([k,t,a],i)=>`<button ${index&&i!==1?'data-go="'+keys[i===0?0:i-1]+'"':a} class="${i===1?'active':''}" aria-label="${index&&i!==1?projects[keys[i===0?0:i-1]].title:t}" data-tip="${index&&i!==1?projects[keys[i===0?0:i-1]].title:t}">${icon(k)}</button>`).join('')}</nav>`;
}
function side(key){
 const p=projects[key],nk=keys[(keys.indexOf(key)+1)%keys.length],next=projects[nk];
 return `<aside class="side"><button class="panel next" data-go="${nk}" aria-label="Next project, ${next.title}"><div class="muted">Next project</div><h2>${next.title}</h2><p>${next.summary}</p><div class="org">${label(next)}</div><span class="letter" aria-hidden="true">${next.initial}</span>${arrow}</button>
 <div class="panel toc"><h3>In this project</h3><nav>${p.sections.map((name,i)=>`<button data-jump="${i+1}"><span>0${i+1}</span>${name}</button>`).join('')}</nav><button class="all" data-action="gallery">View all screens ${icon('grid')}</button></div></aside>`;
}
function facts(p){
 const fields=[["Brief from",p.short?p.company:label(p)],["Role","Product designer"],["Project type","Interview assignment"],["Platform","Mobile app"],["Focus",p.focus]];
 return `<dl class="panel facts">${fields.map(([key,v])=>`<div><dt>${key}</dt><dd>${v}</dd></div>`).join('')}</dl>`
}
function hero(k,tile=false){
 let body='';
 if(k==='s')body=`<div class="route"></div><svg class="roads" viewBox="0 0 900 410" fill="none" preserveAspectRatio="none" aria-hidden="true"><path d="M350 382h91a45 45 0 0 0 45-45v-9a44 44 0 0 1 44-44h220a78 78 0 0 0 78-78v-7a41 41 0 0 1 41-41h62" stroke="#fb3871" stroke-width="5"/><path d="M450 238h44a48 48 0 0 0 48-48v-32a52 52 0 0 1 52-52h218q55 0 55-55V-6" stroke="#b875f4" stroke-width="5"/><circle cx="844" cy="106" r="9" fill="#b875f4" stroke="white" stroke-width="4"/><circle cx="828" cy="210" r="14" fill="#fb3871" stroke="white" stroke-width="5"/></svg>
 ${img('s-id','wordmark','Spinny')}<div class="headline">What happens<br>after the<br><em>test drive?</em></div>
 <div class="spinphone">${img('s-car','','Spinny car page')}</div><div class="spinfloat"><strong>Your car is booked</strong>${img('s-options','','Test drive on 26 December, booked until 28 December')}</div>`;
 if(k==='y')body=`<div class="picture">${img('y-hero','','Sunita and Aanya playing with blocks')}</div>
 <div class="wordmark">yes<span>madam</span></div><div class="headline">Who’s coming<br>to look after<br><em>my child?</em><svg aria-hidden="true" viewBox="0 0 291 23" fill="none"><path d="M3 18Q88 -5 280 8Q191 8 93 20" stroke="#df7d86" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
 <svg class="heart" viewBox="0 0 80 80" fill="none" aria-hidden="true"><path d="M27 61C23 43 1 9 20 9C33 8 36 34 37 38C41 13 59 1 67 14C79 33 40 53 27 61Z" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="4.25"/></svg>${img('y-push','ycall','Sunita has sent a photo update')}`;
 if(k==='d')body=`${img('d-house','house','A miniature living room inside a magenta house')}<div class="logo-pair">${img('d-logo','','Telekom')}<span>×</span>${img('d-urban-company','','Urban Company')}</div><div class="headline">Home services,<br>inside OneApp<span>.</span></div><div class="countries">Germany <i></i> Greece</div>`;
 if(k==='c')body=`<div class="orb"></div><div class="wordmark"><svg viewBox="0 0 30 23" aria-hidden="true"><rect x="0" y="0" width="30" height="22" rx="3" fill="white"/><path d="M0 6h30M5 16h7" stroke="#172237" stroke-width="3"/></svg>CardGenius <span>by BankKaro</span></div><div class="headline">Which card<br>fits the way<br><em>I spend?</em></div>
 <div class="cardart">${img('c-credit-card','credit','CardGenius credit card')}${img('c-airplane','flight')}${img('c-petrol-nozzle','fuel')}${img('c-burger-art','food')}</div>`;
 return `<div class="hero hero-${k}${tile?' tileHero':''}"><div class="scene">${body}</div></div>`;
}


const captions=Object.fromEntries(Object.values(projects).flatMap(p=>p.gallery));
function shot(id,caption='',extra=''){
 const name=captions[id]||caption;
 return `<figure class="screenFig ${extra}"><button class="screen" data-zoom="${id}" aria-label="Enlarge ${name}">${img(id,'',name)}<span>${icon('more')}</span></button>${caption?`<figcaption>${caption}</figcaption>`:''}</figure>`;
}
function exhibit(title,copy,content,idx=1,cl=''){
 return `<section class="panel chapter ${cl}" data-section="${idx}"><div class="intro"><h2>${title}</h2><p>${copy}</p></div>${content}</section>`;
}
function sequence(arr,cl=''){
 return `<div class="row ${cl}">${arr.map(([id,text,extra])=>shot(id,text,extra)).join('')}</div>`;
}
function switcher(id,opts,cl=''){
 return `<div class="switcher ${cl}" data-switch="${id}"><div class="seg" role="group" aria-label="${id.replaceAll('-',' ')}">${opts.map(([title],i)=>`<button aria-pressed="${i===0}" data-state="${i}">${title}</button>`).join('')}</div><div class="states" aria-live="polite">${opts.map(([title,body],i)=>`<div data-option="${i}" ${i?'hidden':''}><span class="print-only">${title}</span>${body}</div>`).join('')}</div></div>`;
}
function explain(title,copy,after='',pre=''){
 return `<div class="explain">${pre}<h3>${title}</h3><p>${copy}</p>${after}</div>`;
}
function feature(id,title,copy,after='',pre=''){
 return `<div class="feature">${shot(id)}${explain(title,copy,after,pre)}</div>`;
}

const plans={
 s:['The drop-off','Buyer journey','Drive or book','After confirmation','Decision & expiry','Trade-offs'],
 y:['The trust gap','Parent research','A family’s journey','Booking flow','Updates & decisions','Measures & next steps'],
 d:['Service & partner','Two households','Discover & set up','Book & complete','Updates & markets','Launch choices'],
 c:['The risk','Three hypotheses','Choose categories','Estimate spending','Compare & decide','Explorations']
};
Object.keys(plans).forEach(k=>projects[k].sections=plans[k]);
const notation=(n,name)=>`<div class="reading"><span>${String(n).padStart(2,'0')}</span>${name}</div>`;
function stage(k,n,title,body,content='',cl='white'){
 return exhibit(title,body,content,n,cl).replace('<h2>',notation(n,plans[k][n-1])+'<h2>')
}
const panel=(title,body,html,cl='white')=>exhibit(title,body,html,0,cl+' continuation').replace(' data-section="0"','');
const notes=arr=>`<div class="reasonGrid r${arr.length}">${arr.map(([label,body])=>`<div><h3>${label}</h3><p>${body}</p></div>`).join('')}</div>`;
const ledger=arr=>`<div class="ledger">${arr.map(([label,body])=>`<div><b>${label}</b><p>${body}</p></div>`).join('')}</div>`;
const trail=arr=>`<ol class="trail">${arr.map(t=>`<li>${t}</li>`).join('')}</ol>`;
const conclusion=(title,body)=>`<div class="lastNote"><div><b>${title}</b><p>${body}</p></div><button class="plain" data-action="gallery">View all screens ${icon('grid')}</button></div>`;
const pictureLink=(id,label)=>`<button class="inline-link" data-zoom="${id}">${label} ${icon('diagonal')}</button>`;
const screenStep=(title,id,head,body,link='')=>[title,feature(id,head,body,link)];
const sub=(k,n,panel)=>panel.replace(/data-section="[0-9]+"/,`data-section="${n}"`).replace('<h2>',notation(n,plans[k][n-1])+'<h2>');
function spinny(){
 const prep=stage('s',1,'Why do buyers drop off after a test drive?',
 'The brief put the biggest drop-off after the drive, even among buyers who had paid to hold the car. A family might need another visit, the loan might fall short, or someone else might book the car while they decide.',
 `<div class="splitStudy"><div class="assumption"><div><strong>60%</strong><strong>40%</strong></div><div class="splitBar"></div><div><span>Book first</span><span>Drive first</span></div><small>Assumed starting split for the exercise</small></div><div><h3>What the buyer needs to know</h3><p>Is the car mine to buy? How long do I have? If I use a loan, how much will I still need to pay?</p></div></div>`)+
 stage('s',2,'Two ways in, one timeline.',
 'A buyer can start with a free drive or a refundable booking. Either way, the next step should reflect what they’ve already done.',
 `<div class="paths"><div class="startPair"><div><h3>Free test drive</h3><p>Choose a slot. The car stays available to other buyers.</p></div><div><h3>Book the car</h3><p>Hold it for three days with a refundable ₹10,000 payment.</p></div></div>
 <svg viewBox="0 0 760 55" preserveAspectRatio="none" fill="none" aria-hidden="true"><path d="M185 0V14Q185 28 201 28H559Q575 28 575 14V0M380 28V55" stroke="currentColor" stroke-width="2"/></svg>
 <div class="join"><b>Confirm the visit and see the hold status</b><p>Check loan eligibility before the drive if it helps.</p></div></div>`+trail(['Buy the car','Drive again with family','Cancel the booking']).replace('class="trail"','class="trail choices"')+
 `<div class="routeGallery"><p>Follow the buyer through the screens</p><button class="plain" data-zoom="s-car">Start at the car page ${icon('arrow')}</button></div>`,'road');
 const before=stage('s',3,'What would you like to do first?',
 'I kept the two actions together on the car page. The buyer can pick a time without paying, or reserve the car straight away. Loan eligibility sits beside the EMI.',
 switcher('Starting point',[
 screenStep('Car page','s-car','Give both routes equal weight.','The price, loan check and two actions are visible together. The actions stay in reach as the buyer scrolls.'),
 screenStep('Schedule a drive','s-slot','Start with a place and a time.','A buyer choosing a test drive picks a slot before deciding whether to add a hold.'),
 screenStep('Book directly','s-direct','Show the commitment upfront.','A buyer who is ready to reserve can review the amount and refund terms here. They can add a test drive later.')
 ]));
 const confirm=stage('s',4,'What’s confirmed, and what’s left?',
 'After checkout I carry the same timeline through confirmation, Home and the car page. A buyer can leave the app and come back to the decision they still have to make.',
 switcher('After confirmation',[
 screenStep('Visit booked','s-test','The visit is confirmed.','The appointment is in place. The next action lets the buyer reserve the car if they want to.'),
 screenStep('Car held','s-locked','The hold has an end date.','When the buyer starts with a booking, the confirmation makes room to add a drive.'),
 screenStep('Home','s-home','Keep the visit in sight.','The appointment and the next action can be found without reopening the listing.'),
 screenStep('Car page','s-booked','Keep both commitments visible.','When the drive and hold are in place, the car page shows their dates together.')
 ]));
 const close=stage('s',6,'What does the simpler flow cost?',
 'Leaving the drive free by default gives the buyer control. It also means someone else can book the car before they arrive.',
 ledger([['One reminder','A buyer may miss it. The end date stays on the timeline without a countdown that rushes a large purchase.'],['Optional loan check','A buyer can reserve before knowing the loan amount. I offer the check again after scheduling.'],['Terms to confirm','This exercise assumes a three-day hold and a fully refundable ₹10,000. I’d confirm the exact cut-off and what happens if a lender is late.']])+
 conclusion('First check with buyers','After checkout, ask a first-time buyer what they reserved, when it ends and what happens to the money if they walk away.'));
 // Existing comparison panels retain their screen states and artwork.
 const option=(id,kind,title,body,sub)=>`<div class="feature reverse">${shot(id)}<div class="explain"><div class="timeline">${img(kind,'',title)}</div><h3>${title}</h3><p>${body}</p><div class="decision">${sub}</div></div></div>`;
 return prep+before+panel("Does a test drive hold the car?",
 "Some buyers want to drive the car before putting any money down. Others want to make sure it’s still available afterwards. I separated those two decisions and put both on the same timeline.",
 switcher('Booking choice',[
 ["Test drive only",option("s-visit","s-free","The slot is yours. Other buyers can still book the car.","I selected the free visit by default. The grey line ends with “Not booked”, so the buyer can see the risk before confirming a time.","If another buyer books the car, your hub visit can still go ahead.")],
 ["Test drive + booking",option("s-both","s-options","The hold extends beyond the drive.","Choosing the refundable ₹10,000 booking fills the rest of the line. The date of the drive stays put, and the end of the hold appears on the right.","The action changes to Continue to book. The amount comes off the car price.")]
 ],'choice'),'spinchoice')+confirm+sub('s',5,exhibit("I’ve driven it. What can I afford?",
 "Once the drive is over, the same timeline points to the next decision. I put the loan result next to the price so the buyer can see what they’ll need upfront. The action at the bottom follows that state.",
 sequence([['s-pending','<b>Check in progress</b>Continue where you left off.'],['s-done','<b>Offer ready</b>₹3.2 lakh covers most of the price.'],['s-short','<b>A smaller offer</b>See the ₹1.31 lakh balance.']],'spinRow')+
 `<div class="asideNote"><b>Why keep the loan check out of checkout?</b><p>It could take someone away just as they’re ready to book. I kept it beside the EMI on the car page and offered it again once the visit was confirmed.</p></div>`,2,'white'))+panel("When the booking changes",
 "A countdown could push someone into a decision they’re still thinking through. I kept the end date visible and used a single reminder the day before.",
 switcher('Booking state',[
 ["Ends tomorrow",feature("s-tomorrow","Keep the deadline in view.","The reminder says when the hold ends and what happens to the ₹10,000. A buyer with an unfinished loan check can carry on from here.")],
 ["Expired",feature("s-expiry","Answer the refund question first.","The booking has ended. Show that the refund has started, let the buyer track it, then offer to book again if the car is still available.")],
 ["Another buyer",feature("s-sold","There’s still a reason to visit.","If someone else books the car, keep the appointment. Suggest other cars at the same hub and let the buyer ask for an alert if this one opens up.")],
 ["During payment",feature("s-payment","Was I charged?","When someone else books first, the payment screen has to explain the outcome before it offers similar cars. A bank debit, if it appears, is refunded automatically in this concept.")]
 ],'changeState'),'purple')+close
}
function yesmadam(){
 const first=switcher('First visit',[
 ['Shortlist',feature("y-list","Only show sitters who can make it.","A parent has already picked the time and shared the child’s age. I used those answers to narrow the list and explain why each person appears. A family nearby booking Sunita again says more here than a rating alone.",img("y-mini","detail","Sunita has worked in the neighbourhood and charges ₹220 an hour."))],
 ['Meet Sunita',feature("y-profile","Hear how she’d handle the first few minutes.","Verification answers one part of the question. A short call lets a parent ask what Sunita would do if their child started crying when they left.",img("y-callcard","detail","A private video call with Sunita"))],
 ['Care notes',feature("y-notes","What would you tell her at the door?","One parent described how the grandparents could tell when their daughter was hungry. That’s the sort of detail the care card needs to carry, in the parent’s own words.",'<div class="decision">Only a sitter the parent books can see the care notes.</div>')],
 ['First booking',feature("y-pay","Make room for a handover.","The first hour is free in this proposal. A parent can stay while the child gets comfortable. I left that as a suggestion so it works for someone who has to leave straight away.")]
 ],'berrypick');
 const context=stage('y',1,'Can I trust someone I’ve never met?',
 'The brief described a gap between new and repeat bookings. A parent needs help this afternoon, but there’s little time to find out who will arrive or how their child will react.',
 notes([['The first visit','Help a parent decide who to trust before asking for payment.'],['The next visit','Let a family book someone familiar without describing their child all over again.']]),'berry');
 const research=stage('y',2,'What parents wanted to know',
 'I started with one interview and three calls in Delhi NCR. The conversations kept coming back to what happens in the first few minutes and what a parent can learn once they leave.',
 ledger([['A gentle start','One parent wanted to see how a sitter spoke to her son before letting her pick him up.'],['A familiar face','Changing nannies meant going through the settling-in period again. Someone the child already knew mattered.'],['A useful update','A daycare owner described parents wanting to know whether their child actually ate lunch.']])+
 `<div class="researchBand"><strong>8</strong><div><h3>Products reviewed</h3><p>I compared Maasi, LegUp, Zipnny, Bubble, Snuglet, Snabbit, Pronto and Urban Company InstaHelp. I kept verification on each profile, a call before booking and a child profile the family could reuse.</p></div></div>`);
 const journey=stage('y',3,'Daycare is closed. A meeting starts in two hours.',
 'I used a situation from the calls. A working mother in Noida needs three hours of care for her two-year-old. The grandparents aren’t nearby.',
 trail(['Discover','Compare','Book','Hand over','Check in','Rebook'])+
 notes([['First-time parent','Show three people who can come, explain why they fit and offer a video call.'],['Returning parent','Start with the last sitter, saved notes and a familiar backup.'],['Both','Keep the child’s age, the kind of help and the time together.']]),'warm');
 const flow=stage('y',4,'Finding a sitter inside YesMadam',
 'Parents know the app for salon visits. I introduced babysitting on Home and gave it a permanent place to return to. The same questions work for a visit today, one planned ahead or regular help.',
 sequence([['y-open','<b>Discover</b>Introduce the new service.'],['y-main','<b>Understand</b>Explain verification and care.'],['y-form','<b>Set up</b>Share the need, age and time.']]));
 const screens=panel('Meet the person who can come today.','The shortlist reflects the family’s timing and needs. From there, the parent can meet a sitter, share care notes and review the first visit.',first,'berry')+
 panel('From the doorstep to the recap','The parent can follow the arrival, check on the child during the visit and leave feedback afterwards.',sequence([['y-eta','<b>On the way</b>Know who to expect.'],['y-sit','<b>During the visit</b>Check Aanya’s afternoon.'],['y-after','<b>Afterwards</b>Tell YesMadam how it went.']]))+
 panel("Next time, start with Sunita.",
 "One parent told me each change of nanny made it harder for his daughter to settle. I made the familiar sitter the starting point for the next visit and kept the care notes editable.",
 `<div class="yagain">${shot("y-rebook","<b>She’s available</b>Check the hours and confirm.")}${shot("y-unavailable","<b>She’s busy</b>Keep the time or keep the sitter.")}<div class="asideNote"><h3>Which part can change?</h3><p>If the hours are fixed, the family can book a backup Aanya already knows. If seeing Sunita matters more, her next slots are right there.</p><p>A new match is still available if neither works.</p></div></div>`,'white');
 const decisions=panel('Three decisions behind the flow','Parents can request care now, plan ahead or set regular hours in the same flow. The first visit gives them more help choosing someone.',ledger([['One free hour','The first hour is free once per family in this proposal. A parent can stay for the handover if it helps.'],['One place for guidance','The same yellow tip explains why a sitter matches, what to ask on a call and how to help a child settle.'],['Private updates','A lock-screen message can say there’s an update. The child’s photo, the address and payment details stay inside the app.']]));
 const next=stage('y',6,'Would the family book again?','I’d compare first-time and returning parents at payment, then follow the first group for another 30 days.',notes([['Before payment','Where do new parents stop, and does a call help?'],['Within 30 days','How many families return for a second paid visit?'],['Cost of the trial','Does repeat use justify the free first hour?']])+conclusion('After the first version','I’d explore regular-hour plans, other kinds of care and optional help preparing questions for the sitter.'),'berry');
 return context+research+journey+flow+screens+sub('y',5,exhibit("Did she eat? Has she settled in?",
 "The playschool owner told me how important it was to let parents know whether their child had eaten. So a lunch update says what Aanya ate and how much. Photos stay behind the lock screen.",
 `<div class="updates"><div class="timeNotes"><div><strong>1:55 pm</strong><span>Sunita’s identity is confirmed when she arrives.</span></div><div><strong>2:10 pm</strong><span>Aanya ate most of her khichdi, in her chair, with her song on.</span></div><div><strong>2:46 pm</strong><span>A message says there’s a photo. Unlocking the phone opens her afternoon.</span></div></div>${shot("y-alert","On the lock screen")}${shot("y-sit","Inside the app")}</div>`,2,'warm'))+decisions+next
}
function oneapp(){
 const compare=(l,r,lc,rc)=>`<div class="twins"><div>${shot(l)}<div><small>Germany</small><h3>Martin</h3><p>${lc}</p></div></div><div>${shot(r)}<div><small>Greece</small><h3>Eleni</h3><p>${rc}</p></div></div></div>`;
 const booking=(ids,caps)=>sequence(ids.map((id,i)=>[id,caps[i]]),'bookrow');
 const bill=(a,b,job,before,total,payment)=>`<div class="bill">${shot(a)}<div class="billtext"><h3>${job}</h3><p>${before} booked</p><div class="amount">+ €25</div><div class="sum">${total} total</div><p>${payment}</p></div>${shot(b)}</div>`;
 const rationale=stage('d',1,'Who can fix it, when, and at what price?',
 'I looked at how households find tradespeople in Germany and followed an AC service booking in Greece. I wanted the customer to know what the quote covers and who decides if the work changes.',
 notes([['Why OneApp','A household already manages its connection here. A saved address starts the visit, and the booking gives them somewhere to return if the fault comes back.'],['Why Urban Company','Its repair process gave me a model for scheduling a specialist, inspecting the problem and asking before adding work. The partnership is a proposal.']]),'pink');
 const people=stage('d',2,'Two households, one service journey.',
 'I used two scenarios from the brief and desk research to decide what to adapt for each market.',
 `<div class="households"><div><small>Hamburg · Germany</small><h3>Martin</h3><p>He wants to follow the plumbing repair, check who is coming and see how each change affects his bill.</p></div><div><small>Greece</small><h3>Eleni</h3><p>She’s moved home and needs two AC units serviced. Finding a time and splitting the payment matter to her.</p></div></div>`+
 trail(['Discover','Set up','Choose & book','Follow the visit','Approve & close']));
 const setup=sub('d',3,exhibit("Where would you look for a plumber in a telecom app?",
 "In Germany, Martin can find the new Wohnen tab after dismissing the prompt. In Greece, Eleni sees a launch sheet and a permanent way back from Home.",
 switcher('Entry points',[
 ["First open",compare("d-entry","d-launch","Martin wants a reliable place to come back to. A short message points him to the new Wohnen tab.","Eleni has just moved. A launch sheet shows what she can get done. She can dismiss it and still find Home services at the top.")],
 ["Service hub",compare("d-germany","d-greece","Tap repair is the search example. His bookings and the service guide sit in the same place.","AC cleaning is the example here. The categories and booking steps stay familiar across markets.")],
 ["Outside coverage",feature("d-wait","An address outside the service area.","I let people look through the offer before asking for an address. If the service hasn’t reached them yet, they can join the waiting list and leave it later.",'<button class="inline-link" data-zoom="d-invite">See the waiting list '+icon('diagonal')+'</button>')]
 ],'markets'),1,'market'))+panel('Change one thing without losing the booking.','A bottom sheet keeps the rest of the order in view when the customer changes an arrival window or payment method. The service address determines availability before payment.',ledger([['On return','The service hub brings the booking back into view and keeps help for the same job easy to find.'],['Outside coverage','Someone can join a waiting list for the address and leave it later. '+pictureLink('d-invite','See the waiting list')]]));
 const close=stage('d',5,'When is an interruption useful?','I reserved updates outside the app for three moments when the customer could act.',notes([['Coverage opens','Return to a service that wasn’t available at this address.'],['Arrival is close','Check the specialist and make sure someone can let them in.'],['Work is paused','Approve or decline a new cost before the visit continues.']])+ledger([['Shared','Both markets use the same booking stages, components and approval rules.'],['Local','The entry point, service examples, addresses and ways to pay follow the market.']]));
 const follow=panel('How close is the specialist?','Before the visit, the arrival window matters most. As it gets closer, the household needs to know who is coming and how to reach them.',switcher('Visit progress',[screenStep('Next appointment','d-stay','Return from the overview.','The appointment remains visible alongside the customer’s usual account information.'),screenStep('On the way','d-visit','Get ready for the visit.','Check the specialist and contact them directly from the booking.')]));
 return rationale+people+setup+sub('d',4,exhibit("One visit can cover two jobs.",
 "I kept the selected jobs together through scheduling and review. Both markets share that order. The example jobs, address and payment options change with the customer.",
 switcher('Booking example',[
 ["Martin · Germany",booking(["d-pick","d-date","d-order"],['<b>Choose the work</b>Tap repair and a blocked drain.','<b>Plan the visit</b>Confirm a service address and time.','<b>Review together</b>€153 on the Telekom bill.'])],
 ["Eleni · Greece",booking(["d-grjob","d-gdate","d-gorder"],['<b>Choose the work</b>Service one AC, deep-clean the other.','<b>Plan the visit</b>Check the new address and access.','<b>Review together</b>€113 across three instalments.'])]],
 'orderFlow')+`<div class="asideNote access"><div><b>After booking</b><p>The visit stays on the overview so the customer can find the arrival window and contact the specialist.</p></div><button class="inline-link" data-zoom="d-stay">View the reminder ${icon('diagonal')}</button></div>`,2,'white'))+follow+panel("Who approves the extra €25?",
 "An inspection can uncover more work. I paused the visit at that point so the customer could see the reason, the time involved and the new total. Payment comes after they’ve reviewed the final bill.",
 switcher('Extra work',[
 ["Germany",bill('d-add','d-pay','A worn pipe connector','€153','€178','Martin can approve the repair or decline it. If he approves it, the final bill shows the new line item before he confirms the charge.')],
 ["Greece",bill('d-eli','d-eleni','A damaged AC hose','€113','€138','Eleni sees the same request. With the replacement approved, each of her three instalments comes to €46.')]],
 'billFlow'),'pink')+close+stage('d',6,'What needs agreement before launch?','Browsing before setup lets people judge the service, but it also means some discover later that their home is outside the service area.',ledger([['Coverage','Confirm the address before taking a payment. Give unsupported areas a way to register interest.'],['Responsibility','Agree who verifies each specialist and who owns a return visit if the fault reappears.']])+conclusion('Commercial assumptions','The proposed partnership, service prices, billing and instalment options all need local approval.'),'pink')
}
function cardgenius(){
 const categories=[["Travel","c-plane"],["Shopping","c-shopping-bag"],["Food","c-food"],["Fuel","c-fuel"]];
 const choose=`<div class="selectGrid"><div class="pickarea"><h3>Where do you spend the most?</h3><div class="catlist">${categories.map(([name,id],i)=>`<button class="cat" data-cat="${name}" aria-pressed="${i===0||i===1}"><span>${icon('tick')}</span>${img(id,'')}<b>${name}</b></button>`).join('')}</div><p class="catmessage" aria-live="polite">Travel and Shopping selected</p></div><div class="catAside"><div class="moneyPanel" data-active="Travel"><div class="moneyRow"><b>Travel</b><span>₹6,000</span></div><input type="range" min="0" max="25000" step="500" value="6000" aria-label="Monthly travel spend"><div class="chips"><button data-amount="1000">+ ₹1k</button><button data-amount="5000">+ ₹5k</button></div></div><div class="calcTotal"><span>Monthly spend</span><strong>₹12,000</strong></div><p>Pick a category and adjust the amount. Only the categories you choose count towards the total.</p></div></div>`;
 const risk=stage('c',1,'Why share my spending before I see a card?','The flow I reviewed asked for a long list of expenses before showing a recommendation. Someone could leave halfway through, or reach a result without understanding the calculation.',
 notes([['Effort upfront','Which fields actually matter to my recommendation?'],['Trust at the end','Where does the savings estimate come from?']]));
 const hypotheses=stage('c',2,'Three hypotheses guided the redesign.','I wanted to test whether people would finish the flow and understand their match.',ledger([['Simpler entry','Let people start with the categories that matter and use sliders or quick amounts.'],['Visible calculation','Keep the total in sight and show the contribution of each category inside the result.'],['Guided nudges','Test whether an inline AI hint helps someone see how changing a spending estimate affects the match.']]));
 const cat=stage('c',3,'Start with the categories that matter.','A traveller who spends mainly on flights and shopping can choose those two categories and skip the rest. Selection changes the tile colour and animates its icon.',
 `<div class="previewLink">${pictureLink('c-entry','See the category screen')}</div>`+choose,'night');
 const spendPanel=stage('c',4,'How much do you spend each month?','I put a rough estimate first. A slider and quick additions handle everyday spending. Someone who knows their merchant totals can expand a category.',
 switcher('Entering expenses',[
 screenStep('Monthly spend','c-spend','Keep the running total in view.','The estimate changes next to the inputs. A first look at the recommendation sits below them, so the next step is visible.'),
 screenStep('Result unavailable','c-error','Give the user a way back.','A failed recommendation needs a clear retry action. The person should be able to try again without re-entering every amount.')
 ]));
 const result=stage('c',5,'Which card fits, and why?','The drawer keeps the monthly total in view. Swiping changes the card, the recommendation, the savings breakdown and the apply action together.',
 switcher('Card view',[
 screenStep('Compare cards','c-swipe','Connect each estimate to the selected card.','A category breakdown explains the match. Someone who spots an inaccurate estimate can still go back and edit it.'),
 screenStep('Card details','c-final','What’s left after the fee?','The fee, joining bonus and reward rate sit above the savings breakdown. Benefits and eligibility follow.','<button class="inline-link" data-zoom="c-final">Read the full page '+icon('more')+'</button>')
 ],'compare')+'<p class="disclosure">The screen amounts are separate examples. The interactive total adds expenses only.</p>','blue');
 return risk+hypotheses+cat+spendPanel+result+sub('c',6,exhibit("I dropped the separate summary screen.",
 "In the early flow, people entered their expenses, checked them again on a separate screen, then asked for a match. I moved the total and the start of the recommendations onto the same screen as the sliders.",
 `<div class="iterations"><div class="before"><span class="micro">Early wireframes</span>${shot("c-wire")}<p>Both versions made the user take another step to see their cards.</p></div><div class="after"><span class="micro">Final direction</span>${shot("c-spend")}<p>The first result peeks out below the inputs.</p></div></div>`,2,'white'))+panel('Visual explorations','I explored how to signal a selected category and how much detail to show before people enter an amount.',
 switcher('Playground',[screenStep('Category cards','c-early','Make the first choice easy to scan.','The earlier layout paired each category with an explanation. The later version gives the icon and the selected state more room.'),screenStep('Earlier sliders','c-mid','Keep edits close to the result.','Spending inputs and recommendations eventually shared a single screen.'),screenStep('3D icons','c-icons','Use an object people recognise.','The plane, bag and fuel nozzle make the choices distinguishable before someone reads every label.')])+
 conclusion('What I’d check','Can someone explain the recommendation and identify which expense changed it most?'))
}

const stories={s:spinny,y:yesmadam,d:oneapp,c:cardgenius};
function project(k){
 const p=projects[k];
 return `<div class="layout ${k}">${rail()}<div class="stage"><header class="head"><div><button class="back" data-go="projects">${icon('back')} Projects</button><h1>${p.title}</h1></div><div class="blurb"><p>${p.summary}</p>${tags(p)}</div></header>
 <div class="work"><div class="scroller-box"><div class="scroller" aria-label="${p.title} case study" tabindex="0"><article class="story">${hero(k)}${facts(p)}${stories[k]()}</article></div><div class="scroll-line" aria-hidden="true"><i></i></div></div>${side(k)}</div></div></div>`;
}

function thumbnail(k){
 const art={
 s:()=>`<svg viewBox="0 0 700 756" aria-hidden="true" fill="none" class="street"><g stroke="#962daf" stroke-opacity=".14" stroke-width="2"><path d="M-30 337H99q50 0 50 50v247q0 44 49 44h170q61 0 61 61v132M450 -30V91q0 48-48 48H287q-43 0-43 43v118q0 48-48 48H72q-55 0-55 55v340"/><path stroke-width="18" d="M560 -30V77q0 108 159 108M-10 530h147q71 0 71-66V345q0-48 48-48H740"/></g>
 <path d="M-11 419H89q57 0 57-53v-68q0-42 42-42H411q30 0 30-30V109q0-37 37-37h272" stroke="#672199" stroke-width="6" stroke-linecap="round"/>
 <path d="M-12 585H262q40 0 40-40v-71q0-47 47-47h190q62 0 62-62V250q0-47 47-47h69" stroke="#f22e62" stroke-width="6"/>
 <circle fill="white" cx="145" cy="360" r="12" stroke="#672199" stroke-width="6"/><circle fill="#fff" cx="601" cy="294" r="12" stroke="#f22e62" stroke-width="6"/></svg>
 <div class="deviceArt">${img('s-car','','Spinny car details')}</div><div class="holdArt"><strong>Your car is booked</strong>${img('s-options','','Test drive and hold timeline')}</div>`,
 y:()=>`${img('y-hero','family','Sunita and Aanya together')}<svg class="doodle" aria-hidden="true" viewBox="0 0 92 95" fill="none"><path d="M37 83C-1 50 0 16 17 15C32 14 37 32 39 48C46 12 72 1 79 14C94 37 53 71 37 83" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="4.4"/></svg>${img('y-push','messageArt','A message from Sunita')}`,
 d:()=>`${img('d-house','living','A model home for OneApp')}<div class="houseLockup">${img('d-logo','','Telekom')}<span>×</span>${img('d-urban-company','','Urban Company')}</div>`,
 c:()=>`<div class="orbitRing"></div>${img('c-credit-card','bankCard','CardGenius card')+img('c-airplane','jet')+img('c-petrol-nozzle','pump')+img('c-burger-art','meal')}`
 };
 return `<div class="thumbnail art-${k}"><div class="artwork">${art[k]()}</div></div>`
}
function largeCard(k){
 let p=projects[k];return `<div class="tilewide">${thumbnail(k)}<div class="tileintro"><h2>${p.title}</h2><p>${p.summary}</p></div><div class="tilefoot"><small>${label(p)} · Product designer</small>${tags(p)}</div><button class="opentile" data-go="${k}" aria-label="Open ${p.title}">${arrow}</button></div>`
}
function indexPage(selected){
 return `<div class="layout index">${rail(true)}<div class="stage"><header class="indexTop"><h1>Projects</h1><div class="viewMode"><button data-layout="stack" aria-pressed="${!gridView}"><svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><rect x="1" y="2" width="8" height="12" rx="1.4"/><rect x="10" y="2" width="2" height="12" rx="1"/><rect x="13.5" y="2" width="2" height="12" rx="1"/></svg> Focus</button><button data-layout="grid" aria-pressed="${gridView}">${icon('grid')} All four</button></div></header><div class="tiles ${gridView?'allFour':''}">${keys.map(k=>{let p=projects[k];return `<div class="indexTile ${k} ${k===selected?'expanded':''}" data-tile="${k}"><div class="letter" aria-hidden="true">${p.initial}</div><button class="tilenarrow" data-expand="${k}" aria-label="Show ${p.title}" aria-expanded="${k===selected}"><span class="artCrop">${thumbnail(k)}</span><div><b>${p.title}</b><small>${label(p)}</small><small>${p.tags.join(' · ')}</small></div></button>${largeCard(k)}</div>`}).join('')}</div></div></div>`;
}


let gridView=false;
const view=$('#view'),viewer=$('#viewer'),motion=matchMedia('(prefers-reduced-motion: reduce)');
let key='s',isIndex=false,viewerMode='',slide=0;
function refreshProgress(){
 const box=$('.scroller'),line=$('.scroll-line i');if(!box||!line||box.clientHeight===0)return;
 const range=Math.max(box.scrollHeight-box.clientHeight,1),max=box.clientHeight-100;
 const handle=Math.min(1,max/(range+max));
 const progress=Math.min(1,Math.max(0,box.scrollTop/range));
 line.style.height=handle*100+'%';line.style.top=progress*(1-handle)*100+'%';
 const nav=$$('.toc nav button'),start=box.getBoundingClientRect().top+92;
 let current=0;
 for(const s of $$('[data-section]')){if(s.getBoundingClientRect().top<=start+max*.36)current=+s.dataset.section}
 if(progress>.98)current=projects[key].sections.length;else if(box.scrollTop<3)current=0;
 nav.forEach((b,i)=>b.classList.toggle('here',current===i+1));
}
let watchLayout=new ResizeObserver(()=>requestAnimationFrame(refreshProgress));
function render(){
 watchLayout.disconnect();
 let part=location.hash.slice(1),nextKey=keys.find(k=>projects[k].slug===part);
 if(nextKey)key=nextKey;
 isIndex=part==='projects'||!part;view.className="";view.innerHTML=isIndex?indexPage(key):project(key);
 document.title=(isIndex?'Projects':projects[key].title)+' · Nitish Bhardwaj';
 window.scrollTo({top:0,behavior:'instant'});void view.offsetWidth;view.className="newView";
 if(!isIndex){
 const guide=document.createElement('button');guide.className='smallGuide';guide.dataset.action='chapters';guide.innerHTML='In this project '+icon('grid');$('.facts').after(guide);
 watchLayout.observe($('.story'));if(key==='c')spend('Travel');let box=$('.scroller');box.addEventListener('scroll',refreshProgress,{passive:true});requestAnimationFrame(refreshProgress)}
}
function go(to){
 if(viewer.open)viewer.close();
 let dest=to==='projects'?'projects':projects[to].slug;
 if(location.hash==='#'+dest){render();return}
 location.hash=dest;
}
function expand(k){
 key=k;$$('[data-tile]').forEach(t=>{let active=t.dataset.tile===k;t.classList.toggle('expanded',active);$('[data-expand]',t).setAttribute('aria-expanded',String(active))})
}
function jump(n=0){
 if(viewer.open)viewer.close();let box=$('.scroller'),dest=$('[data-section="'+n+'"]');
 if(!box)return;
 const behavior=motion.matches?'instant':'smooth';
 if(getComputedStyle(box).position==='static'){if(n&&dest)dest.scrollIntoView({block:"start",behavior});else window.scrollTo({top:0,behavior});return}
 box.scrollTo({top:n&&dest?dest.getBoundingClientRect().top-box.getBoundingClientRect().top+box.scrollTop-92:0,behavior})
}
function setOption(btn){
 const sw=btn.closest('.switcher');if(btn.getAttribute('aria-pressed')==='true')return;
 $$('[data-state]',sw).forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
 $$('[data-option]',sw).forEach(s=>s.hidden=s.dataset.option!==btn.dataset.state);
 requestAnimationFrame(refreshProgress);
}
function promptTitle(text){return `<div class="dialogTop"><h2 id="modal-title">${text}</h2><button class="dismiss" data-action="close" aria-label="Close">${icon('close')}</button></div>`}
function openViewer(mode,id){
 const p=projects[key],gallery=p.gallery;
 viewerMode=mode;viewer.className=mode+' '+key;
 if(mode==='gallery'){
 viewer.innerHTML=promptTitle(p.title)+`<div class="galleryBody">${gallery.map(([k,title])=>shot(k,title)).join('')}</div>`
 }else if(mode==='chapters'){
 viewer.innerHTML=promptTitle('In this project')+'<div class="jumpList">'+p.sections.map((n,i)=>`<button data-jump="${i+1}"><span>0${i+1}</span>${n}${icon("arrow")}</button>`).join('')+'</div>';
 }else{
 slide=Math.max(0,gallery.findIndex(g=>g[0]===id));let [asset,name]=gallery[slide];
 viewer.innerHTML=promptTitle(name)+`<div class="zoomarea"><button data-action="fit" aria-label="Change magnification">${img(asset,'',name)}</button></div><div class="zoomctrl"><button class="dismiss" data-step="-1" aria-label="Previous screen">${icon('back')}</button><button class="screenCount" data-action="gallery">${icon('grid')} ${slide+1} / ${gallery.length}</button><button class="dismiss" data-step="1" aria-label="Next screen">${icon('arrow')}</button></div>`;
 }
 if(!viewer.open)viewer.showModal();viewer.scrollTop=0;$('.dialogTop button',viewer).focus({preventScroll:true});
}
function moveSlide(by){const g=projects[key].gallery;openViewer('zoom',g[(slide+by+g.length)%g.length][0])}
const amounts={Travel:6000,Shopping:6000,Food:6000,Fuel:6000};
function spend(name){
 const m=$('.moneyPanel'),r=$('input',m),all=$$('.cat[aria-pressed="true"]').map(n=>n.dataset.cat);
 let active=all.includes(name)?name:all[0];m.classList.toggle('empty',!active);
 $('.catmessage').textContent=all.length?new Intl.ListFormat('en-IN').format(all)+' selected':'Select a category to start';
 $('.moneyRow b').textContent=active||'Monthly spend';$('.moneyRow span').textContent='₹'+(amounts[active]||0).toLocaleString('en-IN');
 r.value=amounts[active]||0;r.setAttribute('aria-label','Monthly '+(active||'category')+' spend');r.disabled=!active;
 $$('button',m).forEach(b=>b.disabled=!active||+r.value>=25000);
 m.dataset.active=active||'';
 const total=all.reduce((sum,n)=>sum+amounts[n],0);
 $('.calcTotal strong').textContent='₹'+total.toLocaleString('en-IN');
 $$('.cat').forEach(btn=>btn.classList.toggle('editing',active===btn.dataset.cat));
}
document.addEventListener('input',e=>{if(e.target.matches('.moneyPanel input')){let name=$('.moneyPanel').dataset.active||'Travel';amounts[name]=Number(e.target.value);spend(name)}});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!b){if(e.target===viewer){let r=viewer.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close()}return}
 const a=b.dataset;
 if(a.state!==undefined&&b.getAttribute('aria-pressed')!=='true'){
  const sw=b.closest('.switcher');sw.classList.add('switched');
  if(sw.classList.contains('choice'))sw.dataset.booked=a.state;
 }
 if(a.layout){gridView=a.layout==='grid';$('.tiles').classList.toggle('allFour',gridView);$$('[data-layout]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)));return}
 if(a.go)go(a.go);
 if(a.expand){if(matchMedia('(max-width:900px)').matches)go(a.expand);else expand(a.expand)}
 if(a.jump)jump(+a.jump);
 if(a.state!==undefined)setOption(b);
 if(a.zoom)openViewer('zoom',a.zoom);
 if(a.step)moveSlide(+a.step);
 if(a.action==='top')jump();
 if(a.action==='gallery'||a.action==='chapters')openViewer(a.action);
 if(a.action==='close')viewer.close();
 if(a.action==='fit'){$('.zoomarea').classList.toggle('fitted');$('.zoomarea').scrollTop=0}
 if(a.cat){b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));spend(a.cat)}
 if(a.amount){let name=$('.moneyPanel').dataset.active||'Travel';amounts[name]=Math.min(25000,amounts[name]+Number(a.amount));spend(name)}
});
window.addEventListener('keydown',e=>{
 if(viewer.open){if(viewerMode==='zoom'&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();moveSlide(e.key==='ArrowLeft'?-1:1)}return}
 if(e.target.matches('input')||e.metaKey||e.ctrlKey||e.altKey)return;
 if(e.key==='Escape')go('projects');
 if(/^[1-4]$/.test(e.key))go(keys[+e.key-1]);
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){let n=keys[(keys.indexOf(key)+(e.key==='ArrowRight'?1:-1)+4)%4];if(isIndex){if(gridView)$(`.indexTile.${n} .opentile`).focus();expand(n)}else go(n)}
 if(e.key==='Enter'&&isIndex&&e.target===document.body)go(key);
 if(!isIndex&&e.key==='Home')jump();
 if(!isIndex&&e.key==='End')jump(6);
});
window.addEventListener('resize',refreshProgress);window.addEventListener('hashchange',render);
window.addEventListener('load',refreshProgress);
document.addEventListener('wheel',e=>{
 const win=$('.scroller');if(viewer.open||!win||e.target.closest('.scroller')||getComputedStyle(win).position==='static'||e.ctrlKey)return;
 win.scrollTop+=e.deltaY*(e.deltaMode===1?16:1)
},{passive:true});
let touchX=0,touchY=0;
viewer.addEventListener('touchstart',e=>{touchX=e.touches[0].clientX;touchY=e.touches[0].clientY},{passive:true});
viewer.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-touchX,dy=e.changedTouches[0].clientY-touchY;if(viewerMode==='zoom'&&Math.abs(dx)>70&&Math.abs(dy)<Math.abs(dx)*.55)moveSlide(dx<0?1:-1)},{passive:true});
render();

