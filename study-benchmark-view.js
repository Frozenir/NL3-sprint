/* Read-only study library and post-attempt rubric explanations. */
const StudyBenchmarkView=(()=>{
 let mode="quick",libraryKind="",libraryPage=0;
 const PAGE_SIZE=9;
 const modes=[["quick","Quick review"],["clinical","Full note"],["walkthrough","Marks"]];
 const bullets=arr=>'<ul class="depth-bullets">'+arr.map(text=>'<li>'+esc(text)+'</li>').join("")+'</ul>';
 // A short lead such as "Treat:" is set in bold so the list can be scanned.
 const quickList=arr=>'<ul class="depth-bullets depth-quick">'+arr.map(text=>{const m=/^([^:.;(]{2,60}): (.+)$/s.exec(text);return '<li>'+(m?'<strong>'+esc(m[1])+'.</strong> '+esc(m[2][0].toUpperCase()+m[2].slice(1)):esc(text))+'</li>';}).join("")+'</ul>';
 const references=t=>'<details class="fold depth-sources"><summary><span>Clinical references</span><span class="fold-count"></span></summary><ul>'+t.refs.map(([label,url])=>'<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a></li>').join("")+'</ul><p class="help">Original educational synthesis. Verify current Thai guidance and local protocols for clinical care.</p></details>';
 function libraryResults(){
  const priority=["o32","o27","o30","o33","o24","o01","o17","o20","o23","o26","o03","o31","o22"];
  const topics=Object.entries(StudyBenchmark.topics).filter(([id,t])=>{
   const c=BYID[id],w=WARD_BY[wardOf(c)];
   return (!libraryKind||c.kind===libraryKind)&&(!noteWard||w.id===noteWard)&&noteFinds(id,[id,c.title,c.system,w.en,w.th,t.title,t.subtitle,...t.quick].join(" "),noteSearch);
  }).sort(([a],[b])=>(priority.includes(a)?priority.indexOf(a):999)-(priority.includes(b)?priority.indexOf(b):999)||a.localeCompare(b));
  const pages=Math.max(1,Math.ceil(topics.length/PAGE_SIZE));libraryPage=Math.max(0,Math.min(libraryPage,pages-1));
  if(!topics.length)return '<p class="help" role="status">0 matching study topics</p><p class="empty">No study note matches that. Try another word or ward.</p>';
  return '<p class="help" role="status">'+topics.length+' matching study '+(topics.length===1?'topic':'topics')+'</p><ul class="note-rows depth-rows">'+topics.slice(libraryPage*PAGE_SIZE,(libraryPage+1)*PAGE_SIZE).map(([id,t])=>{const w=WARD_BY[wardOf(BYID[id])];return '<li class="w-'+w.id+'"><button data-action="note" data-id="'+id+'"><span class="swatch" aria-hidden="true"></span><span class="line-text"><strong>'+esc(t.title)+'</strong><span>'+w.en+', '+BYID[id].kind+'</span></span><span class="chev">'+NEXT+'</span></button></li>';}).join("")+'</ul>'+
   (pages>1?'<div class="depth-pages"><button class="secondary" data-action="depth-library-page" data-page="-1" '+(libraryPage===0?'disabled':'')+'>Previous</button><span>Page '+(libraryPage+1)+' of '+pages+'</span><button class="secondary" data-action="depth-library-page" data-page="1" '+(libraryPage+1>=pages?'disabled':'')+'>Next</button></div>':'');
 }
 // Search and ward are the ones at the top of Notes, so one box covers both lists.
 function library(){
  return '<section class="depth-library"><h2>Study library</h2><p class="help">Full notes you can read before you try a case. They give away the answers.</p><div class="segment depth-kind" role="group" aria-label="Study format">'+[["","All"],["OSCE","OSCE"],["MEQ","MEQ"]].map(([k,t])=>'<button data-action="depth-library-kind" data-kind="'+k+'" aria-pressed="'+(libraryKind===k)+'">'+t+'</button>').join("")+'</div><div id="depthLibraryResults">'+libraryResults()+'</div></section>';
 }
 function refreshLibrary(){const el=document.getElementById("depthLibraryResults");if(el)el.innerHTML=libraryResults();}
 const rules=c=>'<p><strong>Credit:</strong> '+esc(c[0])+'</p><p class="depth-insufficient"><strong>Insufficient:</strong> '+esc(c[1])+'</p>';
 // A plain history step is earned by asking it, so it shows the question and no rule.
 const askOnly=c=>c.length>2;
 function criterion(id,key,record,say=""){
  const c=StudyBenchmark.criterion(id,key,record);if(!c)return "";
  return '<div class="depth-criterion">'+(say?'<p class="depth-say" lang="th"><span class="sr-only" lang="en">You could ask: </span>'+esc(say)+'</p>':'')+(askOnly(c)&&say?'':rules(c))+(c[2]?'<p><strong>Patient:</strong> <span lang="th">'+esc(c[2])+'</span></p>':'')+'</div>';
 }
 // In a review the rule waits behind a tap; the question to ask is already on the mark.
 function tip(id,key,record){
  const c=StudyBenchmark.criterion(id,key,record);if(!c||askOnly(c))return "";
  const k=(record.uid||"page")+":tip:"+key;
  return '<details class="fold depth-tip" data-fold="'+esc(k)+'" '+(reviewOpen.has(k)?'open':'')+'><summary><span>What earns this mark</span><span class="fold-count"></span></summary><div class="depth-criterion">'+rules(c)+'</div></details>';
 }
 function answer(id,key,record){
  const arr=StudyBenchmark.answer(id,key,record);if(!arr)return "";
  return '<div class="depth-answer"><h3>Exam-ready answer</h3>'+bullets(arr)+'</div>';
 }
 function models(c,record){
  const t=StudyBenchmark.get(c.id,record);if(!t)return "";
  return '<div class="depth-walkthrough"><h3>Exam-ready sequence</h3><ol>'+t.approach.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ol>'+references(t)+'</div>';
 }
 function walkthrough(c){
  const t=StudyBenchmark.get(c.id),r={contentEdition:PaperEditions.CURRENT};
  const rows=items=>'<ul class="depth-marklist">'+items.map(x=>'<li><div class="depth-markhead"><strong>'+esc(x.label)+(x.critical?' <span class="step-tag">Safety step</span>':'')+'</strong><span>'+x.weight+(x.weight===1?' mark':' marks')+'</span></div>'+criterion(c.id,x.id,r,c.kind==="OSCE"?sayIt(c,x):"")+'</li>').join("")+'</ul>';
  if(c.kind==="OSCE"){
   const groups=new Map(),items=StrictRubric.prepare({id:c.id,kind:c.kind,contentEdition:PaperEditions.CURRENT,transcript:[]});
   for(const x of items){if(!groups.has(x.category))groups.set(x.category,[]);groups.get(x.category).push(x);}
   return models(c,r)+'<h3>Mark scheme · '+items.reduce((n,x)=>n+x.weight,0)+' marks</h3><p class="help">Ask each history step yourself: a broad question, or something the patient says unasked, earns nothing. Each mark counts once.</p>'+[...groups].map(([g,i],n)=>'<details class="fold depth-group" '+(n===0?'open':'')+'><summary><span>'+esc(g)+'</span><span class="fold-count">'+i.reduce((n,x)=>n+x.weight,0)+'</span></summary>'+rows(i)+'</details>').join("");
  }
  return models(c,r)+'<h3>Question-by-question mark scheme</h3><p class="help">Use the exact question wording. Credit each independently weighted criterion; incomplete compound criteria do not earn the full block. Use the credit rules to self-mark; the app does not infer credit from isolated words. Current practice marks remain unchanged.</p>'+PaperEditions.pages(c.id,r).map((p,pi)=>'<details class="fold depth-group" '+(pi===0?'open':'')+'><summary><span>Page '+(pi+1)+'</span><span class="fold-count">'+p.questions.reduce((n,q)=>n+q.marks,0)+'</span></summary>'+p.questions.map((q,qi)=>'<div class="depth-question"><h3>'+esc(q.ask)+'</h3>'+answer(c.id,pi+"-"+qi,r)+rows(StrictRubric.meqPoints(c.id,pi+"-"+qi,q))+'</div>').join("")+'</details>').join("");
 }
 function note(c){
  const t=StudyBenchmark.get(c.id);if(!t)return "";
  return '<section class="depth-note"><h2>Study note</h2><p class="help">Original practice material, not the official NL3 marking key.</p><div class="segment depth-modes" role="group" aria-label="Study note view">'+modes.map(([k,t])=>'<button data-action="note-depth-mode" data-mode="'+k+'" aria-pressed="'+(mode===k)+'">'+t+'</button>').join("")+'</div><div class="depth-content">'+(mode==="quick"?'<h3>Key points for the exam</h3>'+quickList(t.quick)+references(t):mode==="clinical"?t.sections.map(([h,b])=>'<section class="depth-section"><h3>'+esc(h)+'</h3>'+bullets(b)+'</section>').join("")+references(t):walkthrough(c))+'</div></section>';
 }
 return {library,note,criterion,tip,answer,models,refresh:()=>{libraryPage=0;refreshLibrary()},kind:k=>{libraryKind=k;libraryPage=0;},page:delta=>{libraryPage+=delta;refreshLibrary()},reset:()=>{mode="quick";},select:k=>{if(modes.some(m=>m[0]===k))mode=k;}};
})();
