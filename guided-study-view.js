/* Study-only workflow. No AI or timed exam score writes. */
const GuidedStudy=(()=>{
 const D=GuidedStudyData;
 let view="library",filter="g",selected="",queue=[],cursor=0,query="",meqPage=0,hintOpen=false;
 const escText=x=>esc(x??"");
 const fmt=n=>Number.isInteger(n)?String(n):Number(n.toFixed(2)).toString();
 const act=(name,extra="")=>'data-guided-action="'+name+'" '+extra;
 const button=(name,text,extra="",cls="secondary")=>'<button type="button" class="'+cls+'" '+act(name,extra)+'>'+escText(text)+'</button>';
 const list=arr=>'<ul class="gs-bullets">'+arr.map(x=>'<li>'+escText(x)+'</li>').join("")+'</ul>';
 const store=()=>state.guidedStudy||(state.guidedStudy=D.clean(null));
 const record=key=>state.guidedStudy?.answers?.[key]||{draft:"",spoken:false,revealed:false,checked:[],reviewed:false,at:0};
 const ensure=key=>{const s=store();s.answers[key]??={draft:"",spoken:false,revealed:false,checked:[],reviewed:false,at:0};s.last=key;return s.answers[key];};
 const current=()=>D.get(queue[cursor]);
 const count=keys=>keys.reduce((n,k)=>n+(record(k).reviewed?1:0),0);
 const locked=()=>typeof sim==="function"&&!!sim()&&!sim().guided&&["running","between","ready"].includes(sim().phase);
 const references=refs=>refs?.length?'<details class="gs-refs"><summary>Clinical references</summary><ul>'+refs.map(([label,url])=>'<li><a href="'+escText(url)+'" target="_blank" rel="noopener noreferrer">'+escText(label)+'</a></li>').join("")+'</ul><p>Educational practice only. Confirm Thai and hospital protocols where treatment varies.</p></details>':"";
 const note='<p class="gs-note">Self-marked educational practice, separate from your exam results. Answers are original practice rubrics, not official examiner keys. Clinical equivalence in Thai or English is accepted; tick only what you actually said or wrote.</p>';
 function entry(){
  const n=D.topics.length,rapid=D.allRapid().length;
  return '<section class="gs-entry"><div><h2>Guided study</h2><p>'+n+' new OSCE cases · '+rapid+' rapid-recall drills · guided MEQ questions</p></div><button class="primary" data-action="nav" data-tab="study">Start studying</button></section>';
 }
 function libraryCards(){
  const s=query.trim().toLowerCase();
  if(filter==="m"){
   const matches=ACTIVE_MEQ.filter(c=>!s||[c.title,c.system,c.id,c.stem].join(" ").toLowerCase().includes(s)),max=Math.max(1,Math.ceil(matches.length/9));meqPage=Math.min(meqPage,max-1);
   return '<p class="gs-resultcount" role="status">'+matches.length+' MEQ cases</p><div class="gs-grid">'+matches.slice(meqPage*9,(meqPage+1)*9).map(c=>{
    const keys=D.keys("m",c.id);return '<article class="gs-card"><span class="gs-meta">'+escText(c.system)+' · '+keys.length+' questions</span><h3>'+escText(c.title)+'</h3><p>'+count(keys)+' / '+keys.length+' reviewed</p>'+button("open-meq","Choose questions",'data-id="'+c.id+'"')+'</article>';
   }).join("")+'</div>'+(matches.length?'<div class="gs-pager">'+button("prev-page","Previous",meqPage?"":'disabled aria-disabled="true"')+'<span>'+(meqPage+1)+' / '+max+'</span>'+button("next-page","Next",meqPage+1<max?"":'disabled aria-disabled="true"')+'</div>':'<p>No matching case.</p>');
  }
  const rows=D.topics.filter(t=>!s||[t.title,t.system,t.stem].join(" ").toLowerCase().includes(s));
  return '<p class="gs-resultcount" role="status">'+rows.length+' topics</p><div class="gs-grid">'+rows.map(t=>{
   const keys=D.keys(filter,t.id),n=count(keys);
   return '<article class="gs-card"><span class="gs-meta">'+escText(t.system)+' · '+escText(t.priority)+'</span><h3>'+escText(t.title)+'</h3><p>'+n+' / '+keys.length+' '+(filter==="r"?"recalls":"guided stages")+' reviewed</p><div class="gs-progress" aria-label="'+n+' of '+keys.length+' reviewed"><i style="width:'+(100*n/keys.length)+'%"></i></div><div class="gs-actions">'+(filter==="g"?button("learn","Learn",'data-id="'+t.id+'"')+button("start-topic",n?"Continue practice":"Practice",'data-id="'+t.id+'"',"primary"):button("start-rapid","Recall",'data-id="'+t.id+'"',"primary"))+'</div></article>';
  }).join("")+'</div>'+(rows.length?"":"<p>No matching topic.</p>");
 }
 function library(){
  const gs=state.guidedStudy,last=D.get(gs?.last);
  return header("Guided study","Study a question at a time. Answer before revealing the key.")+
  '<div class="gs-overview"><div><strong>'+D.topics.length+'</strong><span>New OSCE study cases</span></div><div><strong>'+D.allMEQ().length+'</strong><span>Existing MEQ questions</span></div><div><strong>'+D.allRapid().length+'</strong><span>Rapid recalls</span></div></div>'+
  (last?'<div class="gs-resume"><span>Last studied: <strong>'+escText(last.title)+'</strong> · '+escText(last.stage)+'</span>'+button("resume","Resume question")+'</div>':"")+
  '<div class="gs-filters" role="group" aria-label="Study format">'+[["g","Guided OSCE"],["m","MEQ questions"],["r","Rapid recall"]].map(([id,label])=>button("filter",label,'data-id="'+id+'" aria-pressed="'+(filter===id)+'"',"gs-filter")).join("")+'</div>'+
  '<div class="gs-searchrow"><label class="field"><span class="sr-only">Search study topics</span><input id="gsSearch" class="search" type="search" placeholder="Search topic, ward or symptom" value="'+escText(query)+'"></label>'+(filter==="r"?button("all-rapid","Mixed recall",'',"primary"):"")+'</div><div id="gsLibrary">'+libraryCards()+'</div>'+note;
 }
 function topBack(){return button("library","← Study topics","","gs-back");}
 function marks(q,entry,learn=false){
  const awarded=D.earned(q,entry);
  return '<section class="gs-answer" id="gsAnswer"><div class="gs-answerhead"><h2>Exam-ready answer</h2>'+(learn?"":'<strong id="gsScore" role="status">'+fmt(awarded)+' / '+fmt(D.total(q))+' marks</strong>')+'</div>'+
   (q.worked?.length?'<div class="gs-worked"><h3>Model response</h3>'+list(q.worked)+'</div>':"")+
   '<div class="gs-markhead"><h3>'+ (q.mode==="r"?"Key recall":"Mark scheme & reasoning")+'</h3>'+(learn?"":"<span>Tick only earned points</span>")+'</div><ol class="gs-points">'+q.points.map((p,i)=>
    '<li><div class="gs-pointline">'+(learn?"":'<label class="gs-check"><input type="checkbox" data-gs-check="'+i+'" '+(entry.checked.includes(i)?"checked":"")+' aria-label="Award criterion '+(i+1)+'"><span></span></label>')+'<div><strong>'+escText(p.answer)+'</strong>'+(p.critical?'<span class="gs-safety">Safety-critical</span>':"")+'</div><span class="gs-weight">'+fmt(p.marks)+' pt</span></div><p class="gs-reason">'+escText(p.why)+'</p>'+(p.insufficient?'<p class="gs-insufficient">Insufficient: '+escText(p.insufficient)+'</p>':"")+(p.safety?'<p class="gs-insufficient">Safety: '+escText(p.safety)+'</p>':"")+'</li>').join("")+'</ol>'+
   (q.alternative?'<p class="gs-alternative"><strong>Acceptable alternative:</strong> '+escText(q.alternative)+'</p>':"")+
   '<aside class="gs-pitfall"><strong>'+(q.mode==="m"?"Explanation / common mistakes":"Common mistake")+'</strong><p>'+escText(q.trap)+'</p></aside>'+references(q.refs)+'</section>';
 }
 function learn(){
  const t=D.byTopic.get(selected);if(!t)return library();
  return topBack()+header(t.title,t.system+" · Exam-focused note",button("start-topic","Start guided practice",'data-id="'+t.id+'"',"primary"))+
   '<section class="gs-stem"><h2>Station task</h2><p lang="th">'+escText(t.stem)+'</p><p>'+escText(t.task)+'</p></section>'+
   '<section class="gs-learnkey"><h2>High-yield clinical summary</h2>'+list(t.key)+'</section>'+
   '<h2>Walkthrough & model answers</h2><p class="gs-hinttext">Read the linked reasoning and the exact credit criteria for each part of the encounter.</p>'+
   t.stages.map((s,i)=>'<details class="gs-learnstage" '+(i===0?"open":"")+'><summary><span>'+escText(s.stage)+'</span><span>'+fmt(D.total(s))+' marks</span></summary><div class="gs-learnbody"><p class="gs-context">'+escText(s.context)+'</p><h3>'+escText(s.question)+'</h3>'+marks({...s,mode:"g",refs:[]},null,true)+'</div></details>').join("")+references(t.refs)+note;
 }
 function meqSelect(){
  const c=BYID[selected],keys=D.keys("m",selected);if(!c||!keys.length)return library();
  const t=StudyBenchmark.topics[c.id];
  return topBack()+header(c.title,c.system+" · Existing MEQ guided questions",button("start-meq","Start / continue",'data-id="'+c.id+'"',"primary"))+
   '<p class="gs-hinttext">Practice individual questions without running a timed paper. The original stage’s case context and results are included; later pages are not shown.</p>'+
   '<div class="gs-questionlist">'+keys.map((k,i)=>{const q=D.get(k),e=record(k);return button("choose-meq",(i+1)+". "+q.stage+" — "+q.question+' · '+fmt(D.total(q))+' marks · '+(e.reviewed?"Reviewed":"Not reviewed"),'data-key="'+escText(k)+'"',"gs-questionrow");}).join("")+'</div>'+
   '<p>'+button("meq-note","Open comprehensive case notes",'data-id="'+c.id+'"')+'</p>'+references(t?.refs)+note;
 }
 function results(arr){
  return arr?.length?'<div class="gs-tablewrap"><table class="gs-results"><thead><tr><th>Investigation</th><th>Result</th><th>Reference</th></tr></thead><tbody>'+arr.map(([test,value,ref])=>'<tr><th scope="row">'+escText(test)+'</th><td>'+escText(value)+'</td><td>'+escText(ref||"—")+'</td></tr>').join("")+'</tbody></table></div>':"";
 }
 function currentResults(q,revealed){
  const key=q.mode==="m"?q.id+":"+q.pi:null;
  if(!key||!picturesOn()||!ResultPictures.MAP[key])return results(q.results);
  // Respect the original exam picture mapping. Don't reveal the written
  // interpretation of the depicted image before the learner answers.
  const report=revealed?q.results?.[0]?.[1]||"":"";
  return ResultPictures.card(key,report)+results(q.results?.slice(1)||[]);
 }
 function practice(){
  const q=current();if(!q)return library();const e=record(q.key),n=count(queue),ready=e.revealed;
  return button("back-practice","← Back to study","","gs-back")+header(q.title,q.mode==="m"?"MEQ · question practice":q.mode==="r"?"Rapid recall":"OSCE · guided practice")+
   '<div class="gs-practiceprogress"><span>'+escText(q.stage)+' · '+(cursor+1)+' / '+queue.length+'</span><span>'+n+' reviewed</span><div class="gs-progress"><i style="width:'+(100*n/queue.length)+'%"></i></div></div>'+
   (q.stem?'<details class="gs-stem" '+(cursor===0?"open":"")+'><summary>Station scenario & task</summary><p lang="th">'+escText(q.stem)+'</p><p>'+escText(q.task)+'</p></details>':"")+
   (q.earlier?.length?'<details class="gs-stem"><summary>Earlier case information</summary>'+q.earlier.map((p,i)=>'<h3>Page '+(i+1)+'</h3><p class="gs-context">'+escText(p.context)+'</p>'+results(p.results)).join("")+'</details>':"")+
   '<section class="gs-question"><span class="gs-meta">'+fmt(D.total(q))+' practice marks</span>'+(q.context?'<div class="gs-context">'+escText(q.context)+'</div>':"")+currentResults(q,ready)+'<h2>'+escText(q.question)+'</h2>'+
   (ready?'<div class="gs-submitted"><strong>Your response</strong><p>'+escText(e.draft||"Answered aloud (self-assessed).")+'</p></div>':
    '<label class="gs-label" for="gsDraft">Your answer (Thai or English)</label><textarea id="gsDraft" rows="5" maxlength="10000" placeholder="Write your answer, or answer aloud.">'+escText(e.draft)+'</textarea><div class="gs-actions">'+button("hint",hintOpen?"Hide hint":"Get a hint",'aria-expanded="'+hintOpen+'"')+button("reveal","Check my answer",'',"primary")+button("spoken","I answered aloud")+'</div>'+(hintOpen?'<p class="gs-hint">'+escText(q.hint)+'</p>':""))+'</section>'+
   (ready?marks(q,e):"")+
   '<div class="gs-footer">'+button("prev","Previous",cursor===0?'disabled aria-disabled="true"':"")+(ready?button("save-next",cursor+1===queue.length?"Save & finish":"Save & next",'',"primary")+button("retry","Try again"):(cursor+1<queue.length?button("skip","Skip for now"):""))+'</div>'+note;
 }
 function finish(){
  const reviews=queue.filter(k=>record(k).reviewed),points=reviews.reduce((n,k)=>n+D.earned(D.get(k),record(k)),0),total=reviews.reduce((n,k)=>n+D.total(D.get(k)),0);
  return topBack()+header("Study review","Review points you missed before repeating the case.")+
  '<div class="gs-overview"><div><strong>'+reviews.length+' / '+queue.length+'</strong><span>Questions reviewed</span></div><div><strong>'+fmt(points)+' / '+fmt(total)+'</strong><span>Self-awarded marks</span></div></div>'+
  '<div class="gs-questionlist">'+queue.map((k,i)=>{const q=D.get(k),e=record(k),missed=q.points.filter((p,j)=>!e.checked?.includes(j));return '<details class="gs-learnstage"><summary><span>'+escText(q.stage)+'</span><span>'+(e.reviewed?fmt(D.earned(q,e))+' / '+fmt(D.total(q)):"Not reviewed")+'</span></summary><div class="gs-learnbody"><h3>'+escText(q.question)+'</h3>'+(e.reviewed?(missed.length?'<p>Missed or not credited:</p>'+list(missed.map(p=>p.answer)):'<p>All points self-credited.</p>'):'<p>Complete the question to reveal its answers.</p>')+button("revisit","Review question",'data-index="'+i+'"')+'</div></details>';}).join("")+'</div>'+button("library","Back to study topics",'',"primary")+note;
 }
 function page(){
  if(locked())return header("Guided study","Finish the active timed exam before revealing study answers.")+'<p class="gs-note">Study answers are locked while the timed simulation is in progress.</p><button class="primary" data-sim-action="resume">Return to exam</button>';
  return '<div class="guided-study">'+(view==="learn"?learn():view==="meq-select"?meqSelect():view==="practice"?practice():view==="finish"?finish():library())+'</div>';
 }
 function move(next){cursor=Math.max(0,Math.min(next,queue.length-1));hintOpen=false;view="practice";const q=current();if(q){store().last=q.key;save();}render();window.scrollTo(0,0);}
 function start(keys,key=""){
  if(!keys.length)return;
  queue=keys.slice();const i=key?keys.indexOf(key):keys.findIndex(k=>!record(k).reviewed);move(i>=0?i:0);
 }
 function show(next){view=next;hintOpen=false;render();window.scrollTo(0,0);}
 function dispatch(a,el){
  if(tab!=="study"||locked())return;
  const key=el.dataset.key,id=el.dataset.id,q=current();
  if(a==="library"){show("library");return;}
  if(a==="filter"&&["g","m","r"].includes(id)){filter=id;query="";meqPage=0;show("library");return;}
  if(a==="prev-page"||a==="next-page"){meqPage=Math.max(0,meqPage+(a==="next-page"?1:-1));render();return;}
  if(a==="learn"&&D.byTopic.has(id)){selected=id;show("learn");return;}
  if(a==="open-meq"&&D.keys("m",id).length){selected=id;show("meq-select");return;}
  if(a==="meq-note"&&BYID[id]){openNote(id);return;}
  if(a==="start-topic"){selected=id;start(D.keys("g",id));return;}
  if(a==="start-rapid"){selected=id;start(D.keys("r",id));return;}
  if(a==="all-rapid"){selected="";start(D.allRapid());return;}
  if(a==="start-meq"){selected=id;start(D.keys("m",id));return;}
  if(a==="choose-meq"&&D.get(key)?.mode==="m"){selected=D.get(key).id;start(D.keys("m",selected),key);return;}
  if(a==="resume"){
   const last=D.get(state.guidedStudy?.last);if(last){selected=last.id;start(D.keys(last.mode,last.id),last.key);}return;
  }
  if(a==="back-practice"){show(q?.mode==="m"?"meq-select":"library");return;}
  if(a==="revisit"){move(Number(el.dataset.index)||0);return;}
  if(view!=="practice"||!q)return;
  if(a==="prev"){move(cursor-1);return;}
  if(a==="skip"){move(cursor+1);return;}
  if(a==="hint"){hintOpen=!hintOpen;render();return;}
  if(a==="reveal"||a==="spoken"){
   const candidate=document.getElementById("gsDraft")?.value??record(q.key).draft;
   if(a==="reveal"&&!candidate.trim()){notify("Write an answer, or select I answered aloud.");return;}
   const e=ensure(q.key);e.draft=candidate.slice(0,10000);e.spoken=a==="spoken";e.revealed=true;e.checked=[];e.reviewed=false;e.at=Date.now();hintOpen=false;save();render();
   requestAnimationFrame(()=>document.getElementById("gsAnswer")?.scrollIntoView({block:"start",behavior:"smooth"}));return;
  }
  if(a==="retry"){
   if(!confirm("Clear this question's answer and self-marks for a fresh attempt?"))return;
   delete store().answers[q.key];save();hintOpen=false;render();return;
  }
  if(a==="save-next"&&record(q.key).revealed){
   ensure(q.key).reviewed=true;save();if(cursor+1===queue.length)show("finish");else move(cursor+1);
  }
 }
 document.addEventListener("click",e=>{const el=e.target.closest?.("[data-guided-action]");if(el)dispatch(el.dataset.guidedAction,el);});
 document.addEventListener("input",e=>{
  if(tab!=="study"||locked())return;
  if(e.target.id==="gsSearch"){query=e.target.value;meqPage=0;const box=document.getElementById("gsLibrary");if(box)box.innerHTML=libraryCards();}
  if(e.target.id==="gsDraft"&&view==="practice"&&current()&&!record(current().key).revealed){ensure(current().key).draft=e.target.value.slice(0,10000);save();}
 });
 document.addEventListener("change",e=>{
  const q=current();if(tab!=="study"||locked()||view!=="practice"||!q||!record(q.key).revealed||e.target.dataset?.gsCheck===undefined)return;
  const i=Number(e.target.dataset.gsCheck);if(!Number.isInteger(i)||i<0||i>=q.points.length)return;
  const r=ensure(q.key);r.checked=e.target.checked?[...new Set([...r.checked,i])]:r.checked.filter(x=>x!==i);save();
  const score=document.getElementById("gsScore");if(score)score.textContent=fmt(D.earned(q,r))+" / "+fmt(D.total(q))+" marks";
 });
 return {page,entry,dispatch,record,locked};
})();
