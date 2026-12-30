/* New study bank acceptance and non-interference regression. */
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const html={innerHTML:""},storage={},listeners={},fields={},messages=[];
const ctx=vm.createContext({console,Intl,document:{getElementById:id=>id==="app"?html:fields[id]||null,querySelector:()=>null,addEventListener:(name,fn)=>(listeners[name]??=[]).push(fn),hidden:false,createElement:()=>({remove:()=>{}}),body:{appendChild:()=>{}}},window:{scrollTo:()=>{}},navigator:{},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},location:{protocol:"file:",hostname:""},setInterval:()=>1,clearInterval:()=>{},setTimeout:()=>1,clearTimeout:()=>{},requestAnimationFrame:()=>{},confirm:()=>true});
for(const [,f] of fs.readFileSync("index.html","utf8").matchAll(/<script src="([^"]+)"><\/script>/g))vm.runInContext(fs.readFileSync(f,"utf8"),ctx,{filename:f});
const run=x=>vm.runInContext(x,ctx),{GuidedStudyData:D,GuidedExpansion:G,PaperEditions:P,StrictRubric:R,ACTIVE_MEQ,OSCE}=run("({GuidedStudyData,GuidedExpansion,PaperEditions,StrictRubric,ACTIVE_MEQ,OSCE})");
let n=0;function check(label,fn){fn();n++;console.log("PASS "+label)}
const act=(a,d={})=>run("GuidedStudy.dispatch("+JSON.stringify(a)+",{dataset:"+JSON.stringify(d)+"})");
const click=(index,checked)=>{for(const handler of listeners.change)handler({target:{dataset:{gsCheck:String(index)},checked,matches:()=>false}})};
const digest=()=>run("JSON.stringify({results:state.results,simHistory:state.simHistory,checked:state.officialChecked,xp:state.xp,daily:state.daily})");
check("Ten distinct original guided topics, 50 stages, 30 recalls, old bank intact",()=>{
 assert.equal(G.topics.length,10);assert.equal(new Set(G.topics.map(t=>t.id)).size,10);assert.equal(G.topics.reduce((n,t)=>n+t.stages.length,0),50);assert.equal(D.allRapid().length,30);assert.equal(ACTIVE_MEQ.length,40);assert.equal(OSCE.length,41);
});
for(const t of G.topics){
 check(t.title+" comprehensive context, original candidates, five stages and 20 points",()=>{
  assert.ok(t.stem.length>50&&t.task.length>25&&t.key.length>=3&&t.refs.length>=1&&t.refs.every(x=>x[1].startsWith("https://")));
  assert.equal(t.stages.length,5);assert.equal(t.rapid.length,3);
  let total=0;
  for(const [i,s] of t.stages.entries()){
   const key=D.keys("g",t.id)[i],q=D.get(key);assert.ok(q.stage&&q.context&&q.question&&q.hint&&q.trap);
   assert.equal(q.points.length,4);assert.equal(D.total(q),4);total+=D.total(q);
   assert.ok(q.points.every(p=>p.answer.length>10&&p.why.length>10&&p.marks>0));
  }
  assert.equal(total,20);
  for(const key of D.keys("r",t.id)){const q=D.get(key);assert.ok(q.question&&q.points[0].answer&&q.points[0].why);}
 });
}
check("MEQ guide includes all 253 original current questions with exact marks and previous/current data only",()=>{
 const all=D.allMEQ();assert.equal(all.length,253);assert.equal(new Set(all).size,253);
 for(const k of all){const q=D.get(k),pages=P.pages(q.id,{contentEdition:P.CURRENT}),p=pages[q.pi],original=p.questions[q.qi];
  assert.equal(q.question,original.ask);assert.equal(q.context,p.scenario||"");assert.deepEqual(JSON.parse(JSON.stringify(q.results)),JSON.parse(JSON.stringify(p.results||[])));assert.equal(q.earlier.length,q.pi);
  assert.equal(q.worked.length>0,true);assert.ok(Math.abs(original.marks-D.total(q))<1e-7,k);
  assert.ok(q.points.every(x=>x.answer&&x.marks>0&&x.why),k);
 }
});
check("Home and Notes have study route; guided page has no first case answer",()=>{
 run('tab="today";render()');assert.match(html.innerHTML,/data-tab="study"/);
 run('tab="library";noteOpen="";render()');assert.match(html.innerHTML,/data-tab="study"/);
 run('tab="study";render()');assert.match(html.innerHTML,/Guided study/);assert.match(html.innerHTML,/MEQ, 40/);assert.doesNotMatch(html.innerHTML,/Dexamethasone 0.6 mg\/kg/);
});
check("Learn mode shows all five stages with case-specific credit and referenced rationale",()=>{
 act("learn",{id:"gs-croup"});assert.match(html.innerHTML,/7.2 mg/);assert.match(html.innerHTML,/Watch out/);assert.match(html.innerHTML,/Clinical references/);assert.match(html.innerHTML,/Safety step/);
});
check("Practice hides current key and future findings until revealed; hints optional",()=>{
 act("start",{id:"gs-croup"});assert.doesNotMatch(html.innerHTML,/Tick what you had|7.2 mg|Stridor at rest, marked/);
 act("hint");assert.match(html.innerHTML,/Clarify stridor at rest/);assert.doesNotMatch(html.innerHTML,/Tick what you had/);
 act("reveal");assert.doesNotMatch(html.innerHTML,/Tick what you had/); // blank text doesn't unlock or score
 act("spoken");assert.match(html.innerHTML,/Tick what you had/);assert.doesNotMatch(html.innerHTML,/7.2 mg/);
});
check("Self-marking saves individual points, never updates mock history or official mastery",()=>{
 const before=digest();
 fields.gsScore={textContent:""};click(0,true);click(2,true);
 assert.equal(run('GuidedStudy.record("g:gs-croup:0").checked.length'),2);
 assert.equal(fields.gsScore.textContent,"2 / 4 marks");
 act("save-next");assert.equal(run('GuidedStudy.record("g:gs-croup:0").reviewed'),true);
 assert.equal(digest(),before);assert.doesNotMatch(html.innerHTML,/Tick what you had/);assert.match(html.innerHTML,/continuous stridor at rest/);
});
check("Backup preserves new drafts and rejects invalid marks/unrecognized keys",()=>{
 const s=run('validateBackup(JSON.parse(JSON.stringify(state)))');
 assert.equal(s.guidedStudy.answers["g:gs-croup:0"].reviewed,true);
 const bad=D.clean({version:1,answers:{"g:gs-croup:0":{draft:"",revealed:true,checked:[0,999],reviewed:true},"g:gs-croup:1":{draft:"abc",revealed:true,checked:[1,999,-2,1],reviewed:true},"g:unknown:0":{draft:"x"}}});
 assert.equal(bad.answers["g:gs-croup:0"].revealed,false);assert.equal(bad.answers["g:gs-croup:0"].checked.length,0);assert.deepEqual([...bad.answers["g:gs-croup:1"].checked],[1]);assert.equal(bad.answers["g:unknown:0"],undefined);
});
check("MEQ selection, original page result, current answer reveal; no exam score",()=>{
 const before=digest();act("library");act("filter",{id:"m"});assert.equal((html.innerHTML.match(/data-guided-action="open"/g)||[]).length,40);
 act("open",{id:"m41"});assert.match(html.innerHTML,/data-guided-action="choose"/);assert.ok(!html.innerHTML.includes(run("esc(BYID.m41.title)")));
 act("choose",{key:"m:m41:0-0"});assert.match(html.innerHTML,/Page 1/);assert.doesNotMatch(html.innerHTML,/Tick what you had/);
 act("spoken");assert.match(html.innerHTML,/Exam-ready answer/);assert.match(html.innerHTML,/0 \/ \d+ marks/);assert.equal(digest(),before);
});
check("Rapid recall mixed mode supplies 30 items and answer gating",()=>{
 act("library");act("filter",{id:"r"});assert.match(html.innerHTML,/All 30, mixed/);act("all-rapid");assert.match(html.innerHTML,/Recall 1 of 30/);assert.doesNotMatch(html.innerHTML,/Tick what you had/);act("spoken");assert.match(html.innerHTML,/88–92%/);
});
check("Timed examination prevents study page reveal and new module doesn't mutate the active attempt",()=>{
 run('state=fresh();session=null;state.simSession=null;startSim("OSCE",1,"o01");launchUnit();tab="study";render()');
 assert.match(html.innerHTML,/Study answers are locked/);assert.doesNotMatch(html.innerHTML,/Tick what you had|Recall, 30/);const before=run("JSON.stringify(state.simSession)");act("spoken");assert.equal(run("JSON.stringify(state.simSession)"),before);
});
check("All new assets are local and offline cached",()=>{
 const sw=fs.readFileSync("sw.js","utf8"),index=fs.readFileSync("index.html","utf8");
 for(const f of ["guided-expansion.js","guided-study-data.js","guided-study-view.js","guided-study.css"]){assert.ok(fs.existsSync(f));assert.ok(sw.includes('"./'+f+'"'));assert.ok(index.includes(f));}
 assert.ok(!index.includes("local-ai-patient.js"));
});
console.log(n+" guided-study checks passed.");
