/* Today, Cases, Notes, My pack, settings and guided practice screens. Saving, timing and marks stay in app.js and sim.js. */
const WARDS=[["med","อายุรกรรม","Medicine"],["er","ฉุกเฉิน","Emergency"],["ob","สูติ-นรีเวช","OB-GYN"],["ped","เด็ก","Paediatrics"],["sur","ศัลยกรรม","Surgery"],["oth","อื่น ๆ","Other wards"]].map(([id,th,en])=>({id,th,en}));
const WARD_BY=Object.fromEntries(WARDS.map(w=>[w.id,w]));
const WARD_OF={Medicine:"med",Emergency:"er","Emergency medicine":"er","Emergency medicine / Anesthesia":"er","OB-GYN":"ob",Paediatrics:"ped",Surgery:"sur"};
const wardOf=c=>WARD_OF[c.system]||"oth";
let caseWard="",caseSearch="",caseTimed=true,noteSearch="",notesAll=false,popping="";
const plural=(n,one,many=one+"s")=>n+" "+(n===1?one:many);

/* ---------- What counts as tried and done ---------- */
const attempted=r=>r.kind==="OSCE"?hasCandidate(r):Object.values(r.answers||{}).some(a=>String(a).trim());
const recordsOf=c=>visibleExamHistory().filter(r=>r.id===c.id&&attempted(r));
const caseDone=c=>itemCount(c)===totalQ(c)||recordsOf(c).some(r=>r.reviewed);
const caseTried=c=>itemCount(c)>0||recordsOf(c).length>0;
function caseScore(c){
 const r=recordsOf(c).filter(r=>r.reviewed&&Number.isFinite(r.score)).sort((a,b)=>b.at-a.at)[0];if(r)return r.score;
 const s=Object.values(state.results).filter(x=>x.id===c.id).map(x=>x.score*100);return s.length===totalQ(c)?s.reduce((a,b)=>a+b,0)/s.length:null;
}
// The best unseen case, in the order the exam queue already ranks them.
const unseenId=(kind,ward="")=>makeQueue(kind,999).find(id=>!caseTried(BYID[id])&&(!ward||wardOf(BYID[id])===ward))||"";
// Guided practice finishes a case without a review page, so its pill waits in the pack to be popped.
function queuePop(c,was){if(!was&&caseDone(c)&&!(state.toPop??=[]).includes(c.id))state.toPop.push(c.id);}
function popPill(id){
 if(popping||!state.toPop?.includes(id))return;
 popping=id;state.toPop=state.toPop.filter(x=>x!==id);save();
 const cell=document.querySelector("[data-action=pop]");cell?.classList.add("popped");cell?.setAttribute("aria-disabled","true");
 const say=document.getElementById("popSay");if(say)say.textContent="Popped.";
 setTimeout(()=>{popping="";if(tab==="progress"||tab==="finish"){render();document.getElementById("popNext")?.focus({preventScroll:true});}},900);
}

/* ---------- Frame ---------- */
const NAV=[
 ["today",'<path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5"/>',"Today"],
 ["exam",'<path d="M5 5h14v8a7 7 0 0 1-14 0zM5 9h14"/>',"Cases"],
 ["library",'<path d="M12 6v14M12 6C10 4.5 7 4 3.5 4.5V18c3.5-.5 6.500 0 8.500 2 2-2 5-2.500 8.500-2V4.5C17 4 14 4.5 12 6z"/>',"Notes"],
 ["progress",'<rect x="3" y="7" width="18" height="10" rx="5"/><path d="M12 7v10"/>',"My pack"]
];
const TAB_HOME={history:"library","sim-record":"progress",quiz:"exam",finish:"exam",settings:"today"};
const GEAR=svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>');
const NEXT=svg('<path d="M9 5l7 7-7 7"/>'),BACK=svg('<path d="M15 5l-7 7 7 7"/>');
function wrap(content){
 const here=TAB_HOME[tab]||tab;
 return '<div class="shell"><nav class="nav" aria-label="Main"><span class="brand">NL3 Sprint</span>'+NAV.map(([id,icon,label])=>'<button data-action="nav" data-tab="'+id+'" '+(here===id?'aria-current="page"':'')+'><span class="nav-icon">'+svg(icon)+'</span>'+label+'</button>').join("")+'</nav><main class="main">'+storageStatus()+'<div class="page page-'+tab+'">'+content+'</div></main></div>';
}
const header=(title,sub,extra="")=>'<div class="topline"><div><h1>'+esc(title)+'</h1>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>'+extra+'</div>';
const bar=(n,total)=>'<div class="bar" aria-hidden="true"><i style="width:'+Math.min(100,total?n/total*100:0)+'%"></i></div>';
const capsule=(cls="")=>'<span class="cap '+cls+'" aria-hidden="true"></span>';
const more=(id,title,body,count="")=>'<details class="fold" '+(reviewOpen.has(id)?'open':'')+' data-fold="'+id+'"><summary><span>'+title+'</span><span class="fold-count">'+count+'</span></summary><div class="fold-text">'+body+'</div></details>';
const line=(stop,title,sub,attrs,end="")=>'<li class="'+stop+'"><button '+attrs+'><span class="line-text"><strong>'+title+'</strong>'+(sub?'<span>'+sub+'</span>':'')+'</span>'+(end||'<span class="chev">'+NEXT+'</span>')+'</button></li>';

/* ---------- Today ---------- */
const examMinutes=kind=>kind==="OSCE"?"10 minutes":"22 to 27 minutes";
function countdown(name,date){const n=daysTo(date);return '<div class="count"><strong>'+Math.abs(n)+'</strong><span>'+(n<0?(n===-1?"day":"days")+" since<br>":(n===1?"day":"days")+" to<br>")+name+'</span></div>';}
function startAttrs(kind,id){return 'data-sim-action="start" data-kind="'+kind+'" data-n="1" data-id="'+id+'"';}
function pausedPractice(){return session?'<div class="note-strip"><p><strong>Guided practice paused.</strong> '+esc(BYID[session.id].stem.split("\n")[0])+'</p><button class="secondary" data-action="resume">Resume</button></div>':"";}
function home(){
 const s=sim(),active=activeExam(s),debrief=s?.phase==="review"&&s.completed.some(id=>!simRecord(id)?.reviewed),kind=recommend(),other=kind==="MEQ"?"OSCE":"MEQ",d=todayStat(),due=dueItems(),missed=StudyUpgrade.mistakes(visibleExamHistory()),waiting=(state.toPop||[]).length;
 const ids={[kind]:unseenId(kind),[other]:unseenId(other)},sub=k=>(ids[k]?"Unseen, ":"Picked for you, ")+examMinutes(k),done={OSCE:d.osce>0,MEQ:d.meq>0};
 const pocket=active?{t:s.phase==="running"&&s.guided?"Practice in progress":"Exam in progress",p:s.kind+", "+unitWord(s.kind)+" "+(s.unit+1)+" of "+s.queue.length+(s.phase==="running"&&!s.guided?". The clock is running.":""),b:s.guided?"Resume guided practice":"Resume exam",a:'data-sim-action="resume"'}:
  debrief?{t:"Your marks are ready",p:plural(s.completed.filter(id=>!simRecord(id)?.reviewed).length,unitWord(s.kind))+" to check",b:"Resume debrief",a:'data-sim-action="resume"'}:
  {t:kind==="OSCE"?"Next station":"Next case",p:sub(kind),b:"Start",a:startAttrs(kind,ids[kind])};
 const redo=due.length?{sub:plural(due.length,"item")+" due today",a:'data-action="review"'}:missed.length?{sub:esc(missed[0].label),a:'data-action="mistake" data-id="'+missed[0].id+'" data-index="'+missed[0].index+'"'}:null;
 const stops=[{done:done[kind],t:kind==="OSCE"?"OSCE station":"MEQ case",sub:done[kind]?"Done today. Tap for another":sub(kind),a:startAttrs(kind,ids[kind]),end:capsule()},
  redo?{done:false,t:"Redo what you missed",...redo}:{done:done.OSCE||done.MEQ,t:"Redo what you missed",sub:"Nothing to redo yet",a:'data-action="nav" data-tab="progress"'},
  {done:!waiting&&(done.OSCE||done.MEQ),t:"Pop the pill",sub:waiting?plural(waiting,"pill")+" ready to pop":"One less in your pack",a:'data-action="nav" data-tab="progress"',end:'<span class="pack-cell" aria-hidden="true"></span>'},
  {done:done[other],t:other==="OSCE"?"OSCE station":"MEQ case",sub:done[other]?"Done today. Tap for another":sub(other),a:startAttrs(other,ids[other]),end:capsule()}];
 const now=stops.findIndex(x=>!x.done);
 return '<header class="band today-band"><div class="band-top"><h1>'+new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Bangkok",weekday:"long",day:"numeric",month:"long"}).format(new Date())+'</h1><button class="icon" data-action="settings" title="Settings">'+GEAR+'<span class="sr-only">Settings</span></button></div>'+
  '<div class="counts">'+countdown("OSCE",state.osceDate)+countdown("MEQ",state.meqDate)+'</div>'+(state.datesEstimated?'<p class="estimate">These dates are estimates. <button class="buttonlink" data-action="settings">Set yours</button></p>':'')+
  '<div class="scrub"><span class="pens" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><section class="pocket pocket-main"><div class="stitch"><h2>'+pocket.t+'</h2><p>'+pocket.p+'</p><button class="room-primary" '+pocket.a+'>'+pocket.b+'</button></div></section></div></header>'+
  '<section class="flow"><h2>Today\'s flow</h2><ol class="line">'+stops.map((x,i)=>line(x.done?"is-done":i===now?"is-now":"",x.t+(x.done?'<span class="sr-only">, done</span>':''),x.sub,x.a,x.end)).join("")+'</ol>'+pausedPractice()+
  '<div class="note-strip"><p><strong>Low energy?</strong> Do one untimed question.</p><button class="secondary" data-action="quick" data-kind="'+kind+'">One question</button></div></section>';
}

/* ---------- Cases ---------- */
const kindToggle=()=>'<div class="segment" role="group" aria-label="Exam">'+["OSCE","MEQ"].map(k=>'<button aria-pressed="'+(examKind===k)+'" data-sim-action="kind" data-kind="'+k+'">'+k+', '+(k==="OSCE"?OSCE:MEQ).length+'</button>').join("")+'</div>';
const timedToggle=()=>'<label class="switch-row"><span>Timed, marks at the end</span><input type="checkbox" id="caseTimed" '+(caseTimed?'checked':'')+'></label>'+(caseTimed?'':'<p class="help">'+(examKind==="OSCE"?'No clock, and you can ask for hints.':'No clock, one question at a time, with the answer after each.')+'</p>');
function openAttrs(kind,id){return caseTimed?startAttrs(kind,id):kind==="OSCE"?'data-sim-action="guided" data-id="'+id+'"':id?'data-action="case" data-id="'+id+'"':'data-action="sprint" data-kind="MEQ"';}
function caseNote(c){const s=caseScore(c);return (c.priority==="Core"?"Core topic":"High yield")+(caseDone(c)?s===null?", done":", done, "+Math.round(s)+"%":caseTried(c)?", started":"");}
const caseRow=c=>line(caseDone(c)?"is-done":"",'<span lang="th">'+esc(c.stem.split("\n")[0])+'</span>',caseNote(c),openAttrs(c.kind,c.id));
const inOrder=arr=>[...arr].sort((a,b)=>caseDone(a)-caseDone(b)||(b.priority==="Core")-(a.priority==="Core"));
function caseResults(){
 const pool=examKind==="OSCE"?OSCE:MEQ,q=caseSearch.trim().toLowerCase();
 if(q){const hit=pool.filter(c=>[c.title,c.system,c.stem].join(" ").toLowerCase().includes(q));return hit.length?'<p class="help">'+plural(hit.length,"case")+'. The list shows the story, not the diagnosis.</p><ul class="line line-case">'+inOrder(hit).map(caseRow).join("")+'</ul>':'<p class="empty">No '+examKind+' case matches that. Try a symptom or a ward.</p>';}
 return '<div class="wards">'+WARDS.map(w=>{const a=pool.filter(c=>wardOf(c)===w.id);return '<button class="pocket w-'+w.id+'" data-action="ward" data-ward="'+w.id+'"><span class="stitch"><strong lang="th">'+w.th+'</strong><span>'+w.en+'</span><span>'+plural(a.length,"case")+(a.some(caseDone)?', '+a.filter(caseDone).length+' done':'')+'</span></span></button>';}).join("")+'</div>';
}
function examBanner(){
 const s=sim();if(!s)return "";const debrief=s.phase==="review"&&s.completed.some(id=>!simRecord(id)?.reviewed);if(!activeExam(s)&&!debrief)return "";
 return '<div class="note-strip"><p><strong>'+(debrief?"Your marks are ready.":s.guided?"Practice in progress.":"Exam in progress.")+'</strong> '+(debrief?"Check them and save.":s.kind+", "+unitWord(s.kind)+" "+(s.unit+1)+" of "+s.queue.length+".")+(!debrief&&s.completed.length?' Marks for this mock stay hidden until you finish it.':'')+'</p><button class="secondary" data-sim-action="resume">'+(debrief?"Resume debrief":"Resume")+'</button></div>';
}
function wardPage(w){
 const a=(examKind==="OSCE"?OSCE:MEQ).filter(c=>wardOf(c)===w.id),n=a.filter(caseDone).length,id=unseenId(examKind,w.id);
 return '<header class="band ward-band w-'+w.id+'"><button class="back" data-action="ward" data-ward="">'+BACK+'All wards</button><h1 lang="th">'+w.th+'</h1><p>'+w.en+', '+plural(a.length,examKind+" case")+(n?', '+n+' done':'')+'</p></header>'+examBanner()+kindToggle()+timedToggle()+
  (a.length?'<ul class="line line-case w-'+w.id+'">'+inOrder(a).map(caseRow).join("")+'</ul>':'<p class="empty">No '+examKind+' cases in this ward yet.</p>')+
  (id?'<button class="room-primary wide" '+openAttrs(examKind,id)+'>Surprise me with an unseen one</button>':'');
}
function renderExamLobby(){
 if(WARD_BY[caseWard])return wardPage(WARD_BY[caseWard]);
 const id=unseenId(examKind),weak=examKind==="OSCE"?weakestStation():null,unit=n=>plural(n,unitWord(examKind)),full=examKind==="OSCE"?10:8;
 const mock=(n,name,time)=>line("",name,time,'data-sim-action="start" data-kind="'+examKind+'" data-n="'+n+'"');
 return header("Pick a ward")+examBanner()+kindToggle()+'<label class="field"><span class="sr-only">Find a case</span><input type="search" class="search" id="casesearch" placeholder="Find a case: chest pain, ไข้" value="'+esc(caseSearch)+'"></label><div class="cases-grid"><div><div id="caselist">'+caseResults()+'</div>'+timedToggle()+
  '<button class="room-primary wide" '+openAttrs(examKind,id)+'>'+(id?"Surprise me with an unseen one":"All seen. Pick what I need most")+'</button></div><div>'+
  '<h2>Mock exam</h2><ul class="line">'+mock(3,unit(3),examKind==="OSCE"?"30 minutes, marks after all three":"66 to 81 minutes, marks after all three")+mock(full,"Full mock, "+unit(full),(examKind==="OSCE"?"100 minutes":"176 to 216 minutes")+" plus breaks")+
  (weak?line("","Repeat your weakest station",esc(BYID[weak.id].title)+", "+Math.round(weak.score)+"%",'data-sim-action="start" data-kind="OSCE" data-n="1" data-id="'+weak.id+'"'):'')+'</ul>'+
  more("about","About these cases",'<p>The cases, marks and patient scripts are original practice material, not official exam papers. Scores are for study, not NL3 results. “Core” marks themes that come up often in past recalls. It does not predict your exam.</p><p>Timing follows the CMA <a href="https://cmathai.org/news/practical/512" target="_blank" rel="noopener">OSCE instructions</a> and <a href="https://cmathai.org/news/detail/580" target="_blank" rel="noopener">MEQ duration</a>. How MEQ time and marks are split between pages is our estimate.</p>')+'</div></div>';
}

/* ---------- Notes ---------- */
function noteDetail(c){
 if(PilotMEQ[c.id])return more("n-"+c.id,"Detailed exam reference",PilotMEQ[c.id].pages.map(p=>'<h3>'+esc(p.questions[0].ask)+'</h3><p>'+esc(p.questions[0].answer)+'</p><p>'+esc(p.questions[0].why)+'</p>').join(""));
 return PilotOSCE[c.id]?more("n-"+c.id,"Station approach",'<p>'+esc(PilotOSCE[c.id].answer)+'</p><p>'+esc(PilotOSCE[c.id].explanation)+'</p>'):"";
}
function noteCard(c,open){
 const w=WARD_BY[wardOf(c)];
 return '<details class="note w-'+w.id+'" '+(open?'open':'')+'><summary><span class="swatch" aria-hidden="true"></span><span class="line-text"><strong>'+esc(c.title)+'</strong><span>'+w.en+', '+c.kind+'</span></span></summary><div class="pocket"><div class="stitch"><ul>'+c.summary.map(p=>'<li>'+esc(p)+'</li>').join("")+'</ul><p class="pitfall"><strong>Watch out.</strong> '+esc(c.pitfall)+'</p>'+noteDetail(c)+refLinks(c.refs)+
  '<button class="room-primary wide" '+(c.kind==="OSCE"?'data-sim-action="guided"':'data-action="case"')+' data-id="'+c.id+'">Practise this case</button></div></div></details>';
}
function noteList(){
 const q=noteSearch.trim().toLowerCase(),tried=BANK.filter(caseTried),pool=notesAll?BANK:tried,last=c=>Math.max(0,...recordsOf(c).map(r=>r.at),...Object.values(state.results).filter(r=>r.id===c.id).map(r=>r.at));
 const arr=pool.filter(c=>!q||[c.title,c.system,WARD_BY[wardOf(c)].en,...c.summary].join(" ").toLowerCase().includes(q)).map(c=>[last(c),c]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
 const hidden=notesAll?0:BANK.length-tried.length;
 return (arr.length?arr.map((c,i)=>noteCard(c,i===0&&!notesAll&&!q)).join(""):'<p class="empty">'+(q?"No note matches that.":"No notes yet. Try a case and its note appears here.")+'</p>')+
  '<div class="note-strip"><p>'+(hidden?'Notes appear after you try a case, so they never give one away. '+plural(hidden,"note is","notes are")+' hidden.':'You are seeing every note, also for cases you have not tried.')+'</p>'+(hidden||notesAll&&tried.length<BANK.length?'<button class="secondary" data-action="notes-all">'+(notesAll?"Hide untried":"Show all")+'</button>':'')+'</div>';
}
function notesPage(){
 return header("Notes")+'<label class="field"><span class="sr-only">Search notes</span><input type="search" class="search" id="notesearch" placeholder="asthma, magnesium, ไข้" value="'+esc(noteSearch)+'"></label><div id="notelist">'+noteList()+'</div>'+
  '<h2>Look things up</h2><ul class="line">'+line("","Past exam topics","What came up in past recalls, and the council checklist",'data-action="nav" data-tab="history"')+'</ul>'+
  more("shelf","Reference shelf",SOURCES.map(r=>'<p><a href="'+esc(r[1])+'" target="_blank" rel="noopener">'+esc(r[0])+'</a><br>'+esc(r[2])+'</p>').join("")+'<p>These notes are short study aids. For real patients, check Thai national guidance and your hospital\'s protocol.</p>',SOURCES.length);
}

/* ---------- My pack ---------- */
function mistakePanel(limit){
 const items=StudyUpgrade.mistakes(visibleExamHistory());if(!items.length)return "";
 return '<section><h2>Steps you missed</h2><ul class="line">'+items.slice(0,limit).map(x=>line("",esc(x.label),esc(BYID[x.id].title)+(x.critical?", safety step":""),'data-action="mistake" data-id="'+x.id+'" data-index="'+x.index+'"')).join("")+'</ul>'+(items.length>limit?'<p class="help">Showing the '+limit+' that matter most, of '+items.length+'.</p>':'')+'</section>';
}
function packWards(){
 return WARDS.map(w=>{const all=BANK.filter(c=>wardOf(c)===w.id),done=all.filter(caseDone),s=done.map(caseScore).filter(x=>x!==null);return {...w,all,done,avg:s.length?s.reduce((a,b)=>a+b,0)/s.length:null};}).sort((a,b)=>(a.avg===null)-(b.avg===null)||(a.avg-b.avg));
}
function bigPill(c){return '<button class="blister w-'+wardOf(c)+'" data-action="pop" data-id="'+c.id+'"><span class="sr-only">Pop the pill for '+esc(c.title)+'</span><span class="blister-foil" aria-hidden="true"><span class="blister-pill"></span></span></button>';}
function backupText(){if(!state.lastBackup)return "No backup yet.";const n=Math.max(0,-daysTo(datekey(new Date(state.lastBackup))));return "Last backup: "+(n===0?"today":n===1?"yesterday":n+" days ago")+".";}
function packPage(){
 const wards=packWards(),waiting=(state.toPop||[]).map(id=>BYID[id]).filter(caseDone),c=waiting[0],left=BANK.filter(x=>!caseDone(x)).length+waiting.length,due=dueItems(),past=[...visibleExamHistory()].reverse(),score=c&&caseScore(c);
 const aim=wards.find(w=>w.done.length<w.all.length),next=aim&&(aim.all.find(x=>!caseTried(x))||aim.all.find(x=>!caseDone(x)));
 const pastRow=r=>line(r.reviewed?"is-done":"",esc(BYID[r.id].title),r.kind+", "+(r.reviewed?Math.round(r.score)+"%":"marks not checked yet"),'data-sim-action="review-record" data-uid="'+r.uid+'"');
 return '<header class="band pack-band"><h1>'+left+' left in your pack</h1><p id="popSay" role="status">'+(c?'A finished case is waiting. Tap the pill to pop it.':left?'Finish a case and its pill pops.':'Every pill is popped. Well done.')+'</p>'+
  (c?bigPill(c)+'<div class="band-foot"><p><strong>'+esc(c.title)+'</strong>'+(score===null?'':Math.round(score)+'%')+'</p></div>':
   next?'<span class="blister w-'+aim.id+'" aria-hidden="true"><span class="blister-foil"><span class="blister-pill"></span></span></span><div class="band-foot"><p><strong lang="th">'+aim.th+'</strong>'+aim.en+', '+next.kind+'</p><button class="room-primary" id="popNext" '+startAttrs(next.kind,next.id)+'>Take the next one</button></div>':'')+'</header>'+
  '<div class="pack-grid"><section><h2>'+(wards[0].avg===null?'Your six wards':'Weakest ward first')+'</h2><ul class="pack">'+wards.map(w=>'<li class="w-'+w.id+'"><div class="pack-row"><strong>'+w.en+'</strong><span>'+w.done.length+' of '+w.all.length+(w.avg===null?'':', average '+Math.round(w.avg)+'%')+'</span></div><div class="pills" aria-hidden="true">'+[...w.all].sort((a,b)=>caseDone(b)-caseDone(a)).map(x=>'<i'+(caseDone(x)?state.toPop?.includes(x.id)?' class="ready"':' class="out"':'')+'></i>').join("")+'</div></li>').join("")+'</ul>'+
  '<div class="note-strip"><p>'+backupText()+' Progress is only on this device.</p><button class="secondary" data-action="export">Save a copy</button></div></section><div>'+
  (due.length?'<section><h2>Due for review</h2><ul class="line">'+due.slice(0,8).map(r=>line("",esc(BYID[r.id].title),BYID[r.id].kind+(BYID[r.id].kind==="MEQ"?", question "+(r.index+1):"")+", "+Math.round(r.score*100)+"%",'data-action="reviewitem" data-id="'+r.id+'" data-index="'+r.index+'"')).join("")+'</ul>'+(due.length>8?'<p class="help">And '+(due.length-8)+' more after these.</p>':'')+'</section>':'')+
  mistakePanel(8)+
  '<section><h2>Past exams</h2>'+(past.length?'<ul class="line">'+past.slice(0,6).map(pastRow).join("")+'</ul>'+(past.length>6?more("past","Older exams",'<ul class="line">'+past.slice(6).map(pastRow).join("")+'</ul>',past.length-6):''):'<p class="empty">Your finished stations and cases appear here.</p>')+'</section>'+
  (Object.keys(state.daily).length?more("days","Recent days",'<ul class="plain">'+Object.entries(state.daily).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,7).map(([dt,v])=>'<li><span>'+esc(dt)+'</span><strong>'+v.osce+' OSCE, '+plural(v.meq,"MEQ question")+'</strong></li>').join("")+'</ul>'):'')+'</div></div>';
}

/* ---------- Settings ---------- */
function settings(){
 return '<button class="back" data-action="nav" data-tab="today">'+BACK+'Today</button>'+header("Settings")+
  '<section class="box"><h2>Exam dates</h2><div class="settingsrow"><label class="field">OSCE<input class="search" type="date" id="osceDate" value="'+esc(state.osceDate)+'"></label><label class="field">MEQ<input class="search" type="date" id="meqDate" value="'+esc(state.meqDate)+'"></label></div><button class="room-primary" data-action="save-dates">Save dates</button></section>'+
  '<section class="box"><h2>Backup</h2><p>'+backupText()+' Progress stays in this browser on this device. It does not sync, so save a copy now and then.</p><div class="submitrow"><button class="room-primary" data-action="export">Save a copy</button><button class="secondary" data-action="import">Restore a copy</button><button class="secondary" data-action="exportprevious">Save the version before my last restore</button><label class="hide" for="importFile">Backup file</label><input class="hide" type="file" id="importFile" accept="application/json"></div></section>'+
  semanticCard()+
  '<section class="box"><h2>Put it on your home screen</h2><p>On iPhone, open this page in Safari, tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>. It also works offline.</p></section>';
}

/* ---------- Guided practice ---------- */
function pageStops(n,at,label){return '<ol class="stops" style="--at:'+(100*(at+.5)/n)+'%" aria-label="'+label+' '+(at+1)+' of '+n+'">'+Array.from({length:n},(_,i)=>'<li class="'+(i<at?"past":i===at?"now":"")+'" '+(i===at?'aria-current="step"':'')+'>'+(i+1)+'</li>').join("")+'</ol>';}
function quiz(){
 const c=BYID[session.id],q=getQ(),n=totalQ(c),at=session.index,meq=c.kind==="MEQ",ticked=session.checked||[],details=meq?c.qs.slice(0,at+1).map(x=>x.detail).filter(Boolean).map(x=>'<p class="newdata">'+esc(x).replace(/\n/g,"<br>")+'</p>').join(""):"";
 return '<header class="band paper-band"><div class="band-top"><button class="time" data-action="timer"><span class="sr-only">Start or stop the timer </span><span id="timerLabel">'+timeLabel()+'</span></button><button class="room-link" data-action="exit">Pause</button></div>'+(n>1?pageStops(n,at,"Question"):'')+'</header>'+
  '<div class="paper"><h1 class="sr-only">Guided practice, question '+(at+1)+' of '+n+'</h1><p class="stem" lang="th">'+esc(c.stem).replace(/\n/g,"<br>")+'</p>'+details+'<h2 class="ask" id="askLabel">'+esc(q.ask)+'</h2>'+(meq?'':'<p class="help">Say it aloud as you would in the station. Notes are optional.</p>')+
  '<textarea class="examanswer" id="answerbox" aria-labelledby="askLabel" placeholder="'+(meq?'เขียนคำตอบ':'โน้ตสั้น ๆ')+'">'+esc(session.answer||"")+'</textarea>'+
  (!session.revealed?'<button class="room-primary wide" data-action="reveal">Show the answer</button>':
  '<section id="answerPanel"><div class="pack-row"><h2>Tick what you had</h2><strong id="checkCount">'+ticked.length+'/'+q.points.length+'</strong></div><ul class="ticks">'+q.points.map((p,i)=>'<li><label><input type="checkbox" data-point="'+i+'" '+(ticked.includes(i)?'checked':'')+'><span>'+esc(p)+'</span></label></li>').join("")+'</ul>'+
  (q.answer?'<h3>Model answer</h3><p>'+esc(q.answer)+'</p>':'')+'<h3>Why it matters</h3><p>'+esc(q.why)+'</p>'+more("recap","Remember",'<ul>'+c.summary.map(p=>'<li>'+esc(p)+'</li>').join("")+'</ul><p class="pitfall"><strong>Watch out.</strong> '+esc(c.pitfall)+'</p>'+refLinks(c.refs))+
  '<h2>How well did you know it?</h2><div class="rating">'+[["again","Not yet","Back today"],["building","Nearly","Back tomorrow"],["confident","Got it","Back in 3 days"]].map(([r,t,w])=>'<button data-action="rate" data-rating="'+r+'"><strong>'+t+'</strong><span>'+w+'</span></button>').join("")+'</div></section>')+'</div>';
}
function finishPage(){
 const c=BYID[fin.id],ready=state.toPop?.includes(fin.id);
 return '<header class="band pack-band"><h1>'+(ready?"That case is finished":caseDone(c)?"Done":"One step further")+'</h1><p id="popSay" role="status">'+(ready?"Tap the pill to pop it.":caseDone(c)?"This pill is out of your pack.":itemCount(c)+" of "+totalQ(c)+" questions done in this case.")+'</p>'+(ready?bigPill(c):'')+
  '<div class="band-foot"><p><strong>'+esc(c.title)+'</strong>You ticked '+fin.points+' of '+fin.total+' points</p></div></header><div class="submitrow finish-row"><button class="room-primary" id="popNext" data-action="quick" data-kind="'+fin.kind+'">One more question</button><button class="secondary" data-action="nav" data-tab="today">Done for now</button></div>';
}
