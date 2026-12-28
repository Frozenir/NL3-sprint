const BANK=[...MEQ,...OSCE], BYID=Object.fromEntries(BANK.map(c=>[c.id,c]));
const STORAGE="nl3-sprint-v1", STORAGE_RECOVERY=STORAGE+"-previous";
let lastStoredRaw=null;
const fresh=()=>({schemaVersion:1,results:{},daily:{},xp:0,bookmarks:[],meqDate:"2027-01-17",osceDate:"2027-01-10",datesEstimated:true,session:null});
let state,storageWarning="",storageReadBlocked=false;
const dict=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
try{
 lastStoredRaw=localStorage.getItem(STORAGE);const raw=lastStoredRaw,data=raw?JSON.parse(raw):null;
 state=data===null?fresh():validateBackup(data);
}catch(e){state=fresh();storageReadBlocked=true;storageWarning="Saved progress could not be read. Existing browser data was not overwritten. Export this session before closing or restore a valid backup.";}
// Update the original estimate without overwriting user-confirmed dates or progress.
if(state.datesEstimated && state.meqDate==="2027-01-03") state.meqDate="2027-01-17";
let tab="today",practiceKind="MEQ",filterSystem="All",filterPriority="All",searchTerm="",librarySearch="",libraryKind="All",session=state.session&&BYID[state.session.id]?state.session:null,fin=null,toastTimer,tickTimer;
const root=document.getElementById("app"), $=s=>document.querySelector(s), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const staleWarning="Progress changed in another tab. This tab has not overwritten it. Export your unsaved progress before reloading.";
function showStorageWarning(){const el=document.getElementById("storageStatus");if(el){el.textContent=storageWarning;el.hidden=!storageWarning;}}
const save=()=>{state.session=session;
 if(!storageReadBlocked){try{
   if(localStorage.getItem(STORAGE)!==lastStoredRaw){storageWarning=staleWarning;}
   else {const raw=JSON.stringify(state);if(raw!==lastStoredRaw)localStorage.setItem(STORAGE,raw);lastStoredRaw=raw;storageWarning="";}
 }catch(e){storageWarning="Browser storage is unavailable or full. Your changes are only in this tab. Export progress before closing.";}}
 showStorageWarning();return !storageWarning;
};
window.addEventListener?.("storage",e=>{if(e.key===STORAGE||e.key===null){if(e.newValue!==lastStoredRaw){storageWarning=staleWarning;showStorageWarning();}}});
function downloadProgress(raw,name){const blob=new Blob([raw],{type:"application/json"}),url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
// Validate imported/local backups before applying any changes. Older backups may omit simulator fields.
function validateBackup(data){
 const fail=()=>{throw Error("Invalid or incompatible progress backup")};
 const finite=n=>typeof n==="number"&&Number.isFinite(n);
 const nonneg=n=>finite(n)&&n>=0;
 const date=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+"T00:00:00+07:00"));
 const caseIndex=(id,i)=>!!BYID[id]&&Number.isInteger(i)&&i>=0&&i<(BYID[id].kind==="OSCE"?1:BYID[id].qs.length);
 const uid=x=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
 const texts=x=>dict(x)&&Object.values(x).every(v=>typeof v==="string");
 const transcript=x=>Array.isArray(x)&&x.every(m=>dict(m)&&["candidate","patient","examiner"].includes(m.role)&&typeof m.text==="string"&&(!m.facts||(Array.isArray(m.facts)&&m.facts.every(f=>typeof f==="string"))));
 const checks=x=>dict(x)&&Object.values(x).every(v=>typeof v==="boolean");
 if(!dict(data)||(data.schemaVersion!==undefined&&data.schemaVersion!==1)||!dict(data.results)||!dict(data.daily)||!nonneg(data.xp))fail();
 const d={...fresh(),simHistory:[],simSession:null,...data};
 if(!date(d.meqDate)||!date(d.osceDate)||!Array.isArray(d.bookmarks)||typeof d.datesEstimated!=="boolean")fail();
 for(const [key,r] of Object.entries(d.results)){
   if(!dict(r)||!caseIndex(r.id,r.index)||key!==r.id+":"+r.index||!nonneg(r.score)||r.score>1||!nonneg(r.at)||!nonneg(r.due)||!nonneg(r.points)||!nonneg(r.total)||r.points>r.total||!["again","building","confident"].includes(r.rating))fail();
 }
 for(const [key,v] of Object.entries(d.daily))if(!date(key)||!dict(v)||!["meq","osce","xp"].every(k=>nonneg(v[k])))fail();
 if(d.officialChecked!==undefined&&!checks(d.officialChecked))fail();
 if(d.session!==null){
   const r=d.session;if(!dict(r)||!caseIndex(r.id,r.index)||!["full","quick"].includes(r.mode)||typeof r.answer!=="string"||!Array.isArray(r.checked)||!r.checked.every(i=>Number.isInteger(i)&&i>=0))fail();
 }
 if(!Array.isArray(d.simHistory))fail();
 const byUid=new Map();
 for(const r of d.simHistory){
   if(!dict(r)||!uid(r.uid)||byUid.has(r.uid)||!BYID[r.id]||BYID[r.id].kind!==r.kind||!nonneg(r.at)||!texts(r.answers||{})||!transcript(r.transcript||[])||!checks(r.checked||{})||typeof r.reviewed!=="boolean"||!(r.score===null||r.score===undefined||(nonneg(r.score)&&r.score<=100)))fail();
   byUid.set(r.uid,r);
 }
 if(d.simSession!==null){
   const s=d.simSession;
   if(!dict(s)||!uid(s.uid)||!["MEQ","OSCE"].includes(s.kind)||!["ready","running","between","review"].includes(s.phase)||!Array.isArray(s.queue)||!s.queue.length||new Set(s.queue).size!==s.queue.length||!s.queue.every(id=>BYID[id]?.kind===s.kind)||!Number.isInteger(s.unit)||s.unit<0||s.unit>=s.queue.length||!Array.isArray(s.completed)||new Set(s.completed).size!==s.completed.length||s.completed.some((id,i)=>byUid.get(id)?.id!==s.queue[i])||!texts(s.answers||{})||!transcript(s.transcript||[])||!nonneg(s.deadline))fail();
   if(s.completed.length!==(s.phase==="review"?s.queue.length:s.unit))fail();
   if(s.phase==="running"&&(!nonneg(s.startedAt)||(!s.guided&&s.deadline<=0)))fail();
   if(s.kind==="MEQ"&&(!Number.isInteger(s.page)||s.page<0||s.page>=MEQ_EXAM[s.queue[s.unit]].length))fail();
   if(s.patientContext!==undefined&&!dict(s.patientContext))fail();
 }
 return d;
}
function storageStatus(){return '<div id="storageStatus" role="status" class="warning storage-warning" '+(storageWarning?'':'hidden')+'>'+esc(storageWarning)+'</div>';}

const datekey=(d=new Date())=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit",day:"2-digit"}).format(d);
const dateAdd=(d,n)=>{let x=new Date(d+"T12:00:00+07:00");x.setDate(x.getDate()+n);return datekey(x)};
const today=()=>datekey(), todayStat=()=>state.daily[today()]||{meq:0,osce:0,xp:0}, daysTo=(d)=>Math.ceil((Date.parse(d+"T00:00:00+07:00")-Date.parse(today()+"T00:00:00+07:00"))/86400000);
const level=()=>Math.floor(state.xp/100)+1, xpIn=()=>state.xp%100;
const streak=()=>{let d=today(),n=0;if(!state.daily[d]) d=dateAdd(d,-1);while(state.daily[d]&&(state.daily[d].meq+state.daily[d].osce)>0){n++;d=dateAdd(d,-1)}return n};
const refLinks=keys=>keys.length?'<div class="refnote"><strong>Clinical source'+(keys.length>1?'s':'')+'</strong><br>'+keys.map(k=>REF[k]?'<a target="_blank" rel="noopener" href="'+esc(REF[k][1])+'">'+esc(REF[k][0])+'</a>':'').join("")+'</div>':'<div class="refnote">Educational communication checklist; not an official marking scheme.</div>';
const keyFor=(id,index)=>id+":"+index;
const totalQ=c=>c.kind==="MEQ"?c.qs.length:1;
const itemCount=c=>Array.from({length:totalQ(c)},(_,i)=>state.results[keyFor(c.id,i)]).filter(Boolean).length;
const countKind=kind=>BANK.filter(c=>c.kind===kind).reduce((a,c)=>a+itemCount(c),0);
const possible=kind=>BANK.filter(c=>c.kind===kind).reduce((a,c)=>a+totalQ(c),0);
function dueItems(){return Object.values(state.results).filter(r=>r.due<=Date.now()&&BYID[r.id]).sort((a,b)=>a.score-b.score||a.due-b.due)}
function selectCase(kind,quick=false){
 const due=dueItems().filter(r=>BYID[r.id].kind===kind);if(due.length)return {c:BYID[due[0].id],i:quick?due[0].index:0};
 let pool=BANK.filter(c=>c.kind===kind).sort((a,b)=>{let ap=itemCount(a)/totalQ(a),bp=itemCount(b)/totalQ(b);return (ap===1)-(bp===1)||(a.priority==="Core"?0:1)-(b.priority==="Core"?0:1)||ap-bp||ExpansionPlanner.caseBonus(b.id,kind,state.officialChecked)-ExpansionPlanner.caseBonus(a.id,kind,state.officialChecked)});
 let c=pool[0];let i=quick?Array.from({length:totalQ(c)},(_,i)=>i).find(i=>!state.results[keyFor(c.id,i)])??0:0;return {c,i};
}
function recommend(){const m=daysTo(state.meqDate),o=daysTo(state.osceDate);if(m>=0&&o>=0)return m<=o?"MEQ":"OSCE";if(m>=0)return "MEQ";if(o>=0)return "OSCE";return "MEQ"}
const NAV=[["today","⌂","Today"],["exam","◷","Exam"],["practice","▤","Practice"],["library","▧","Learn"],["progress","◔","Progress"]];
const nav=(mobile=false)=>NAV.map(([id,g,label])=>'<button data-action="nav" data-tab="'+id+'" class="'+(mobile?'':'navbtn ')+(tab===id?'active':'')+'"><span class="glyph">'+g+'</span><span class="navlabel">'+label+'</span></button>').join("");
const brand='<div class="brand"><div class="brandmark">N</div><div class="brandname">NL3 Sprint<small>Exam companion</small></div></div>';
function wrap(content){return '<div class="shell"><aside class="side">'+brand+'<nav class="nav">'+nav()+'</nav><div class="sidefoot"><strong>Level '+level()+'</strong><div class="bar"><i style="width:'+xpIn()+'%"></i></div>'+state.xp+' XP · keep moving</div></aside><header class="mobiletop">'+brand+'<span class="pill">✦ '+state.xp+' XP</span></header><main class="main">'+storageStatus()+content+'</main><nav class="bottomnav">'+nav(true)+'</nav></div>'}
const header=(title,sub,extra="")=>'<div class="topline"><div><div class="eyebrow">'+esc(sub)+'</div><h1>'+esc(title)+'</h1></div>'+extra+'</div>';
const bar=(n,total)=>'<div class="bar"><i style="width:'+Math.min(100,total?n/total*100:0)+'%"></i></div>';
function countdown(name,date){let n=daysTo(date);let day=n>0?"days left":n===0?"exam day":"days since";return '<div class="countbox"><div><div class="name">'+name+'</div><div class="sub">'+day+' · '+(state.datesEstimated?'est. ':'')+date.slice(5).split("-").reverse().join("/")+'</div></div><div class="num">'+Math.abs(n)+'</div></div>'}
function mistakePanel(limit){
 if(typeof StudyUpgrade==="undefined")return "";
 const items=StudyUpgrade.mistakes(state.simHistory||[]);if(!items.length)return "";
 return '<div class="section"><div class="sectionhead"><h2>Missed marking criteria</h2><span class="pill">'+items.length+'</span></div><div class="card">'+items.slice(0,limit).map(x=>'<div class="s-row"><div><strong>'+esc(x.label)+'</strong><p class="tiny muted">'+esc(BYID[x.id].title)+' · '+esc(x.domain)+(x.critical?' · Safety':'')+'</p></div><button class="secondary" data-action="mistake" data-id="'+x.id+'" data-index="'+x.index+'">Practise</button></div>').join('')+'</div></div>';
}
function home(){
 let d=todayStat(), r=dueItems().length, kind=recommend(), resume=state.simSession&&["ready","running","between"].includes(state.simSession.phase), debrief=state.simSession?.phase==="review"&&state.simSession.completed.some(id=>!state.simHistory?.find(r=>r.uid===id)?.reviewed), target=kind==="MEQ"?7:2, qty=kind==="MEQ"?d.meq:d.osce;
 return header("One question at a time.","Your exam sprint",'<span class="pill outline">✧ '+streak()+' day streak</span>')+
 '<div class="hero"><div><div class="eyebrow">'+(resume?'Exam in progress':debrief?'Exam completed':'Your next move')+'</div><h2>'+(resume?"Resume your exam.":debrief?"Review your completed exam.":kind==="MEQ"?"MEQ first. Think in pages.":"OSCE first. Enter the station.")+'</h2><p>'+(resume?'Your exam clock continues. Return to the room.':debrief?'Your completed cases are saved. Review the marking criteria.':kind==="MEQ"?"A full timed case, progressive clinical information and no backtracking.":"A timed standardized-patient encounter. Ask, examine, report and counsel before feedback.")+'</p><div class="hero-actions"><button class="primary" data-sim-action="'+(resume||debrief?'resume':'start')+'" data-kind="'+kind+'" data-n="1">'+(resume?'Resume exam':debrief?'Resume debrief':kind==='MEQ'?'Start unseen MEQ case · 22–27 min':'Start unseen OSCE station · 10 min')+'</button><button class="secondary" data-action="quick" data-kind="'+kind+'">Low-energy guided practice</button></div></div><div class="countgroup">'+(kind==="MEQ"?countdown("MEQ",state.meqDate)+countdown("OSCE",state.osceDate):countdown("OSCE",state.osceDate)+countdown("MEQ",state.meqDate))+'</div></div>'+
 (session?'<div class="section card"><h3>Guided practice paused</h3><p>'+esc(BYID[session.id].title)+'</p><button class="secondary" data-action="resume">Resume guided practice</button></div>':'')+
 '<div class="section"><div class="sectionhead"><h2>Today’s quests</h2><span class="muted small">'+Math.min(qty,target)+'/'+target+' steps</span></div><div class="card">'+
 '<div class="quest"><div class="questicon">✦</div><div class="desc"><h4>'+kind+' mini-sprint</h4><p>'+qty+' of '+target+' practice steps today</p>'+bar(qty,target)+'</div>'+(qty>=target?'<span class="check">✓</span>':'<button class="secondary" data-sim-action="start" data-kind="'+kind+'" data-n="1">Start</button>')+'</div>'+
 '<div class="quest"><div class="questicon" style="background:var(--lav)">◎</div><div class="desc"><h4>'+ (kind==="MEQ"?"Keep OSCE warm":"Keep MEQ warm") +'</h4><p>'+ (kind==="MEQ"?'One timed station · 10 min':d.meq+' of 7 MEQ steps · one 22–27-min case') +'</p></div><button class="secondary" data-sim-action="start" data-n="1" data-kind="'+(kind==="MEQ"?"OSCE":"MEQ")+'">Practise</button></div>'+
 '<div class="quest"><div class="questicon" style="background:var(--yellow)">↻</div><div class="desc"><h4>Reinforce weak spots</h4><p>'+r+' '+(r===1?'item':'items')+' due for review</p></div><button class="secondary" data-action="review">'+(r?'Review':'Learn')+'</button></div></div></div>'+
 mistakePanel(3)+'<div class="section"><div class="sectionhead"><h2>Your momentum</h2><button class="buttonlink" data-action="nav" data-tab="progress">See progress</button></div><div class="grid3">'+
 '<div class="card"><div class="statnum">'+state.xp+'</div><div class="statlabel">Total XP</div></div><div class="card"><div class="statnum">'+countKind("MEQ")+'</div><div class="statlabel">MEQ steps</div></div><div class="card"><div class="statnum">'+countKind("OSCE")+'</div><div class="statlabel">OSCE stations</div></div></div></div>'+
 '<div class="section grid2"><div class="card"><span class="pill lav">MEQ banks</span><h3 style="margin-top:10px">Progressive clinical cases</h3><p class="muted small">'+MEQ.length+' original case sets • '+possible("MEQ")+' written steps with model rubrics.</p><button class="buttonlink" data-action="bank" data-kind="MEQ">Browse cases</button></div><div class="card"><span class="pill yellow">OSCE skills</span><h3 style="margin-top:10px">Speak. Check. Repeat.</h3><p class="muted small">'+OSCE.length+' station practice checklists with optional five-minute timer.</p><button class="buttonlink" data-action="bank" data-kind="OSCE">Browse stations</button></div></div>'+
 '<div class="warning">Exam dates are '+(state.datesEstimated?'estimated from your stated exam timeline.':'set by you.')+' <button class="buttonlink" data-action="settings">Change dates</button> · Original educational practice, not official NL3 questions. Past-topic basis: MEQ TK 2019–2024 and OSCE Corgi compilation.</div>';
}
function practice(){
 let arr=BANK.filter(c=>c.kind===practiceKind&&(filterSystem==="All"||c.system===filterSystem)&&(filterPriority==="All"||c.priority===filterPriority)&&(!searchTerm||[c.title,c.system,c.stem].join(" ").toLowerCase().includes(searchTerm.toLowerCase())));
 let systems=[...new Set(BANK.filter(c=>c.kind===practiceKind).map(c=>c.system))];
 return header("Guided practice","Learn with immediate feedback",'<span class="pill outline">'+arr.length+' items</span>')+
 '<div class="segment">'+["MEQ","OSCE"].map(k=>'<button data-action="kind" data-kind="'+k+'" class="'+(k===practiceKind?'active':'')+'">'+k+'</button>').join("")+'</div>'+
 '<div class="grid2" style="margin-bottom:17px"><button class="bankitem" data-action="sprint" data-kind="'+practiceKind+'" style="background:var(--mint)"><div><strong>Smart learning</strong><p>Weak spots first, with answers after each step.</p></div><span class="go">›</span></button><button class="bankitem" data-action="quick" data-kind="'+practiceKind+'"><div><strong>Quick practice</strong><p>One question or station, then stop.</p></div><span class="go">›</span></button></div>'+
 '<div class="filters"><input class="search" id="banksearch" placeholder="Search case or topic" value="'+esc(searchTerm)+'"><select id="systemFilter"><option value="All">All specialties</option>'+systems.map(s=>'<option '+(s===filterSystem?'selected':'')+'>'+esc(s)+'</option>').join("")+'</select><select id="prioFilter"><option value="All">All priorities</option><option '+(filterPriority==="Core"?'selected':'')+'>Core</option><option '+(filterPriority==="High"?'selected':'')+'>High</option></select></div>'+
 '<div id="banklist" class="bankgrid">'+bankCards(arr)+'</div><p class="warning">Core labels reflect recurring themes in the historical compilations, not predictions or guaranteed exam content. These are new practice scenarios, not official exam items.</p>';
}
function bankCards(arr){return arr.length?arr.map(c=>'<button class="bankitem" data-action="case" data-id="'+c.id+'"><div><span class="pill '+(c.priority==="Core"?'':'lav')+'">'+c.system+'</span> <span class="level">'+c.priority+'</span><h3>'+esc(c.title)+'</h3><p>'+itemCount(c)+'/'+totalQ(c)+' completed · '+(c.kind==="MEQ"?'3 steps':'5-min station')+'</p></div><span class="go">›</span></button>').join(""):'<div class="empty">No matching topics.</div>'}
function library(){
 let arr=BANK.filter(c=>(libraryKind==="All"||c.kind===libraryKind)&&(!librarySearch||[c.title,c.system,...c.summary].join(" ").toLowerCase().includes(librarySearch.toLowerCase())));
 return header("Knowledge library","Concise exam-focused notes",'<button class="secondary" data-action="nav" data-tab="history">Exam intelligence</button>')+
 '<div class="segment">'+["All","MEQ","OSCE"].map(k=>'<button data-action="libkind" data-kind="'+k+'" class="'+(libraryKind===k?'active':'')+'">'+k+'</button>').join("")+'</div>'+
 '<input class="search" id="libsearch" placeholder="Find a topic or key concept" value="'+esc(librarySearch)+'" style="width:100%;margin-bottom:14px"><div id="liblist">'+libCards(arr)+'</div>'+
 '<div class="section"><div class="sectionhead"><h2>Reference shelf</h2></div><div class="card">'+SOURCES.map(r=>'<div class="source-item"><a href="'+esc(r[1])+'" target="_blank" rel="noopener"><strong>'+esc(r[0])+'</strong></a><p>'+esc(r[2])+'</p></div>').join("")+'</div></div><p class="warning">Study explanations and original marking rubrics are condensed educational aids. For bedside care, confirm Thai/national guidance, institution protocols and patient factors. International guidelines may differ from local ones.</p>';
}
function libCards(arr){return arr.length?arr.map(c=>'<details class="libraryitem"><summary><div><span class="muted tiny">'+esc(c.system)+' · '+c.kind+'</span><div style="margin-top:5px">'+esc(c.title)+'</div></div></summary><ul>'+c.summary.map(p=>'<li>'+esc(p)+'</li>').join("")+'</ul><div class="pitfall"><strong>Exam pitfall</strong>'+esc(c.pitfall)+'</div>'+(PilotMEQ[c.id]?'<details><summary>Detailed exam reference</summary>'+PilotMEQ[c.id].pages.map(p=>'<h4>'+esc(p.questions[0].ask)+'</h4><p>'+esc(p.questions[0].answer)+'</p><p>'+esc(p.questions[0].why)+'</p>').join('')+'</details>':PilotOSCE[c.id]?'<details><summary>Station approach</summary><p>'+esc(PilotOSCE[c.id].answer)+'</p><p>'+esc(PilotOSCE[c.id].explanation)+'</p></details>':'')+refLinks(c.refs)+'<button class="secondary full" data-action="case" data-id="'+c.id+'">Practise this topic</button></details>').join(""):'<div class="empty">No matching notes.</div>'}
function progress(){
 let results=Object.values(state.results),due=dueItems(), good=results.filter(r=>r.rating==="confident").length, systems=[...new Set(BANK.map(c=>c.system))];
 return header("Your progress","Small steps count",'<button class="secondary" data-action="settings">Settings</button>')+
 '<div class="card"><div class="level-box"><div class="cardcontent"><div><div class="muted small">Your sprint level</div><div class="num">Level '+level()+'</div></div><div class="pill outline">✦ '+state.xp+' XP</div></div>'+bar(xpIn(),100)+'<div class="muted tiny">'+(100-xpIn())+' XP to your next level</div></div><div class="grid3"><div><div class="statnum">'+streak()+'</div><div class="statlabel">Day streak</div></div><div><div class="statnum">'+good+'</div><div class="statlabel">Confident ratings</div></div><div><div class="statnum">'+due.length+'</div><div class="statlabel">Due today</div></div></div></div>'+
 '<div class="section"><div class="sectionhead"><h2>Exam simulations</h2><button class="buttonlink" data-action="nav" data-tab="exam">Exam centre</button></div><div class="grid2"><div class="card"><div class="statnum">'+(state.simHistory||[]).filter(r=>r.kind==="OSCE").length+'</div><div class="statlabel">Timed OSCE stations</div></div><div class="card"><div class="statnum">'+(state.simHistory||[]).filter(r=>r.kind==="MEQ").length+'</div><div class="statlabel">Timed MEQ cases</div></div></div></div><div class="section"><div class="sectionhead"><h2>Guided practice coverage</h2></div><div class="card"><div class="s-row"><strong>MEQ steps</strong><span>'+countKind("MEQ")+' / '+possible("MEQ")+'</span></div>'+bar(countKind("MEQ"),possible("MEQ"))+'<div class="s-row"><strong>OSCE stations</strong><span>'+countKind("OSCE")+' / '+possible("OSCE")+'</span></div>'+bar(countKind("OSCE"),possible("OSCE"))+'</div></div>'+
 '<div class="section"><div class="sectionhead"><h2>By specialty</h2></div><div class="card progress-board">'+systems.map(s=>{let a=BANK.filter(c=>c.system===s),n=a.reduce((t,c)=>t+itemCount(c),0),tot=a.reduce((t,c)=>t+totalQ(c),0);return '<div class="progress-line"><span>'+esc(s)+'</span>'+bar(n,tot)+'<span>'+n+'/'+tot+'</span></div>'}).join("")+'</div></div>'+
 mistakePanel(12)+'<div class="section"><div class="sectionhead"><h2>Review queue</h2><span class="pill">'+due.length+' due</span></div>'+(due.length?'<div class="bankgrid">'+due.map(r=>'<button class="bankitem" data-action="reviewitem" data-id="'+r.id+'" data-index="'+r.index+'"><div><span class="pill yellow">'+esc(r.rating)+'</span><h3>'+esc(BYID[r.id].title)+'</h3><p>'+BYID[r.id].kind+' · '+(BYID[r.id].kind==="MEQ"?'step '+(r.index+1):'station')+'</p></div><span class="go">›</span></button>').join("")+'</div>':'<div class="empty">No reviews due. New practice will build this queue.</div>')+'</div>'+
 '<div class="section"><div class="sectionhead"><h2>Recent activity</h2></div><div class="card">'+[...Object.entries(state.daily)].sort((a,b)=>b[0].localeCompare(a[0])).slice(0,7).map(([dt,v])=>'<div class="s-row"><strong>'+esc(dt)+'</strong><span class="muted small">'+v.meq+' MEQ · '+v.osce+' OSCE · '+v.xp+' XP</span></div>').join("")+(Object.keys(state.daily).length?'':'<p class="muted">Your first practice step will appear here.</p>')+'</div></div>';
}
function settings(){return header("Settings","Your study environment",'<button class="secondary" data-action="nav" data-tab="today">Done</button>')+
 '<div class="card"><h3>Exam dates</h3><p class="muted small">The initial dates are estimates; enter your actual test dates.</p><div class="settingsrow"><label>MEQ<input class="datefield" type="date" id="meqDate" value="'+esc(state.meqDate)+'"></label><label>OSCE<input class="datefield" type="date" id="osceDate" value="'+esc(state.osceDate)+'"></label></div><button class="primary full" data-action="save-dates">Save dates</button></div><div class="section"><div class="card"><h3>Make it one tap</h3><p>On iPhone, open this site in Safari, use <strong>Share → Add to Home Screen</strong> if available. Save it near the apps you usually scroll.</p><p class="muted small">This version saves progress on this browser/device. It does not sync automatically or send push notifications. You can export or import progress below.</p></div></div>'+
 '<div class="section"><div class="card"><h3>Progress backup</h3><div class="submitrow"><button class="secondary" data-action="export">Export progress</button><button class="secondary" data-action="import">Import progress</button><button class="secondary" data-action="exportprevious">Export previous local backup</button><input class="hide" type="file" id="importFile" accept="application/json"></div></div></div>';
}
function getQ(){let c=BYID[session.id];return c.kind==="MEQ"?c.qs[session.index]:{ask:c.task,detail:"",points:c.points,why:c.summary.join(" ")}}
function quiz(){
 let c=BYID[session.id],q=getQ(),fullMode=session.mode==="full",n=totalQ(c),current=session.index,available= session.revealed,
  details=c.kind==="MEQ"?c.qs.slice(0,current+1).map(x=>x.detail).filter(Boolean).map(x=>'<div class="newdata">'+esc(x).replace(/\n/g,"<br>")+'</div>').join(""):"";
 return '<div class="quizwrap"><div class="quizhead"><button class="back" data-action="exit">‹ Pause</button><span class="pill">'+c.kind+' · '+esc(c.system)+'</span><button class="timer" data-action="timer" id="timerLabel">'+timeLabel()+'</button></div><div class="qprogress">'+Array.from({length:n},(_,i)=>'<i class="'+(i<current?'done':i===current?'current':'')+'"></i>').join("")+'</div><div class="casebox"><div class="label">'+(c.kind==="MEQ"?"Clinical stem":"Station scenario")+' · '+(c.kind==="MEQ"?"Step "+(current+1)+" of "+n:"5 minute station")+'</div><div class="stem">'+esc(c.stem)+'</div>'+details+'</div>'+
 '<div class="qcard"><h2>'+esc(q.ask)+'</h2>'+(c.kind==="MEQ"?'<textarea id="answerbox" placeholder="Type your answer or recall it aloud…">'+esc(session.answer||"")+'</textarea>':'<p class="muted">Perform or verbalise the station. Use the timer if helpful. You can jot notes below.</p><textarea id="answerbox" placeholder="Optional notes or reported findings…">'+esc(session.answer||"")+'</textarea>')+
 (!available?'<button class="primary full" data-action="reveal">Reveal model '+(c.kind==="OSCE"?"checklist":"answer")+'</button>':'<div class="muted small" style="margin-top:8px">Self-check below — this app does not automatically grade free text.</div>')+'</div>'+
 (available?'<div class="answer" id="answerPanel"><div class="cardcontent"><h3>Model '+(c.kind==="OSCE"?'station checklist':'answer & marking points')+'</h3><span class="pill" id="checkCount">'+(session.checked||[]).length+'/'+q.points.length+'</span></div><div class="muted small">Tick the points you covered. Give yourself credit for equivalent clinical concepts.</div><div class="checklist">'+q.points.map((p,i)=>'<label class="checkrow"><input type="checkbox" data-point="'+i+'" '+((session.checked||[]).includes(i)?'checked':'')+'><span>'+esc(p)+'</span></label>').join("")+'</div>'+(q.answer?'<div class="expected"><strong>Exam-ready answer</strong><p>'+esc(q.answer)+'</p></div>':'')+'<div class="rationale"><strong>Why it matters</strong><br>'+esc(q.why)+'</div><details class="libraryitem" style="margin:0 0 12px"><summary>High-yield topic recap</summary><ul>'+c.summary.map(p=>'<li>'+esc(p)+'</li>').join("")+'</ul><div class="pitfall"><strong>Watch out</strong>'+esc(c.pitfall)+'</div>'+refLinks(c.refs)+'</details><strong class="small">How well did you recall it?</strong><div class="rating"><button data-action="rate" data-rating="again">Again<br><span class="tiny">Review today</span></button><button data-action="rate" data-rating="building">Building<br><span class="tiny">Tomorrow</span></button><button data-action="rate" data-rating="confident">Confident<br><span class="tiny">In 3 days</span></button></div></div>':'')+
 '<div class="warning">Original educational scenario. Marking checklist is a study aid, not an official exam rubric.</div></div>';
}
function timeLabel(){if(!session)return "";let duration=BYID[session.id].kind==="OSCE"?300:120,elapsed=session.timerStart?Math.floor((Date.now()-session.timerStart)/1000):session.elapsed||0,remaining=Math.max(0,duration-elapsed);return (session.timerStart?"⏱ ":"▶ ")+Math.floor(remaining/60)+":"+String(remaining%60).padStart(2,"0")}
function finishPage(){return '<div class="finish"><span class="pill">Quest complete</span><div class="big">+'+fin.xp+' XP</div><h1>Nice. You showed up.</h1><p>You completed '+fin.steps+' '+(fin.steps===1?'practice step':'practice steps')+'. That counts, even if today was exhausting.</p><div class="card"><div class="statnum">'+fin.points+' / '+fin.total+'</div><div class="statlabel">Self-checked marking points</div>'+bar(fin.points,fin.total)+'<p class="muted small">Weak points will return in the review queue based on your confidence rating.</p></div><button class="primary" data-action="quick" data-kind="'+fin.kind+'">One more question</button><button class="secondary" data-action="nav" data-tab="today">I’m done for now</button></div>'}
function render(){clearInterval(tickTimer);if(tab==="quiz"&&session){root.innerHTML=wrap(quiz());tickTimer=setInterval(()=>{let t=$("#timerLabel");if(t)t.textContent=timeLabel()},300)}else if(tab==="finish"&&fin)root.innerHTML=wrap(finishPage());else root.innerHTML=wrap(tab==="practice"?practice():tab==="library"?library():tab==="progress"?progress():tab==="settings"?settings():home());}
function switchTab(next){tab=next;fin=null;save();render();window.scrollTo({top:0,behavior:"instant"})}
function notify(msg){let t=document.createElement("div");t.className="toast";t.textContent=msg;document.body.appendChild(t);clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.remove(),2200)}
function begin(c,index=0,mode="full"){if(session?.id===c.id){tab="quiz";render();window.scrollTo(0,0);return;}if(session&&!confirm("Replace your unfinished guided practice? Cancel to keep your current draft."))return;session={id:c.id,index,mode,answer:"",checked:[],revealed:false,timerStart:null,elapsed:0,earned:0,steps:0,points:0,total:0};fin=null;tab="quiz";save();render();window.scrollTo(0,0)}
function startSmart(kind,quick){let p=selectCase(kind,quick);begin(p.c,p.i,quick?"quick":"full")}
function completeRating(rating){let c=BYID[session.id],q=getQ(),points=(session.checked||[]).length,total=q.points.length,xp=10+Math.round(5*points/Math.max(total,1)),delay=rating==="again"?6:rating==="building"?24:72;state.results[keyFor(c.id,session.index)]={id:c.id,index:session.index,rating,score:points/total,points,total,due:Date.now()+delay*3600000,at:Date.now(),answer:session.answer||""};state.xp+=xp;let dt=today();state.daily[dt]??={meq:0,osce:0,xp:0};state.daily[dt][c.kind==="MEQ"?"meq":"osce"]++;state.daily[dt].xp+=xp;session.earned+=xp;session.steps++;session.points+=points;session.total+=total;if(session.mode==="full"&&c.kind==="MEQ"&&session.index<c.qs.length-1){session.index++;session.answer="";session.checked=[];session.revealed=false;session.timerStart=null;session.elapsed=0;save();render();window.scrollTo(0,0);notify("+"+xp+" XP");}else{fin={xp:session.earned,steps:session.steps,points:session.points,total:session.total,kind:c.kind};session=null;tab="finish";save();render();window.scrollTo(0,0)}}
function updateBank(){let arr=BANK.filter(c=>c.kind===practiceKind&&(filterSystem==="All"||c.system===filterSystem)&&(filterPriority==="All"||c.priority===filterPriority)&&(!searchTerm||[c.title,c.system,c.stem].join(" ").toLowerCase().includes(searchTerm.toLowerCase())));$("#banklist").innerHTML=bankCards(arr)}
document.addEventListener("click",e=>{let el=e.target.closest("[data-action]");if(!el)return;let a=el.dataset.action,k=el.dataset.kind,id=el.dataset.id;
 if(a==="nav"){switchTab(el.dataset.tab)}
 else if(a==="settings"){switchTab("settings")}
 else if(a==="bank"){practiceKind=k;filterSystem="All";filterPriority="All";searchTerm="";switchTab("practice")}
 else if(a==="kind"){practiceKind=k;filterSystem="All";filterPriority="All";searchTerm="";render()}
 else if(a==="libkind"){libraryKind=k;render()}
 else if(a==="sprint"||a==="quick"){startSmart(k,a==="quick")}
 else if(a==="case"){begin(BYID[id],0,"full")}
 else if(a==="reviewitem"){begin(BYID[id],Number(el.dataset.index),"quick")}
 else if(a==="mistake"){let c=BYID[el.dataset.id];if(c?.kind==="MEQ")begin(c,Number(el.dataset.index)||0,"quick");else if(c)startSim("OSCE",1,c.id,true);}
 else if(a==="review"){let d=dueItems();d.length?begin(BYID[d[0].id],d[0].index,"quick"):switchTab("library")}
 else if(a==="resume"){tab="quiz";render();window.scrollTo(0,0)}
 else if(a==="exit"){if(session.timerStart){session.elapsed=Math.floor((Date.now()-session.timerStart)/1000);session.timerStart=null;}switchTab("today")}
 else if(a==="timer"){if(session.timerStart){session.elapsed=Math.floor((Date.now()-session.timerStart)/1000);session.timerStart=null}else{session.timerStart=Date.now()-(session.elapsed||0)*1000}save();$("#timerLabel").textContent=timeLabel()}
 else if(a==="reveal"){session.answer=$("#answerbox")?.value||"";session.revealed=true;session.timerStart=null;save();render();requestAnimationFrame(()=>$("#answerPanel")?.scrollIntoView({behavior:"smooth",block:"start"}))}
 else if(a==="rate"){completeRating(el.dataset.rating)}
 else if(a==="save-dates"){let m=$("#meqDate").value,o=$("#osceDate").value;if(!m||!o)return notify("Please select both dates");state.meqDate=m;state.osceDate=o;state.datesEstimated=false;save();notify("Dates saved");switchTab("today")}
 else if(a==="export"){downloadProgress(JSON.stringify(state,null,2),"nl3-sprint-progress.json")}
 else if(a==="exportprevious"){try{const raw=localStorage.getItem(STORAGE_RECOVERY);if(raw===null)notify("No previous local backup yet");else downloadProgress(raw,"nl3-sprint-previous-progress.json");}catch(e){notify("Previous backup could not be read");}}
 else if(a==="import") $("#importFile").click();
});
document.addEventListener("input",e=>{if(e.target.id==="answerbox"&&session){session.answer=e.target.value;save()}
 if(e.target.id==="banksearch"){searchTerm=e.target.value;updateBank()}
 if(e.target.id==="libsearch"){librarySearch=e.target.value;let arr=BANK.filter(c=>(libraryKind==="All"||c.kind===libraryKind)&&(!librarySearch||[c.title,c.system,...c.summary].join(" ").toLowerCase().includes(librarySearch.toLowerCase())));$("#liblist").innerHTML=libCards(arr)}
});
document.addEventListener("change",async e=>{if(e.target.matches("[data-point]")&&session){let i=Number(e.target.dataset.point);session.checked=session.checked||[];session.checked=e.target.checked?[...new Set([...session.checked,i])]:session.checked.filter(v=>v!==i);$("#checkCount").textContent=session.checked.length+"/"+getQ().points.length;save()}
 if(e.target.id==="systemFilter"){filterSystem=e.target.value;updateBank()}
 if(e.target.id==="prioFilter"){filterPriority=e.target.value;updateBank()}
 if(e.target.id==="importFile"&&e.target.files.length){try{
  const data=validateBackup(JSON.parse(await e.target.files[0].text()));
  if(!confirm("Replace progress on this device with this backup? Export your current progress first if you want to keep it.")){e.target.value="";return;}
  try{
   const current=localStorage.getItem(STORAGE);
   if(current!==lastStoredRaw){storageWarning=staleWarning;showStorageWarning();notify("Import cancelled: reload after exporting your unsaved progress.");return;}
   if(current!==null)localStorage.setItem(STORAGE_RECOVERY,current);
  }catch(e){notify("Import cancelled: could not preserve the existing local backup.");return;}
  state=data;session=state.session;storageReadBlocked=false;resetSimulatorAfterImport();tab="today";fin=null;
  const saved=save();render();tickExam();notify(saved?"Progress restored":"Backup loaded, but browser storage is unavailable");
 }catch(e){notify("Invalid or incompatible backup — existing progress was not changed")}finally{e.target.value="";}}
});
render();

