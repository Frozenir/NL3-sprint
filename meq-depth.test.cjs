/* Full active MEQ study bank, source-calibrated component guidance. */
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const html={innerHTML:""},storage={};
const ctx=vm.createContext({console,Intl,document:{getElementById:id=>id==="app"?html:null,querySelector:()=>null,addEventListener:()=>{},hidden:false,createElement:()=>({remove:()=>{}}),body:{appendChild:()=>{}}},window:{scrollTo:()=>{}},navigator:{},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},location:{protocol:"file:",hostname:""},setInterval:()=>1,clearInterval:()=>{},setTimeout:()=>1,clearTimeout:()=>{},requestAnimationFrame:()=>{},confirm:()=>true});
for(const [,f] of fs.readFileSync("index.html","utf8").matchAll(/<script src="([^"]+)"><\/script>/g))vm.runInContext(fs.readFileSync(f,"utf8"),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx),{ACTIVE_MEQ,MEQ,StudyBenchmark:B,StudyBenchmarkView:V,StrictRubric:R,PaperEditions:P,MEQ_DEPTH_CONTENT:C,MEQ_DEPTH_SPLITS:S,MEQ_DEPTH_WORKED:W,MEQ_DEPTH_SAFETY:F}=run("({ACTIVE_MEQ,MEQ,StudyBenchmark,StudyBenchmarkView,StrictRubric,PaperEditions,MEQ_DEPTH_CONTENT,MEQ_DEPTH_SPLITS,MEQ_DEPTH_WORKED,MEQ_DEPTH_SAFETY})");
let n=0,criteria=0,qs=0,splitCount=0,worked=0,safetyCount=0;
const current={contentEdition:P.CURRENT};
function check(name,fn){try{fn();n++;}catch(e){console.error("FAIL "+name);throw e;}}
check("exact active bank",()=>{assert.equal(ACTIVE_MEQ.length,42);assert.equal(Object.keys(C).length,41);assert.equal(Object.keys(B.topics).length,96);assert.ok(ACTIVE_MEQ.every(c=>B.get(c.id)));});
for(const c of ACTIVE_MEQ){
 const id=c.id,topic=B.get(id),pages=P.pages(id,current),pointids=new Set(),qids=new Set();
 check(id+" note content and refs",()=>{assert.ok(topic.quick.length>=4&&topic.sections.length>=5&&topic.approach.length>=5&&topic.refs.length>=1);assert.ok(topic.refs.every(([label,url])=>label&&/^https:\/\//.test(url)));});
 for(const [pi,p] of pages.entries())for(const [qi,q] of p.questions.entries()){
  const key=pi+"-"+qi,points=R.meqPoints(id,key,q);qids.add(key);qs++;
  check(id+" "+key+" matched mark total",()=>assert.ok(Math.abs(points.reduce((a,x)=>a+x.weight,0)-q.marks)<1e-8));
  check(id+" "+key+" worked or exact model answer",()=>{const ans=B.answer(id,key,current);assert.ok(ans?.length&&ans.every(a=>typeof a==="string"&&a.length>0));assert.match(V.answer(id,key,current),/Exam-ready answer/);if(W[id]?.[key])worked++;});
  for(const x of points){
   pointids.add(x.id);criteria++;
   check(id+" "+x.id+" explicit guidance",()=>{const rule=B.criterion(id,x.id,current);assert.ok(rule?.length>=2&&rule[0].length>3&&rule[1].length>5);if(!/^An unrelated or overly broad/.test(rule[1]))assert.match(V.criterion(id,x.id,current,x.weight,false),/Insufficient|No mark if/);assert.equal(V.criterion(id,x.id,{},x.weight,false),"");});
   if(S[id]?.[x.id])check(id+" "+x.id+" exact component weight",()=>{const parts=B.split(id,x.id,current,x.weight);assert.ok(parts.length>=2&&parts.every(p=>p.label&&p.weight>0));assert.ok(Math.abs(parts.reduce((a,x)=>a+x.weight,0)-x.weight)<1e-10);assert.match(V.criterion(id,x.id,current,x.weight,false),/depth-parts/);assert.equal(B.split(id,x.id,{},x.weight).length,0);splitCount++;});
   if(F[id]?.[x.id])check(id+" "+x.id+" safety",()=>{assert.match(V.criterion(id,x.id,current,x.weight,false),/No mark if:/);safetyCount++;});
  }
 }
 check(id+" no stale criterion or question IDs",()=>{assert.deepEqual(Object.keys(topic.criteria).sort(),Array.from(pointids).sort());for(const key of [...Object.keys(S[id]||{}),...Object.keys(F[id]||{})])assert.ok(pointids.has(key),key);for(const key of Object.keys(W[id]||{}))assert.ok(qids.has(key),key);});
 check(id+" exact 100 current marks",()=>assert.ok(Math.abs(R.meqMeasure({id,kind:"MEQ",...current,checked:{}}).total-100)<1e-8));
 check(id+" all modes before practice",()=>{
  run("state=fresh();state.simHistory=[];state.simSession=null;session=null;tab='library';openNote("+JSON.stringify(id)+")");
  assert.match(html.innerHTML,/Quick review/);run("StudyBenchmarkView.select('clinical');render()");assert.match(html.innerHTML,/depth-section/);
  run("StudyBenchmarkView.select('walkthrough');render()");assert.match(html.innerHTML,/Exam-ready answer/);assert.match(html.innerHTML,/depth-parts/);
  assert.equal(run("state.simHistory.length"),0);
 });
 check(id+" timed and unsealed guided paper never reveals marks",()=>{
  for(const guided of [false,true]){
   run("state=fresh();state.simHistory=[];state.simSession=null;session=null;startSim('MEQ',1,"+JSON.stringify(id)+","+guided+");launchUnit()");
   assert.doesNotMatch(html.innerHTML,/depth-note|depth-criterion|depth-answer|depth-submarks|Exam-ready sequence|Insufficient:/);
   if(guided){run("saveAnswer(0,'draft response');sim().sealed=true;render()");assert.match(html.innerHTML,/component-block/);assert.match(html.innerHTML,/Exam-ready answer/);assert.equal(run("Object.values(sim().checked||{}).filter(Boolean).length"),0);}
  }
 });
 check(id+" scored review has no added credit",()=>{
  ctx.rec={id,kind:"MEQ",uid:id,contentEdition:P.CURRENT,rubricVersion:2,checked:{},answers:{"0-0":"draft"},transcript:[]};
  const before=R.meqMeasure(ctx.rec);assert.equal(before.earned,0);const output=run("meqReview(rec)");assert.match(output,/depth-answer/);assert.equal(R.meqMeasure(ctx.rec).earned,0);
 });
 check(id+" old edition guidance hidden",()=>{assert.equal(B.get(id,{}),undefined);assert.equal(B.answer(id,"0-0",{}),undefined);});
}
check("archived cases unchanged",()=>{for(const c of MEQ.filter(x=>!ACTIVE_MEQ.includes(x)))assert.equal(B.get(c.id),undefined);});
check("MEQ-only library",()=>{run("state=fresh();state.simHistory=[];state.simSession=null;tab='library';openNote('');StudyBenchmarkView.kind('MEQ');noteSearch='m77';render()");assert.match(html.innerHTML,/1 note found/);assert.match(html.innerHTML,/data-id="m77"/);});
check("source-calibrated key distinctions",()=>{
 assert.match(B.answer("m49","3-0",current).join(" "),/HOLD insulin/);
 assert.match(B.answer("m73","5-0",current).join(" "),/182 mL\/h/);
 assert.match(B.answer("m77","5-0",current).join(" "),/54 mg/);
 assert.match(B.answer("m77","5-0",current).join(" "),/17.5 mg/);
 assert.match(B.answer("m74","5-0",current).join(" "),/0.01–0.03 mg\/kg/);
});
check("doses to write are study only and stay out of a running exam",()=>{
 const D=run("MEQ_DOSES"),ids=new Set(ACTIVE_MEQ.map(c=>c.id));
 for(const [id,list] of Object.entries(D)){assert.ok(ids.has(id),id);assert.ok(list.length&&list.every(x=>typeof x==="string"&&x.length>10),id);}
 run("StudyBenchmarkView.select('quick')");
 assert.match(run("StudyBenchmarkView.note(BYID.m52,new Set(),'')"),/Doses to write[\s\S]*Oxytocin 10 units/);
 assert.doesNotMatch(run("StudyBenchmarkView.note(BYID.o17,new Set(),'')"),/Doses to write/);
 for(const f of ["meq-view.js","marking-assist.js","strict-rubric.js"])assert.doesNotMatch(fs.readFileSync(f,"utf8"),/MEQ_DOSES/);
});
check("offline assets",()=>{const sw=fs.readFileSync("sw.js","utf8");for(const f of ["meq-depth-content.js","meq-depth-marks.js","meq-depth-worked.js","meq-depth.js"])assert.ok(sw.includes('"./'+f+'"')&&fs.existsSync(f));});
console.log(n+" MEQ depth checks passed; "+qs+" questions, "+criteria+" criteria; "+splitCount+" compound blocks, "+worked+" worked answers, "+safetyCount+" safety warnings.");
