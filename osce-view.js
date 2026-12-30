/* OSCE room and station review screens. Marks, timing and storage stay in sim.js and strict-rubric.js. */
let taskOpen=true;
const reviewOpen=new Set(), drawnTurns=[];
const canTalk=c=>!ClinicalProfiles.cases[c.id]?.manikin;
const ROOM_MODES={
 patient:{tab:"Ask",hint:"Say it to the patient, in Thai or English",ph:"เช่น เคยเป็นแบบนี้มาก่อนไหม"},
 exam:{tab:"Examine",hint:"Say what you examine",ph:"เช่น ตรวจชีพจร, BP, ฟังเสียงหัวใจ"},
 test:{tab:"Order test",hint:"Name the test you want",ph:"เช่น ECG, urine dipstick"},
 report:{tab:"Explain",hint:"Give your findings, diagnosis, plan or advice",ph:"เช่น จากประวัติ สงสัยว่า…"}
};
const roomModes=c=>canTalk(c)?["patient","exam","test","report"]:["exam","test","report"];
const modeLabel=(c,m)=>m==="report"&&!canTalk(c)?"Report":ROOM_MODES[m].tab;
const modeHint=(c,m)=>canTalk(c)?ROOM_MODES[m].hint:({exam:"Say what you assess or do on the manikin",test:"Name the result you want",report:"Tell the examiner your assessment and safety plan"})[m];
const svg=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
const MODE_ICONS={
 patient:svg('<path d="M4 5h16v11H10l-5 4v-4H4z"/>'),
 exam:svg('<path d="M6 3v6a5 5 0 0 0 10 0V3M11 14v2a5 5 0 0 0 9 1v-3"/><circle cx="20" cy="12" r="2"/>'),
 test:svg('<path d="M3 13h4l3-8 4 14 3-6h4"/>'),
 report:svg('<path d="M4 4h16v16H4zM8 9h8M8 13h8M8 17h4"/>')
};
const SPEAK_ICON=svg('<path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>');
// How far along the flow line the chosen stop is: a share of the width on a phone, a count of stops on a laptop.
const flowAt=c=>{const m=roomModes(c),i=Math.max(0,m.indexOf(activeRole));return ["--at:"+(100*(i+.5)/m.length)+"%","--at-n:"+i];};
const roomKey=s=>s.uid+"-"+s.unit;

function roomTurn(m,i,c,s){
 const shown=m.role==="examiner"&&picturesOn()?ResultPictures.split(c,s?.transcript[i-1],m.text.replace(/^Examiner:\s*/,"")):null;
 const cards=shown?.found.map(([key,t])=>ResultPictures.card(key,s.guided?t:"")).join("")||"";
 const text=esc(cards?shown.text:m.role==="examiner"?m.text.replace(/^Examiner:\s*/,""):m.text).replace(/\n/g,"<br>");
 if(m.role==="candidate"){
  const label=m.mode&&m.mode!=="patient"&&ROOM_MODES[m.mode]?'<span class="turn-who">'+modeLabel(c,m.mode)+'</span>':'<span class="sr-only">You</span>';
  return '<div class="turn turn-you"><div class="bub">'+label+'<p>'+text+'</p></div></div>';
 }
 const patient=m.role==="patient";
 return '<div class="turn'+(cards?" turn-result":"")+'"><div class="bub"><span class="'+(patient?"sr-only":"turn-who")+'">'+(patient?"ผู้ป่วย":"Examiner")+'</span>'+cards+(text||!cards?'<p>'+text+'</p>':'')+
  (m.unavailable&&m.method==="unavailable"?'<p class="turn-note">Not recognised, or not in this case. Try other words.</p>':'')+'</div>'+
  (patient?'<button class="turn-speak" data-sim-action="speak" data-index="'+i+'" title="Read aloud">'+SPEAK_ICON+'<span class="sr-only">Read aloud reply '+(i+1)+'</span></button>':'')+'</div>';
}
function roomHint(s){
 if(!s.guided)return "";
 return '<button class="room-link" data-sim-action="hint">Give me a hint</button>'+(s.hint?'<p><strong>Try exploring:</strong> '+esc(s.hint)+'</p>':'');
}
function renderOSCEExam(s){
 const c=eCase(s),t=remained(s),last=!s.guided&&t<=60,n=s.queue.length;
 drawnTurns.length=0;s.transcript.forEach((m,i)=>drawnTurns.push(roomTurn(m,i,c,s)));
 return '<div class="room'+(last?" last":"")+'" id="room" data-room="'+esc(roomKey(s))+'"><header class="room-head"><div class="room-bar"><div class="room-clock" role="timer">'+
  (s.guided?'<span class="room-time room-word">Practice</span><span class="room-left">no clock</span>':'<span class="room-time" id="simClock">'+minutesText(t)+'</span>'+sticker(s.unit+1,"sticker-given")+'<span class="room-left">left'+(n>1?'<span class="room-of">, station '+(s.unit+1)+' of '+n+'</span>':'<span class="room-total"> of 10:00</span>')+'</span>')+
  '</div><div class="room-exits"><button class="room-link" data-sim-action="leave">Leave</button><button class="room-link" data-sim-action="end-station">'+(s.guided?'Finish':'Finish early')+'</button></div></div>'+
  '<p class="room-warning" id="simWarning" role="status" '+(last?'':'hidden')+'>'+(last?OSCE_WARNING:'')+'</p>'+
  '<div class="room-case"><h1>'+esc(c.stem)+'</h1><div class="room-task" id="roomTask" '+(taskOpen?'':'hidden')+'><p>'+esc(c.task)+'</p>'+
  (canTalk(c)?'':'<p class="room-small"><strong>Manikin room.</strong> Supervised manikin scenario with fixed findings from the instructor. Your spoken reasoning and requests are assessed, not manual procedural competence.</p>')+
  '</div><button class="room-link room-toggle" data-sim-action="task" aria-expanded="'+taskOpen+'" aria-controls="roomTask">'+(taskOpen?"Hide task":"Show task")+'</button></div>'+'<div class="room-modes" id="roomModes" role="group" aria-label="What are you doing?" style="'+flowAt(c).join(";")+'">'+roomModes(c).map(m=>'<button data-sim-action="role" data-role="'+m+'" aria-pressed="'+(activeRole===m)+'"><span class="stop">'+MODE_ICONS[m]+'</span>'+modeLabel(c,m)+'</button>').join("")+'</div>'+storageStatus()+'</header>'+
  '<main class="room-log" id="simLog" role="log" aria-label="Conversation" tabindex="0">'+drawnTurns.join("")+'</main>'+
  '<footer class="room-compose"><div class="room-guide" id="roomGuide">'+roomHint(s)+'</div>'+
  '<div class="room-say"><label for="simInput" id="simInputLabel">'+modeHint(c,activeRole)+'</label><textarea id="simInput" rows="1" '+(simBusy?'readonly':'')+' placeholder="'+ROOM_MODES[activeRole].ph+'">'+esc(chatDraft)+'</textarea><button class="room-primary" id="simSend" data-sim-action="send" '+(simBusy?'aria-disabled="true"':'')+'>Send</button></div></footer></div>';
}
const OSCE_WARNING="One minute left. Give your findings, diagnosis or plan now.";
// Update an open room in place, so the keyboard, focus and screen reader position survive each turn.
function patchRoom(s){
 const room=root.querySelector?.("#room[data-room]");if(!room||room.dataset.room!==roomKey(s))return false;
 const c=eCase(s),log=room.querySelector("#simLog"),input=room.querySelector("#simInput"),send=room.querySelector("#simSend");
 s.transcript.forEach((m,i)=>{const html=roomTurn(m,i,c,s);if(drawnTurns[i]===html)return;if(log.children[i])log.children[i].outerHTML=html;else log.insertAdjacentHTML("beforeend",html);drawnTurns[i]=html;});
 room.querySelectorAll("[data-role]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.role===activeRole)));
 room.querySelector("#roomModes").setAttribute("style",flowAt(c).join(";"));
 room.querySelector("#simInputLabel").textContent=modeHint(c,activeRole);
 input.placeholder=ROOM_MODES[activeRole].ph;if(input.value!==chatDraft)input.value=chatDraft;input.readOnly=simBusy;
 if(simBusy)send.setAttribute("aria-disabled","true");else send.removeAttribute("aria-disabled");
 const guide=room.querySelector("#roomGuide");if(s.guided){const held=guide.contains(document.activeElement);guide.innerHTML=roomHint(s);if(held)guide.querySelector("button")?.focus();}
 room.querySelector("#roomTask").hidden=!taskOpen;const toggle=room.querySelector(".room-toggle");toggle.textContent=taskOpen?"Hide task":"Show task";toggle.setAttribute("aria-expanded",String(taskOpen));
 return true;
}

/* ---------- Station review ---------- */
const isStationReview=r=>r?.kind==="OSCE"&&r.rubricVersion===2;
const strictKey=x=>"strict:"+x.id;
const sayIt=(c,x)=>x.fact?OSCE_PHRASES[c.id]?.[x.label]||"":"";
const evidenceNote=x=>x.evidence.kind==="equivalence"?"Possible Thai/English equivalent — check the complete criterion and clinical context. No mark awarded automatically.":({contradicted:"This may say the opposite. Count it only if you are sure.","needs-review":"Not certain. Check the wording."})[x.evidence.status]||(x.critical?"Safety step. Confirm that you did it.":"");
function reviewMark(r,c,x,missed){
 const key=strictKey(x),on=!!r.checked?.[key],e=x.evidence,say=missed&&!e?sayIt(c,x):"";
 return '<li class="mark"><label class="mark-own"><input type="checkbox" data-reviewuid="'+r.uid+'" data-reviewkey="'+key+'" '+(on?'checked':'')+(!hasCandidate(r)?' disabled':'')+'><span class="sr-only">I did this: '+esc(x.label)+'</span></label>'+
  '<div class="mark-row"><strong>'+esc(x.label)+'</strong><span class="mark-pts" data-markkey="'+key+'" data-weight="'+x.weight+'">'+markPoints(on,x.weight)+'</span></div><div class="mark-body">'+
  (e?'<p class="mark-quote"><span class="sr-only">You said: </span>“'+esc(e.text)+'”</p>'+(e.otherText?'<p class="mark-quote">“'+esc(e.otherText)+'”</p>':'')+(!on&&evidenceNote(x)?'<p class="mark-note">'+evidenceNote(x)+'</p>':''):'')+
  (say?'<p class="mark-say" lang="th"><span class="sr-only" lang="en">You could ask: </span>'+esc(say)+'</p>':'')+
  (x.explain?'<p class="mark-note">In this case: '+esc(x.explain)+'</p>':'')+StudyBenchmarkView.criterion(c.id,x.id,r,x.weight,x.critical)+
  '</div></li>';
}
const markPoints=(on,w)=>on?'+'+w:'0 of '+w;
const markList=(r,c,items,missed)=>'<ul class="marks">'+items.map(x=>reviewMark(r,c,x,missed)).join("")+'</ul>';
function fold(r,id,title,count,body,open=false){
 const key=r.uid+":"+id;if(open&&!reviewOpen.has(key+":seen"))reviewOpen.add(key);reviewOpen.add(key+":seen");
 return '<details class="fold" data-fold="'+esc(key)+'" '+(reviewOpen.has(key)?'open':'')+'><summary><span>'+title+'</span><span class="fold-count">'+count+'</span></summary>'+body+'</details>';
}
function reviewTalk(r,list){
 return (r.transcript||[]).map((m,i)=>{
  const earned=m.role==="candidate"?list.filter(x=>x.evidence?.index===i&&(r.checked?.[strictKey(x)]||x.evidence.status!=="contradicted")):[];
  return '<li class="said '+(m.role==="candidate"?"said-you":"")+'"><span class="said-who">'+(m.role==="candidate"?"คุณ":m.role==="patient"?"ผู้ป่วย":"Examiner")+'</span><p>'+esc(m.text).replace(/\n/g,"<br>")+(m.unavailable?' <span class="mark-note">(not in this case, or not recognised)</span>':'')+'</p>'+
   (m.role==="examiner"&&picturesOn()?ResultPictures.split(BYID[r.id],r.transcript[i-1],m.text).found.map(([key])=>ResultPictures.card(key)).join(""):'')+
   (earned.length?'<ul class="said-marks">'+earned.map(x=>r.checked?.[strictKey(x)]?'<li>'+esc(x.label)+' <strong>+'+x.weight+'</strong></li>':'<li class="open">'+esc(x.label)+' <strong>to check</strong></li>').join("")+'</ul>':'')+'</li>';
 }).join("");
}
const reviewDomains=r=>Object.entries(StudyUpgrade.domains(r)).map(([d,v])=>'<li><span>'+esc(d)+'</span><strong>'+fmtMark(v.earned)+' / '+fmtMark(v.total)+'</strong></li>').join("");
function reviewStatusText(r,m){
 if(!hasCandidate(r))return "Nothing was said in this station, so no marks can be given.";
 const open=m.list.filter(x=>x.evidence&&!r.checked?.[strictKey(x)]).length;
 return r.reviewed?"Saved":open?open+(open===1?" step needs":" steps need")+" your check":"Not saved yet";
}
// Saving a review pops the case's pill. A case with nothing said or written stays in the pack.
let unsavedReview="";
const unitWord=(k,n=1)=>(k==="OSCE"?"station":"case")+(n===1?"":"s");
const packLeft=kind=>ACTIVE_BANK.filter(c=>c.kind===kind&&!caseDone(c)).length;
function popStrip(r){
 if(!r.reviewed){unsavedReview=r.uid;return "";}
 const now=unsavedReview===r.uid,left=packLeft(r.kind);unsavedReview="";
 if(!attempted(r))return '<div class="pop"><p>Saved. There was no answer to mark, so this pill stays in your pack.</p></div>';
 return '<div class="pop'+(now?" pop-now":"")+'"><span class="pack-cell" aria-hidden="true"><span class="capsule"></span></span><p><strong>Popped.</strong> '+(left?left+' '+r.kind+' '+unitWord(r.kind,left)+' left in your pack.':'Your '+r.kind+' pack is empty.')+'</p></div>';
}
const inSession=()=>tab==="sim"&&sim()?.phase==="review";
function reviewFooter(r){
 const session=inSession(),units=session?sim().completed:[],next=session?units.find(id=>id!==r.uid&&!simRecord(id)?.reviewed):"";
 const again=units.length>1?"":'<button class="room-secondary" data-sim-action="'+(r.guided?"guided":"start")+'" data-kind="'+r.kind+'" data-id="'+r.id+'" data-n="1">Try again</button>';
 return popStrip(r)+again+(!r.reviewed?'<button class="room-primary" data-sim-action="score" data-uid="'+r.uid+'">'+(attempted(r)?'Save and pop it':'Save')+'</button>':
  next?'<button class="room-primary" data-sim-action="pick-review" data-uid="'+next+'">Review next '+unitWord(r.kind)+'</button>':
  '<button class="room-primary" data-sim-action="'+(session?"done":"history-back")+'">Done</button>');
}
function reviewHeader(r,earned,total,status){
 const c=BYID[r.id],session=inSession(),units=session?sim().completed:[],allDone=units.every(id=>simRecord(id)?.reviewed),word=r.kind==="OSCE"?"Station":"Case";
 return '<header class="review-head"><button class="room-link" data-sim-action="'+(session?(allDone?"done":"leave"):"history-back")+'">Back</button>'+
  (units.length>1?'<div class="review-units" role="group" aria-label="'+word+'s">'+units.map((id,i)=>'<button data-sim-action="pick-review" data-uid="'+id+'" aria-pressed="'+(id===r.uid)+'"><span class="sr-only">'+word+' </span>'+(i+1)+(simRecord(id)?.reviewed?'<span class="sr-only">, saved</span><span aria-hidden="true"> ✓</span>':'')+'</button>').join("")+'</div>':'')+
  '<div class="review-title"><h1>'+esc(c.title)+'</h1><p id="strictMarks">'+marksText(earned,total)+'</p></div><div class="review-bar" aria-hidden="true"><div id="reviewBar" style="width:'+(100*earned/total)+'%"></div></div><p class="review-status" id="reviewStatus" role="status">'+status+'</p>'+storageStatus()+'</header>';
}
const marksText=(earned,total)=>'<strong>'+fmtMark(Math.round(earned*10)/10)+'</strong> of '+fmtMark(total)+' marks';
function stationReview(r){
 const c=BYID[r.id];StrictRubric.init(r);
 const m=StrictRubric.measure(r),on=x=>!!r.checked?.[strictKey(x)];
 const toCheck=m.list.filter(x=>!on(x)&&x.evidence),missed=m.list.filter(x=>!on(x)&&!x.evidence),key=missed.filter(x=>x.critical),other=missed.filter(x=>!x.critical),won=m.list.filter(on),pilot=PilotOSCE[c.id];
 const wide=!!window.matchMedia?.("(min-width:1000px)").matches;
 return '<div class="room review" id="room">'+reviewHeader(r,m.earned,m.total,reviewStatusText(r,m))+
  '<main class="review-body"><div class="review-marks">'+(PaperEditions.edition(r)===1&&PaperEditions.hasEarlier(r.id)?'<p class="review-help">This attempt uses the original station rubric.</p>':"")+
  (key.length?'<section class="on-line"><h2>'+Math.min(5,key.length)+' to fix first</h2><p class="review-help">Key steps you missed.'+(hasCandidate(r)?" Tap a circle if you did do it.":"")+'</p>'+markList(r,c,key.slice(0,5),true)+(key.length>5?fold(r,"key","More key steps missed",key.length-5,markList(r,c,key.slice(5),true)):'')+'</section>':'')+
  (toCheck.length?'<section class="on-line"><h2>Check these: '+toCheck.length+' may be yours</h2><p class="review-help">The app found words that could earn these marks. Tick the ones you really did.</p>'+markList(r,c,toCheck,true)+'</section>':'')+
  '<section>'+(other.length?fold(r,"other","Other steps missed",other.length,markList(r,c,other,true)):'')+
  (won.length?fold(r,"won","Steps you earned",won.length,markList(r,c,won,false)):'')+
  fold(r,"model",(pilot||StudyBenchmark.get(c.id,r))?"Exam-ready station approach":"Model answer","",'<div class="fold-text">'+StudyBenchmarkView.models(c,r)+(pilot?'<p>'+esc(pilot.answer)+'</p><h3>Clinical explanation</h3><p>'+esc(pilot.explanation)+'</p><h3>Common pitfalls</h3><ul>'+pilot.pitfalls.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>':'<ul>'+c.points.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>')+'<h3>Remember</h3><ul>'+c.summary.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul><p class="review-watch">'+esc(c.pitfall)+'</p>'+refLinks(c.refs)+'</div>')+
  fold(r,"skill","Performance by clinical skill","",'<ul class="skills" id="reviewDomains">'+reviewDomains(r)+'</ul>')+'</section>'+
  '<p class="review-help">Practice marks, not an official NL3 checklist. What the patient told you without being asked earns no marks.'+(r.markingPolicy!==4?' This station was marked under an earlier policy: check the safety steps again before you save.':'')+'</p></div>'+
  '<div class="review-talk">'+fold(r,"talk","What you said, and what it earned","",'<ol id="reviewTalk">'+reviewTalk(r,m.list)+'</ol>',wide)+'</div></main>'+
  '<footer class="review-foot" id="reviewFoot">'+reviewFooter(r)+'</footer></div>';
}
function updateStationReview(r){
 const foot=document.getElementById("reviewFoot");if(!foot)return;
 const m=StrictRubric.measure(r);
 document.getElementById("strictMarks").innerHTML=marksText(m.earned,m.total);
 document.getElementById("reviewStatus").textContent=reviewStatusText(r,m);
 document.getElementById("reviewBar").style.width=(100*m.earned/m.total)+"%";
 document.getElementById("reviewDomains").innerHTML=reviewDomains(r);
 document.getElementById("reviewTalk").innerHTML=reviewTalk(r,m.list);
 document.querySelectorAll("[data-markkey]").forEach(el=>{el.innerHTML=markPoints(!!r.checked?.[el.dataset.markkey],Number(el.dataset.weight));});
 foot.innerHTML=reviewFooter(r);
}
document.addEventListener("toggle",e=>{const key=e.target?.dataset?.fold;if(key)reviewOpen[e.target.open?"add":"delete"](key);},true);
// Fit the room to the part of the screen that the on-screen keyboard leaves free.
if(window.visualViewport){
 const fit=()=>{const v=window.visualViewport,st=document.documentElement.style;if(v.scale>1.05)return;st.setProperty("--room-h",v.height+"px");st.setProperty("--room-top",v.offsetTop+"px");document.documentElement.classList.toggle("room-short",v.height<520);const log=document.getElementById("simLog");if(log)log.scrollTop=log.scrollHeight;};
 let height=0;window.visualViewport.addEventListener("resize",()=>{if(window.visualViewport.height!==height){height=window.visualViewport.height;fit();}});window.visualViewport.addEventListener("scroll",()=>document.documentElement.style.setProperty("--room-top",(window.visualViewport.scale>1.05?0:window.visualViewport.offsetTop)+"px"));fit();
}
