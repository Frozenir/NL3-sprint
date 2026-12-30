const BANK=[...MEQ,...OSCE], BYID=Object.fromEntries(BANK.map(c=>[c.id,c]));
const ACTIVE_BANK=BANK.filter(c=>!FullRealismMEQ.archived.has(c.id)),ACTIVE_MEQ=ACTIVE_BANK.filter(c=>c.kind==="MEQ");
const STORAGE="nl3-sprint-v1", STORAGE_RECOVERY=STORAGE+"-previous";
let lastStoredRaw=null;
const fresh=()=>({schemaVersion:1,results:{},daily:{},xp:0,bookmarks:[],meqDate:"2027-01-17",osceDate:"2027-01-10",datesEstimated:true,session:null,toPop:[],myNotes:{}});
let state,storageWarning="",storageReadBlocked=false;
const dict=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
try{
 lastStoredRaw=localStorage.getItem(STORAGE);const raw=lastStoredRaw,data=raw?JSON.parse(raw):null;
 state=data===null?fresh():validateBackup(data);
}catch(e){state=fresh();storageReadBlocked=true;storageWarning="Saved progress could not be read. Existing browser data was not overwritten. Export this session before closing or restore a valid backup.";}
// Update the original estimate without overwriting user-confirmed dates or progress.
if(state.datesEstimated && state.meqDate==="2027-01-03") state.meqDate="2027-01-17";
let tab="today",session=state.session&&BYID[state.session.id]?state.session:null,fin=null,toastTimer,tickTimer;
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
 const validEdition=r=>(r.contentEdition===undefined||[1,PaperEditions.CURRENT].includes(r.contentEdition))&&(r.markingEdition===undefined||MarkingAssist.supports(r.markingEdition));
 if(!dict(data)||(data.schemaVersion!==undefined&&data.schemaVersion!==1)||!dict(data.results)||!dict(data.daily)||!nonneg(data.xp))fail();
 const d={...fresh(),simHistory:[],simSession:null,...data};
 if(!date(d.meqDate)||!date(d.osceDate)||!Array.isArray(d.bookmarks)||typeof d.datesEstimated!=="boolean")fail();
 for(const [key,r] of Object.entries(d.results)){
   if(!dict(r)||!validEdition(r)||!caseIndex(r.id,r.index)||key!==r.id+":"+r.index||!nonneg(r.score)||r.score>1||!nonneg(r.at)||!nonneg(r.due)||!nonneg(r.points)||!nonneg(r.total)||r.points>r.total||!["again","building","confident"].includes(r.rating))fail();
 }
 for(const [key,v] of Object.entries(d.daily))if(!date(key)||!dict(v)||!["meq","osce","xp"].every(k=>nonneg(v[k])))fail();
 if(d.officialChecked!==undefined&&!checks(d.officialChecked))fail();
 if(d.session!==null){
   const r=d.session;if(!dict(r)||!validEdition(r)||!caseIndex(r.id,r.index)||!["full","quick"].includes(r.mode)||typeof r.answer!=="string"||!Array.isArray(r.checked)||!r.checked.every(i=>Number.isInteger(i)&&i>=0))fail();
 }
 if(!Array.isArray(d.simHistory))fail();
 const byUid=new Map();
 for(const r of d.simHistory){
   if(!dict(r)||!validEdition(r)||!uid(r.uid)||byUid.has(r.uid)||!BYID[r.id]||BYID[r.id].kind!==r.kind||!nonneg(r.at)||!texts(r.answers||{})||!transcript(r.transcript||[])||!checks(r.checked||{})||typeof r.reviewed!=="boolean"||!(r.score===null||r.score===undefined||(nonneg(r.score)&&r.score<=100)))fail();
   byUid.set(r.uid,r);
 }
 if(d.simSession!==null){
   const s=d.simSession;
   if(dict(s)&&s.checked!==undefined&&!checks(s.checked))fail();
   if(!dict(s)||!validEdition(s)||!uid(s.uid)||!["MEQ","OSCE"].includes(s.kind)||!["ready","running","between","review"].includes(s.phase)||!Array.isArray(s.queue)||!s.queue.length||new Set(s.queue).size!==s.queue.length||!s.queue.every(id=>BYID[id]?.kind===s.kind)||!Number.isInteger(s.unit)||s.unit<0||s.unit>=s.queue.length||!Array.isArray(s.completed)||new Set(s.completed).size!==s.completed.length||s.completed.some((id,i)=>byUid.get(id)?.id!==s.queue[i])||!texts(s.answers||{})||!transcript(s.transcript||[])||!nonneg(s.deadline))fail();
   if(s.completed.length!==(s.phase==="review"?s.queue.length:s.unit))fail();
   if(s.phase==="running"&&(!nonneg(s.startedAt)||(!s.guided&&s.deadline<=0)))fail();
   if(s.kind==="MEQ"&&(!Number.isInteger(s.page)||s.page<0||s.page>=PaperEditions.pages(s.queue[s.unit],s).length))fail();
   if(s.patientContext!==undefined&&!dict(s.patientContext))fail();
 }
 // Pills waiting to be popped, and the last backup, are conveniences: drop bad values instead of refusing the file.
 d.toPop=Array.isArray(d.toPop)?[...new Set(d.toPop.filter(id=>!!BYID[id]&&!FullRealismMEQ.archived.has(id)))]:[];
 if(!nonneg(d.lastBackup))delete d.lastBackup;
 for(const k of ["timed","bells","pictures"])if(typeof d[k]!=="boolean")delete d[k];
 d.bookmarks=[...new Set(d.bookmarks.filter(id=>!!BYID[id]))];
 if(d.guidedStudy!==undefined)d.guidedStudy=GuidedStudyData.clean(d.guidedStudy);
 d.myNotes=Object.fromEntries(Object.entries(dict(d.myNotes)?d.myNotes:{}).filter(([id,x])=>!!BYID[id]&&typeof x==="string"&&x.trim()));
 return d;
}
function storageStatus(){return '<div id="storageStatus" role="status" class="warning storage-warning" '+(storageWarning?'':'hidden')+'>'+esc(storageWarning)+'</div>';}

const datekey=(d=new Date())=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit",day:"2-digit"}).format(d);
const dateAdd=(d,n)=>{let x=new Date(d+"T12:00:00+07:00");x.setDate(x.getDate()+n);return datekey(x)};
const today=()=>datekey(), todayStat=()=>state.daily[today()]||{meq:0,osce:0,xp:0}, daysTo=(d)=>Math.ceil((Date.parse(d+"T00:00:00+07:00")-Date.parse(today()+"T00:00:00+07:00"))/86400000);
const refLinks=keys=>keys.length?'<div class="refnote"><strong>Clinical source'+(keys.length>1?'s':'')+'</strong><br>'+keys.map(k=>REF[k]?'<a target="_blank" rel="noopener" href="'+esc(REF[k][1])+'">'+esc(REF[k][0])+'</a>':'').join("")+'</div>':'<div class="refnote">Educational communication checklist; not an official marking scheme.</div>';
const keyFor=(id,index)=>id+":"+index;
const totalQ=c=>c.kind==="MEQ"?c.qs.length:1;
const itemCount=c=>Array.from({length:totalQ(c)},(_,i)=>state.results[keyFor(c.id,i)]).filter(Boolean).length;
const countKind=kind=>ACTIVE_BANK.filter(c=>c.kind===kind).reduce((a,c)=>a+itemCount(c),0);
const possible=kind=>ACTIVE_BANK.filter(c=>c.kind===kind).reduce((a,c)=>a+totalQ(c),0);
function dueItems(){return Object.values(state.results).filter(r=>r.due<=Date.now()&&BYID[r.id]&&!FullRealismMEQ.archived.has(r.id)).sort((a,b)=>a.score-b.score||a.due-b.due)}
function selectCase(kind,quick=false){
 const due=dueItems().filter(r=>BYID[r.id].kind===kind);if(due.length)return {c:BYID[due[0].id],i:quick?due[0].index:0};
 let pool=ACTIVE_BANK.filter(c=>c.kind===kind).sort((a,b)=>{let ap=itemCount(a)/totalQ(a),bp=itemCount(b)/totalQ(b);return (ap===1)-(bp===1)||(a.priority==="Core"?0:1)-(b.priority==="Core"?0:1)||ap-bp||ExpansionPlanner.caseBonus(b.id,kind,state.officialChecked)-ExpansionPlanner.caseBonus(a.id,kind,state.officialChecked)});
 let c=pool[0];let i=quick?Array.from({length:totalQ(c)},(_,i)=>i).find(i=>!state.results[keyFor(c.id,i)])??0:0;return {c,i};
}
function recommend(){const m=daysTo(state.meqDate),o=daysTo(state.osceDate);if(m>=0&&o>=0)return m<=o?"MEQ":"OSCE";if(m>=0)return "MEQ";if(o>=0)return "OSCE";return "MEQ"}
function getQ(){return PaperEditions.guided(session.id,session.index,session)}
function timeLabel(){if(!session)return "";let duration=BYID[session.id].kind==="OSCE"?300:120,elapsed=session.timerStart?Math.floor((Date.now()-session.timerStart)/1000):session.elapsed||0,remaining=Math.max(0,duration-elapsed);return (session.timerStart?"":"Start ")+Math.floor(remaining/60)+":"+String(remaining%60).padStart(2,"0")}
function render(){clearInterval(tickTimer);if(tab==="quiz"&&session){root.innerHTML=wrap(quiz());tickTimer=setInterval(()=>{let t=$("#timerLabel");if(t)t.textContent=timeLabel()},300)}else if(tab==="finish"&&fin)root.innerHTML=wrap(finishPage());else root.innerHTML=wrap(tab==="study"?GuidedStudy.page():tab==="library"?notesPage():tab==="progress"?packPage():tab==="settings"?settings():home());}
function switchTab(next){tab=next;fin=null;save();render();window.scrollTo({top:0,behavior:"instant"})}
// One message at a time, in a region screen readers announce. Longer messages stay longer.
function notify(msg){
 let t=document.getElementById("toast");if(!t){t=document.createElement("div");t.id="toast";t.className="toast";t.role="status";document.body.appendChild(t);}
 t.textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{t.textContent="";},Math.max(2200,msg.length*70));
}
function begin(c,index=0,mode="full"){if(session?.id===c.id){tab="quiz";render();window.scrollTo(0,0);return;}if(session&&!confirm("Replace your unfinished guided practice? Cancel to keep your current draft."))return;session={id:c.id,index,mode,contentEdition:PaperEditions.CURRENT,answer:"",checked:[],revealed:false,timerStart:null,elapsed:0,earned:0,steps:0,points:0,total:0};fin=null;tab="quiz";save();render();window.scrollTo(0,0)}
function startSmart(kind,quick){let p=selectCase(kind,quick);begin(p.c,p.i,quick?"quick":"full")}
function completeRating(rating){let c=BYID[session.id],q=getQ(),points=(session.checked||[]).length,total=q.points.length,xp=10+Math.round(5*points/Math.max(total,1)),delay=rating==="again"?6:rating==="building"?24:72,was=caseDone(c);state.results[keyFor(c.id,session.index)]={id:c.id,index:session.index,rating,score:points/total,points,total,due:Date.now()+delay*3600000,at:Date.now(),contentEdition:PaperEditions.edition(session),answer:session.answer||""};state.xp+=xp;let dt=today();state.daily[dt]??={meq:0,osce:0,xp:0};state.daily[dt][c.kind==="MEQ"?"meq":"osce"]++;state.daily[dt].xp+=xp;session.earned+=xp;session.steps++;session.points+=points;session.total+=total;queuePop(c,was);if(session.mode==="full"&&c.kind==="MEQ"&&session.index<c.qs.length-1){session.index++;session.answer="";session.checked=[];session.revealed=false;session.timerStart=null;session.elapsed=0;save();render();window.scrollTo(0,0);notify("Saved. Next step.");}else{fin={xp:session.earned,steps:session.steps,points:session.points,total:session.total,kind:c.kind,id:c.id};session=null;tab="finish";save();render();window.scrollTo(0,0)}}
document.addEventListener("click",e=>{let el=e.target.closest("[data-action]");if(!el)return;let a=el.dataset.action,k=el.dataset.kind,id=el.dataset.id;
 if(a==="nav"){caseWard="";caseSearch="";noteOpen="";switchTab(el.dataset.tab)}
 else if(a==="settings"){switchTab("settings")}
 else if(a==="ward"){caseWard=el.dataset.ward;caseSearch="";if(k)examKind=k;switchTab("exam")}
 else if(a==="notes-all"){notesAll=!notesAll;render()}
 else if(a==="mode"){state.timed=el.dataset.timed==="1";save();render()}
 else if(a==="note"){openNote(id||"")}
 else if(a==="depth-library-kind"){StudyBenchmarkView.kind(k||"");render()}
 else if(a==="depth-library-page"){StudyBenchmarkView.page(Number(el.dataset.page)||0)}
 else if(a==="note-depth-mode"){StudyBenchmarkView.select(el.dataset.mode);render()}
 else if(a==="note-show"){noteShow=el.dataset.show;render()}
 else if(a==="note-ward"){noteWard=el.dataset.ward;render()}
 else if(a==="note-star"){state.bookmarks=state.bookmarks.includes(id)?state.bookmarks.filter(x=>x!==id):[...state.bookmarks,id];save();render()}
 else if(a==="note-cover"){noteCover=!noteCover;noteSeen.clear();render()}
 else if(a==="note-reveal"){revealPoint(el)}
 else if(a==="pop"){popPill(id)}
 else if(a==="quick"){startSmart(k,true)}
 else if(a==="reviewitem"){if(BYID[id].kind==="OSCE")startSim("OSCE",1,id,true);else begin(BYID[id],Number(el.dataset.index),"quick")}
 else if(a==="mistake"){let c=BYID[el.dataset.id];if(c?.kind==="MEQ")begin(c,Number(el.dataset.index)||0,"quick");else if(c)startSim("OSCE",1,c.id,true);}
 else if(a==="review"){let d=dueItems();if(!d.length)switchTab("library");else if(BYID[d[0].id].kind==="OSCE")startSim("OSCE",1,d[0].id,true);else begin(BYID[d[0].id],d[0].index,"quick")}
 else if(a==="resume"){tab="quiz";render();window.scrollTo(0,0)}
 else if(a==="exit"){if(session.timerStart){session.elapsed=Math.floor((Date.now()-session.timerStart)/1000);session.timerStart=null;}switchTab("today")}
 else if(a==="timer"){if(session.timerStart){session.elapsed=Math.floor((Date.now()-session.timerStart)/1000);session.timerStart=null}else{session.timerStart=Date.now()-(session.elapsed||0)*1000}save();$("#timerLabel").textContent=timeLabel()}
 else if(a==="reveal"){session.answer=$("#answerbox")?.value||"";session.revealed=true;session.timerStart=null;save();render();requestAnimationFrame(()=>$("#answerPanel")?.scrollIntoView({behavior:"smooth",block:"start"}))}
 else if(a==="rate"){completeRating(el.dataset.rating)}
 else if(a==="save-dates"){let m=$("#meqDate").value,o=$("#osceDate").value;if(!m||!o)return notify("Please select both dates");state.meqDate=m;state.osceDate=o;state.datesEstimated=false;save();notify("Dates saved");switchTab("today")}
 else if(a==="export"){state.lastBackup=Date.now();save();downloadProgress(JSON.stringify(state,null,2),"nl3-sprint-progress.json");if(tab==="progress")render();notify("Copy saved to your downloads");}
 else if(a==="exportprevious"){try{const raw=localStorage.getItem(STORAGE_RECOVERY);if(raw===null)notify("No previous local backup yet");else downloadProgress(raw,"nl3-sprint-previous-progress.json");}catch(e){notify("Previous backup could not be read");}}
 else if(a==="import") $("#importFile").click();
});
document.addEventListener("input",e=>{if(e.target.id==="answerbox"&&session){session.answer=e.target.value;save()}
 if(e.target.id==="myNote")keepMyNote(e.target);
 if(e.target.id==="casesearch"){caseSearch=e.target.value;$("#caselist").innerHTML=caseResults()}
 if(e.target.id==="depthLibrarySearch")StudyBenchmarkView.query(e.target.value);
 if(e.target.id==="notesearch"){noteSearch=e.target.value;$("#notelist").innerHTML=noteList()}
});
document.addEventListener("change",async e=>{if(e.target.id==="depthLibraryWard")StudyBenchmarkView.ward(e.target.value);if(e.target.matches("[data-point]")&&session){let i=Number(e.target.dataset.point);session.checked=session.checked||[];session.checked=e.target.checked?[...new Set([...session.checked,i])]:session.checked.filter(v=>v!==i);$("#checkCount").textContent=session.checked.length+"/"+getQ().points.length;save()}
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
