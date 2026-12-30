/* Read-only study library and post-attempt rubric explanations. */
const StudyBenchmarkView=(()=>{
 let mode="quick",librarySearch="",libraryKind="",libraryWard="",libraryPage=0;
 const PAGE_SIZE=9;
 const modes=[["quick","Quick review"],["clinical","Comprehensive notes"],["walkthrough","Walkthrough & marks"]];
 const bullets=arr=>'<ul class="depth-bullets">'+arr.map(text=>'<li>'+esc(text)+'</li>').join("")+'</ul>';
 const references=t=>'<details class="depth-sources"><summary>Clinical references</summary><ul>'+t.refs.map(([label,url])=>'<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a></li>').join("")+'</ul><p class="help">Original educational synthesis. Verify current Thai guidance and local protocols for clinical care.</p></details>';
 function libraryResults(){
  const q=librarySearch.trim().toLowerCase(),priority=["o32","o27","o30","o33","o24","o01","o17","o20","o23","o26","o03","o31","o22"];
  const topics=Object.entries(StudyBenchmark.topics).filter(([id,t])=>{
   const c=BYID[id];
   return (!libraryKind||c.kind===libraryKind)&&(!libraryWard||wardOf(c)===libraryWard)&&(!q||[id,c.title,c.system,t.title,t.subtitle,...t.quick].join(" ").toLowerCase().includes(q));
  }).sort(([a],[b])=>(priority.includes(a)?priority.indexOf(a):999)-(priority.includes(b)?priority.indexOf(b):999)||a.localeCompare(b));
  const pages=Math.max(1,Math.ceil(topics.length/PAGE_SIZE));libraryPage=Math.max(0,Math.min(libraryPage,pages-1));
  return '<p class="help" role="status">'+topics.length+' matching study '+(topics.length===1?'topic':'topics')+'</p><div class="depth-cards">'+topics.slice(libraryPage*PAGE_SIZE,(libraryPage+1)*PAGE_SIZE).map(([id,t])=>'<button class="depth-card" data-action="note" data-id="'+id+'"><span class="depth-label">'+esc(t.subtitle)+'</span><strong>'+esc(t.title)+'</strong><span class="depth-link">Open study note '+NEXT+'</span></button>').join("")+'</div>'+(topics.length?'<div class="depth-pages"><button class="secondary" data-action="depth-library-page" data-page="-1" '+(libraryPage===0?'disabled':'')+'>Previous</button><span>Page '+(libraryPage+1)+' of '+pages+'</span><button class="secondary" data-action="depth-library-page" data-page="1" '+(libraryPage+1>=pages?'disabled':'')+'>Next</button></div>':'<p class="empty">No matching study note. Try another search or ward.</p>');
 }
 function library(){
  return '<section class="depth-library"><div class="sectionhead"><h2>Study library</h2><span class="depth-label">'+Object.keys(StudyBenchmark.topics).length+' expanded topics</span></div><p class="help">Read before practice, or review after an attempt. These notes reveal the associated case answers.</p><label class="field"><span>Search study topics</span><input type="search" class="search" id="depthLibrarySearch" placeholder="Asthma, tremor, jaundice, CPR…" value="'+esc(librarySearch)+'"></label><div class="depth-filters"><div class="depth-tabs" role="group" aria-label="Study format">'+[["","All"],["OSCE","OSCE"],["MEQ","MEQ"]].map(([k,t])=>'<button data-action="depth-library-kind" data-kind="'+k+'" aria-pressed="'+(libraryKind===k)+'">'+t+'</button>').join("")+'</div><label class="field"><span>Ward</span><select id="depthLibraryWard"><option value="">All wards</option>'+WARDS.map(w=>'<option value="'+esc(w.id)+'" '+(libraryWard===w.id?'selected':'')+'>'+esc(w.en)+'</option>').join("")+'</select></label></div><div id="depthLibraryResults">'+libraryResults()+'</div></section>';
 }
 function refreshLibrary(){const el=document.getElementById("depthLibraryResults");if(el)el.innerHTML=libraryResults();}
 function criterion(id,key,record,weight,critical){
  const c=StudyBenchmark.criterion(id,key,record);if(!c)return "";
  return '<div class="depth-criterion"><p><strong>Credit · '+esc(String(weight))+' '+(weight===1?"mark":"marks")+'</strong> '+esc(c[0])+'</p><p class="depth-insufficient"><strong>Insufficient:</strong> '+esc(c[1])+'</p>'+(c[2]?'<p><strong>Case response:</strong> <span lang="th">'+esc(c[2])+'</span></p>':'')+(critical?'<p class="depth-safety"><strong>Safety-critical:</strong> confirm explicitly; unsafe contradictions do not earn the criterion.</p>':'')+'</div>';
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
  const rows=items=>'<ul class="depth-marklist">'+items.map(x=>'<li><div class="depth-markhead"><strong>'+esc(x.label)+'</strong><span>'+x.weight+' pt</span></div>'+criterion(c.id,x.id,r,x.weight,x.critical)+'</li>').join("")+'</ul>';
  if(c.kind==="OSCE"){
   const groups=new Map(),items=StrictRubric.prepare({id:c.id,kind:c.kind,contentEdition:PaperEditions.CURRENT,transcript:[]});
   for(const x of items){if(!groups.has(x.category))groups.set(x.category,[]);groups.get(x.category).push(x);}
   return models(c,r)+'<h3>Mark scheme · '+items.reduce((n,x)=>n+x.weight,0)+' marks</h3><p class="help">Every criterion has an explicit credit rule and an example that does not earn it. Award only independent criteria demonstrated; no double credit.</p>'+[...groups].map(([g,i])=>'<details class="depth-group" open><summary>'+esc(g)+' · '+i.reduce((n,x)=>n+x.weight,0)+' marks</summary>'+rows(i)+'</details>').join("");
  }
  return models(c,r)+'<h3>Question-by-question mark scheme</h3><p class="help">Use the exact question wording. Credit each independently weighted criterion; incomplete compound criteria do not earn the full block. Use the credit rules to self-mark; the app does not infer credit from isolated words. Current practice marks remain unchanged.</p>'+PaperEditions.pages(c.id,r).map((p,pi)=>'<details class="depth-group" '+(pi===0?'open':'')+'><summary>Page '+(pi+1)+' · '+p.questions.reduce((n,q)=>n+q.marks,0)+' marks</summary>'+p.questions.map((q,qi)=>'<div class="depth-question"><h3>'+esc(q.ask)+'</h3>'+answer(c.id,pi+"-"+qi,r)+rows(StrictRubric.meqPoints(c.id,pi+"-"+qi,q))+'</div>').join("")+'</details>').join("");
 }
 function note(c){
  const t=StudyBenchmark.get(c.id);if(!t)return "";
  return '<section class="depth-note" aria-label="Expanded study note"><div class="depth-notehead"><span class="depth-label">'+esc(t.subtitle)+'</span><h2>'+esc(t.title)+'</h2><p class="help">Study mode · includes case answers. This is an authored practice resource, not the official NL3 marking key.</p></div><div class="depth-tabs" role="group" aria-label="Study note view">'+modes.map(([k,t])=>'<button data-action="note-depth-mode" data-mode="'+k+'" aria-pressed="'+(mode===k)+'">'+t+'</button>').join("")+'</div><div class="depth-content">'+(mode==="quick"?'<h3>Key points for the exam</h3>'+bullets(t.quick)+references(t):mode==="clinical"?t.sections.map(([h,b])=>'<section class="depth-section"><h3>'+esc(h)+'</h3>'+bullets(b)+'</section>').join("")+references(t):walkthrough(c))+'</div></section>';
 }
 return {library,libraryResults,note,criterion,answer,models,query:q=>{librarySearch=q;libraryPage=0;refreshLibrary()},kind:k=>{libraryKind=k;libraryPage=0;},ward:w=>{libraryWard=w;libraryPage=0;refreshLibrary()},page:delta=>{libraryPage+=delta;refreshLibrary()},reset:()=>{mode="quick";},select:k=>{if(modes.some(m=>m[0]===k))mode=k;}};
})();
