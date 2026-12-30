/* The door before each exam unit, the MEQ paper and its review. Marks, timing and storage stay in sim.js and strict-rubric.js. */
const MEQ_WARNING="Last minute. The page turns by itself.";
const resultTable=results=>results?.length?'<div class="results"><strong>Investigation report · synthetic data</strong><div class="scroll" tabindex="0" role="region" aria-label="Investigation results"><table class="result-table"><thead><tr><th>Test</th><th>Result</th><th>Reference</th></tr></thead><tbody>'+results.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div></div>':"";

/* ---------- Door ---------- */
function simReady(s){
 const c=eCase(s),n=s.queue.length,osce=s.kind==="OSCE",word=unitWord(s.kind),manikin=!!ClinicalProfiles.cases[c.id]?.manikin,pages=osce?[]:PaperEditions.pages(c.id,s);
 const rest=osce?n>=8&&[3,6].includes(s.unit):n===8&&s.unit===4;
 return '<div class="room door"><header class="band door-band"><div class="band-top"><p>'+s.kind+', '+word+' '+(s.unit+1)+' of '+n+'</p><button class="room-link" data-sim-action="leave">Leave</button></div>'+
  '<h1>'+(s.guided?"No clock":osce?"10:00":caseMinutes(c)+":00")+'</h1><p>'+(s.phase==="between"?"The last "+word+" is handed in. Marks come at the end.":s.guided?osce?"Take the time you need. Hints if you want them.":plural(pages.length,"page")+". Take the time you need.":osce?"Read this. The clock starts when you go in.":plural(pages.length,"page")+", "+pages.flatMap(p=>p.questions).reduce((a,q)=>a+q.marks,0)+" marks.")+'</p></header>'+storageStatus()+'<main class="door-body">'+
  (rest?'<p class="pitfall"><strong>Time for a break.</strong> In the full exam you would rest '+(osce?10:15)+' minutes here. Nothing starts until you do.</p>':'')+
  (osce?'<section class="pocket"><div class="stitch"><h2>คุณเป็นแพทย์ผู้ตรวจ</h2><p lang="th">'+esc(c.stem)+'</p><p><strong>Task.</strong> '+esc(c.task)+'</p></div></section><ul>'+
   (manikin?'<li>This is an instructor-led manikin encounter. Ask for what you assess and do in <strong>Examine</strong> and <strong>Order test</strong>.</li><li>Tell the examiner your assessment and plan in <strong>Report</strong>.</li>':'<li>Talk to the patient in <strong>Ask</strong>, in Thai or English.</li><li>Use <strong>Examine</strong> and <strong>Order test</strong> for findings and results.</li><li>Give your diagnosis, plan or advice in <strong>Explain</strong>.</li>')+'</ul>':
   s.guided?'<ul><li>Write your answer, then check that page straight away.</li><li>Move on when you are ready. Each new page tells you more of the story.</li><li>Your ticks add up to a mark at the end.</li></ul>':
   '<ul><li>Each page has its own time. When it runs out, the page locks and the next one opens.</li><li>You can\'t go back or look ahead.</li><li>Write short answers that fit the question, in Thai or English.</li><li>Answers and marks come after the last page.</li></ul>')+
  (osce&&!s.guided?'<section class="sticker-row">'+sticker(s.unit+1)+'<p><strong>Sticker '+(s.unit+1)+'</strong> is for the examiner. Hand it over as you walk in, the same as on the day.</p></section><div class="room-settings">'+bellSwitch()+pictureSwitch()+'</div>':osce?'<div class="room-settings">'+pictureSwitch()+'</div>':'')+
  (s.guided?'':'<p class="help">The clock keeps running if you leave or close the page.</p>')+(osce?semanticCard():'')+'</main><footer class="door-foot"><button class="room-primary wide" data-sim-action="begin">'+(osce?s.guided?"Open the door":"Hand over the sticker and go in":s.guided?"Open the case":"Start the clock")+'</button></footer></div>';
}

/* ---------- Paper ---------- */
function renderMEQExam(s){
 const c=eCase(s),pages=PaperEditions.pages(c.id,s),p=pages[s.page],t=remained(s),last=!s.guided&&t<=60,end=s.page+1>=pages.length;
 return '<div class="room meq'+(last?" last":"")+'" id="room"><header class="band paper-band"><div class="band-top">'+(s.guided?'<p class="time">Practice<span class="time-note">no clock</span>':'<p class="time" role="timer"><span id="simClock">'+minutesText(t)+'</span>')+(s.queue.length>1?'<span class="time-note">case '+(s.unit+1)+' of '+s.queue.length+'</span>':'')+'</p><button class="room-link" data-sim-action="leave">Leave</button></div><p class="room-warning" id="simWarning" role="status" '+(last?'':'hidden')+'>'+(last?MEQ_WARNING:'')+'</p>'+pageStops(pages.length,s.page,"Page")+'</header>'+storageStatus()+
  '<main class="paper"><h1 class="sr-only">Page '+(s.page+1)+' of '+pages.length+'</h1><div class="paper-case" tabindex="0" role="region" aria-label="Case"><p class="stem" lang="th">'+esc(p.scenario).replace(/\n/g,"<br>")+'</p>'+(picturesOn()&&ResultPictures.MAP[c.id+":"+s.page]?ResultPictures.card(c.id+":"+s.page,s.guided?p.results?.[0]?.[1]:"")+(c.id==="m41"?resultTable(p.results.slice(1)):""):resultTable(p.results))+'</div><div class="paper-work">'+
  p.questions.map((q,i)=>'<section class="question"><div class="ask-row"><h2 class="ask" id="ask'+i+'">'+esc(q.ask)+'</h2><span>'+q.marks+' คะแนน</span></div>'+(s.sealed?'<div class="sealed-answer"><span class="sealed-label">Submitted answer</span><p>'+esc(s.answers[s.page+"-"+i]?.trim()?s.answers[s.page+"-"+i]:"No answer submitted")+'</p></div>':'<textarea class="examanswer" aria-labelledby="ask'+i+'" data-examanswer="'+i+'" placeholder="เขียนคำตอบ">'+esc(s.answers[s.page+"-"+i]||"")+'</textarea>')+(s.guided&&s.sealed?pageCheck(s,c,q,s.page+"-"+i):'')+'</section>').join("")+
  '</div></main><footer class="paper-foot">'+(s.guided?(s.sealed?'<p id="pageMarks" role="status">'+pageMarksText(s)+'</p>':'<button class="secondary" data-sim-action="next-page">'+(end?"Skip to marks":"Skip check")+'</button>')+'<button class="room-primary" data-sim-action="'+(s.sealed?"next-page":"seal")+'">'+(!s.sealed?"Check my answer":end?"See my marks":"Next page")+'</button>':
   s.sealed?'<p role="status"><strong>Handed in.</strong> The next page opens when the clock reaches 0:00.</p><button class="secondary" data-sim-action="next-page">Skip the wait</button>':'<p>Saved as you type. You can\'t come back to this page.</p><button class="room-primary" data-sim-action="seal">Hand in page</button>')+'</footer></div>';
}

// Practice only: the marks for one question, straight under the answer. Ticks carry over to the review.
function componentMark(r,id,x,answer,can,review=false){
 const a=MarkingAssist,options=a.choices(id,r,x),split=options.length>1,warning=a.safety(id,r,x),flag=a.unsafe(x),excluded=!!(warning&&r.checked?.[flag]);
 const attr=k=>review?'data-reviewuid="'+esc(r.uid)+'" data-reviewkey="'+esc(k)+'"':'data-pagekey="'+esc(k)+'"';
 const input=(k,label,isPart=false)=>'<input type="checkbox" '+attr(k)+(isPart?' data-component-choice':'')+(r.checked?.[k]?' checked':'')+(can&&(!isPart||!excluded)?'':' disabled')+' aria-label="'+esc(label)+'">';
 const suspect=can&&warning?a.conflict(id,x,answer):null;
 const hint=p=>{const e=can&&!suspect?a.cue(p.label,answer):null;return e?'<small class="component-evidence">Possible match: “'+esc(e)+'”. Verify the full criterion.</small>':'';};
 const total='<span class="component-total" data-componentkey="'+esc(x.id)+'" data-weight="'+x.weight+'">'+fmtMark(StrictRubric.meqEarned(r,x,id))+' / '+fmtMark(x.weight)+(excluded?' · excluded':'')+'</span>';
 const head=split?'<div class="component-head"><strong>'+esc(x.label)+'</strong>'+total+'</div>':
  '<label class="component-choice component-head component-single">'+input(options[0].key,"Award "+x.label,true)+'<span><strong>'+esc(x.label)+'</strong>'+hint(options[0])+'</span>'+total+'</label>';
 return '<li class="component-block'+(excluded?' is-excluded':'')+'" data-answer-present="'+(can?'true':'false')+'">'+head+
  (split?'<div class="component-choices">'+options.map(p=>'<label class="component-choice">'+input(p.key,"Award "+p.label,true)+'<span>'+esc(p.label)+hint(p)+'</span><strong>'+fmtMark(p.weight)+'</strong></label>').join("")+'</div>':'')+
  (warning?'<div class="component-safety"><p><strong>Safety rule:</strong> '+esc(warning)+'</p>'+(suspect?'<p class="component-warning">Possible unsafe contradiction: “'+esc(suspect)+'”. Verify the context before marking.</p>':'')+'<label class="component-choice">'+input(flag,"Exclude this criterion for unsafe contradiction")+'<span>Exclude this criterion (unsafe contradiction)</span></label><small class="component-excluded" '+(excluded?'':'hidden')+'>Excluded: 0 marks. Uncheck the safety flag to restore your component selections.</small></div>':'')+
  StudyBenchmarkView.criterion(id,x.id,r,x.weight,x.critical,true)+'</li>';
}
function refreshComponentMarks(r,id){
 document.querySelectorAll?.("[data-componentkey]").forEach(el=>{
  const key=el.dataset.componentkey,x={id:key,weight:Number(el.dataset.weight)},excluded=!!(MarkingAssist.safety(id,r,x)&&r.checked?.[MarkingAssist.unsafe(x)]);
  el.textContent=fmtMark(StrictRubric.meqEarned(r,x,id))+" / "+fmtMark(x.weight)+(excluded?" · excluded":"");
  const block=el.closest?.(".component-block");if(!block)return;
  block.classList.toggle("is-excluded",excluded);
  block.querySelectorAll("[data-component-choice]").forEach(input=>{input.disabled=excluded||block.dataset.answerPresent!=="true";});
  const note=block.querySelector(".component-excluded");if(note)note.hidden=!excluded;
 });
}
const componentInstructions="Tick only the parts you wrote. Clinically equivalent Thai/English answers count. Exclude unsafe contradictions when applicable. Marks are rounded for display.";
function pageCheck(s,c,q,key){
 const answer=s.answers[key]||"",can=!!answer.trim(),rule=StudyBenchmark.questionRule(c.id,key,s);
 return '<div class="page-check">'+(rule?'<p class="help">'+esc(rule)+'</p>':'')+(can?'':'<p class="help">You left this blank, so there is nothing to tick.</p>')+(MarkingAssist.active(c.id,s)?'<p class="help">'+componentInstructions+'</p>':'')+'<ul class="ticks component-list">'+StrictRubric.meqPoints(c.id,key,q).map(x=>{if(MarkingAssist.active(c.id,s))return componentMark(s,c.id,x,answer,can);const k="meq2:"+x.id,seen=can&&!StudyBenchmark.get(c.id,s)?StudyUpgrade.evidence(x.label,answer):null;return '<li><label><input type="checkbox" data-pagekey="'+esc(k)+'" '+(s.checked?.[k]?'checked':'')+(can?'':' disabled')+'><span>'+esc(x.label)+(seen?'<span class="help"> You wrote “'+esc(seen)+'”</span>':'')+'</span><strong>'+fmtMark(x.weight)+'</strong></label>'+StudyBenchmarkView.criterion(c.id,x.id,s,x.weight,x.critical)+'</li>';}).join("")+'</ul>'+
  (StudyBenchmarkView.answer(c.id,key,s)||(ownAnswer(q)?'<h3>Model answer</h3><p>'+esc(q.answer).replace(/\n/g,"<br>")+'</p>':''))+(q.why?'<h3>Why it matters</h3><p>'+esc(q.why)+'</p>':'')+'</div>';
}
function pageMarksText(s){
 const c=eCase(s),pts=PaperEditions.pages(c.id,s)[s.page].questions.flatMap((q,i)=>StrictRubric.meqPoints(c.id,s.page+"-"+i,q));
 return '<strong>'+fmtMark(pts.reduce((n,x)=>n+StrictRubric.meqEarned(s,x,c.id),0))+' of '+fmtMark(pts.reduce((n,x)=>n+x.weight,0))+'</strong> on this page';
}
function pageMarks(){const el=document.getElementById("pageMarks");if(el)el.innerHTML=pageMarksText(sim());if(sim())refreshComponentMarks(sim(),eCase(sim()).id);}

/* ---------- Review ---------- */
const meqAnswered=r=>Object.values(r.answers||{}).some(a=>String(a).trim());
function meqStatus(r){return r.reviewed?"Saved":!meqAnswered(r)?"Nothing was written in this case, so no marks can be given.":"Tick what you wrote, then save.";}
function meqMark(r,x,answer,can){
 if(MarkingAssist.active(r.id,r))return componentMark(r,r.id,x,answer,can,true);
 const key="meq2:"+x.id,on=!!r.checked?.[key],seen=!on&&can&&!StudyBenchmark.get(r.id,r)?StudyUpgrade.evidence(x.label,answer):null;
 return '<li class="mark"><label class="mark-own"><input type="checkbox" data-reviewuid="'+r.uid+'" data-reviewkey="'+esc(key)+'" '+(on?'checked':'')+(can?'':' disabled')+'><span class="sr-only">I wrote this: '+esc(x.label)+'</span></label><div class="mark-row"><strong>'+esc(x.label)+'</strong><span class="mark-pts" data-markkey="'+esc(key)+'" data-weight="'+x.weight+'">'+markPoints(on,x.weight)+'</span></div>'+
  (seen?'<div class="mark-body"><p class="mark-quote"><span class="sr-only">You wrote: </span>“'+esc(seen)+'”</p><p class="mark-note">This may earn it. Check the meaning.</p></div>':'')+StudyBenchmarkView.criterion(r.id,x.id,r,x.weight,x.critical)+'</li>';
}
const recap=c=>fold({uid:"recap"},c.id,"Remember","",'<div class="fold-text"><ul>'+c.summary.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul><p class="review-watch">'+esc(c.pitfall)+'</p>'+refLinks(c.refs)+'</div>');
function meqReview(r){
 const c=BYID[r.id],m=StrictRubric.meqMeasure(r),pages=PaperEditions.pages(c.id,r);
 return '<div class="room review" id="room">'+reviewHeader(r,m.earned,m.total,meqStatus(r))+'<main class="review-body review-paper"><p class="review-help">'+(MarkingAssist.active(r.id,r)?componentInstructions:"Same meaning in Thai or English counts. Tap a circle only when you earned the full criterion. This attempt retains its original full-block marking.")+'</p>'+(PaperEditions.edition(r)===1&&PaperEditions.hasEarlier(r.id)?'<p class="review-help">This attempt uses the paper and marking criteria from its original release.</p>':"")+
  pages.map((p,pi)=>'<section class="review-page"><h2>Page '+(pi+1)+'</h2>'+fold(r,"page"+pi,"What the page said","",'<div class="fold-text"><p lang="th">'+esc(p.scenario).replace(/\n/g,"<br>")+'</p>'+resultTable(p.results)+'</div>')+
   p.questions.map((q,qi)=>{const key=pi+"-"+qi,answer=r.answers?.[key]||"",can=answeredQuestion(r,pi,qi);return '<div class="review-q"><div class="review-ask"><h3>'+esc(q.ask)+'</h3><div class="'+(can?'wrote':'wrote wrote-none')+'"><p>'+(can?'<span class="sr-only">You wrote: </span>'+esc(answer).replace(/\n/g,"<br>"):'You left this blank.')+'</p></div></div><div class="review-key"><div class="on-line"><ul class="marks">'+StrictRubric.meqPoints(c.id,key,q).map(x=>meqMark(r,x,answer,can)).join("")+'</ul></div>'+
    (q.answer||q.why?fold(r,"q"+key,(StudyBenchmark.answer(c.id,key,r)||ownAnswer(q))?"Exam-ready model answer":"Why it matters","",'<div class="fold-text">'+(StudyBenchmarkView.answer(c.id,key,r)||(ownAnswer(q)?'<p>'+esc(q.answer).replace(/\n/g,"<br>")+'</p>':''))+(q.why?(ownAnswer(q)?'<h3>Why</h3>':'')+'<p>'+esc(q.why)+'</p>':'')+'</div>'):'')+'</div></div>';}).join("")+'</section>').join("")+
  '<section>'+fold(r,"skill","Performance by clinical skill","",'<ul class="skills" id="reviewDomains">'+reviewDomains(r)+'</ul>')+recap(c)+'<p class="review-help">Practice marks, not an official NL3 marking scheme.</p></section></main><footer class="review-foot" id="reviewFoot">'+reviewFooter(r)+'</footer></div>';
}
// Records saved before the item-by-item marks: a simple checklist, scored by share of points ticked.
function oldReview(r){
 const c=BYID[r.id],meq=r.kind==="MEQ",qs=meq?PaperEditions.pages(c.id,r).flatMap((p,pi)=>p.questions.map((q,qi)=>({...q,key:pi+"-"+qi,said:r.answers?.[pi+"-"+qi]||""}))):[{ask:"Station checklist",points:PaperEditions.guided(c.id,0,r).points,key:"station",said:r.report||"",why:c.summary.join(" ")}],score=r.reviewed?Math.round(r.score):0;
 return '<div class="room review" id="room">'+reviewHeader(r,score,100,r.reviewed?"Saved":"Tick what you did, then save.")+'<main class="review-body review-paper"><p class="review-help">This is an older record, so it uses a shorter checklist.</p>'+
  (meq?'':fold(r,"talk","What you said","",'<ol id="reviewTalk">'+reviewTalk(r,[])+'</ol>'))+
  qs.map(q=>'<section class="review-page"><h2 class="ask">'+esc(q.ask)+'</h2>'+(q.said?'<div class="wrote"><p>'+esc(q.said).replace(/\n/g,"<br>")+'</p></div>':'')+'<div class="on-line"><ul class="marks">'+q.points.map((p,i)=>'<li class="mark"><label class="mark-own"><input type="checkbox" data-reviewuid="'+r.uid+'" data-reviewkey="'+q.key+':'+i+'" '+(r.checked?.[q.key+":"+i]?'checked':'')+'><span class="sr-only">I did this: '+esc(p)+'</span></label><div class="mark-row"><strong>'+esc(p)+'</strong></div></li>').join("")+'</ul></div>'+(q.why?'<p class="review-help">'+esc(q.why)+'</p>':'')+'</section>').join("")+
  recap(c)+'</main><footer class="review-foot" id="reviewFoot">'+reviewFooter(r)+'</footer></div>';
}
function reviewPage(r){
 if(!r||!BYID[r.id])return wrap(header("Review")+'<p class="empty">This record is not available.</p><button class="secondary" data-sim-action="done">Back</button>');
 return isStationReview(r)?stationReview(r):r.rubricVersion===2?meqReview(r):oldReview(r);
}
function updateStrictScore(r){
 if(!r)return;if(isStationReview(r))return updateStationReview(r);
 const foot=document.getElementById("reviewFoot");if(!foot)return;
 if(r.rubricVersion===2){
  const m=StrictRubric.meqMeasure(r);document.getElementById("strictMarks").innerHTML=marksText(m.earned,m.total);document.getElementById("reviewBar").style.width=m.percent+"%";
  document.getElementById("reviewDomains").innerHTML=reviewDomains(r);refreshComponentMarks(r,r.id);document.querySelectorAll("[data-markkey]").forEach(el=>{el.innerHTML=markPoints(!!r.checked?.[el.dataset.markkey],Number(el.dataset.weight));});
 }
 document.getElementById("reviewStatus").textContent=r.rubricVersion===2?meqStatus(r):"Not saved yet";foot.innerHTML=reviewFooter(r);
}
