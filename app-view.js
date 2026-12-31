/* Today, Cases, Notes, My pack, settings and guided practice screens. Saving, timing and marks stay in app.js and sim.js. */
const WARDS=[["med","อายุรกรรม","Medicine"],["er","ฉุกเฉิน","Emergency"],["ob","สูติ-นรีเวช","OB-GYN"],["ped","เด็ก","Paediatrics"],["sur","ศัลยกรรม","Surgery"],["oth","อื่น ๆ","Other wards"]].map(([id,th,en])=>({id,th,en}));
const WARD_BY=Object.fromEntries(WARDS.map(w=>[w.id,w]));
const WARD_OF={Medicine:"med",Emergency:"er","Emergency medicine":"er","Emergency medicine / Anesthesia":"er","OB-GYN":"ob",Paediatrics:"ped",Surgery:"sur"};
const wardOf=c=>WARD_OF[c.system]||"oth";
let caseWard="",caseSearch="",noteSearch="",noteOpen="",noteShow="all",noteWard="",noteCover=false,popping="";
const noteSeen=new Set();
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
const activeWaiting=()=>[...new Set(state.toPop||[])].map(id=>BYID[id]).filter(c=>c&&!FullRealismMEQ.archived.has(c.id)&&caseDone(c));
function queuePop(c,was){if(!FullRealismMEQ.archived.has(c.id)&&!was&&caseDone(c)&&!(state.toPop??=[]).includes(c.id))state.toPop.push(c.id);}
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
const TAB_HOME={study:"library",history:"library","sim-record":"progress",quiz:"exam",finish:"exam",settings:"today"};
const GEAR=svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>');
const STAR=svg('<path d="M12 3.5l2.6 5.4 5.9.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z"/>');
const NEXT=svg('<path d="M9 5l7 7-7 7"/>'),BACK=svg('<path d="M15 5l-7 7 7 7"/>');
function wrap(content){
 const here=TAB_HOME[tab]||tab;
 return '<div class="shell"><nav class="nav" aria-label="Main"><span class="brand">NL3 Sprint</span>'+NAV.map(([id,icon,label])=>'<button data-action="nav" data-tab="'+id+'" '+(here===id?'aria-current="page"':'')+'><span class="nav-icon">'+svg(icon)+'</span>'+label+'</button>').join("")+'</nav><main class="main">'+storageStatus()+'<div class="page page-'+tab+'">'+content+'</div></main></div>';
}
const header=(title,sub,extra="")=>'<div class="topline"><div><h1>'+esc(title)+'</h1>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>'+extra+'</div>';
// Some papers have no separate model answer: the marking points are the answer, so they are not printed twice.
const ownAnswer=q=>q.answer&&q.answer!==q.points.join("\n")?q.answer:"";
const bar=(n,total)=>'<div class="bar" aria-hidden="true"><i style="width:'+Math.min(100,total?n/total*100:0)+'%"></i></div>';
const capsule=(cls="")=>'<span class="cap '+cls+'" aria-hidden="true"></span>';
const more=(id,title,body,count="")=>'<details class="fold" '+(reviewOpen.has(id)?'open':'')+' data-fold="'+id+'"><summary><span>'+title+'</span><span class="fold-count">'+count+'</span></summary><div class="fold-text">'+body+'</div></details>';
const line=(stop,title,sub,attrs,end="")=>'<li class="'+stop+'"><button '+attrs+'><span class="line-text"><strong>'+title+'</strong>'+(sub?'<span>'+sub+'</span>':'')+'</span>'+(end||'<span class="chev">'+NEXT+'</span>')+'</button></li>';

/* ---------- Today ---------- */
const examMinutes=kind=>kind==="OSCE"?"10 minutes":"22 to 27 minutes";
function countdown(name,date){const n=daysTo(date);return '<div class="count"><strong>'+Math.abs(n)+'</strong><span>'+(n<0?(n===-1?"day":"days")+" since<br>":(n===1?"day":"days")+" to<br>")+name+'</span></div>';}
// Practice has no clock; the choice is remembered. Mock exams are always timed.
const timed=()=>state.timed===true;
const modeSwitch=()=>'<div class="segment mode-switch" role="group" aria-label="Clock">'+[["0","Practice"],["1","Timed exam"]].map(([v,t])=>'<button data-action="mode" data-timed="'+v+'" aria-pressed="'+(timed()===(v==="1"))+'">'+t+'</button>').join("")+'</div>';
function openAttrs(kind,id){return timed()?startAttrs(kind,id):'data-sim-action="guided" data-kind="'+kind+'" data-id="'+id+'"';}
function startAttrs(kind,id){return 'data-sim-action="start" data-kind="'+kind+'" data-n="1" data-id="'+id+'"';}
function pausedPractice(){return session?'<div class="note-strip"><p><strong>Guided practice paused.</strong> '+esc(BYID[session.id].stem.split("\n")[0])+'</p><button class="secondary" data-action="resume">Resume</button></div>':"";}
function home(){
 const s=sim(),active=activeExam(s),debrief=s?.phase==="review"&&s.completed.some(id=>!simRecord(id)?.reviewed),kind=recommend(),other=kind==="MEQ"?"OSCE":"MEQ",d=todayStat(),due=dueItems(),missed=StudyUpgrade.mistakes(visibleExamHistory()),waiting=activeWaiting().length;
 const ids={[kind]:unseenId(kind),[other]:unseenId(other)},sub=k=>(ids[k]?"Unseen, ":"Picked for you, ")+(timed()?examMinutes(k):"no clock"),done={OSCE:d.osce>0,MEQ:d.meq>0};
 const pocket=active?{t:s.phase==="running"&&s.guided?"Practice in progress":"Exam in progress",p:s.kind+", "+unitWord(s.kind)+" "+(s.unit+1)+" of "+s.queue.length+(s.phase==="running"&&!s.guided?". The clock is running.":""),b:s.guided?"Resume practice":"Resume exam",a:'data-sim-action="resume"'}:
  debrief?{t:"Your marks are ready",p:plural(s.completed.filter(id=>!simRecord(id)?.reviewed).length,unitWord(s.kind))+" to check",b:"Resume debrief",a:'data-sim-action="resume"'}:
  {t:kind==="OSCE"?"Next station":"Next case",p:sub(kind),b:"Start",a:openAttrs(kind,ids[kind]),mode:true};
 const redo=due.length?{sub:plural(due.length,"item")+" due today",a:'data-action="review"'}:missed.length?{sub:esc(missed[0].label),a:'data-action="mistake" data-id="'+missed[0].id+'" data-index="'+missed[0].index+'"'}:null;
 const stops=[{done:done[kind],t:kind==="OSCE"?"OSCE station":"MEQ case",sub:done[kind]?"Done today. Tap for another":sub(kind),a:openAttrs(kind,ids[kind]),end:capsule()},
  redo?{done:false,t:"Redo what you missed",...redo}:{done:done.OSCE||done.MEQ,t:"Redo what you missed",sub:"Nothing to redo yet",a:'data-action="nav" data-tab="progress"'},
  {done:!waiting&&(done.OSCE||done.MEQ),t:"Pop the pill",sub:waiting?plural(waiting,"pill")+" ready to pop":"One less in your pack",a:'data-action="nav" data-tab="progress"',end:'<span class="pack-cell" aria-hidden="true"></span>'},
  {done:done[other],t:other==="OSCE"?"OSCE station":"MEQ case",sub:done[other]?"Done today. Tap for another":sub(other),a:openAttrs(other,ids[other]),end:capsule()}];
 const now=stops.findIndex(x=>!x.done);
 return '<header class="band today-band"><div class="band-top"><h1>'+new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Bangkok",weekday:"long",day:"numeric",month:"long"}).format(new Date())+'</h1><button class="icon" data-action="settings" title="Settings">'+GEAR+'<span class="sr-only">Settings</span></button></div>'+
  '<div class="counts">'+countdown("OSCE",state.osceDate)+countdown("MEQ",state.meqDate)+'</div>'+(state.datesEstimated?'<p class="estimate">These dates are estimates. <button class="buttonlink" data-action="settings">Set yours</button></p>':'')+
  '<div class="scrub"><span class="pens" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><section class="pocket pocket-main"><div class="stitch"><h2>'+pocket.t+'</h2><p>'+pocket.p+'</p>'+(pocket.mode?modeSwitch():'')+'<button class="room-primary" '+pocket.a+'>'+pocket.b+'</button></div></section></div></header>'+
  '<section class="flow"><h2>Today\'s flow</h2><ol class="line">'+stops.map((x,i)=>line(x.done?"is-done":i===now?"is-now":"",x.t+(x.done?'<span class="sr-only">, done</span>':''),x.sub,x.a,x.end)).join("")+'</ol>'+pausedPractice()+
  '<div class="note-strip"><p><strong>Low energy?</strong> Do one untimed question.</p><button class="secondary" data-action="quick" data-kind="'+kind+'">One question</button></div>'+GuidedStudy.entry()+'</section>';
}

/* ---------- Cases ---------- */
const kindToggle=()=>'<div class="segment" role="group" aria-label="Exam">'+["OSCE","MEQ"].map(k=>'<button aria-pressed="'+(examKind===k)+'" data-sim-action="kind" data-kind="'+k+'">'+k+', '+(k==="OSCE"?OSCE:ACTIVE_MEQ).length+'</button>').join("")+'</div>';
const clockChoice=()=>modeSwitch()+'<p class="help">'+(timed()?(examKind==="OSCE"?'10 minutes, marks at the end.':'Each page has its own clock, marks at the end.'):(examKind==="OSCE"?'No clock. Ask for a hint if you are stuck.':'No clock. Check each page as you go.'))+'</p>';
function caseNote(c){const s=caseScore(c);return (c.priority==="Core"?"Core topic":"High yield")+(caseDone(c)?s===null?", done":", done, "+Math.round(s)+"%":caseTried(c)?", started":"");}
const caseRow=c=>line(caseDone(c)?"is-done":"",'<span lang="th">'+esc(c.stem.split("\n")[0])+'</span>',caseNote(c),openAttrs(c.kind,c.id));
const inOrder=arr=>[...arr].sort((a,b)=>caseDone(a)-caseDone(b)||(b.priority==="Core")-(a.priority==="Core"));
function caseResults(){
 const pool=examKind==="OSCE"?OSCE:ACTIVE_MEQ,q=caseSearch.trim().toLowerCase();
 if(q){const hit=pool.filter(c=>[c.title,c.system,c.stem].join(" ").toLowerCase().includes(q));return hit.length?'<p class="help">'+plural(hit.length,"case")+'. The list shows the story, not the diagnosis.</p><ul class="line line-case">'+inOrder(hit).map(caseRow).join("")+'</ul>':'<p class="empty">No '+examKind+' case matches that. Try a symptom or a ward.</p>';}
 return '<div class="wards">'+WARDS.map(w=>{const a=pool.filter(c=>wardOf(c)===w.id);return '<button class="pocket w-'+w.id+'" data-action="ward" data-ward="'+w.id+'"><span class="stitch"><strong lang="th">'+w.th+'</strong><span>'+w.en+'</span><span>'+plural(a.length,"case")+(a.some(caseDone)?', '+a.filter(caseDone).length+' done':'')+'</span></span></button>';}).join("")+'</div>';
}
function examBanner(){
 const s=sim();if(!s)return "";const debrief=s.phase==="review"&&s.completed.some(id=>!simRecord(id)?.reviewed);if(!activeExam(s)&&!debrief)return "";
 return '<div class="note-strip"><p><strong>'+(debrief?"Your marks are ready.":s.guided?"Practice in progress.":"Exam in progress.")+'</strong> '+(debrief?"Check them and save.":s.kind+", "+unitWord(s.kind)+" "+(s.unit+1)+" of "+s.queue.length+".")+(!debrief&&s.completed.length?' Marks for this mock stay hidden until you finish it.':'')+'</p><button class="secondary" data-sim-action="resume">'+(debrief?"Resume debrief":"Resume")+'</button></div>';
}
function wardPage(w){
 const a=(examKind==="OSCE"?OSCE:ACTIVE_MEQ).filter(c=>wardOf(c)===w.id),n=a.filter(caseDone).length,id=unseenId(examKind,w.id);
 return '<header class="band ward-band w-'+w.id+'"><button class="back" data-action="ward" data-ward="">'+BACK+'All wards</button><h1 lang="th">'+w.th+'</h1><p>'+w.en+', '+plural(a.length,examKind+" case")+(n?', '+n+' done':'')+'</p></header>'+examBanner()+'<div class="case-tools">'+kindToggle()+clockChoice()+'</div>'+
  (a.length?'<ul class="line line-case w-'+w.id+'">'+inOrder(a).map(caseRow).join("")+'</ul>':'<p class="empty">No '+examKind+' cases in this ward yet.</p>')+
  (id?'<button class="room-primary wide" '+openAttrs(examKind,id)+'>Surprise me with an unseen one</button>':'');
}
function renderExamLobby(){
 if(WARD_BY[caseWard])return wardPage(WARD_BY[caseWard]);
 const id=unseenId(examKind),weak=examKind==="OSCE"?weakestStation():null,unit=n=>plural(n,unitWord(examKind)),full=examKind==="OSCE"?10:8;
 const mock=(n,name,time)=>line("",name,time,'data-sim-action="start" data-kind="'+examKind+'" data-n="'+n+'"');
 return header("Pick a ward")+examBanner()+'<div class="case-tools">'+kindToggle()+clockChoice()+'<label class="field"><span class="sr-only">Find a case</span><input type="search" class="search" id="casesearch" placeholder="Find a case: chest pain, ไข้" value="'+esc(caseSearch)+'"></label></div><div class="cases-grid"><div><div id="caselist">'+caseResults()+'</div>'+
  '<button class="room-primary wide" '+openAttrs(examKind,id)+'>'+(id?"Surprise me with an unseen one":"All seen. Pick what I need most")+'</button></div><div>'+
  '<h2>Mock exam, always timed</h2><ul class="line">'+mock(3,unit(3),examKind==="OSCE"?"30 minutes, marks after all three":"66 to 81 minutes, marks after all three")+mock(full,"Full mock, "+unit(full),(examKind==="OSCE"?"100 minutes":"176 to 216 minutes")+" plus breaks")+
  (weak?line("","Repeat your weakest station",esc(BYID[weak.id].title)+", "+Math.round(weak.score)+"%",'data-sim-action="start" data-kind="OSCE" data-n="1" data-id="'+weak.id+'"'):'')+'</ul>'+
  more("about","About these cases",'<p>The cases, marks and patient scripts are original practice material, not official exam papers. Scores are for study, not NL3 results. “Core” marks themes that come up often in past recalls. It does not predict your exam.</p><p>Timing follows the CMA <a href="https://cmathai.org/news/practical/512" target="_blank" rel="noopener">OSCE instructions</a> and <a href="https://cmathai.org/news/detail/580" target="_blank" rel="noopener">MEQ duration</a>. How MEQ time and marks are split between pages is our estimate.</p>')+'</div></div>';
}

/* ---------- Notes ---------- */
// "Your notes" holds the cases you tried, starred or wrote on. The whole library sits below it, by ward.
// Marking the whole history is slow, so each drawing of the notes does it once.
let missedNow=null;
const noteMisses=id=>(missedNow??=StudyUpgrade.mistakes(visibleExamHistory())).filter(x=>x.id===id);
const noteStarred=id=>state.bookmarks.includes(id);
const recallCount=c=>{const f=HistoryModel.mappings[c.id];return HistoryModel.records.filter(r=>r.kind===c.kind&&r.family===f).length;};
const noteMine=()=>BANK.filter(c=>caseTried(c)||noteStarred(c.id)||state.myNotes?.[c.id]);
function noteRow(c){
 const w=WARD_BY[wardOf(c)],s=caseScore(c),miss=noteMisses(c.id).length;
 return '<li class="w-'+w.id+'"><button data-action="note" data-id="'+c.id+'"><span class="swatch" aria-hidden="true">'+(noteStarred(c.id)?STAR:'')+'</span><span class="line-text"><strong>'+esc(c.title)+'</strong><span>'+w.en+', '+c.kind+(FullRealismMEQ.archived.has(c.id)?', archived version':'')+(s===null?'':', '+Math.round(s)+'%')+(noteStarred(c.id)?', starred':'')+(state.myNotes?.[c.id]?', has your note':'')+'</span></span>'+(miss?'<span class="to-fix">'+miss+' to fix</span>':'')+'<span class="chev">'+NEXT+'</span></button></li>';
}
const NOTES_SHORT=5;
function yourNotes(){
 missedNow=null;
 const mine=noteMine(),last=c=>Math.max(0,...recordsOf(c).map(r=>r.at),...Object.values(state.results).filter(r=>r.id===c.id).map(r=>r.at));
 if(!mine.length)return '<section class="your-notes"><h2>Your notes</h2><p class="help">Cases you try, star or write on are kept here.</p></section>';
 const fits={all:()=>true,fix:c=>noteMisses(c.id).length>0,star:c=>noteStarred(c.id)},show=[["all","All"],["fix","To fix"],["star","Starred"]].map(([k,t])=>[k,t,mine.filter(fits[k])]);
 const arr=(show.find(x=>x[0]===noteShow)||show[0])[2].map(c=>[last(c),c]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]),rest=arr.slice(NOTES_SHORT);
 return '<section class="your-notes"><h2>Your notes</h2><div class="segment note-show" role="group" aria-label="Which of your notes">'+show.map(([k,t,a])=>'<button data-action="note-show" data-show="'+k+'" aria-pressed="'+(noteShow===k)+'">'+t+(a.length?', '+a.length:'')+'</button>').join("")+'</div><div id="notelist">'+
  (arr.length?'<ul class="note-rows">'+arr.slice(0,NOTES_SHORT).map(noteRow).join("")+'</ul>'+(rest.length?more("mine","More of your notes",'<ul class="note-rows">'+rest.map(noteRow).join("")+'</ul>',rest.length):''):'<p class="empty">'+(noteShow==="star"?"Nothing starred yet. Open a note and tap the star to keep it here for the night before.":"Nothing to fix. Steps you miss in a saved review show up here.")+'</p>')+'</div></section>';
}
const lookUp=()=>'<section class="look-up"><h2>Look things up</h2><ul class="line">'+line("","Past exam topics","What came up in past recalls, and the council checklist",'data-action="nav" data-tab="history"')+'</ul>'+
 more("shelf","Reference shelf",SOURCES.map(r=>'<p><a href="'+esc(r[1])+'" target="_blank" rel="noopener">'+esc(r[0])+'</a><br>'+esc(r[2])+'</p>').join("")+'<p>These notes are short study aids. For real patients, check Thai national guidance and your hospital\'s protocol.</p>',SOURCES.length)+'</section>';
// Typing in the search box swaps everything under it for one list of results.
const notesBody=()=>noteSearch.trim()?StudyBenchmarkView.found()+GuidedStudy.found(noteSearch):'<div class="notes-grid">'+GuidedStudy.card()+yourNotes()+StudyBenchmarkView.library()+lookUp()+'</div>';
function notesPage(){
 if(BYID[noteOpen])return notePage(BYID[noteOpen]);
 if(WARD_BY[noteWard])return StudyBenchmarkView.ward(WARD_BY[noteWard]);
 return header("Notes")+'<label class="field"><span class="sr-only">Search notes</span><input type="search" class="search" id="notesearch" placeholder="Find a note: asthma, magnesium, ไข้" value="'+esc(noteSearch)+'"></label><div id="notesbody">'+notesBody()+'</div>';
}
function openNote(id){noteOpen=id;StudyBenchmarkView.reset();noteCover=false;noteSeen.clear();if(tab!=="library")tab="library";save();render();window.scrollTo({top:0,behavior:"instant"});document.querySelector(".page h1")?.focus({preventScroll:true});}
// With the cover on, each step is a button that shows itself: say it first, then tap.
function noteStep(x,key){
 const body='<span class="step-text">'+esc(x.label)+(x.critical?' <span class="step-tag">Safety step</span>':'')+(x.missed?' <span class="step-tag tag-missed">You missed this</span>':'')+(x.say?'<span class="step-say" lang="th">'+esc(x.say)+'</span>':'')+'</span>';
 return '<li class="'+(x.missed?'step-missed':'')+'">'+(noteCover&&!noteSeen.has(key)?'<button class="covered" data-action="note-reveal" data-step="'+key+'">Tap to check</button>':body)+'</li>';
}
function revealPoint(el){
 noteSeen.add(el.dataset.step);const li=el.closest("li"),all=[...document.querySelectorAll(".covered")],next=all[all.indexOf(el)+1];
 const html=noteStepByKey(el.dataset.step);li.outerHTML=html;(next||document.getElementById("noteCoverBtn"))?.focus({preventScroll:true});
}
function noteSections(c){
 const missed=new Set(noteMisses(c.id).map(x=>x.key+"|"+x.label));
 if(c.kind==="OSCE"){
  const groups=new Map();for(const x of StrictRubric.prepare({id:c.id,kind:"OSCE",contentEdition:PaperEditions.CURRENT,transcript:[]})||[]){if(!groups.has(x.category))groups.set(x.category,[]);groups.get(x.category).push({label:x.label,critical:x.critical,say:sayIt(c,x),missed:missed.has("strict:"+x.id+"|"+x.label)});}
  return [...groups].map(([title,steps])=>({title,steps}));
 }
 return MEQ_EXAM[c.id].flatMap((p,pi)=>p.questions.map((q,qi)=>({title:q.ask,steps:StrictRubric.meqPoints(c.id,pi+"-"+qi,q).map(x=>({label:x.label,critical:x.critical,missed:missed.has("meq2:"+x.id+"|"+x.label)})),answer:ownAnswer(q),why:q.why})));
}
const noteStepByKey=key=>{const [a,b]=key.split("-").map(Number);return noteStep(noteSections(BYID[noteOpen])[a].steps[b],key);};
const coverButton=()=>'<div class="sectionhead"><p class="help">'+(noteCover?"Say each step first, then tap its bar to check.":"Hide the steps and see how many you can say.")+'</p><button class="secondary" id="noteCoverBtn" data-action="note-cover" aria-pressed="'+noteCover+'">'+(noteCover?"Show the steps":"Test yourself")+'</button></div>';
const stepList=(c,sections)=>sections.map((x,i)=>'<h3>'+esc(x.title)+'</h3><ul class="steps">'+x.steps.map((y,k)=>noteStep(y,i+"-"+k)).join("")+'</ul>'+((x.answer||x.why)&&!noteCover?'<div class="step-why">'+(x.answer?'<p><strong>In short.</strong> '+esc(x.answer)+'</p>':'')+(x.why?'<p><strong>Why.</strong> '+esc(x.why)+'</p>':'')+'</div>':'')).join("");
function notePage(c){
 missedNow=null;
 const w=WARD_BY[wardOf(c)],s=caseScore(c),star=noteStarred(c.id),miss=noteMisses(c.id),n=recallCount(c),study=StudyBenchmark.get(c.id),steps=StudyBenchmarkView.mode()==="walkthrough",pilot=PilotOSCE[c.id],mine=state.myNotes?.[c.id]||"",missed=new Set(miss.map(x=>x.key+"|"+x.label)),covered=noteCover&&(steps||!study);
 const myNote='<section class="my-note"><h2><label for="myNote">Your own note</label></h2><textarea class="examanswer" id="myNote" data-id="'+c.id+'" placeholder="สูตรจำ, a dose, what caught you out">'+esc(mine)+'</textarea><p class="help">Saves as you type.</p></section>';
 // Older papers have no study note, so they keep the short recap and the plain list of steps.
 const body=study?StudyBenchmarkView.note(c,missed,covered?coverButton()+stepList(c,noteSections(c)):""):
  (covered?'':'<section class="pocket w-'+w.id+'"><div class="stitch"><h2>Remember</h2><ul>'+c.summary.map(p=>'<li>'+esc(p)+'</li>').join("")+'</ul><p class="pitfall"><strong>Watch out.</strong> '+esc(c.pitfall)+'</p></div></section>')+'<section class="note-steps"><h2>'+(c.kind==="OSCE"?"The station, step by step":"The case, page by page")+'</h2>'+coverButton()+stepList(c,noteSections(c))+refLinks(c.refs)+'</section>';
 return '<header class="band note-band w-'+w.id+'"><div class="band-top"><button class="back" data-action="note" data-id="">'+BACK+(noteWard?w.en+" notes":"All notes")+'</button><button class="icon star" data-action="note-star" data-id="'+c.id+'" aria-pressed="'+star+'" title="'+(star?"Remove star":"Star this note")+'">'+STAR+'<span class="sr-only">Star this note</span></button></div><h1 tabindex="-1">'+esc(c.title)+'</h1><p>'+w.en+', '+c.kind+(s===null?'':', your last mark '+Math.round(s)+'%')+'</p>'+(n?'<p>This topic group came up '+plural(n,"time")+' in the '+c.kind+' recalls.</p>':'')+'</header>'+
 '<div class="note-grid"><div class="note-side"><div class="submitrow"><button class="room-primary" data-sim-action="guided" data-kind="'+c.kind+'" data-id="'+c.id+'">Practise, no clock</button><button class="secondary" '+startAttrs(c.kind,c.id)+'>Timed</button></div>'+
  (GuidedStudyData.byTopic.has("gs-"+c.id)?'<div class="note-strip"><p><strong>Study this station in steps</strong> Answer guided questions, mark each step and review omissions.</p><button class="secondary" data-guided-action="open" data-id="gs-'+c.id+'">Guided questions</button></div>':"")+
  (miss.length&&!covered?'<section class="fix-box"><h2>'+(miss.length>5?'Fix these first':'To fix')+'</h2><ul>'+miss.slice(0,5).map(x=>'<li>'+esc(x.label)+'</li>').join("")+'</ul>'+(miss.length>5?'<p class="help">'+(miss.length-5)+' more are marked under Steps.</p>':'')+'</section>':'')+(mine?myNote:'')+'</div>'+
 '<div class="note-main">'+(!covered?PracticalSkills.content(c.id):"")+body+(pilot&&!covered&&steps?more("n-"+c.id,"Model approach and why",'<p>'+esc(pilot.answer)+'</p><p>'+esc(pilot.explanation)+'</p><ul>'+pilot.pitfalls.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>'):'')+'</div>'+(mine?'':myNote)+'</div>';
}
function keepMyNote(el){(state.myNotes??={})[el.dataset.id]=el.value;if(!el.value.trim())delete state.myNotes[el.dataset.id];save();}

/* ---------- My pack ---------- */
function mistakePanel(limit){
 const items=StudyUpgrade.mistakes(visibleExamHistory());if(!items.length)return "";
 return '<section><h2>Steps you missed</h2><ul class="line">'+items.slice(0,limit).map(x=>line("",esc(x.label),esc(BYID[x.id].title)+(x.critical?", safety step":"")+(x.detail?". "+esc(x.detail):""),'data-action="mistake" data-id="'+x.id+'" data-index="'+x.index+'"')).join("")+'</ul>'+(items.length>limit?'<p class="help">Showing the '+limit+' that matter most, of '+items.length+'.</p>':'')+'</section>';
}
function packWards(){
 return WARDS.map(w=>{const all=ACTIVE_BANK.filter(c=>wardOf(c)===w.id),done=all.filter(caseDone),s=done.map(caseScore).filter(x=>x!==null);return {...w,all,done,avg:s.length?s.reduce((a,b)=>a+b,0)/s.length:null};}).sort((a,b)=>(a.avg===null)-(b.avg===null)||(a.avg-b.avg));
}
function bigPill(c){return '<button class="blister w-'+wardOf(c)+'" data-action="pop" data-id="'+c.id+'"><span class="sr-only">Pop the pill for '+esc(c.title)+'</span><span class="blister-foil" aria-hidden="true"><span class="blister-pill"></span></span></button>';}
function backupText(){if(!state.lastBackup)return "No backup yet.";const n=Math.max(0,-daysTo(datekey(new Date(state.lastBackup))));return "Last backup: "+(n===0?"today":n===1?"yesterday":n+" days ago")+".";}
// The 40 old MEQ papers were replaced, so finishing one no longer empties a pocket here.
const oldPapersDone=()=>BANK.filter(c=>FullRealismMEQ.archived.has(c.id)&&caseDone(c)).length;
function packPage(){
 const wards=packWards(),waiting=activeWaiting(),c=waiting[0],left=ACTIVE_BANK.filter(x=>!caseDone(x)).length+waiting.length,due=dueItems(),past=[...visibleExamHistory()].reverse(),score=c&&caseScore(c);
 const old=oldPapersDone(),aim=wards.find(w=>w.done.length<w.all.length),next=aim&&(aim.all.find(x=>!caseTried(x))||aim.all.find(x=>!caseDone(x)));
 const pastRow=r=>line(r.reviewed?"is-done":"",esc(BYID[r.id].title),r.kind+", "+(r.reviewed?Math.round(r.score)+"%":"marks not checked yet"),'data-sim-action="review-record" data-uid="'+r.uid+'"');
 return '<header class="band pack-band"><h1>'+left+' left in your pack</h1><p id="popSay" role="status">'+(c?'A finished case is waiting. Tap the pill to pop it.':left?'Finish a case and its pill pops.':'Every pill is popped. Well done.')+'</p>'+
  (c?bigPill(c)+'<div class="band-foot"><p><strong>'+esc(c.title)+'</strong>'+(score===null?'':Math.round(score)+'%')+'</p></div>':
   next?'<span class="blister w-'+aim.id+'" aria-hidden="true"><span class="blister-foil"><span class="blister-pill"></span></span></span><div class="band-foot"><p><strong lang="th">'+aim.th+'</strong>'+aim.en+', '+next.kind+'</p><button class="room-primary" id="popNext" '+openAttrs(next.kind,next.id)+'>Take the next one</button></div>':'')+'</header>'+
  '<div class="pack-grid"><section><h2>'+(wards[0].avg===null?'Your six wards':'Weakest ward first')+'</h2><ul class="pack">'+wards.map(w=>'<li class="w-'+w.id+'"><div class="pack-row"><strong>'+w.en+'</strong><span>'+w.done.length+' of '+w.all.length+(w.avg===null?'':', average '+Math.round(w.avg)+'%')+'</span></div><div class="pills" aria-hidden="true">'+[...w.all].sort((a,b)=>caseDone(b)-caseDone(a)).map(x=>'<i'+(caseDone(x)?state.toPop?.includes(x.id)?' class="ready"':' class="out"':'')+'></i>').join("")+'</div></li>').join("")+'</ul>'+
  (old?'<div class="note-strip"><p><strong>'+plural(old,"old MEQ paper")+' not counted.</strong> New papers replaced them, so the pack counts only the new ones. Your old marks, stars and notes are safe in Notes.</p><button class="secondary" data-action="nav" data-tab="library">Open Notes</button></div>':'')+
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
  '<section class="box"><h2>OSCE room</h2><div class="room-settings">'+bellSwitch()+pictureSwitch()+'</div>'+ResultPictures.credits()+'</section>'+
  '<section class="box"><h2>Backup</h2><p>'+backupText()+' Progress stays in this browser on this device. It does not sync, so save a copy now and then.</p><div class="submitrow"><button class="room-primary" data-action="export">Save a copy</button><button class="secondary" data-action="import">Restore a copy</button><button class="secondary" data-action="exportprevious">Save the version before my last restore</button><label class="hide" for="importFile">Backup file</label><input class="hide" type="file" id="importFile" accept="application/json"></div></section>'+
  semanticCard()+
  '<section class="box"><h2>Put it on your home screen</h2><p>On iPhone, open this page in Safari, tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>. It also works offline.</p><p>The home screen app keeps its own progress and starts empty. Save a copy here first, then restore it there. Safari itself can clear a site\'s progress if you don\'t open it for a week.</p></section>';
}

/* ---------- Guided practice ---------- */
function pageStops(n,at,label){return '<ol class="stops" style="--at:'+(100*(at+.5)/n)+'%" aria-label="'+label+' '+(at+1)+' of '+n+'">'+Array.from({length:n},(_,i)=>'<li class="'+(i<at?"past":i===at?"now":"")+'" '+(i===at?'aria-current="step"':'')+'>'+(i+1)+'</li>').join("")+'</ol>';}
function quiz(){
 const c=BYID[session.id],q=getQ(),n=totalQ(c),at=session.index,meq=c.kind==="MEQ",ticked=session.checked||[],details=meq?c.qs.slice(0,at+1).map((_,i)=>PaperEditions.guided(c.id,i,session)).map(x=>(x.detail||"").startsWith(c.stem)?x.detail.slice(c.stem.length).trim():x.detail).filter(Boolean).map(x=>'<p class="newdata">'+esc(x).replace(/\n/g,"<br>")+'</p>').join(""):"";
 return '<header class="band paper-band"><div class="band-top"><button class="time" data-action="timer"><span class="sr-only">Start or stop the timer </span><span id="timerLabel">'+timeLabel()+'</span></button><button class="room-link" data-action="exit">Pause</button></div>'+(n>1?pageStops(n,at,"Question"):'')+'</header>'+
  '<div class="paper"><h1 class="sr-only">Guided practice, question '+(at+1)+' of '+n+'</h1><div class="paper-case"><p class="stem" lang="th">'+esc(c.stem).replace(/\n/g,"<br>")+'</p>'+details+'</div><div class="paper-work"><h2 class="ask" id="askLabel">'+esc(q.ask)+'</h2>'+(meq?'':'<p class="help">Say it aloud as you would in the station. Notes are optional.</p>')+
  '<textarea class="examanswer" id="answerbox" aria-labelledby="askLabel" placeholder="'+(meq?'เขียนคำตอบ':'โน้ตสั้น ๆ')+'">'+esc(session.answer||"")+'</textarea>'+
  (!session.revealed?'<button class="room-primary wide" data-action="reveal">Show the answer</button>':
  '<section id="answerPanel"><div class="pack-row"><h2>Tick what you had</h2><strong id="checkCount">'+ticked.length+'/'+q.points.length+'</strong></div><ul class="ticks">'+q.points.map((p,i)=>'<li><label><input type="checkbox" data-point="'+i+'" '+(ticked.includes(i)?'checked':'')+'><span>'+esc(p)+'</span></label></li>').join("")+'</ul>'+
  (ownAnswer(q)?'<h3>Model answer</h3><p>'+esc(q.answer)+'</p>':'')+'<h3>Why it matters</h3><p>'+esc(q.why)+'</p>'+more("recap","Remember",'<ul>'+c.summary.map(p=>'<li>'+esc(p)+'</li>').join("")+'</ul><p class="pitfall"><strong>Watch out.</strong> '+esc(c.pitfall)+'</p>'+refLinks(c.refs))+
  '<h2>How well did you know it?</h2><div class="rating">'+[["again","Not yet","Back today"],["building","Nearly","Back tomorrow"],["confident","Got it","Back in 3 days"]].map(([r,t,w])=>'<button data-action="rate" data-rating="'+r+'"><strong>'+t+'</strong><span>'+w+'</span></button>').join("")+'</div></section>')+'</div></div>';
}
function finishPage(){
 const c=BYID[fin.id],ready=activeWaiting().some(c=>c.id===fin.id);
 return '<header class="band pack-band"><h1>'+(ready?"That case is finished":caseDone(c)?"Done":"One step further")+'</h1><p id="popSay" role="status">'+(ready?"Tap the pill to pop it.":caseDone(c)?"This pill is out of your pack.":itemCount(c)+" of "+totalQ(c)+" questions done in this case.")+'</p>'+(ready?bigPill(c):'')+
  '<div class="band-foot"><p><strong>'+esc(c.title)+'</strong>You ticked '+fin.points+' of '+fin.total+' points</p></div></header><div class="submitrow finish-row"><button class="room-primary" id="popNext" data-action="quick" data-kind="'+fin.kind+'">One more question</button><button class="secondary" data-action="nav" data-tab="today">Done for now</button></div>';
}
