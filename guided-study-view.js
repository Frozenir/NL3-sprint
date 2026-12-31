/* Guided study: one question at a time, answer first, then the key. It keeps its own record
   and never changes exam scores. Looks and words follow the rest of the app. */
const GuidedStudy=(()=>{
 const D=GuidedStudyData;
 const MODES=[["g","OSCE"],["m","MEQ"],["r","Recall"]];
 const ABOUT={g:"Original cases and full-station drills. Say or write your answer before opening the marking key.",m:"The same MEQ papers as in Cases, one question at a time and without a clock.",r:"Short questions with one answer. Good for a tired evening."};
 let view="library",filter="g",selected="",queue=[],cursor=0,query="",hintOpen=false;
 const fmt=n=>Number.isInteger(n)?String(n):Number(n.toFixed(2)).toString();
 const act=(name,extra="")=>'data-guided-action="'+name+'"'+(extra?" "+extra:"");
 const button=(name,text,extra="",cls="secondary")=>'<button type="button" class="'+cls+'" '+act(name,extra)+'>'+text+'</button>';
 const list=arr=>'<ul>'+arr.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>';
 const store=()=>state.guidedStudy||(state.guidedStudy=D.clean(null));
 const blank=()=>({draft:"",spoken:false,revealed:false,checked:[],reviewed:false,at:0});
 const record=key=>state.guidedStudy?.answers?.[key]||blank();
 const ensure=key=>{const s=store();s.answers[key]??=blank();s.last=key;return s.answers[key];};
 const current=()=>D.get(queue[cursor]);
 const count=keys=>keys.filter(k=>record(k).reviewed).length;
 const locked=()=>typeof sim==="function"&&!!sim()&&!sim().guided&&["running","between","ready"].includes(sim().phase);
 const topic=id=>D.byTopic.get(id)||BYID[id],ward=id=>WARD_BY[wardOf(topic(id))];
 const modeOf=id=>D.byTopic.has(id)?"g":"m";
 const story=t=>t.stem.split("\n")[0];
 const refs=arr=>arr?.length?'<details class="fold depth-sources"><summary><span>Clinical references</span><span class="fold-count">'+arr.length+'</span></summary><ul>'+arr.map(([label,url])=>'<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a></li>').join("")+'</ul><p class="help">Practice material, not an official marking key. For real patients, check Thai guidance and your hospital\'s protocol.</p></details>':"";
 const review=()=>D.reviewPlan(state.guidedStudy,StudyUpgrade.mistakes(visibleExamHistory()));
 function reviewPanel(){
  const list=review();if(!list.length)return "";
  return '<section class="box study-priorities"><h2>Review missed marks</h2><p class="help">Safety omissions first, then questions with the largest proportion of missing marks. Exam and study scores stay separate.</p><ul class="line">'+list.slice(0,6).map(x=>line("is-now",esc(x.title)+" · "+esc(x.stage),esc(x.source)+(x.safety?", safety omission":"")+", "+Math.round(100*x.missing)+"% of marks missed",act("priority",'data-key="'+esc(x.key)+'"'))).join("")+'</ul>'+(list.length>6?'<p class="help">'+(list.length-6)+' more questions remain in the queue.</p>':"")+'</section>';
 }
 const lastQuestion=()=>{const q=D.get(state.guidedStudy?.last);return q&&!locked()?q:null;};

 /* ---------- Ways in: Today, Notes and the search in Notes ---------- */
 const entry=()=>{const n=review().length;return '<div class="note-strip"><p><strong>'+(n?"Review "+plural(n,"missed question"):"Not ready to be tested?")+'</strong> '+(n?"Start with your safety omissions.":"Learn a case step by step.")+'</p><button class="secondary" data-action="nav" data-tab="study">Guided study</button></div>';};
 function card(){
  const last=lastQuestion(),done=count([...D.topics.flatMap(t=>D.keys("g",t.id)),...D.allMEQ(),...D.allRapid()]);
  return '<section class="pocket pocket-main guided-card"><div class="stitch"><h2>Guided study</h2><p>One question at a time. Answer first, then see the key. '+(done?plural(done,"question")+" done.":D.topics.length+" guided cases, your MEQ papers and "+D.allRapid().length+" quick recalls.")+'</p><button class="room-primary" data-action="nav" data-tab="study">'+(last?"Carry on":"Start")+'</button></div></section>';
 }
 function found(text){
  const hit=D.topics.filter(t=>matches(t,text));
  return hit.length?'<h2>Guided stations</h2><ul class="line">'+hit.map(t=>line("",esc(t.title),ward(t.id).en+", "+plural(t.stages.length,"step"),act("open",'data-id="'+t.id+'"'))).join("")+'</ul>':"";
 }

 /* ---------- The list ---------- */
 const matches=(t,text)=>{const s=text.trim().toLowerCase();if(!s)return true;const hay=[t.id,t.title,t.system,t.stem,NOTE_WORDS[t.id]||NOTE_WORDS[t.id.replace(/^gs-/,"")]||""].join(" ").toLowerCase();return s.split(/\s+/).every(w=>hay.includes(w));};
 function rows(){
  const pool=(filter==="m"?ACTIVE_MEQ:filter==="r"?D.topics.filter(t=>t.rapid.length):D.topics).filter(t=>matches(t,query)),unit=filter==="g"?"step":"question";
  if(!pool.length)return '<p class="empty">Nothing matches that. Try a symptom or a ward.</p>';
  return (query.trim()?'<p class="help" role="status">'+pool.length+' found</p>':'')+'<ul class="line'+(filter==="r"?'':' line-case')+'">'+pool.map(t=>{const keys=D.keys(filter,t.id),n=count(keys),all=n===keys.length;
   // Like Cases, the list tells the story and keeps the diagnosis back until the case is finished.
   return line(all?"is-done":n?"is-now":"",filter==="r"?esc(t.title):'<span lang="th">'+esc(story(t))+'</span>',ward(t.id).en+", "+(all?"done"+(filter==="r"?"":": "+esc(t.title)):n?n+" of "+plural(keys.length,unit)+" done":plural(keys.length,unit)),act(filter==="r"?"start-rapid":"open",'data-id="'+t.id+'"'));}).join("")+'</ul>';
 }
 function library(){
  const last=lastQuestion();
  return '<button class="back" data-action="nav" data-tab="library">'+BACK+'Notes</button>'+header("Guided study")+
   (last?'<div class="note-strip"><p><strong>You stopped at</strong> <span lang="th">'+esc(last.mode==="r"?"quick recall, "+last.title:story(topic(last.id)))+'</span></p>'+button("resume","Carry on")+'</div>':"")+
   reviewPanel()+'<div class="study-tools"><div class="segment" role="group" aria-label="What to study">'+MODES.map(([id,label])=>button("filter",label+', '+(id==="r"?D.allRapid().length:id==="m"?ACTIVE_MEQ.length:D.topics.length),'data-id="'+id+'" aria-pressed="'+(filter===id)+'"',"")).join("")+'</div><label class="field"><span class="sr-only">Find a case</span><input id="gsSearch" class="search" type="search" placeholder="Find a case: ไข้, cough, surgery" value="'+esc(query)+'"></label><p class="help">'+ABOUT[filter]+'</p></div>'+
   (filter==="r"?button("all-rapid","All "+D.allRapid().length+", mixed","","room-primary wide"):"")+'<div id="gsLibrary">'+rows()+'</div><p class="help">Guided study keeps its own ticks. It does not change your exam marks or your pack.</p>';
 }

 /* ---------- One case: what it asks, before any answer ---------- */
 const bandFor=(id,back,title,sub)=>'<header class="band ward-band w-'+ward(id).id+'">'+back+'<h1 tabindex="-1">'+title+'</h1><p>'+sub+'</p></header>';
 const listBack=()=>button("library",BACK+"Guided study","","back");
 function openCase(){
  const t=topic(selected);if(!t)return library();
  const m=modeOf(selected),keys=D.keys(m,selected),n=count(keys),all=n===keys.length,next=keys.find(k=>!record(k).reviewed);
  return bandFor(selected,listBack(),all?esc(t.title):m==="g"?"Guided station":"Guided MEQ",ward(selected).en+", "+(n?n+" of "+plural(keys.length,m==="g"?"step":"question")+" done":plural(keys.length,m==="g"?"step":"question")))+
   '<div class="study-cols"><div class="study-story"><p class="stem" lang="th">'+esc(t.stem).replace(/\n/g,"<br>")+'</p>'+(t.task?'<p class="newdata" lang="th"><strong>โจทย์</strong> '+esc(t.task)+'</p>':'')+
   '<div class="submitrow">'+button("start",n&&!all?"Carry on":all?"Go through it again":"Start",'data-id="'+selected+'"',"room-primary")+(m==="g"?button("learn","Read the answers",'data-id="'+selected+'"'):button("meq-note","Read the full note",'data-id="'+selected+'"'))+'</div></div>'+
   '<ul class="line w-'+ward(selected).id+'">'+keys.map(k=>{const q=D.get(k),e=record(k);return line(e.reviewed?"is-done":k===next?"is-now":"",m==="g"?esc(q.stage):esc(q.question),(m==="m"?"Page "+(q.pi+1)+", ":"")+(e.reviewed?fmt(D.earned(q,e))+" of ":"")+fmt(D.total(q))+" marks",act("choose",'data-key="'+esc(k)+'"'));}).join("")+'</ul></div>';
 }
 function learn(){
  const t=D.byTopic.get(selected);if(!t)return library();
  return bandFor(selected,button("open",BACK+"Back to the case",'data-id="'+t.id+'"',"back"),esc(t.title),ward(t.id).en+", "+plural(t.stages.length,"step"))+
   '<div class="study-cols"><div class="study-story"><section class="pocket w-'+ward(t.id).id+'"><div class="stitch"><h2>Know this</h2>'+list(t.key)+'</div></section><p class="stem" lang="th">'+esc(t.stem)+'</p><p class="newdata" lang="th"><strong>โจทย์</strong> '+esc(t.task)+'</p>'+button("start","Try it yourself",'data-id="'+t.id+'"',"room-primary")+(BYID[t.id.slice(3)]?'<button class="secondary" data-action="note" data-id="'+t.id.slice(3)+'">Open complete station note</button>':"")+'</div><div>'+
   t.stages.map((s,i)=>'<details class="fold" '+(i===0?"open":"")+'><summary><span>'+esc(s.stage)+'</span><span class="fold-count">'+fmt(D.total(s))+' marks</span></summary><div class="fold-text"><p class="newdata" lang="th">'+esc(s.context)+'</p><p class="study-ask">'+esc(s.question)+'</p>'+key({...s,mode:"g",refs:[]},null)+'</div></details>').join("")+refs(t.refs)+'</div></div>';
 }

 /* ---------- One question ---------- */
 const why=p=>/\. (State this independently in the context of the question|Full credit requires the applicable components below)\.$/.test(p.why)?"":p.why;
 const miss=p=>/^(An unrelated or overly broad answer|Only one part of the compound response)/.test(p.insufficient||"")||p.insufficient===p.safety?"":p.insufficient;
 function point(q,p,i,e){
  const more=[why(p)&&q.mode==="m"?'<p><strong>Credit:</strong> '+esc(why(p))+'</p>':"",miss(p)?'<p class="depth-insufficient"><strong>Insufficient:</strong> '+esc(miss(p))+'</p>':"",p.safety?'<p class="depth-safety"><strong>No mark if:</strong> '+esc(p.safety)+'</p>':""].join("");
  const text='<span class="study-point"><strong>'+esc(p.answer)+'</strong>'+(p.critical?' <span class="step-tag">Safety step</span>':"")+(q.mode!=="m"&&p.why?'<span class="help">'+esc(p.why)+'</span>':"")+'</span><span class="study-mark">'+fmt(p.marks)+'</span>';
  return '<li>'+(e?'<label><input type="checkbox" data-gs-check="'+i+'" '+(e.checked.includes(i)?"checked":"")+'>'+text+'</label>':'<div class="study-row">'+text+'</div>')+(more?'<details class="fold depth-tip"><summary><span>What earns this mark</span><span class="fold-count"></span></summary><div class="depth-criterion">'+more+'</div></details>':"")+'</li>';
 }
 // The key: with ticks after an answer, without them when reading.
 function key(q,e){
  return (e?'<div class="pack-row"><h2>Tick what you had</h2><strong id="gsScore" role="status">'+fmt(D.earned(q,e))+' / '+fmt(D.total(q))+' marks</strong></div><p class="help">The same meaning in Thai or English counts.</p>':"")+
   '<ul class="ticks study-points">'+q.points.map((p,i)=>point(q,p,i,e)).join("")+'</ul>'+
   (q.modelThai?'<div class="depth-answer"><h3>Example Thai explanation</h3><p lang="th">'+esc(q.modelThai)+'</p></div>':"")+(q.worked?.length?'<div class="depth-answer"><h3>Exam-ready answer</h3>'+StudyBenchmarkView.answers(q.worked)+'</div>':"")+
   (q.alternative?'<p class="newdata"><strong>Also accepted.</strong> '+esc(q.alternative)+'</p>':"")+
   (q.mode==="r"?"":'<p class="'+(q.mode==="m"?"newdata":"pitfall")+'"><strong>'+(q.mode==="m"?"Why.":"Watch out.")+'</strong> '+esc(q.trap)+'</p>')+refs(q.refs);
 }
 function results(q,revealed){
  const pic=q.mode==="m"?q.id+":"+q.pi:null;
  if(!pic||!picturesOn()||!ResultPictures.MAP[pic])return resultTable(q.results);
  // The picture stands in for its report until the answer is open, as in the exam.
  return ResultPictures.card(pic,revealed?q.results?.[0]?.[1]||"":"")+resultTable(q.results?.slice(1)||[]);
 }
 function practice(){
  const q=current();if(!q)return library();
  const e=record(q.key),ready=e.revealed,last=cursor+1===queue.length,mixed=q.mode==="r"&&!selected;
  const place=q.mode==="r"?"Recall "+(cursor+1)+" of "+queue.length:esc(q.stage);
  const facts=(q.stem?'<p class="stem" lang="th">'+esc(q.stem)+'</p><p class="newdata" lang="th"><strong>โจทย์</strong> '+esc(q.task)+'</p>':"")+
   (q.earlier?.length?'<details class="fold"><summary><span>Earlier in this case</span><span class="fold-count">'+plural(q.earlier.length,"page")+'</span></summary><div class="fold-text">'+q.earlier.map((p,i)=>'<h3>Page '+(i+1)+'</h3><p class="stem" lang="th">'+esc(p.context).replace(/\n/g,"<br>")+'</p>'+resultTable(p.results)).join("")+'</div></details>':"")+
   (q.context?'<p class="'+(q.mode==="m"?"stem":"newdata")+'" lang="th">'+esc(q.context).replace(/\n/g,"<br>")+'</p>':"")+results(q,ready);
  return '<header class="band paper-band"><div class="band-top">'+button("close",BACK+(mixed?"Guided study":"Back to the case"),"","back")+'<p><strong>'+place+'</strong></p></div>'+(queue.length>1&&queue.length<=10?pageStops(queue.length,cursor,"Question"):queue.length>1?'<div class="bar study-bar" aria-hidden="true"><i style="width:'+100*(cursor+1)/queue.length+'%"></i></div>':"")+'</header>'+
   '<div class="paper'+(facts?'':' paper-single')+'"><h1 class="sr-only" tabindex="-1">Guided study, '+place+'</h1>'+(facts?'<div class="paper-case">'+facts+'</div>':"")+'<div class="paper-work"><h2 class="ask" id="gsAsk">'+esc(q.question)+'</h2>'+
   (ready?'<p class="wrote'+(e.draft.trim()?'':' wrote-none')+'"><span class="sr-only">Your answer: </span>'+esc(e.draft.trim()||"You said it aloud.").replace(/\n/g,"<br>")+'</p><section id="gsAnswer">'+key(q,e)+'</section>':
    '<textarea class="examanswer" id="gsDraft" aria-labelledby="gsAsk" maxlength="10000" placeholder="เขียนคำตอบ หรือพูดออกเสียง">'+esc(e.draft)+'</textarea>'+(hintOpen?'<p class="newdata"><strong>Hint.</strong> '+esc(q.hint)+'</p>':"")+
    '<div class="study-actions">'+button("reveal","Check my answer","","room-primary")+button("spoken","I said it aloud")+button("hint",hintOpen?"Hide the hint":"Hint",'aria-expanded="'+hintOpen+'"')+'</div>')+
   '<div class="study-foot">'+(cursor?button("prev","Previous"):"")+(ready?button("retry","Try again")+button("save-next",last?"Finish":"Next","","room-primary"):last?"":button("skip","Skip"))+'</div></div></div>';
 }
 function finish(){
  const seen=queue.filter(k=>record(k).reviewed),points=seen.reduce((n,k)=>n+D.earned(D.get(k),record(k)),0),total=seen.reduce((n,k)=>n+D.total(D.get(k)),0),t=selected&&topic(selected);
  const misses=k=>{const q=D.get(k),e=record(k);return e.reviewed?q.points.filter((p,j)=>!e.checked.includes(j)):[];};
  return '<header class="band pack-band study-done">'+listBack()+'<h1 tabindex="-1">'+(t?esc(t.title):"Quick recall")+'</h1><p>'+(seen.length===queue.length?"All "+plural(queue.length,"question")+" done":seen.length+" of "+plural(queue.length,"question")+" done")+'. You ticked '+fmt(points)+' of '+fmt(total)+' marks.</p></header>'+
   '<section class="study-review"><h2>What to go over</h2><ul class="line">'+queue.map((k,i)=>{const q=D.get(k),e=record(k),m=misses(k);return line(!e.reviewed?"":m.length?"is-now":"is-done",esc(q.mode==="g"?q.stage:q.question),!e.reviewed?"Not done yet":m.length?"Missed: "+m.slice(0,2).map(p=>esc(p.answer)).join("; ")+(m.length>2?"; and "+(m.length-2)+" more":""):"All of it",act("revisit",'data-index="'+i+'"'));}).join("")+'</ul>'+
   '<div class="submitrow">'+button("library","Pick another case","","room-primary")+(t&&modeOf(selected)==="g"?button("learn","Read the answers",'data-id="'+selected+'"'):t?button("meq-note","Read the full note",'data-id="'+selected+'"'):"")+'</div></section>';
 }
 function page(){
  if(locked())return header("Guided study")+'<div class="note-strip"><p>Study answers are locked while a timed exam is open.</p><button class="secondary" data-sim-action="resume">Return to exam</button></div>';
  return '<div class="guided-study study-'+view+'">'+(view==="case"?openCase():view==="learn"?learn():view==="practice"?practice():view==="finish"?finish():library())+'</div>';
 }

 /* ---------- Moving about ---------- */
 const top=()=>{window.scrollTo(0,0);document.querySelector(".guided-study h1")?.focus?.({preventScroll:true});};
 function show(next){view=next;hintOpen=false;if(tab!=="study"){tab="study";save();}render();top();}
 function move(next){cursor=Math.max(0,Math.min(next,queue.length-1));const q=current();if(q){store().last=q.key;save();}show("practice");}
 function start(keys,at=""){if(!keys.length)return;queue=keys.slice();const i=at?keys.indexOf(at):keys.findIndex(k=>!record(k).reviewed);move(i>=0?i:0);}
 // Where you are, for the phone's Back button and for a reload.
 const place=()=>({view,filter,selected,key:view==="practice"?queue[cursor]:"",mixed:!selected&&queue.length>0,single:queue.length===1});
 const home=()=>{view="library";query="";hintOpen=false;};
 function restore(p){
  if(!p)return home();
  filter=MODES.some(m=>m[0]===p.filter)?p.filter:"g";selected=topic(p.selected)?p.selected:"";hintOpen=false;view=["case","learn"].includes(p.view)&&selected?p.view:"library";
  const q=p.view==="practice"&&D.get(p.key);
  if(q){queue=p.single?[p.key]:selected?D.keys(q.mode,q.id):D.allRapid();cursor=Math.max(0,queue.indexOf(p.key));view="practice";}
 }
 function dispatch(a,el){
  if(locked()||tab!=="study"&&a!=="open")return;
  const k=el.dataset.key,id=el.dataset.id,q=current();
  if(a==="library")return show("library");
  if(a==="filter"&&MODES.some(m=>m[0]===id)){filter=id;query="";return render();}
  if(a==="open"&&topic(id)){selected=id;return show("case");}
  if(a==="learn"&&D.byTopic.has(id)){selected=id;return show("learn");}
  if(a==="meq-note"&&BYID[id])return openNote(id);
  if(a==="start"&&topic(id)){selected=id;return start(D.keys(modeOf(id),id));}
  if(a==="start-rapid"&&D.byTopic.has(id)){selected="";return start(D.keys("r",id));}
  if(a==="all-rapid"){selected="";return start(D.allRapid());}
  if((a==="choose"||a==="priority")&&D.get(k)){const q=D.get(k);selected=q.mode==="r"?"":q.id;filter=q.mode;return start(a==="priority"?[k]:D.keys(q.mode,q.id),k);}
  if(a==="resume"){const last=D.get(state.guidedStudy?.last);if(!last)return;selected=last.mode==="r"?"":last.id;filter=last.mode;return start(D.keys(last.mode,last.id),last.key);}
  if(a==="close")return show(selected?"case":"library");
  if(a==="revisit")return move(Number(el.dataset.index)||0);
  if(view!=="practice"||!q)return;
  if(a==="prev")return move(cursor-1);
  if(a==="skip")return move(cursor+1);
  if(a==="hint"){hintOpen=!hintOpen;return render();}
  if(a==="reveal"||a==="spoken"){
   const text=document.getElementById("gsDraft")?.value??record(q.key).draft;
   if(a==="reveal"&&!text.trim())return notify("Write an answer first, or tap “I said it aloud”.");
   const e=ensure(q.key);e.draft=text.slice(0,10000);e.spoken=a==="spoken";e.revealed=true;e.checked=[];e.reviewed=false;e.at=Date.now();hintOpen=false;save();render();
   requestAnimationFrame(()=>document.getElementById("gsAnswer")?.scrollIntoView({block:"start",behavior:"smooth"}));return;
  }
  if(a==="retry"){if(!confirm("Clear your answer and ticks for this question?"))return;delete store().answers[q.key];save();hintOpen=false;return render();}
  if(a==="save-next"&&record(q.key).revealed){ensure(q.key).reviewed=true;save();if(cursor+1===queue.length)show("finish");else move(cursor+1);}
 }
 document.addEventListener("click",e=>{const el=e.target.closest?.("[data-guided-action]");if(el)dispatch(el.dataset.guidedAction,el);});
 document.addEventListener("input",e=>{
  if(tab!=="study"||locked())return;
  if(e.target.id==="gsSearch"){query=e.target.value;const box=document.getElementById("gsLibrary");if(box)box.innerHTML=rows();}
  if(e.target.id==="gsDraft"&&view==="practice"&&current()&&!record(current().key).revealed){ensure(current().key).draft=e.target.value.slice(0,10000);save();}
 });
 document.addEventListener("change",e=>{
  const q=current();if(tab!=="study"||locked()||view!=="practice"||!q||!record(q.key).revealed||e.target.dataset?.gsCheck===undefined)return;
  const i=Number(e.target.dataset.gsCheck);if(!Number.isInteger(i)||i<0||i>=q.points.length)return;
  const r=ensure(q.key);r.checked=e.target.checked?[...new Set([...r.checked,i])]:r.checked.filter(x=>x!==i);save();
  const score=document.getElementById("gsScore");if(score)score.textContent=fmt(D.earned(q,r))+" / "+fmt(D.total(q))+" marks";
 });
 return {page,entry,card,found,dispatch,record,locked,home,place,restore};
})();
