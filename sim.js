/* Exam simulation engine — all timing and patient scripts are local to this browser. */
state.simHistory=Array.isArray(state.simHistory)?state.simHistory:[];
state.simSession=state.simSession&&Array.isArray(state.simSession.queue)?state.simSession:null;
let examKind=state.simSession?.kind||recommend(), simPick="", simViewRecord="", simInterval=null, simBusy=false, activeRole="patient", chatDraft="";
const simRecord=(id)=>state.simHistory.find(r=>r.uid===id);
const activeExam=s=>!!s&&["ready","running","between"].includes(s.phase);
const feedbackLocked=uid=>activeExam(state.simSession)&&state.simSession.completed.includes(uid);
const visibleExamHistory=()=>state.simHistory.filter(r=>!feedbackLocked(r.uid));
function restoreComposer(){
 const s=state.simSession,manikin=!!ClinicalProfiles.cases[s?.queue?.[s.unit]]?.manikin;
 const allowed=manikin?["exam","test","report"]:["patient","exam","test","report"];
 activeRole=allowed.includes(s?.activeRole)?s.activeRole:manikin?"exam":"patient";
 chatDraft=typeof s?.chatDraft==="string"?s.chatDraft:"";
}
restoreComposer();
function resetSimulatorAfterImport(){simBusy=false;simViewRecord="";examKind=state.simSession?.kind||recommend();restoreComposer();}
function persistComposer(){const s=state.simSession;if(s?.phase==="running"&&s.kind==="OSCE"){s.activeRole=activeRole;s.chatDraft=chatDraft;save();}}
const sNow=()=>Date.now(), sim=()=>state.simSession;
const eCase=(s=sim())=>s?BYID[s.queue[s.unit]]:null;
const idsFor=k=>ACTIVE_BANK.filter(c=>c.kind===k).map(c=>c.id);
const examStats=()=>({meq:state.simHistory.filter(r=>r.kind==="MEQ"&&Object.values(r.answers||{}).some(a=>a.trim())).length,osce:state.simHistory.filter(r=>r.kind==="OSCE"&&(r.transcript||[]).some(m=>m.role==="candidate"&&m.text.trim())).length});
const minutesText=t=>Math.floor(t/60)+":"+String(t%60).padStart(2,"0");
const remained=s=>s.guided?600:Math.max(0,Math.ceil((s.deadline-sNow())/1000));
const caseMinutes=c=>c.kind==="OSCE"?10:MEQ_EXAM[c.id].reduce((n,p)=>n+p.minutes,0);
function makeQueue(kind,n,id){
 if(id&&n===1)return [id];
 const recent=new Set(state.simHistory.filter(r=>r.kind===kind).slice(-Math.max(4,n)).map(r=>r.id));
 const candidates=idsFor(kind).map(id=>({id,rank:-StudyUpgrade.priority(id,state.simHistory)-ExpansionPlanner.caseBonus(id,kind,state.officialChecked)+(recent.has(id)?20:0)+(BYID[id].priority==="Core"?0:5)+((kind==="MEQ"?RealismMEQ.ids:["o01","o02","o12","o14"]).includes(id)&&!recent.has(id)?-6:0)+Math.random()})).sort((a,b)=>a.rank-b.rank).map(p=>p.id);
 return candidates.slice(0,n);
}
// A door you only looked at, or a practice case with nothing in it, can be replaced without asking.
const unopened=s=>s?.phase==="ready"&&!s.completed.length;
const worthKeeping=s=>activeExam(s)&&!unopened(s)&&(!s.guided||hasCandidate(s)||Object.values(s.answers||{}).some(a=>a.trim()));
function startSim(kind,n,id="",guided=false){
 if(worthKeeping(sim())&&!confirm(sim().guided?"Your practice "+unitWord(sim().kind)+" is not finished. Start a new one and lose it?":"Your exam is not finished. Start a new one and lose this "+unitWord(sim().kind)+"? The ones you finished stay saved."))return;
 state.simSession={uid:"exam"+sNow()+Math.random().toString(36).slice(2,6),kind,markingEdition:MarkingAssist.VERSION,contentEdition:PaperEditions.CURRENT,guided:!!guided,queue:makeQueue(kind,n,id),unit:0,phase:"ready",completed:[],createdAt:sNow(),page:0,answers:{},sealed:false,transcript:[],deadline:0,alerted:false,finishEarly:false};
 examKind=kind;simViewRecord="";tab="sim";save();render();warmSemanticStation();window.scrollTo(0,0);
}
function launchUnit(){
 let s=sim(),c=eCase(s);if(!s||!c||!["ready","between"].includes(s.phase))return;
 simBusy=false;s.phase="running";s.page=0;s.answers={};s.checked={};s.sealed=false;s.transcript=[];s.chatDraft="";s.activeRole="patient";s.patientContext={};s.hint="";s.report="";s.startedAt=sNow();s.alerted=false;s.finishedEarly=false;activeRole="patient";chatDraft="";taskOpen=!(window.innerHeight<660);
 if(s.kind==="MEQ"){s.deadline=sNow()+PaperEditions.pages(c.id,s)[0].minutes*60000;}
 else{ s.deadline=sNow()+600000;const manikin=!!ClinicalProfiles.cases[c.id]?.manikin;activeRole=manikin?"exam":"patient";s.activeRole=activeRole;s.chatDraft="";s.transcript=[{role:manikin?"examiner":"patient",text:actors[c.id].opening,at:sNow()}];}
 save();render();window.scrollTo(0,0);
}
function saveAnswer(i,value){let s=sim();if(!s||s.kind!=="MEQ"||s.phase!=="running"||s.sealed)return;if(remained(s)<=0){tickExam();return;}let key=s.page+"-"+i;s.answers[key]=value;save();}
const hasCandidate=r=>(r.transcript||[]).some(m=>m.role==="candidate"&&m.text.trim());
const answeredQuestion=(r,pi,qi)=>!!r.answers?.[pi+"-"+qi]?.trim();
function settleUnit(early=false){
 const timeUp=!early&&sim()?.phase==="running"&&examDay(sim()),late=timeUp?sNow()-sim().deadline:0;
 let s=sim(),c=eCase(s);if(!s||s.phase!=="running"||!c)return;
 let uid=s.uid+"-"+s.unit;if(simRecord(uid))return;
 let r={uid,id:c.id,kind:c.kind,at:sNow(),answers:{...s.answers},transcript:[...s.transcript],report:s.report||"",checked:{...s.checked},reviewed:false,early,score:null,rubricVersion:2,contentEdition:PaperEditions.edition(s),guided:!!s.guided};
 if(MarkingAssist.supports(s.markingEdition))r.markingEdition=s.markingEdition;
 if(r.kind==="OSCE")StrictRubric.init(r);
 state.simHistory.push(r);s.completed.push(uid);
 const total=s.kind==="MEQ"?PaperEditions.pages(c.id,s).reduce((n,p)=>n+p.questions.length,0):1;
 const attempted=s.kind==="MEQ"?PaperEditions.pages(c.id,s).reduce((n,p,pi)=>n+p.questions.filter((q,qi)=>answeredQuestion(r,pi,qi)).length,0):Number(hasCandidate(r));
 r.attemptedCount=attempted;
 if(attempted){const xp=s.kind==="MEQ"?Math.round(30*attempted/total):20;state.xp+=xp;let dt=today();state.daily[dt]??={meq:0,osce:0,xp:0};state.daily[dt][s.kind==="MEQ"?"meq":"osce"]+=attempted;state.daily[dt].xp+=xp;}
 if(s.unit+1<s.queue.length){s.unit++;s.phase="between";s.deadline=0;warmSemanticStation();}
 else{s.phase="review";s.deadline=0;simViewRecord=s.completed[0];}
 leaveRoom(s,timeUp);if(timeUp&&late<5000)Bells.ring("end");
 save();if(tab==="sim"){render();window.scrollTo(0,0);}else notify("Exam unit finished. Your marks are ready on Today.");
}
function turnPage(){
 let s=sim(),c=eCase(s);if(!s||!c||s.kind!=="MEQ"||s.phase!=="running")return;
 let pages=PaperEditions.pages(c.id,s);
 if(s.page+1>=pages.length){settleUnit(false);return}
 s.page++;s.sealed=false;if(!s.guided)s.deadline+=pages[s.page].minutes*60000;s.alerted=false;save();if(tab==="sim"){render();window.scrollTo(0,0)}
}
function tickExam(){
 let s=sim();if(!s||s.phase!=="running"||s.guided)return;let t=remained(s);
 if(t<=0){if(s.kind==="MEQ"){while(sim()?.phase==="running"&&remained(sim())<=0){turnPage();if(sim()?.phase!=="running")break;}}
 else settleUnit(false);return;}
 if(tab!=="sim")return;
 let clock=document.getElementById("simClock");if(clock){clock.textContent=minutesText(t);clock.classList.toggle("urgent",t<=60);}
 let warning=document.getElementById("simWarning");if(warning){const note=s.kind==="OSCE"?OSCE_WARNING:MEQ_WARNING;warning.hidden=t>60;if(t<=60&&warning.textContent!==note)warning.textContent=note;}
 document.getElementById("room")?.classList.toggle("last",t<=60);
 let progress=document.getElementById("simTimebar");if(progress){let length=s.kind==="OSCE"?600:PaperEditions.pages(eCase(s).id,s)[s.page].minutes*60;progress.style.width=(100*t/length)+"%";}
 if(s.kind==="OSCE"&&t<=60&&!s.alerted){s.alerted=true;save();try{if(navigator.vibrate)navigator.vibrate(100)}catch(e){}if(t>=55)Bells.ring("warn");}
}
function patientReply(c,text,role,context={}){return ClinicalEngine.resolve(c,text,role,context).text;}
const semanticLabel=st=>({off:"Download it",loading:"Preparing…",ready:"Ready",error:"Try again"})[st.status];
function semanticCard(){
 const st=SemanticLocal.state();return '<section class="semantic-card" id="semanticCard"><h2>Better patient understanding</h2><p>The patient already understands Thai and English. An optional download, about 118 MB, helps with unusual wording. It runs on your device.</p><p id="semanticStatus" class="help">'+esc(st.detail||"Not downloaded. You don't need it to practise.")+'</p><button id="semanticEnable" class="secondary" data-sim-action="semantic-enable" '+(["loading","ready"].includes(st.status)?"disabled":"")+'>'+semanticLabel(st)+'</button></section>';
}
SemanticLocal.subscribe(()=>{const st=SemanticLocal.state(),el=document.getElementById("semanticStatus"),btn=document.getElementById("semanticEnable");if(el)el.textContent=st.detail;if(btn){btn.disabled=["loading","ready"].includes(st.status);btn.textContent=semanticLabel(st);}if(st.status==="ready")warmSemanticStation();});
let warmedStation="";
function warmSemanticStation(){const s=sim(),c=eCase(s);if(!s||s.kind!=="OSCE"||!["ready","between"].includes(s.phase)||!c||!SemanticLocal.ready()||warmedStation===c.id)return;warmedStation=c.id;SemanticLocal.warm(c.id,ClinicalEngine.semanticExamples(ClinicalProfiles.cases[c.id]));}
function postSimResponse(s,content,response,index,unit=s.unit,startedAt=s.startedAt){
 if(sim()!==s||s.phase!=="running"||s.unit!==unit||s.startedAt!==startedAt)return;
 const candidate=s.transcript[index];if(!candidate||candidate.role!=="candidate")return;
 candidate.mode=response.mode;candidate.facts=response.facts||[];candidate.method=response.method||"direct";candidate.confidence=response.confidence;candidate.unavailable=!!response.unavailable;
 s.transcript.push({role:response.mode==="exam"||response.mode==="test"||response.examiner?"examiner":"patient",text:response.text,at:sNow(),unavailable:response.unavailable,matched:response.matched,method:response.method});
 if(!s.guided&&remained(s)<=0){simBusy=false;save();tickExam();return;}
 simBusy=false;save();if(tab!=="sim")return;render();requestAnimationFrame(()=>{let log=document.getElementById("simLog");if(log)log.scrollTop=log.scrollHeight;if(!touchTyping())document.getElementById("simInput")?.focus({preventScroll:true});});
}
// On a phone the keyboard covers the reply, so it closes after each message. With a mouse or trackpad the field keeps the cursor.
const touchTyping=()=>!!window.matchMedia?.("(pointer:coarse)").matches&&!window.matchMedia("(any-hover:hover)").matches;
function sendSimText(){
 const s=sim(),c=eCase(s),input=document.getElementById("simInput");if(!s||!c||s.phase!=="running"||s.kind!=="OSCE"||!input||simBusy)return;
 let content=input.value.trim();if(!content)return;
 if(!s.guided&&remained(s)<=0){tickExam();return;}
 if(touchTyping())input.blur();
 s.patientContext ||= {};s.patientContext.contentEdition=PaperEditions.edition(s);const role=activeRole;
 let response=ClinicalEngine.resolve(c,content,role,s.patientContext);
 let index=s.transcript.length,unit=s.unit,startedAt=s.startedAt;
 s.transcript.push({role:"candidate",mode:response.mode,text:content,at:sNow(),facts:response.facts||[],method:response.method,confidence:response.confidence,unavailable:response.unavailable});
 if(role==="report")s.report+=(s.report?"\n":"")+content;
 chatDraft="";s.chatDraft="";s.activeRole=role;if(!s.transcript.slice(0,index).some(m=>m.role==="candidate"))taskOpen=false;save();
 if(response.unavailable&&response.method!=="context"&&role==="patient"&&SemanticLocal.ready()){
   simBusy=true;render();ClinicalEngine.resolveAsync(c,content,role,s.patientContext).then(r=>{postSimResponse(s,content,r,index,unit,startedAt);}).catch(()=>postSimResponse(s,content,response,index,unit,startedAt));
 }else postSimResponse(s,content,response,index,unit,startedAt);
}
function weakestStation(){
 const latest={};for(let r of state.simHistory)if(r.kind==="OSCE"&&r.reviewed&&Number.isFinite(r.score)&&(!latest[r.id]||r.at>=latest[r.id].at))latest[r.id]=r;return Object.values(latest).sort((a,b)=>a.score-b.score||a.at-b.at)[0]||null;
}
const fmtMark=n=>Number(n.toFixed(2)).toString();
function scoreRecord(uid){
 let r=simRecord(uid),c=r&&BYID[r.id];if(!r||!c||feedbackLocked(uid))return;let score=0;
 if(r.kind==="OSCE"&&!hasCandidate(r))r.checked={};
 if(r.kind==="MEQ"&&r.rubricVersion===2){for(const [pi,p] of PaperEditions.pages(c.id,r).entries())for(const [qi,q] of p.questions.entries())if(!answeredQuestion(r,pi,qi))for(const x of StrictRubric.meqPoints(c.id,pi+"-"+qi,q))MarkingAssist.clear(r,x,c.id);}
 if(r.rubricVersion===2){const m=r.kind==="OSCE"?StrictRubric.measure(r):StrictRubric.meqMeasure(r);score=m.percent;}
 else if(r.kind==="MEQ"){PaperEditions.pages(c.id,r).forEach((p,pi)=>p.questions.forEach((q,qi)=>{let n=q.points.reduce((a,_,i)=>a+(r.checked?.[pi+"-"+qi+":"+i]?1:0),0);score+=q.marks*n/q.points.length;}));}
 else {const points=PaperEditions.guided(c.id,0,r).points;score=100*points.reduce((a,_,i)=>a+(r.checked?.["station:"+i]?1:0),0)/points.length;}
 r.score=score;r.reviewed=true;
 if(r.kind==="MEQ"&&r.rubricVersion===2){
  for(const [pi,p] of PaperEditions.pages(c.id,r).entries()){
   // Older five-page cases prepend history/exam practice; only pages 3–5 map to guided questions.
   const index=PilotMEQ[c.id]?pi:pi-2;if(index<0||index>=c.qs.length||!answeredQuestion(r,pi,0))continue;
   const pts=StrictRubric.meqPoints(c.id,pi+"-0",p.questions[0]),total=pts.reduce((n,x)=>n+x.weight,0),earned=pts.reduce((n,x)=>n+StrictRubric.meqEarned(r,x),0),ratio=earned/total;
   const old=state.results[keyFor(c.id,index)];
   if(!old||old.at<=r.at)state.results[keyFor(c.id,index)]={id:c.id,index,rating:ratio>=.8?"confident":ratio>=.5?"building":"again",score:ratio,points:earned,total,due:sNow()+(ratio>=.8?72:ratio>=.5?24:6)*3600000,at:r.at,contentEdition:PaperEditions.edition(r),sourceUid:r.uid,answer:r.answers?.[pi+"-0"]||""};
  }
 }

 if(r.kind==="OSCE"&&hasCandidate(r)&&(!state.results[keyFor(c.id,0)]||state.results[keyFor(c.id,0)].at<=r.at)){state.results[keyFor(c.id,0)]={id:c.id,index:0,rating:score>=80?"confident":score>=50?"building":"again",score:score/100,points:r.rubricVersion===2?StrictRubric.measure(r).earned:Math.round(score*PaperEditions.guided(c.id,0,r).points.length/100),total:r.rubricVersion===2?StrictRubric.measure(r).total:PaperEditions.guided(c.id,0,r).points.length,due:sNow()+(score>=80?72:score>=50?24:6)*3600000,at:r.at,contentEdition:PaperEditions.edition(r),sourceUid:r.uid,answer:r.report||""};}
 save();render();document.getElementById("reviewFoot")?.querySelector(".room-primary")?.focus({preventScroll:true});notify("Saved: "+Math.round(score)+"%");
}
const originalRender=render;
render=function(){
 clearInterval(simInterval); clearInterval(tickTimer);
 const held=document.activeElement,data=held?.dataset&&Object.keys(held.dataset).length?JSON.stringify(held.dataset):"";
 if(tab==="history"){root.innerHTML=wrap(historyPageView());}
 else if(tab==="exam"){root.innerHTML=wrap(renderExamLobby());}
 else if(tab==="sim"){
  const s=sim();if(!s){tab="exam";root.innerHTML=wrap(renderExamLobby());}
  else if(inCorridor(s))root.innerHTML=corridorView(s);
  else if(s.phase==="ready"||s.phase==="between")root.innerHTML=simReady(s);
  else if(s.phase==="review")root.innerHTML=reviewPage(simRecord(s.completed.includes(simViewRecord)?simViewRecord:s.completed[0]));
  else{if(s.kind==="MEQ")root.innerHTML=renderMEQExam(s);else if(!patchRoom(s))root.innerHTML=renderOSCEExam(s);if(s.kind==="OSCE")requestAnimationFrame(()=>{let log=document.getElementById("simLog");if(log)log.scrollTop=log.scrollHeight;});}
 }else if(tab==="sim-record"){let r=simRecord(simViewRecord);root.innerHTML=r&&!feedbackLocked(r.uid)?reviewPage(r):wrap(header("Review","",'<button class="secondary" data-sim-action="history-back">Back</button>')+'<p class="empty">Marks are not available yet.</p>');}
 else originalRender();
 // Redrawing replaces the button that was pressed: give the keyboard its place back.
 if(data&&!held.isConnected)[...root.querySelectorAll(held.tagName)].find(x=>JSON.stringify(x.dataset)===data)?.focus({preventScroll:true});
 if(sim()?.phase==="running"&&!sim().guided)simInterval=setInterval(tickExam,250);
};
document.addEventListener("click",e=>{
 const el=e.target.closest("[data-sim-action]");if(!el)return;const a=el.dataset.simAction,s=sim();
 if(a==="lobby"){examKind=el.dataset.kind||recommend();caseWard="";tab="exam";render();window.scrollTo(0,0);}
 else if(a==="kind"){examKind=el.dataset.kind;render();}
 else if(a==="start"){startSim(el.dataset.kind,Number(el.dataset.n)||1,el.dataset.id||"");}
 else if(a==="semantic-enable"){SemanticLocal.enable();}
 else if(a==="guided"){startSim(el.dataset.kind||BYID[el.dataset.id]?.kind||"OSCE",1,el.dataset.id||"",true);}
 else if(a==="hint"&&s?.guided&&s.phase==="running"){chatDraft=document.getElementById("simInput")?.value||"";persistComposer();const r={id:eCase(s).id,transcript:s.transcript,kind:"OSCE",contentEdition:PaperEditions.edition(s)},list=StrictRubric.prepare(r)||[];const next=list.find(x=>!x.evidence&&x.label!==s.hint)||list[0];s.hint=next?.label||"Review your history and examination";save();render();}
 else if(a==="resume"){tab="sim";tickExam();render();window.scrollTo(0,0);}
 else if(a==="begin"){if(examDay(s)&&["ready","between"].includes(s.phase))withMotion(()=>{launchUnit();Bells.ring("start");});else launchUnit();}
 else if(a==="walk"){corridor=null;render();window.scrollTo(0,0);}
 else if(a==="leave"){if(unopened(s))state.simSession=null;tab="exam";save();render();window.scrollTo(0,0);}
 else if(a==="seal"&&s?.phase==="running"&&s.kind==="MEQ"&&!s.sealed){if(remained(s)<=0){tickExam();return;}s.sealed=true;save();render();}
 // Practice pages turn when asked. In a timed case a page that is handed in can skip the rest of its wait.
 else if(a==="next-page"&&s?.phase==="running"&&s.kind==="MEQ"&&(s.guided||s.sealed)){if(!s.guided){if(remained(s)<=0){tickExam();return;}s.deadline=sNow();}turnPage();}
 else if(a==="task"&&s?.phase==="running"){taskOpen=!taskOpen;chatDraft=document.getElementById("simInput")?.value||"";render();}
 else if(a==="role"&&s?.phase==="running"){chatDraft=document.getElementById("simInput")?.value||"";activeRole=el.dataset.role;persistComposer();render();}
 else if(a==="send"){sendSimText();}
 else if(a==="speak"&&s?.kind==="OSCE"){try{let m=s.transcript[Number(el.dataset.index)];if(!m||!window.speechSynthesis)throw Error();window.speechSynthesis.cancel();let utter=new SpeechSynthesisUtterance(m.text);utter.lang="th-TH";window.speechSynthesis.speak(utter);}catch(e){notify("Read-aloud isn't available in this browser.");}}
 else if(a==="end-station"&&s?.phase==="running"&&s.kind==="OSCE"){if(s.guided||confirm("Finish this station now? You won't be able to edit your encounter afterwards.")){if(!s.guided&&remained(s)<=0)tickExam();else settleUnit(true);}}
 else if(a==="pick-review"){simViewRecord=el.dataset.uid;render();window.scrollTo(0,0);}
 else if(a==="score"){scoreRecord(el.dataset.uid);}
 else if(a==="review-record"&&!feedbackLocked(el.dataset.uid)){simViewRecord=el.dataset.uid;tab="sim-record";render();window.scrollTo(0,0);}
 else if(a==="history-back"){tab="progress";render();window.scrollTo(0,0);}
 else if(a==="done"&&s?.phase==="review"){state.simSession=null;simViewRecord="";save();tab="progress";render();window.scrollTo(0,0);}
});
document.addEventListener("input",e=>{if(e.target.matches("[data-examanswer]"))saveAnswer(Number(e.target.dataset.examanswer),e.target.value);if(e.target.id==="simInput"){chatDraft=e.target.value;persistComposer();}});
document.addEventListener("change",e=>{if(e.target.matches("[data-pagekey]")&&sim()?.guided&&sim().phase==="running"&&sim().sealed&&sim().kind==="MEQ"){
   const s=sim(),id=eCase(s).id,key=e.target.dataset.pagekey;
   if(MarkingAssist.active(id,s)&&!MarkingAssist.validKey(s,id,key,s.page))return;
   (s.checked??={})[key]=e.target.checked;save();pageMarks();
 }
 if(e.target.matches("[data-reviewkey]")){let r=simRecord(e.target.dataset.reviewuid);if(r&&!feedbackLocked(r.uid)){if(MarkingAssist.active(r.id,r)&&!MarkingAssist.validKey(r,r.id,e.target.dataset.reviewkey))return;r.checked??={};r.checked[e.target.dataset.reviewkey]=e.target.checked;const wasReviewed=r.reviewed;r.reviewed=false;r.score=null;for(const [key,result] of Object.entries(state.results))if(result.sourceUid===r.uid||(wasReviewed&&!result.sourceUid&&result.id===r.id&&result.at===r.at&&(r.kind==="OSCE"?result.answer===(r.report||""):Object.values(r.answers||{}).includes(result.answer))))delete state.results[key];save();updateStrictScore(r);}}});
document.addEventListener("keydown",e=>{if(e.target?.id==="simInput"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();sendSimText();}});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&sim()?.phase==="running")tickExam();});
save();render();tickExam();

