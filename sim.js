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
const idsFor=k=>BANK.filter(c=>c.kind===k).map(c=>c.id);
const examStats=()=>({meq:state.simHistory.filter(r=>r.kind==="MEQ"&&Object.values(r.answers||{}).some(a=>a.trim())).length,osce:state.simHistory.filter(r=>r.kind==="OSCE"&&(r.transcript||[]).some(m=>m.role==="candidate"&&m.text.trim())).length});
const minutesText=t=>Math.floor(t/60)+":"+String(t%60).padStart(2,"0");
const remained=s=>s.guided?600:Math.max(0,Math.ceil((s.deadline-sNow())/1000));
const printableQuestion=q=>esc(q.ask);
const caseMinutes=c=>c.kind==="OSCE"?10:MEQ_EXAM[c.id].reduce((n,p)=>n+p.minutes,0);
const resultTable=results=>results?.length?'<div class="card" style="margin:12px 0;overflow-x:auto"><strong>Investigation report · synthetic data</strong><table class="result-table"><thead><tr><th>Investigation</th><th>Result</th><th>Reference / notes</th></tr></thead><tbody>'+results.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>':"";
const domainReview=r=>'<div id="domainReview" class="card review-question"><h3>Performance by clinical skill</h3>'+Object.entries(StudyUpgrade.domains(r)).map(([domain,d])=>'<div class="s-row"><span>'+esc(domain)+'</span><strong>'+fmtMark(d.earned)+' / '+fmtMark(d.total)+'</strong></div>').join("")+'<p class="tiny muted">Based on saved/checked criteria; review changes before finalising.</p></div>';

function makeQueue(kind,n,id){
 if(id&&n===1)return [id];
 const recent=new Set(state.simHistory.filter(r=>r.kind===kind).slice(-Math.max(4,n)).map(r=>r.id));
 const candidates=idsFor(kind).map(id=>({id,rank:-StudyUpgrade.priority(id,state.simHistory)-ExpansionPlanner.caseBonus(id,kind,state.officialChecked)+(recent.has(id)?20:0)+(BYID[id].priority==="Core"?0:5)+Math.random()})).sort((a,b)=>a.rank-b.rank).map(p=>p.id);
 return candidates.slice(0,n);
}
function startSim(kind,n,id="",guided=false){
 if(sim()&&["running","between","ready"].includes(sim().phase)){
   if(!confirm("An exam session is already in progress. Start a new session and discard the unfinished one? Completed cases/stations will remain saved."))return;
 }
 state.simSession={uid:"exam"+sNow()+Math.random().toString(36).slice(2,6),kind,guided:!!guided&&kind==="OSCE",queue:makeQueue(kind,n,id),unit:0,phase:"ready",completed:[],createdAt:sNow(),page:0,answers:{},sealed:false,transcript:[],deadline:0,alerted:false,finishEarly:false};
 examKind=kind;simViewRecord="";tab="sim";save();render();warmSemanticStation();window.scrollTo(0,0);
}
function launchUnit(){
 let s=sim(),c=eCase(s);if(!s||!c||!["ready","between"].includes(s.phase))return;
 simBusy=false;s.phase="running";s.page=0;s.answers={};s.sealed=false;s.transcript=[];s.chatDraft="";s.activeRole="patient";s.patientContext={};s.hint="";s.report="";s.startedAt=sNow();s.alerted=false;s.finishedEarly=false;activeRole="patient";chatDraft="";
 if(s.kind==="MEQ"){s.deadline=sNow()+MEQ_EXAM[c.id][0].minutes*60000;}
 else{ s.deadline=sNow()+600000;const manikin=!!ClinicalProfiles.cases[c.id]?.manikin;activeRole=manikin?"exam":"patient";s.activeRole=activeRole;s.chatDraft="";s.transcript=[{role:manikin?"examiner":"patient",text:actors[c.id].opening,at:sNow()}];}
 save();render();window.scrollTo(0,0);
}
function saveAnswer(i,value){let s=sim();if(!s||s.kind!=="MEQ"||s.phase!=="running"||s.sealed)return;if(remained(s)<=0){tickExam();return;}let key=s.page+"-"+i;s.answers[key]=value;save();}
const hasCandidate=r=>(r.transcript||[]).some(m=>m.role==="candidate"&&m.text.trim());
const answeredQuestion=(r,pi,qi)=>!!r.answers?.[pi+"-"+qi]?.trim();
function settleUnit(early=false){
 let s=sim(),c=eCase(s);if(!s||s.phase!=="running"||!c)return;
 let uid=s.uid+"-"+s.unit;if(simRecord(uid))return;
 let r={uid,id:c.id,kind:c.kind,at:sNow(),answers:{...s.answers},transcript:[...s.transcript],report:s.report||"",checked:{},reviewed:false,early,score:null,rubricVersion:2,guided:!!s.guided};
 if(r.kind==="OSCE")StrictRubric.init(r);
 state.simHistory.push(r);s.completed.push(uid);
 const total=s.kind==="MEQ"?MEQ_EXAM[c.id].reduce((n,p)=>n+p.questions.length,0):1;
 const attempted=s.kind==="MEQ"?MEQ_EXAM[c.id].reduce((n,p,pi)=>n+p.questions.filter((q,qi)=>answeredQuestion(r,pi,qi)).length,0):Number(hasCandidate(r));
 r.attemptedCount=attempted;
 if(attempted){const xp=s.kind==="MEQ"?Math.round(30*attempted/total):20;state.xp+=xp;let dt=today();state.daily[dt]??={meq:0,osce:0,xp:0};state.daily[dt][s.kind==="MEQ"?"meq":"osce"]+=attempted;state.daily[dt].xp+=xp;}
 if(s.unit+1<s.queue.length){s.unit++;s.phase="between";s.deadline=0;warmSemanticStation();}
 else{s.phase="review";s.deadline=0;simViewRecord=s.completed[0];}
 save();if(tab==="sim"){render();window.scrollTo(0,0);}else notify("Exam unit finished. Return to the exam centre when ready.");
}
function turnPage(){
 let s=sim(),c=eCase(s);if(!s||!c||s.kind!=="MEQ"||s.phase!=="running")return;
 let pages=MEQ_EXAM[c.id];
 if(s.page+1>=pages.length){settleUnit(false);return}
 s.page++;s.sealed=false;s.deadline+=pages[s.page].minutes*60000;s.alerted=false;save();if(tab==="sim"){render();window.scrollTo(0,0)}
}
function tickExam(){
 let s=sim();if(!s||s.phase!=="running"||s.guided)return;let t=remained(s);
 if(t<=0){if(s.kind==="MEQ"){while(sim()?.phase==="running"&&remained(sim())<=0){turnPage();if(sim()?.phase!=="running")break;}}
 else settleUnit(false);return;}
 if(tab!=="sim")return;
 let clock=document.getElementById("simClock");if(clock){clock.textContent=minutesText(t);clock.classList.toggle("urgent",t<=60);}
 let warning=document.getElementById("simWarning");if(warning){warning.hidden=t>60;if(t<=60)warning.textContent=s.kind==="OSCE"?"1 MINUTE REMAINING — complete your station":"1 MINUTE REMAINING — your page will turn automatically";}
 let progress=document.getElementById("simTimebar");if(progress){let length=s.kind==="OSCE"?600:MEQ_EXAM[eCase(s).id][s.page].minutes*60;progress.style.width=(100*t/length)+"%";}
 if(s.kind==="OSCE"&&t<=60&&!s.alerted){s.alerted=true;save();try{if(navigator.vibrate)navigator.vibrate(100)}catch(e){}}
}
function patientReply(c,text,role,context={}){return ClinicalEngine.resolve(c,text,role,context).text;}
function semanticCard(){
 const st=SemanticLocal.state();return '<div class="card semantic-card" id="semanticCard"><div><strong>Enhanced patient recognition</strong><p class="muted small">Detailed case facts and local clinical-intent recognition are active. Optional multilingual semantic matching runs on your device; first download about 118 MB plus runtime assets.</p><div id="semanticStatus" class="tiny muted">'+esc(st.detail||"Scripted recognition ready · no download required")+'</div></div><button id="semanticEnable" class="secondary" data-sim-action="semantic-enable" '+(["loading","ready"].includes(st.status)?"disabled":"")+'>'+({off:"Enable optional model",loading:"Preparing…",ready:"Model ready",error:"Retry model"}[st.status])+'</button></div>';
}
SemanticLocal.subscribe(()=>{const st=SemanticLocal.state(),el=document.getElementById("semanticStatus"),btn=document.getElementById("semanticEnable");if(el)el.textContent=st.detail;if(btn){btn.disabled=["loading","ready"].includes(st.status);btn.textContent=({off:"Enable optional model",loading:"Preparing…",ready:"Model ready",error:"Retry model"}[st.status]);}if(st.status==="ready")warmSemanticStation();});
let warmedStation="";
function warmSemanticStation(){const s=sim(),c=eCase(s);if(!s||s.kind!=="OSCE"||!["ready","between"].includes(s.phase)||!c||!SemanticLocal.ready()||warmedStation===c.id)return;warmedStation=c.id;SemanticLocal.warm(c.id,ClinicalEngine.semanticExamples(ClinicalProfiles.cases[c.id]));}
function postSimResponse(s,content,response,index,unit=s.unit,startedAt=s.startedAt){
 if(sim()!==s||s.phase!=="running"||s.unit!==unit||s.startedAt!==startedAt)return;
 const candidate=s.transcript[index];if(!candidate||candidate.role!=="candidate")return;
 candidate.mode=response.mode;candidate.facts=response.facts||[];candidate.method=response.method||"direct";candidate.confidence=response.confidence;candidate.unavailable=!!response.unavailable;
 s.transcript.push({role:response.mode==="exam"||response.mode==="test"||response.examiner?"examiner":"patient",text:response.text,at:sNow(),unavailable:response.unavailable,matched:response.matched,method:response.method});
 if(!s.guided&&remained(s)<=0){simBusy=false;save();tickExam();return;}
 simBusy=false;save();if(tab!=="sim")return;render();requestAnimationFrame(()=>{let log=document.getElementById("simLog");if(log)log.scrollTop=log.scrollHeight;let field=document.getElementById("simInput");if(field)field.focus({preventScroll:true});});
}
function sendSimText(){
 const s=sim(),c=eCase(s),input=document.getElementById("simInput");if(!s||!c||s.phase!=="running"||s.kind!=="OSCE"||!input||simBusy)return;
 let content=input.value.trim();if(!content)return;
 if(!s.guided&&remained(s)<=0){tickExam();return;}
 s.patientContext ||= {};const role=activeRole;
 let response=ClinicalEngine.resolve(c,content,role,s.patientContext);
 let index=s.transcript.length,unit=s.unit,startedAt=s.startedAt;
 s.transcript.push({role:"candidate",mode:response.mode,text:content,at:sNow(),facts:response.facts||[],method:response.method,confidence:response.confidence,unavailable:response.unavailable});
 if(role==="report")s.report+=(s.report?"\n":"")+content;
 chatDraft="";s.chatDraft="";s.activeRole=role;save();
 if(response.unavailable&&response.method!=="context"&&role==="patient"&&SemanticLocal.ready()){
   simBusy=true;render();ClinicalEngine.resolveAsync(c,content,role,s.patientContext).then(r=>{postSimResponse(s,content,r,index,unit,startedAt);}).catch(()=>postSimResponse(s,content,response,index,unit,startedAt));
 }else postSimResponse(s,content,response,index,unit,startedAt);
}
function weakestStation(){
 const latest={};for(let r of state.simHistory)if(r.kind==="OSCE"&&r.reviewed&&Number.isFinite(r.score)&&(!latest[r.id]||r.at>=latest[r.id].at))latest[r.id]=r;return Object.values(latest).sort((a,b)=>a.score-b.score||a.at-b.at)[0]||null;
}
function renderExamLobby(){
 let s=sim(),active=activeExam(s),pendingReview=s?.phase==="review"&&s.completed.some(id=>!simRecord(id)?.reviewed),stats=examStats(),arr=examKind==="MEQ"?MEQ:OSCE,history=visibleExamHistory();
 return header("Exam centre","Real-format simulation",'<span class="pill outline">Timed</span>')+
 (pendingReview?'<div class="sim-resume"><div><strong>Exam completed</strong><p>Resume the debrief and save your reviewed scores.</p></div><button class="primary" data-sim-action="resume">Resume debrief</button></div>':"")+
 (active?'<div class="sim-resume"><div><strong>Exam in progress</strong><p>'+esc(s.kind)+' · '+(s.unit+1)+' / '+s.queue.length+' '+(s.kind==="MEQ"?"cases":"stations")+'</p></div><button class="primary" data-sim-action="resume">Resume exam</button></div>':'')+
 '<div class="segment"><button class="'+(examKind==="OSCE"?"active":"")+'" data-sim-action="kind" data-kind="OSCE">OSCE</button><button class="'+(examKind==="MEQ"?"active":"")+'" data-sim-action="kind" data-kind="MEQ">MEQ</button></div>'+
 '<div class="exam-hero '+(examKind==="OSCE"?"osce":"meq")+'"><div><div class="eyebrow">'+(examKind==="OSCE"?"STANDARDIZED PATIENT":"MODIFIED ESSAY QUESTIONS")+'</div><h2>'+(examKind==="OSCE"?"Walk into the station.":"Turn the page only on time.")+'</h2><p>'+(examKind==="OSCE"?"Ask the simulated patient questions in Thai or English, request examinations and investigations, then report or counsel. The marking checklist stays hidden.":"Work through a clinical case in sequential timed pages. New information is revealed progressively. Your previous answers lock when the page turns. No explanations until the case ends.")+'</p><div class="sim-meta"><span>'+ (examKind==="OSCE"?"10 min / station":"22–27 min / case")+'</span><span>'+(examKind==="OSCE"?"1-min warning":"5–8 pages")+'</span><span>Blind feedback</span></div><button class="primary" data-sim-action="start" data-kind="'+examKind+'" data-n="1">Start unseen '+(examKind==="OSCE"?"station":"case")+'</button></div></div>'+
 (examKind==="OSCE"?semanticCard()+'<div class="grid2 section"><button class="bankitem mock-card" data-sim-action="guided"><div><span class="pill lav">Learning · untimed</span><h3>Guided encounter</h3><p>Same cases, optional hints and strict debrief.</p></div></button>'+(()=>{let w=weakestStation();return w?'<button class="bankitem mock-card" data-sim-action="start" data-kind="OSCE" data-id="'+w.id+'" data-n="1"><div><span class="pill yellow">Recommended revision</span><h3>'+esc(BYID[w.id].system)+'</h3><p>Last reviewed score '+Math.round(w.score)+'% · repeat one station</p></div></button>':''})()+'</div>':"")+
 '<div class="section"><div class="sectionhead"><h2>Choose your simulation</h2></div><div class="grid2">'+
 '<button class="bankitem mock-card" data-sim-action="start" data-kind="'+examKind+'" data-n="1"><div><span class="pill">Single</span><h3>One '+(examKind==="OSCE"?"station":"case")+'</h3><p>'+(examKind==="OSCE"?"10 minutes":"22–27 minutes")+' · one complete encounter</p></div><span class="go">›</span></button>'+
 '<button class="bankitem mock-card" data-sim-action="start" data-kind="'+examKind+'" data-n="3"><div><span class="pill lav">Mini mock</span><h3>Three '+(examKind==="OSCE"?"stations":"cases")+'</h3><p>'+(examKind==="OSCE"?"30 minutes":"66–81 minutes")+' · feedback after all three</p></div><span class="go">›</span></button>'+
 '<button class="bankitem mock-card" data-sim-action="start" data-kind="'+examKind+'" data-n="'+(examKind==="OSCE"?10:8)+'"><div><span class="pill yellow">Full mock</span><h3>'+(examKind==="OSCE"?"10-station circuit":"8-case exam")+'</h3><p>'+(examKind==="OSCE"?"100 minutes":"176–216 minutes")+' + transitions/breaks · all answers hidden</p></div><span class="go">›</span></button>'+
 '<button class="bankitem mock-card" data-action="bank" data-kind="'+examKind+'"><div><span class="pill outline">Learning mode</span><h3>Review guided practice</h3><p>Immediate explanation and model rubric.</p></div><span class="go">›</span></button></div></div>'+
 '<div class="section"><div class="sectionhead"><h2>Target a specialty</h2><span class="muted small">'+arr.length+' available</span></div><div class="sim-specialties">'+arr.map((c,i)=>'<button class="bankitem" data-sim-action="start" data-kind="'+examKind+'" data-id="'+c.id+'" data-n="1"><div><span class="pill">'+esc(c.system)+'</span><h3>'+(examKind==="OSCE"?"Station ":"Case ")+String(i+1).padStart(2,"0")+'</h3><p>'+esc(c.priority)+' topic · diagnosis concealed</p></div><span class="go">›</span></button>').join('')+'</div></div>'+
 '<div class="card section"><h3>Exam history</h3><p class="muted small">'+stats.osce+' stations · '+stats.meq+' timed cases completed</p>'+history.slice(-6).reverse().map(r=>'<div class="s-row"><div><strong>'+esc(BYID[r.id]?.title||r.id)+'</strong><div class="tiny muted">'+r.kind+' · '+(r.reviewed?Math.round(r.score)+'% self-marked':'Awaiting review')+'</div></div><button data-sim-action="review-record" data-uid="'+r.uid+'" class="secondary">Review</button></div>').join('')+(history.length?'':'<p class="muted small">No unlocked simulation results yet.</p>')+(active&&s.completed.length?'<p class="muted small">Feedback for this mock remains locked until all units are completed or the session is discarded.</p>':"")+'</div>'+
 '<div class="warning">Format reference: <a href="https://cmathai.org/news/practical/512" target="_blank" rel="noopener">CMA OSCE instructions</a> · <a href="https://cmathai.org/news/detail/580" target="_blank" rel="noopener">CMA MEQ duration</a>. Cases, practice mark allocations and standardized-patient scripts are original educational simulations, not official exam papers. Patient responses use independently authored case facts, dialogue context and local clinical-intent recognition (optional multilingual semantic matching). Scores are educational estimates, not official NL3 marks.</div>';
}
function simFrame(body,top=""){
 return '<div class="simframe"><header class="simtop">'+brand+'<div class="simtop-right">'+top+'<button class="secondary sim-exit" data-sim-action="leave">Exit room</button></div></header><main class="simmain">'+storageStatus()+body+'</main></div>';
}
function simReady(s){
 let c=eCase(s),n=s.queue.length,isBetween=s.phase==="between";
 let breakAfter=s.kind==="MEQ"?n===8&&s.unit===4:n>=8&&[3,6].includes(s.unit),type=s.kind==="OSCE"?"station":"case";
 return simFrame('<div class="exam-door"><div class="eyebrow">'+s.kind+' examination · '+type+' '+(s.unit+1)+' / '+n+'</div><h1>'+(isBetween?"Next "+type:"Ready to begin?")+'</h1><div class="door-badge">'+(s.guided?"Untimed":s.kind==="OSCE"?"10:00":caseMinutes(c)+":00")+'</div>'+
 '<p class="muted">'+(isBetween?"The preceding "+type+" has been submitted. No feedback until the end of this session.":s.kind==="OSCE"?(ClinicalProfiles.cases[c.id]?.manikin?"You are about to enter an instructor-led manikin encounter. Read the instructions carefully before starting.":"You are about to enter a standardized-patient encounter. Read the instructions carefully before starting."):"You are about to begin one clinical problem. Each page is released on the timer signal.")+'</p>'+
 (breakAfter?'<div class="refnote"><strong>Suggested mock break</strong><br>Take '+(s.kind==="OSCE"?"10":"15")+' minutes if you are simulating the full exam. The next unit will not start until you press Begin.</div>':'')+
 '<div class="card instructions"><h3>Instructions</h3>'+(s.kind==="OSCE"?'<p><strong>Role:</strong> คุณเป็นแพทย์ผู้ตรวจผู้ป่วยในห้องสอบจำลอง</p><p>'+esc(c.stem)+'</p><p><strong>Tasks:</strong> '+esc(c.task)+'</p><ul>'+(ClinicalProfiles.cases[c.id]?.manikin?'<li>ขอข้อมูลการประเมินและการจำลองตามคำสั่งของสถานีในช่อง Examine / simulate และ Investigate</li><li>รายงานการประเมินและแผนต่อผู้ตรวจสอบในช่อง Report to examiner</li>':'<li>ซักประวัติและสื่อสารกับผู้ป่วยผ่านช่อง Patient</li><li>ระบุการตรวจร่างกายหรือการส่งตรวจได้ในบทสนทนา หรือเลือก Examine / Investigate</li><li>รายงานการวินิจฉัย แผนการรักษาหรือให้คำแนะนำตามโจทย์</li>')+'<li>'+(s.guided?'ฝึกแบบไม่จับเวลา ใช้คำใบ้ได้':'มีเวลา 10 นาที และเตือนเมื่อเหลือ 1 นาที')+'</li></ul>':'<ul><li>'+MEQ_EXAM[c.id].length+' pages, total '+caseMinutes(c)+' minutes, '+MEQ_EXAM[c.id].flatMap(p=>p.questions).reduce((a,q)=>a+q.marks,0)+' practice marks.</li><li>Use the information presented on each page.</li><li>At the bell, the page locks automatically. You cannot go back or view future pages.</li><li>Type short, relevant answers. Each page has its own time and marks.</li><li>All model answers remain hidden until the simulation ends.</li></ul>')+'</div>'+
 (s.kind==="OSCE"?semanticCard():"")+'<button class="primary full" data-sim-action="begin">Begin '+type+(s.guided?' · guided practice':' · start timer')+'</button><p class="warning">'+(s.guided?'Hints are optional. You can finish whenever you are ready.':'The timer will keep running if you leave the room or close the page. No clinical advice or marking feedback appears during the exam.')+'</p></div>', '<span class="pill outline">'+s.kind+' · Practice simulation</span>');
}
function simHeader(s){
 if(s.guided)return '<div class="simheader"><span class="pill lav">Guided · untimed</span><span class="sim-muted">Use hints only if needed</span><span class="simclock">Practice</span></div>';
 let c=eCase(s),n=s.kind==="MEQ"?MEQ_EXAM[c.id].length:0,t=remained(s),label=s.kind==="MEQ"?"Case "+(s.unit+1)+"/"+s.queue.length+" · Page "+(s.page+1)+"/"+n:"Station "+(s.unit+1)+"/"+s.queue.length;
 return '<div class="simheader"><span class="pill outline">'+s.kind+' · '+esc(c.system)+'</span><span class="sim-muted">'+label+'</span><div class="simclock '+(t<=60?"urgent":"")+'" id="simClock">'+minutesText(t)+'</div></div><div class="simtime"><div id="simTimebar" style="width:'+(100*t/(s.kind==="MEQ"?MEQ_EXAM[c.id][s.page].minutes*60:600))+'%"></div></div><div class="simwarning" id="simWarning" role="status" '+(t>60?"hidden":"")+'>'+(s.kind==="OSCE"?"1 MINUTE REMAINING — complete your station":"1 MINUTE REMAINING — your page will turn automatically")+'</div>';
}
function renderMEQExam(s){
 let c=eCase(s),pages=MEQ_EXAM[c.id],p=pages[s.page],tot=p.questions.reduce((a,q)=>a+q.marks,0);
 return simFrame(simHeader(s)+'<div class="exam-paper"><div class="paper-top"><div><div class="eyebrow">MEQ · CLINICAL PROBLEM</div><h1>หน้าที่ '+(s.page+1)+' / '+pages.length+'</h1></div><div class="paper-meta"><span>'+p.minutes+' นาที</span><strong>'+tot+' คะแนน</strong></div></div><div class="page-indicators">'+pages.map((_,i)=>'<div class="'+(i<s.page?"sealed":i===s.page?"now":"future")+'">'+(i<s.page?"✓":i+1)+'</div>').join("")+'</div><div class="patient-data"><div class="label">'+(s.page===0?"ข้อมูลเบื้องต้น":"ข้อมูลเพิ่มเติม")+'</div><p>'+esc(p.scenario)+'</p></div>'+resultTable(p.results)+
 p.questions.map((q,i)=>'<div class="paper-question"><div class="paper-qtitle"><h2>'+printableQuestion(q)+'</h2><span class="pill outline">'+q.marks+' คะแนน</span></div><textarea class="examanswer" '+(s.sealed?"disabled":"")+' data-examanswer="'+i+'" placeholder="เขียนคำตอบสั้น ๆ ให้ตรงประเด็น…">'+esc(s.answers[s.page+"-"+i]||"")+'</textarea></div>').join("")+
 '<div class="page-bottom">'+(s.sealed?'<div class="locked">✓ ส่งคำตอบหน้านี้แล้ว กรุณารอสัญญาณเปิดหน้าต่อไป</div>':'<button class="primary" data-sim-action="seal">ส่งคำตอบหน้านี้</button><p class="muted small">You can keep writing until the timer reaches zero. Selecting submit locks this page early; the next page opens at the timer signal.</p>')+'</div></div><div class="warning">Timed-page allocation and 100-point rubric are training approximations. The next page appears automatically; previous responses cannot be edited during this simulation.</div>','<span class="pill outline">No backtracking</span>');
}
function renderOSCEExam(s){
 let c=eCase(s),a=actors[c.id],manikin=!!ClinicalProfiles.cases[c.id]?.manikin;
 return simFrame(simHeader(s)+'<div class="station-grid"><aside class="station-brief card"><div class="eyebrow">Candidate instructions</div><h2>'+esc(c.stem)+'</h2><p>'+esc(c.task)+'</p><div class="divider"></div><div class="label">How to interact</div><p class="small muted">'+(manikin?'Use Examine / simulate to request the instructor’s findings and scripted scenario transitions. Use Investigate for requested results, and Report to examiner for your verbal safety plan.':'Ask naturally in Thai or English. Describe examinations or request investigations in the conversation, or use the relevant tabs. Use Report / counsel to record your diagnosis, explanation and plan.')+'</p><p class="small muted">You can also use your phone’s keyboard dictation or speak aloud as you type key phrases.</p><div class="patient-name"><span class="patient-avatar">'+esc(a.name.replace("คุณ","").slice(0,1)||"P")+'</span><div><strong>'+esc(a.name)+'</strong><p class="tiny muted">'+(manikin?'Supervised manikin scenario':'Standardized patient')+'</p></div></div></aside>'+
 '<div class="station-room"><div class="chat-head"><div><span class="eyebrow">Encounter</span><h2>'+(manikin?"Manikin room":"Consultation room")+'</h2></div><span class="pill">'+(s.guided?'Guided practice':'● In station')+'</span></div><div class="sim-log" id="simLog">'+s.transcript.map((m,i)=>'<div class="message '+m.role+'"><div class="speaker">'+(m.role==="candidate"?"You · "+({patient:"history",exam:"examination",test:"investigation",report:"report / counsel"}[m.mode]||""):m.role==="patient"?"ผู้ป่วย": "Examiner")+'</div><div class="bubble">'+esc(m.text).replace(/\n/g,"<br>")+'</div>'+(m.role==="patient"?'<button class="speak" data-sim-action="speak" data-index="'+i+'" title="Read patient reply aloud">🔊 Read aloud</button>':'')+'</div>').join("")+'</div>'+
 '<div class="station-compose"><div class="roles">'+(manikin?[["exam","Examine / simulate"],["test","Investigate"],["report","Report to examiner"]]:[["patient","Patient"],["exam","Examine"],["test","Investigate"],["report","Report / counsel"]]).map(([id,l])=>'<button class="'+(activeRole===id?"active":"")+'" data-sim-action="role" data-role="'+id+'">'+l+'</button>').join("")+'</div><div class="composer"><textarea id="simInput" '+(simBusy?'disabled':'')+' placeholder="'+({patient:"ถามผู้ป่วย เช่น คุณมีอาการอย่างไรบ้างคะ?",exam:"Describe exam: ตรวจชีพจร BP, auscultate heart…",test:"Specify investigation: ECG, urine dipstick…",report:"Report findings, diagnosis, management or counsel…"}[activeRole])+'">'+esc(chatDraft)+'</textarea><button class="primary" data-sim-action="send" '+(simBusy?'disabled':'')+'>' +(simBusy?'…':'Send')+'</button></div>'+(s.guided?guidedHint(s):'')+'<button class="buttonlink endstation" data-sim-action="end-station">Finish station early</button></div></div></div><div class="warning">'+(manikin?'These are fixed instructor-provided findings. Spoken reasoning and requests are assessed, not manual procedural competence. Practise the real skill only in appropriately supervised clinical skills training.':'The patient returns individual authored facts in Thai. Unavailable details are noted separately in your review. The optional semantic model never changes the case facts. Physical examination is simulated by describing actions; practise actual technique with a partner/mannequin.')+'</div>','<span class="pill outline">'+(s.guided?'Untimed learning':'10-minute station')+'</span>');
}
function guidedHint(s){
 let hidden=s.hint||"",show=hidden?'<div class="guided-hint"><strong>Try exploring:</strong> '+esc(hidden)+'</div>':"";
 return '<div class="guided-hint-row"><button class="secondary" data-sim-action="hint">Reveal a study prompt</button><span class="tiny muted">Guided mode only</span></div>'+show;
}
function reviewTranscript(r){
 return '<details class="libraryitem" style="margin:12px 0"><summary>Consultation transcript · '+(r.transcript||[]).filter(m=>m.role==="candidate").length+' candidate turns</summary><div class="transcript-review">'+(r.transcript||[]).map(m=>'<p><strong>'+esc(m.role==='candidate'?'You':m.role==='patient'?'Patient':'Examiner')+':</strong> '+esc(m.text).replace(/\n/g,"<br>")+(m.unavailable?' <span class="muted tiny">(Scenario detail unavailable; review manually if relevant)</span>':'')+'</p>').join("")+'</div></details>';
}
const fmtMark=n=>Number(n.toFixed(2)).toString();
function strictReview(r,c){
 StrictRubric.init(r);
 const meter=StrictRubric.measure(r),groups={};for(let item of meter.list)(groups[item.category]??=[]).push(item);
 const missed=meter.list.filter(x=>x.critical&&!r.checked?.["strict:"+x.id]),manual=meter.list.filter(x=>x.evidence?.suggested&&!r.checked?.["strict:"+x.id]);
 return '<div class="sim-review strict-review"><div class="sectionhead"><h2>'+esc(c.title)+'</h2><span class="pill outline">'+(r.guided?'Guided':'Strict exam')+'</span></div><div class="card strict-score"><div class="strict-score-head"><div><div class="eyebrow">Practice marking estimate</div><div class="strict-number" id="strictPercent">'+Math.round(meter.percent)+'%</div><p class="muted small" id="strictMarks">'+meter.earned+' / '+meter.total+' practice marks</p></div><span id="reviewStatus" class="pill '+(r.reviewed?'':'yellow')+'">'+(r.reviewed?'Reviewed':'Provisional')+'</span></div><div class="strict-bar"><div id="strictBar" style="width:'+meter.percent+'%"></div></div><p class="muted small">Each criterion is independent. Recognized non-safety evidence can be preselected. Safety criteria, uncertain or contradictory evidence always require your confirmation. Adjust if the transcript genuinely meets the criterion. Patient-volunteered details do not earn candidate marks. These are original practice rubrics, not official exam checklists.</p></div>'+
 (r.markingPolicy!==4?'<div class="refnote"><strong>Earlier marking policy</strong><br>Existing selections and scores are preserved. Recheck safety and contradictory evidence before saving again.</div>':'')+
 ('<div id="criticalReview" class="card critical-card" '+(missed.length?'':'hidden')+'><h3>Critical criteria not yet credited</h3><ul>'+missed.map(x=>'<li>'+esc(x.label)+'</li>').join("")+'</ul><p class="tiny muted">Educational safety checklist; this does not determine an official pass/fail threshold.</p></div>')+
 (manual.length?'<div class="refnote"><strong>'+manual.length+(manual.length===1?' criterion':' criteria')+' to verify'+'</strong><br>Review the quotation and award only if the exact clinical intent was addressed.</div>':'')+
 domainReview(r)+reviewTranscript(r)+Object.entries(groups).map(([category,items])=>'<div class="card review-question"><div class="sectionhead"><h3>'+esc(category)+'</h3><span class="pill outline">'+items.length+' criteria</span></div><div class="strict-items">'+items.map(x=>{
    let key="strict:"+x.id,checked=!!r.checked?.[key],e=x.evidence;
    return '<div class="strict-item"><label class="strict-check"><input type="checkbox" data-reviewuid="'+r.uid+'" data-reviewkey="'+key+'" '+(checked?'checked':'')+(!hasCandidate(r)?' disabled':'')+'><span><strong>'+esc(x.label)+'</strong> '+(x.critical?'<span class="critical-label">Safety</span>':'')+'</span><span class="mark-chip">'+x.weight+' pt</span></label>'+(e?'<div class="evidence '+(e.suggested?'uncertain':'')+'"><span>'+ (e.status==='contradicted'?'Contradicted — do not credit without verification':e.status==='needs-review'?'Uncertain or conflicting — verify':x.critical?'Safety — confirm evidence':'Recognized candidate evidence')+'</span><p>“'+esc(e.text)+'”</p>'+(e.otherText?'<p>Other statement: “'+esc(e.otherText)+'”</p>':'')+(e.reason?'<p>'+esc(e.reason)+'</p>':'')+'</div>':'<div class="tiny muted evidence-none">'+(checked?'Manually confirmed':'No explicit candidate evidence found')+'</div>')+(x.explain?'<div class="expected"><span>Expected case finding</span><p>'+esc(x.explain)+'</p></div>':'')+'</div>';
 }).join("")+'</div></div>').join("")+
 (PilotOSCE[c.id]?'<div class="card review-question"><h3>Exam-ready station approach</h3><p>'+esc(PilotOSCE[c.id].answer)+'</p><h3>Clinical explanation</h3><p>'+esc(PilotOSCE[c.id].explanation)+'</p><h3>Common pitfalls</h3><ul>'+PilotOSCE[c.id].pitfalls.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></div>':'')+'<div class="card review-question"><h3>High-yield recap</h3><ul>'+c.summary.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul><div class="pitfall"><strong>Watch out</strong>'+esc(c.pitfall)+'</div>'+refLinks(c.refs)+'</div><button class="primary full" data-sim-action="score" data-uid="'+r.uid+'">Save reviewed score & revision priorities</button></div>';
}
function meqStrictReview(r,c){
 const m=StrictRubric.meqMeasure(r),pages=MEQ_EXAM[c.id];
 return '<div class="sim-review strict-review"><div class="sectionhead"><h2>'+esc(c.title)+'</h2><span class="pill outline">MEQ strict key</span></div><div class="card strict-score"><div class="strict-score-head"><div><div class="eyebrow">Practice marking</div><div class="strict-number" id="strictPercent">'+Math.round(m.percent)+'%</div><p id="strictMarks" class="muted small">'+fmtMark(m.earned)+' / '+fmtMark(m.total)+' practice marks</p></div><span id="reviewStatus" class="pill yellow">'+(r.reviewed?'Reviewed':'Verify key answers')+'</span></div><div class="strict-bar"><div id="strictBar" style="width:'+m.percent+'%"></div></div><p>Mark each explicit key answer independently. Equivalent Thai/English wording is accepted only if it conveys the same correct concept; preserve qualifications. These are practice allocations, not an official marking scheme. Written responses remain locked.</p><p class="tiny muted">'+(StrictRubric.meqPilot(c.id)?'Expanded item-by-item key.':'Original authored key groups; verify all listed components before awarding a group.')+'</p></div>'+
 domainReview(r)+pages.map((p,pi)=>p.questions.map((q,qi)=>{const key=pi+"-"+qi,pts=StrictRubric.meqPoints(c.id,key,q);return '<div class="card review-question"><div class="eyebrow">Page '+(pi+1)+' · '+q.marks+' practice marks</div><h3>'+esc(q.ask)+'</h3><div class="patient-data"><p>'+esc(p.scenario)+'</p></div>'+resultTable(p.results)+'<div class="your-answer"><strong>Your submitted response</strong><p>'+esc(r.answers?.[key]||"(No written response)").replace(/\n/g,"<br>")+'</p></div><div class="strict-items">'+pts.map(x=>{let evidence=StudyUpgrade.evidence(x.label,r.answers?.[key]);return '<div class="strict-item"><label class="strict-check"><input type="checkbox" data-reviewuid="'+r.uid+'" data-reviewkey="meq2:'+x.id+'" '+(r.checked?.["meq2:"+x.id]?"checked":"")+(!answeredQuestion(r,pi,qi)?' disabled':'')+'><span>'+esc(x.label)+'</span><span class="mark-chip">'+fmtMark(x.weight)+' pt</span></label>'+(evidence?'<div class="evidence uncertain"><span>Possible match — verify context, negation and completeness</span><p>“'+esc(evidence)+'”</p></div>':'<div class="tiny muted evidence-none">No literal match detected; verify equivalent wording manually.</div>')+'</div>';}).join("")+'</div>'+(q.answer?'<div class="expected"><strong>Exam-ready model answer</strong><p>'+esc(q.answer)+'</p></div>':'')+(q.why?'<div class="rationale"><strong>Clinical rationale</strong><br>'+esc(q.why)+'</div>':'')+'</div>'}).join("")).join("")+
 '<div class="card review-question"><h3>High-yield recap</h3><ul>'+c.summary.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul><div class="pitfall"><strong>Watch out</strong>'+esc(c.pitfall)+'</div>'+refLinks(c.refs)+'</div><button class="primary full" data-sim-action="score" data-uid="'+r.uid+'">Save reviewed score</button></div>';
}
function updateStrictScore(r){
 if(!r)return;const status=document.getElementById("reviewStatus");if(status){status.textContent="Pending re-save";status.className="pill yellow";}if(r.rubricVersion!==2)return;let m=r.kind==="OSCE"?StrictRubric.measure(r):StrictRubric.meqMeasure(r),score=document.getElementById("strictPercent"),marks=document.getElementById("strictMarks"),bar=document.getElementById("strictBar");if(score)score.textContent=Math.round(m.percent)+"%";if(marks)marks.textContent=fmtMark(m.earned)+" / "+fmtMark(m.total)+" practice marks";if(bar)bar.style.width=m.percent+"%";const domains=document.getElementById("domainReview");if(domains)domains.outerHTML=domainReview(r);const critical=document.getElementById("criticalReview");if(critical&&r.kind==="OSCE"){const missing=m.list.filter(x=>x.critical&&!r.checked?.["strict:"+x.id]);critical.hidden=!missing.length;critical.querySelector("ul").innerHTML=missing.map(x=>"<li>"+esc(x.label)+"</li>").join("");}
}
function simReviewRecord(r,inline=false){
 let c=BYID[r.id];if(!c)return '<div class="empty">Record unavailable.</div>';
 if(r.rubricVersion===2)return r.kind==="OSCE"?strictReview(r,c):meqStrictReview(r,c);
 let isMEQ=r.kind==="MEQ",pages=isMEQ?MEQ_EXAM[c.id]:[],questions=isMEQ?pages.flatMap((p,pi)=>p.questions.map((q,qi)=>({...q,key:pi+"-"+qi,answer:r.answers?.[pi+"-"+qi]||"",pi}))):[{ask:"Station checklist",marks:100,points:c.points,key:"station",answer:r.report||"",why:c.summary.join(" ")}];
 return '<div class="sim-review"><div class="sectionhead"><h2>'+esc(c.title)+'</h2><span id="reviewStatus" class="pill '+(r.reviewed?"":"yellow")+'">'+(r.reviewed?Math.round(r.score)+'% self-marked':'Not marked')+'</span></div>'+
 '<div class="card"><div class="eyebrow">Debrief</div><h3>'+r.kind+' · '+esc(c.system)+'</h3><p class="muted small">Compare your actual response with the educational rubric. Mark equivalent concepts, not exact phrasing. This is self-assessment; no official MPL is inferred.</p></div>'+
 (!isMEQ?'<details class="libraryitem" style="margin:12px 0"><summary>Consultation transcript</summary><div class="transcript-review">'+r.transcript.map(m=>'<p><strong>'+esc(m.role==='candidate'?'You':m.role==='patient'?'Patient':'Examiner')+':</strong> '+esc(m.text).replace(/\n/g,"<br>")+(m.unavailable?' <span class="muted tiny">(Scenario detail unavailable; not a candidate error)</span>':'')+'</p>').join("")+'</div></details>':'')+
 questions.map((q,i)=>'<div class="card review-question"><div class="eyebrow">'+(isMEQ?'Page '+(q.pi+1)+' · '+q.marks+' practice marks':'OSCE checklist')+'</div><h3>'+esc(q.ask)+'</h3><div class="your-answer"><strong>Your response</strong><p>'+esc(q.answer||"(No written response)").replace(/\n/g,"<br>")+'</p></div><div class="checklist">'+q.points.map((p,pi)=>'<label class="checkrow"><input type="checkbox" data-reviewuid="'+r.uid+'" data-reviewkey="'+q.key+":"+pi+'" '+(r.checked?.[q.key+":"+pi]?'checked':'')+'><span>'+esc(p)+'</span></label>').join("")+'</div>'+(q.why?'<div class="rationale"><strong>Why it matters</strong><br>'+esc(q.why)+'</div>':'')+'</div>').join("")+
 '<div class="card review-question"><h3>High-yield recap</h3><ul>'+c.summary.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul><div class="pitfall"><strong>Watch out</strong>'+esc(c.pitfall)+'</div>'+refLinks(c.refs)+'</div><button class="primary full" data-sim-action="score" data-uid="'+r.uid+'">Save self-assessment</button></div>';
}
function simReview(s){
 let list=s.completed.map(simRecord).filter(Boolean),r=list.find(x=>x.uid===simViewRecord)||list[0];
 return simFrame('<div class="review-header"><div class="eyebrow">Examination completed</div><h1>Debrief & model answers</h1><p class="muted">'+list.length+' '+(s.kind==="MEQ"?"cases":"stations")+' completed. Feedback is now unlocked.</p></div><div class="review-selector">'+list.map((rec,i)=>'<button class="secondary '+(r?.uid===rec.uid?"chosen":"")+'" data-sim-action="pick-review" data-uid="'+rec.uid+'">'+(s.kind==="MEQ"?"Case ":"Station ")+(i+1)+(rec.reviewed?' ✓':'')+'</button>').join("")+'</div>'+(r?simReviewRecord(r):'<div class="empty">No completed units.</div>')+'<button class="secondary full" data-sim-action="done">Return to exam centre</button>','<span class="pill">Feedback unlocked</span>');
}
function scoreRecord(uid){
 let r=simRecord(uid),c=r&&BYID[r.id];if(!r||!c||feedbackLocked(uid))return;let score=0;
 if(r.kind==="OSCE"&&!hasCandidate(r))r.checked={};
 if(r.kind==="MEQ"&&r.rubricVersion===2){for(const [pi,p] of MEQ_EXAM[c.id].entries())for(const [qi,q] of p.questions.entries())if(!answeredQuestion(r,pi,qi))for(const x of StrictRubric.meqPoints(c.id,pi+"-"+qi,q))delete r.checked?.["meq2:"+x.id];}
 if(r.rubricVersion===2){const m=r.kind==="OSCE"?StrictRubric.measure(r):StrictRubric.meqMeasure(r);score=m.percent;}
 else if(r.kind==="MEQ"){MEQ_EXAM[c.id].forEach((p,pi)=>p.questions.forEach((q,qi)=>{let n=q.points.reduce((a,_,i)=>a+(r.checked?.[pi+"-"+qi+":"+i]?1:0),0);score+=q.marks*n/q.points.length;}));}
 else score=100*c.points.reduce((a,_,i)=>a+(r.checked?.["station:"+i]?1:0),0)/c.points.length;
 r.score=score;r.reviewed=true;
 if(r.kind==="MEQ"&&r.rubricVersion===2){
  for(const [pi,p] of MEQ_EXAM[c.id].entries()){
   // Older five-page cases prepend history/exam practice; only pages 3–5 map to guided questions.
   const index=PilotMEQ[c.id]?pi:pi-2;if(index<0||index>=c.qs.length||!answeredQuestion(r,pi,0))continue;
   const pts=StrictRubric.meqPoints(c.id,pi+"-0",p.questions[0]),total=pts.reduce((n,x)=>n+x.weight,0),earned=pts.reduce((n,x)=>n+(r.checked?.["meq2:"+x.id]?x.weight:0),0),ratio=earned/total;
   const old=state.results[keyFor(c.id,index)];
   if(!old||old.at<=r.at)state.results[keyFor(c.id,index)]={id:c.id,index,rating:ratio>=.8?"confident":ratio>=.5?"building":"again",score:ratio,points:earned,total,due:sNow()+(ratio>=.8?72:ratio>=.5?24:6)*3600000,at:r.at,sourceUid:r.uid,answer:r.answers?.[pi+"-0"]||""};
  }
 }

 if(r.kind==="OSCE"&&hasCandidate(r)&&(!state.results[keyFor(c.id,0)]||state.results[keyFor(c.id,0)].at<=r.at)){state.results[keyFor(c.id,0)]={id:c.id,index:0,rating:score>=80?"confident":score>=50?"building":"again",score:score/100,points:r.rubricVersion===2?StrictRubric.measure(r).earned:Math.round(score*c.points.length/100),total:r.rubricVersion===2?StrictRubric.measure(r).total:c.points.length,due:sNow()+(score>=80?72:score>=50?24:6)*3600000,at:r.at,sourceUid:r.uid,answer:r.report||""};}
 save();render();notify("Reviewed practice score saved: "+Math.round(score)+"%");
}
const originalRender=render;
render=function(){
 clearInterval(simInterval); clearInterval(tickTimer);
 if(tab==="history"){root.innerHTML=wrap(historyPageView());}
 else if(tab==="exam"){root.innerHTML=wrap(renderExamLobby());}
 else if(tab==="sim"){
  const s=sim();if(!s){tab="exam";root.innerHTML=wrap(renderExamLobby());}
  else if(s.phase==="ready"||s.phase==="between")root.innerHTML=simReady(s);
  else if(s.phase==="review")root.innerHTML=simReview(s);
  else{root.innerHTML=s.kind==="MEQ"?renderMEQExam(s):renderOSCEExam(s);if(s.kind==="OSCE")requestAnimationFrame(()=>{let log=document.getElementById("simLog");if(log)log.scrollTop=log.scrollHeight;});}
 }else if(tab==="sim-record"){let r=simRecord(simViewRecord);root.innerHTML=wrap(header("Simulation debrief","Exam history",'<button class="secondary" data-sim-action="history-back">Back</button>')+(r&&!feedbackLocked(r.uid)?simReviewRecord(r):'<div class="empty">Feedback is not available yet.</div>'));}
 else originalRender();
 if(sim()?.phase==="running"&&!sim().guided)simInterval=setInterval(tickExam,250);
};
document.addEventListener("click",e=>{
 const el=e.target.closest("[data-sim-action]");if(!el)return;const a=el.dataset.simAction,s=sim();
 if(a==="lobby"){examKind=el.dataset.kind||recommend();tab="exam";render();window.scrollTo(0,0);}
 else if(a==="kind"){examKind=el.dataset.kind;render();}
 else if(a==="start"){startSim(el.dataset.kind,Number(el.dataset.n)||1,el.dataset.id||"");}
 else if(a==="semantic-enable"){SemanticLocal.enable();}
 else if(a==="guided"){startSim("OSCE",1,el.dataset.id||"",true);}
 else if(a==="hint"&&s?.guided&&s.phase==="running"){chatDraft=document.getElementById("simInput")?.value||"";persistComposer();const r={id:eCase(s).id,transcript:s.transcript,kind:"OSCE"},list=StrictRubric.prepare(r)||[];const next=list.find(x=>!x.evidence&&x.label!==s.hint)||list[0];s.hint=next?.label||"Review your history and examination";save();render();}
 else if(a==="resume"){tab="sim";tickExam();render();window.scrollTo(0,0);}
 else if(a==="begin"){launchUnit();}
 else if(a==="leave"){tab="exam";save();render();window.scrollTo(0,0);}
 else if(a==="seal"&&s?.phase==="running"&&s.kind==="MEQ"&&!s.sealed){if(remained(s)<=0){tickExam();return;}s.sealed=true;save();render();}
 else if(a==="role"&&s?.phase==="running"){chatDraft=document.getElementById("simInput")?.value||"";activeRole=el.dataset.role;persistComposer();render();}
 else if(a==="send"){sendSimText();}
 else if(a==="speak"&&s?.kind==="OSCE"){try{let m=s.transcript[Number(el.dataset.index)];if(!m||!window.speechSynthesis)throw Error();window.speechSynthesis.cancel();let utter=new SpeechSynthesisUtterance(m.text);utter.lang="th-TH";window.speechSynthesis.speak(utter);}catch(e){notify("Read-aloud isn't available in this browser.");}}
 else if(a==="end-station"&&s?.phase==="running"&&s.kind==="OSCE"){if(confirm("Finish this station now? You won't be able to edit your encounter afterwards.")){if(!s.guided&&remained(s)<=0)tickExam();else settleUnit(true);}}
 else if(a==="pick-review"){simViewRecord=el.dataset.uid;render();window.scrollTo(0,0);}
 else if(a==="score"){scoreRecord(el.dataset.uid);}
 else if(a==="review-record"&&!feedbackLocked(el.dataset.uid)){simViewRecord=el.dataset.uid;tab="sim-record";render();window.scrollTo(0,0);}
 else if(a==="history-back"){tab="exam";render();window.scrollTo(0,0);}
 else if(a==="done"&&s?.phase==="review"){state.simSession=null;simViewRecord="";save();tab="exam";render();window.scrollTo(0,0);}
});
document.addEventListener("input",e=>{if(e.target.matches("[data-examanswer]"))saveAnswer(Number(e.target.dataset.examanswer),e.target.value);if(e.target.id==="simInput"){chatDraft=e.target.value;persistComposer();}});
document.addEventListener("change",e=>{if(e.target.matches("[data-reviewkey]")){let r=simRecord(e.target.dataset.reviewuid);if(r&&!feedbackLocked(r.uid)){r.checked??={};r.checked[e.target.dataset.reviewkey]=e.target.checked;const wasReviewed=r.reviewed;r.reviewed=false;r.score=null;for(const [key,result] of Object.entries(state.results))if(result.sourceUid===r.uid||(wasReviewed&&!result.sourceUid&&result.id===r.id&&result.at===r.at&&(r.kind==="OSCE"?result.answer===(r.report||""):Object.values(r.answers||{}).includes(result.answer))))delete state.results[key];save();updateStrictScore(r);}}});
document.addEventListener("keydown",e=>{if(e.target?.id==="simInput"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();sendSimText();}});
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&sim()?.phase==="running")tickExam();});
save();render();tickExam();

