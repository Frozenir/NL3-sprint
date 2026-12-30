/* The note library in Notes, and the credit rules shown after an attempt. Read-only: no marks are written here. */
const StudyBenchmarkView=(()=>{
 let mode="quick",libraryKind="OSCE";
 const modes=[["quick","Quick"],["clinical","Full note"],["walkthrough","Steps"]];
 const bullets=arr=>'<ul class="depth-bullets">'+arr.map(text=>'<li>'+esc(text)+'</li>').join("")+'</ul>';
 // Answers written as "1. …" become a numbered list instead of a number inside a bullet.
 const answers=arr=>arr.length>1&&arr.every(t=>/^\d+[.)] /.test(t))?bullets(arr.map(t=>t.replace(/^\d+[.)] /,""))).replace("<ul","<ol").replace("</ul>","</ol>"):bullets(arr);
 // A short lead such as "Treat:" is set in bold so the list can be scanned.
 const quickList=arr=>'<ul class="depth-bullets depth-quick">'+arr.map(text=>{const m=/^([^:.;(]{2,60}): (.+)$/s.exec(text);return '<li>'+(m?'<strong>'+esc(m[1])+'.</strong> '+esc(m[2][0].toUpperCase()+m[2].slice(1)):esc(text))+'</li>';}).join("")+'</ul>';
 const references=t=>'<details class="fold depth-sources"><summary><span>Clinical references</span><span class="fold-count">'+t.refs.length+'</span></summary><ul>'+t.refs.map(([label,url])=>'<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a></li>').join("")+'</ul><p class="help">Practice material, not an official marking key. For real patients, check Thai guidance and your hospital\'s protocol.</p></details>';

 /* ---------- The library: six ward pockets, one search ---------- */
 const inKind=c=>c.kind===libraryKind,topicOf=c=>StudyBenchmark.topics[c.id]||{title:c.title,subtitle:"",quick:c.summary};
 const byTitle=(a,b)=>(b.priority==="Core")-(a.priority==="Core")||topicOf(a).title.localeCompare(topicOf(b).title);
 const noteTags=c=>[c.kind,caseDone(c)?"done":caseTried(c)?"started":"",noteStarred(c.id)?"starred":"",state.myNotes?.[c.id]?"has your note":""].filter(Boolean);
 const row=(c,kind=true)=>line(caseDone(c)?"is-done":"",esc(topicOf(c).title),(kind?[WARD_BY[wardOf(c)].en,...noteTags(c)]:noteTags(c).slice(1)).join(", "),'data-action="note" data-id="'+c.id+'"');
 const kindToggle=()=>'<div class="segment depth-kind" role="group" aria-label="Which notes">'+["OSCE","MEQ"].map(k=>'<button data-action="depth-library-kind" data-kind="'+k+'" aria-pressed="'+(libraryKind===k)+'">'+k+', '+(k==="OSCE"?OSCE:ACTIVE_MEQ).length+'</button>').join("")+'</div>';
 function found(){
  const hit=ACTIVE_BANK.filter(c=>{const w=WARD_BY[wardOf(c)],t=topicOf(c);return noteFinds(c.id,[c.id,c.title,c.system,w.en,w.th,t.title,t.subtitle,...t.quick,state.myNotes?.[c.id]||""].join(" "),noteSearch);}).sort(byTitle);
  return '<p class="help" role="status">'+plural(hit.length,"note")+' found</p>'+(hit.length?'<ul class="line">'+hit.map(c=>row(c)).join("")+'</ul>':'<p class="empty">No note matches that. Try a symptom, a drug or a ward.</p>');
 }
 function library(){
  return '<section class="depth-library"><h2>All notes</h2><p class="help">Read them any time. They give away the answers.</p>'+kindToggle()+'<div class="wards">'+WARDS.map(w=>{const a=ACTIVE_BANK.filter(c=>inKind(c)&&wardOf(c)===w.id);return '<button class="pocket w-'+w.id+'" data-action="note-ward" data-ward="'+w.id+'"><span class="stitch"><strong lang="th">'+w.th+'</strong><span>'+w.en+'</span><span>'+plural(a.length,"note")+'</span></span></button>';}).join("")+'</div></section>';
 }
 function ward(w){
  const a=ACTIVE_BANK.filter(c=>inKind(c)&&wardOf(c)===w.id).sort(byTitle);
  return '<header class="band ward-band w-'+w.id+'"><button class="back" data-action="note-ward" data-ward="">'+BACK+'All wards</button><h1 lang="th">'+w.th+'</h1><p>'+w.en+', '+plural(a.length,libraryKind+" note")+'</p></header><div class="case-tools">'+kindToggle()+'<p class="help">These give away the answers. Try the case first if you want a real test.</p></div>'+
   (a.length?'<ul class="line w-'+w.id+'">'+a.map(c=>row(c,false)).join("")+'</ul>':'<p class="empty">No '+libraryKind+' notes in this ward yet.</p>');
 }

 /* ---------- One mark and what earns it ---------- */
 // These two sentences are the same for every plain item, so on their own they teach nothing.
 const plainCredit=/\. State this independently in the context of the question\.$/,plainMiss=/^An unrelated or overly broad answer;/;
 // A plain history step is earned by asking it, so it shows the question and no rule.
 const askOnly=c=>c.length>2;
 function rules(id,key,record,weight,critical){
  const c=StudyBenchmark.criterion(id,key,record),scored=MarkingAssist.active(id,record),safety=StudyBenchmark.safety(id,key,record),parts=scored?[]:StudyBenchmark.split(id,key,record,weight);
  const out=[plainCredit.test(c[0])?"":'<p><strong>Credit:</strong> '+esc(c[0])+'</p>',plainMiss.test(c[1])||safety&&c[1]===safety?"":'<p class="depth-insufficient"><strong>Insufficient:</strong> '+esc(c[1])+'</p>',
   parts.length?'<ul class="depth-parts">'+parts.map(p=>'<li><span>'+esc(p.label)+'</span><strong>'+fmtMark(p.weight)+'</strong></li>').join("")+'</ul>'+(record?.kind==="MEQ"?'<p class="help">This older attempt was marked as one block, so its score stays as it was.</p>':''):"",
   safety&&!scored?'<p class="depth-safety"><strong>No mark if:</strong> '+esc(safety)+'</p>':""];
  return out.join("");
 }
 function criterion(id,key,record,weight,critical,say=""){
  const c=StudyBenchmark.criterion(id,key,record);if(!c)return "";
  const body=(say?'<p class="depth-say" lang="th"><span class="sr-only" lang="en">You could ask: </span>'+esc(say)+'</p>':'')+(askOnly(c)&&say?'':rules(id,key,record,weight,critical))+(c[2]?'<p><strong>Patient:</strong> <span lang="th">'+esc(c[2])+'</span></p>':'');
  return body?'<div class="depth-criterion">'+body+'</div>':"";
 }
 // While marking, the rule waits behind a tap; the question to ask is already on the mark.
 function tip(id,key,record,weight,critical){
  const c=StudyBenchmark.criterion(id,key,record);if(!c||askOnly(c))return "";
  const body=rules(id,key,record,weight,critical);if(!body)return "";
  const k=(record.uid||"page")+":tip:"+key;
  return '<details class="fold depth-tip" data-fold="'+esc(k)+'" '+(reviewOpen.has(k)?'open':'')+'><summary><span>What earns this mark</span><span class="fold-count"></span></summary><div class="depth-criterion">'+body+'</div></details>';
 }
 function answer(id,key,record){
  const arr=StudyBenchmark.answer(id,key,record);if(!arr)return "";
  return '<div class="depth-answer"><h3>Exam-ready answer</h3>'+answers(arr)+'</div>';
 }
 const sequence=t=>'<ol>'+t.approach.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ol>';
 function models(c,record){
  const t=StudyBenchmark.get(c.id,record);if(!t)return "";
  // For an MEQ the sequence is the list of questions again, already on the page above it.
  return '<div class="depth-walkthrough">'+(c.kind==="OSCE"?'<h3>Exam-ready sequence</h3>'+sequence(t):'')+references(t)+'</div>';
 }

 /* ---------- One note ---------- */
 function walkthrough(c,missed){
  const t=StudyBenchmark.get(c.id),r={contentEdition:PaperEditions.CURRENT},osce=c.kind==="OSCE";
  const rows=items=>'<ul class="depth-marklist">'+items.map(x=>'<li><div class="depth-markhead"><strong>'+esc(x.label)+(x.critical?' <span class="step-tag">Safety step</span>':'')+(missed.has((osce?"strict:":"meq2:")+x.id+"|"+x.label)?' <span class="step-tag tag-missed">You missed this</span>':'')+'</strong><span>'+fmtMark(x.weight)+(x.weight===1?' mark':' marks')+'</span></div>'+criterion(c.id,x.id,r,x.weight,x.critical,osce?sayIt(c,x):"")+'</li>').join("")+'</ul>';
  const group=(name,n,body,open)=>'<details class="fold depth-group" '+(open?'open':'')+'><summary><span>'+name+'</span><span class="fold-count">'+fmtMark(n)+(n===1?' mark':' marks')+'</span></summary>'+body+'</details>';
  if(osce){
   const groups=new Map();for(const x of StrictRubric.prepare({id:c.id,kind:c.kind,contentEdition:PaperEditions.CURRENT,transcript:[]})){if(!groups.has(x.category))groups.set(x.category,[]);groups.get(x.category).push(x);}
   return '<p class="help">Ask each history step yourself: a broad question, or something the patient says unasked, earns nothing. Each mark counts once.</p><details class="fold depth-group"><summary><span>Exam-ready sequence</span><span class="fold-count"></span></summary><div class="depth-walkthrough">'+sequence(t)+'</div></details>'+[...groups].map(([g,i],n)=>group(esc(g),i.reduce((n,x)=>n+x.weight,0),rows(i),n===0)).join("");
  }
  return '<p class="help">Thai and English count the same. A part of an answer earns only its own part of the marks. These are practice marks, not an official key.</p>'+PaperEditions.pages(c.id,r).map((p,pi)=>group("Page "+(pi+1),p.questions.reduce((n,q)=>n+q.marks,0),'<p class="depth-case newdata" lang="th">'+esc(p.scenario).replace(/\n/g,"<br>")+'</p>'+resultTable(p.results)+p.questions.map((q,qi)=>{const key=pi+"-"+qi;return '<div class="depth-question"><h3>'+esc(q.ask)+'</h3>'+answer(c.id,key,r)+(q.why?'<p class="help"><strong>Why.</strong> '+esc(q.why)+'</p>':'')+rows(StrictRubric.meqPoints(c.id,key,q))+'</div>';}).join(""),pi===0)).join("");
 }
 const tabs=()=>'<div class="segment depth-modes" role="group" aria-label="Part of the note">'+modes.map(([k,t])=>'<button data-action="note-depth-mode" data-mode="'+k+'" aria-pressed="'+(mode===k)+'">'+t+'</button>').join("")+'</div>';
 // The MEQ notes are written as paragraphs; one sentence to a line is easier to read on a phone.
 const sentences=text=>text.split(/(?<=[^\s.]{3}\.) (?=[A-Z])/);
 // The MEQ page contexts are printed with their questions under Steps, so the full note keeps to the medicine.
 const sections=c=>StudyBenchmark.get(c.id).sections.filter(([h])=>c.kind==="OSCE"||!/^Page \d+ · case context$/.test(h));
 // The real paper wants the drug written out, so each MEQ note lists what to write.
 const doses=c=>c.kind==="MEQ"&&MEQ_DOSES[c.id]?'<section class="depth-section depth-doses"><h2>Doses to write</h2>'+bullets(MEQ_DOSES[c.id])+'<p class="help">Write drug, dose, route and timing. Adult doses unless it says child. Hospital protocols differ, and no clinician has reviewed this list.</p></section>':"";
 function note(c,missed,cover){
  const t=StudyBenchmark.get(c.id),w=wardOf(c);if(!t)return "";
  return '<section class="depth-note" aria-label="Study note">'+tabs()+'<div class="depth-content">'+(mode==="quick"?'<section class="pocket w-'+w+'"><div class="stitch"><h2>Quick review</h2>'+quickList(c.kind==="MEQ"?t.quick.filter(x=>x!==c.pitfall):t.quick)+(t.quick.some(x=>/^watch out/i.test(x))?"":'<p class="pitfall"><strong>Watch out.</strong> '+esc(c.pitfall)+'</p>')+'</div></section>'+doses(c):mode==="clinical"?sections(c).map(([h,b])=>'<section class="depth-section"><h2>'+esc(h)+'</h2>'+bullets(c.kind==="MEQ"?b.flatMap(sentences):b)+'</section>').join(""):cover||coverButton()+walkthrough(c,missed))+(mode==="walkthrough"&&cover?"":references(t))+'</div></section>';
 }
 return {answers,library,ward,found,note,criterion,tip,answer,models,mode:()=>mode,libraryKind:()=>libraryKind,kind:k=>{if(k==="OSCE"||k==="MEQ")libraryKind=k;},reset:()=>{mode="quick";},select:k=>{if(modes.some(m=>m[0]===k))mode=k;}};
})();
