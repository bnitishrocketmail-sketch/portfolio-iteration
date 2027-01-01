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
 const options=[['home','Back to top','data-action="top"'],['folder','Projects','data-go="projects"'],['flow','Project sections','data-action="chapters"'],['lab','Screen gallery','data-action="gallery"'],['note','What I’d test','data-jump="4"']];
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
function wrapup(question,nextTest,foot=''){
 return `<section class="panel storyEnd" data-section="4"><div><div class="endlabel">What I’d test</div><h2>${question}</h2><p>${nextTest}</p>${foot?`<small>${foot}</small>`:''}</div><button class="plain" data-action="gallery">View all screens ${icon('grid')}</button></section><div class="endnav"><button data-go="projects">${icon('back')} All projects</button><button data-action="top">Back to top ${icon('up')}</button></div>`;
}
function spinny(){
 const option=(id,kind,title,body,sub)=>`<div class="feature reverse">${shot(id)}<div class="explain"><div class="timeline">${img(kind,'',title)}</div><h3>${title}</h3><p>${body}</p><div class="decision">${sub}</div></div></div>`;
 return exhibit("Does a test drive hold the car?",
 "Some buyers want to drive the car before putting any money down. Others want to make sure it’s still available afterwards. I separated those two decisions and put both on the same timeline.",
 switcher('Booking choice',[
 ["Test drive only",option("s-visit","s-free","The slot is yours. Other buyers can still book the car.","I selected the free visit by default. The grey line ends with “Not booked”, so the buyer can see the risk before confirming a time.","If another buyer books the car, your hub visit can still go ahead.")],
 ["Test drive + booking",option("s-both","s-options","The hold extends beyond the drive.","Choosing the refundable ₹10,000 booking fills the rest of the line. The date of the drive stays put, and the end of the hold appears on the right.","The action changes to Continue to book. The amount comes off the car price.")]
 ],'choice'),1,'spinchoice')+
 exhibit("I’ve driven it. What can I afford?",
 "Once the drive is over, the same timeline points to the next decision. I put the loan result next to the price so the buyer can see what they’ll need upfront. The action at the bottom follows that state.",
 sequence([['s-pending','<b>Check in progress</b>Continue where you left off.'],['s-done','<b>Offer ready</b>₹3.2 lakh covers most of the price.'],['s-short','<b>A smaller offer</b>See the ₹1.31 lakh balance.']],'spinRow')+
 `<div class="asideNote"><b>Why keep the loan check out of checkout?</b><p>It could take someone away just as they’re ready to book. I kept it beside the EMI on the car page and offered it again once the visit was confirmed.</p></div>`,2,'white')+
 exhibit("When the booking changes",
 "A countdown could push someone into a decision they’re still thinking through. I kept the end date visible and used a single reminder the day before.",
 switcher('Booking state',[
 ["Ends tomorrow",feature("s-tomorrow","Keep the deadline in view.","The reminder says when the hold ends and what happens to the ₹10,000. A buyer with an unfinished loan check can carry on from here.")],
 ["Expired",feature("s-expiry","Answer the refund question first.","The booking has ended. Show that the refund has started, let the buyer track it, then offer to book again if the car is still available.")],
 ["Another buyer",feature("s-sold","There’s still a reason to visit.","If someone else books the car, keep the appointment. Suggest other cars at the same hub and let the buyer ask for an alert if this one opens up.")],
 ["During payment",feature("s-payment","Was I charged?","When someone else books first, the payment screen has to explain the outcome before it offers similar cars. A bank debit, if it appears, is refunded automatically in this concept.")]
 ],'changeState'),3,'purple')+
 wrapup("Can a buyer say exactly what they’ve reserved?","I’d show first-time buyers both confirmation screens and ask which car they can count on driving, when the hold ends and what happens to their money if they walk away.","The three-day hold and ₹10,000 amount are assumptions in this exercise.");
}
function yesmadam(){
 const first=switcher('First visit',[
 ['Shortlist',feature("y-list","Only show sitters who can make it.","A parent has already picked the time and shared the child’s age. I used those answers to narrow the list and explain why each person appears. A family nearby booking Sunita again says more here than a rating alone.",img("y-mini","detail","Sunita has worked in the neighbourhood and charges ₹220 an hour."))],
 ['Meet Sunita',feature("y-profile","Hear how she’d handle the first few minutes.","Verification answers one part of the question. A short call lets a parent ask what Sunita would do if their child started crying when they left.",img("y-callcard","detail","A private video call with Sunita"))],
 ['Care notes',feature("y-notes","What would you tell her at the door?","One parent described how the grandparents could tell when their daughter was hungry. That’s the sort of detail the care card needs to carry, in the parent’s own words.",'<div class="decision">Only a sitter the parent books can see the care notes.</div>')],
 ['First booking',feature("y-pay","Make room for a handover.","The first hour is free in this proposal. A parent can stay while the child gets comfortable. I left that as a suggestion so it works for someone who has to leave straight away.")]
 ],'berrypick');
 return exhibit("How do you choose someone you’ve never met?",
 "I spoke with three parents and a playschool owner. None of the families had used an app or an agency for childcare. One parent wanted to watch how gently a sitter spoke to her son. Another wanted a recommendation from someone nearby.",
 first,1,'berry')+
 exhibit("Did she eat? Has she settled in?",
 "The playschool owner told me how important it was to let parents know whether their child had eaten. So a lunch update says what Aanya ate and how much. Photos stay behind the lock screen.",
 `<div class="updates"><div class="timeNotes"><div><strong>1:55 pm</strong><span>Sunita’s identity is confirmed when she arrives.</span></div><div><strong>2:10 pm</strong><span>Aanya ate most of her khichdi, in her chair, with her song on.</span></div><div><strong>2:46 pm</strong><span>A message says there’s a photo. Unlocking the phone opens her afternoon.</span></div></div>${shot("y-alert","On the lock screen")}${shot("y-sit","Inside the app")}</div>`,2,'warm')+
 exhibit("Next time, start with Sunita.",
 "One parent told me each change of nanny made it harder for his daughter to settle. I made the familiar sitter the starting point for the next visit and kept the care notes editable.",
 `<div class="yagain">${shot("y-rebook","<b>She’s available</b>Check the hours and confirm.")}${shot("y-unavailable","<b>She’s busy</b>Keep the time or keep the sitter.")}<div class="asideNote"><h3>Which part can change?</h3><p>If the hours are fixed, the family can book a backup Aanya already knows. If seeing Sunita matters more, her next slots are right there.</p><p>A new match is still available if neither works.</p></div></div>`,3,'white')+
 wrapup("Would a parent feel ready to book the first visit?","I’d ask parents to choose a sitter and talk me through the point where they felt sure, or still had doubts. I’d then compare first-booking completion and repeat bookings within 30 days.");
}
function oneapp(){
 const compare=(l,r,lc,rc)=>`<div class="twins"><div>${shot(l)}<div><small>Germany</small><h3>Martin</h3><p>${lc}</p></div></div><div>${shot(r)}<div><small>Greece</small><h3>Eleni</h3><p>${rc}</p></div></div></div>`;
 const booking=(ids,caps)=>sequence(ids.map((id,i)=>[id,caps[i]]),'bookrow');
 const bill=(a,b,job,before,total,payment)=>`<div class="bill">${shot(a)}<div class="billtext"><h3>${job}</h3><p>${before} booked</p><div class="amount">+ €25</div><div class="sum">${total} total</div><p>${payment}</p></div>${shot(b)}</div>`;
 return exhibit("Where would you look for a plumber in a telecom app?",
 "The brief was to make OneApp useful beyond telecom in Germany and Greece. I used Urban Company as a proposed service partner. I designed two ways to discover the service, based on the people in the brief.",
 switcher('Entry points',[
 ["First open",compare("d-entry","d-launch","Martin wants a reliable place to come back to. A short message points him to the new Wohnen tab.","Eleni has just moved. A launch sheet shows what she can get done. She can dismiss it and still find Home services at the top.")],
 ["Service hub",compare("d-germany","d-greece","Tap repair is the search example. His bookings and the service guide sit in the same place.","AC cleaning is the example here. The categories and booking steps stay familiar across markets.")],
 ["Outside coverage",feature("d-wait","An address outside the service area.","I let people look through the offer before asking for an address. If the service hasn’t reached them yet, they can join the waiting list and leave it later.",'<button class="inline-link" data-zoom="d-invite">See the waiting list '+icon('diagonal')+'</button>')]
 ],'markets'),1,'market')+
 exhibit("One visit can cover two jobs.",
 "I kept the selected jobs together through scheduling and review. Both markets share that order. The example jobs, address and payment options change with the customer.",
 switcher('Booking example',[
 ["Martin · Germany",booking(["d-pick","d-date","d-order"],['<b>Choose the work</b>Tap repair and a blocked drain.','<b>Plan the visit</b>Confirm a service address and time.','<b>Review together</b>€153 on the Telekom bill.'])],
 ["Eleni · Greece",booking(["d-grjob","d-gdate","d-gorder"],['<b>Choose the work</b>Service one AC, deep-clean the other.','<b>Plan the visit</b>Check the new address and access.','<b>Review together</b>€113 across three instalments.'])]],
 'orderFlow')+`<div class="asideNote access"><div><b>After booking</b><p>The visit stays on the overview so the customer can find the arrival window and contact the specialist.</p></div><button class="inline-link" data-zoom="d-stay">View the reminder ${icon('diagonal')}</button></div>`,2,'white')+
 exhibit("Who approves the extra €25?",
 "An inspection can uncover more work. I paused the visit at that point so the customer could see the reason, the time involved and the new total. Payment comes after they’ve reviewed the final bill.",
 switcher('Extra work',[
 ["Germany",bill('d-add','d-pay','A worn pipe connector','€153','€178','Martin can approve the repair or decline it. If he approves it, the final bill shows the new line item before he confirms the charge.')],
 ["Greece",bill('d-eli','d-eleni','A damaged AC hose','€113','€138','Eleni sees the same request. With the replacement approved, each of her three instalments comes to €46.')]],
 'billFlow'),3,'pink')+
 wrapup("Can someone find the service after dismissing the introduction?","I’d ask people in each market to return a day later, find their appointment and explain what they’re approving when a repair costs more.","The Urban Company partnership, service prices and local payment options are proposals for the challenge.");
}


function cardgenius(){
 const categories=[["Travel","c-plane"],["Shopping","c-shopping-bag"],["Food","c-food"],["Fuel","c-fuel"]];
 const choose=`<div class="selectGrid"><div class="pickarea"><h3>Where do you spend the most?</h3><div class="catlist">${categories.map(([name,id],i)=>`<button class="cat" data-cat="${name}" aria-pressed="${i===0||i===1}"><span>${icon('tick')}</span>${img(id,'')}<b>${name}</b></button>`).join('')}</div><p class="catmessage" aria-live="polite">Travel and Shopping selected</p></div><div class="catAside"><div class="moneyPanel" data-active="Travel"><div class="moneyRow"><b>Travel</b><span>₹6,000</span></div><input type="range" min="0" max="25000" step="500" value="6000" aria-label="Monthly travel spend"><div class="chips"><button data-amount="1000">+ ₹1k</button><button data-amount="5000">+ ₹5k</button></div></div><div class="calcTotal"><span>Monthly spend</span><strong>₹12,000</strong></div><p>Pick a category and adjust the amount. Only the categories you choose count towards the total.</p></div></div>`;
 return exhibit("How much do you need to ask upfront?",
 "CardGenius asked people to fill in a long list of expenses before they saw a single credit card. I started with four familiar categories. Someone who mostly spends on travel and shopping can skip the rest.",choose,1,"night")+
 exhibit("I dropped the separate summary screen.",
 "In the early flow, people entered their expenses, checked them again on a separate screen, then asked for a match. I moved the total and the start of the recommendations onto the same screen as the sliders.",
 `<div class="iterations"><div class="before"><span class="micro">Early wireframes</span>${shot("c-wire")}<p>Both versions made the user take another step to see their cards.</p></div><div class="after"><span class="micro">Final direction</span>${shot("c-spend")}<p>The first result peeks out below the inputs.</p></div></div>`,2,'white')+
 exhibit("Show me where the savings come from.",
 "I kept the total at the top of the drawer. Opening it shows how each category contributes to the estimate. The apply button names the card that’s currently in view.",
 switcher('Card view',[
 ["Compare cards",feature("c-swipe","Keep the comparison in one place.","Swiping would change the selected card, the reason for the match, the breakdown and the apply action together. The viewer can still go back and edit spending.")],
 ["Estimate",feature("c-spend","Start with an estimate.","There’s room for a rough amount, quick additions and a more detailed merchant breakdown. The estimate stays close to the inputs that change it.",img('c-wallet','detail cardPeek','Preview of the recommended cards'))],
 ["Card details",feature("c-final","What’s left after the fee?","I put the fee, joining bonus and reward rate above the savings breakdown. Benefits and eligibility follow, with the option to edit spending still close by.",'<button class="inline-link" data-zoom="c-final">View the full screen '+icon('diagonal')+'</button>')]],'compare')+
 `<p class="disclosure">The figures in these screens are sample data. Each screen explores a separate state.</p>`,3,'blue')+
 wrapup("Can someone explain why a card was recommended?","I’d check how many people reach their first result, open the savings breakdown and go on to view a card. Then I’d ask them which expense made the biggest difference to the match.");
}
const stories={s:spinny,y:yesmadam,d:oneapp,c:cardgenius};
function project(k){
 const p=projects[k];
 return `<div class="layout ${k}">${rail()}<div class="stage"><header class="head"><div><button class="back" data-go="projects">${icon('back')} Projects</button><h1>${p.title}</h1></div><div class="blurb"><p>${p.summary}</p>${tags(p)}</div></header>
 <div class="work"><div class="scroller-box"><div class="scroller" aria-label="${p.title} case study" tabindex="0"><article class="story">${hero(k)}${facts(p)}${stories[k]()}</article></div><div class="scroll-line" aria-hidden="true"><i></i></div></div>${side(k)}</div></div></div>`;
}
function indexPage(selected){
 return `<div class="layout index">${rail(true)}<div class="stage"><header class="indexTop"><h1>Projects</h1><p>Design challenges I worked on during interviews, from the brief to the final interaction.</p></header><div class="tiles">${keys.map(k=>{let p=projects[k];return `<div class="indexTile ${k} ${k===selected?'expanded':''}" data-tile="${k}"><div class="letter" aria-hidden="true">${p.initial}</div><button class="tilenarrow" data-expand="${k}" aria-label="Show ${p.title}" aria-expanded="${k===selected}"><div><b>${p.title}</b><small>${label(p)}</small><small>${p.tags.join(' · ')}</small></div></button><div class="tilewide"><div class="tileintro"><h2>${p.title}</h2><p>${p.summary}</p></div>${hero(k,true)}<div class="tilefoot"><small>${label(p)} · Product designer</small>${tags(p)}</div><button class="opentile" data-go="${k}" aria-label="Open ${p.title}">${arrow}</button></div></div>`}).join('')}</div></div></div>`;
}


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
 for(const s of $$('.chapter,.storyEnd')){if(s.getBoundingClientRect().top<=start+max*.36)current=+s.dataset.section}
 if(progress>.98)current=4;else if(box.scrollTop<3)current=0;
 nav.forEach((b,i)=>b.classList.toggle('here',current===i+1));
}
let watchLayout=new ResizeObserver(()=>requestAnimationFrame(refreshProgress));
function render(){
 watchLayout.disconnect();
 let part=location.hash.slice(1),nextKey=keys.find(k=>projects[k].slug===part);
 if(nextKey)key=nextKey;
 isIndex=part==='projects';view.className="";view.innerHTML=isIndex?indexPage(key):project(key);
 document.title=(isIndex?'Projects':projects[key].title)+' · Nitish Bhardwaj';
 window.scrollTo({top:0,behavior:'instant'});void view.offsetWidth;view.className="newView";
 if(!isIndex){watchLayout.observe($('.story'));if(key==='c')spend('Travel');let box=$('.scroller');box.addEventListener('scroll',refreshProgress,{passive:true});requestAnimationFrame(refreshProgress)}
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
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){let n=keys[(keys.indexOf(key)+(e.key==='ArrowRight'?1:-1)+4)%4];if(isIndex)expand(n);else go(n)}
 if(e.key==='Enter'&&isIndex&&e.target===document.body)go(key);
 if(!isIndex&&e.key==='Home')jump();
 if(!isIndex&&e.key==='End')jump(4);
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

