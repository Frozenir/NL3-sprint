/* Regression gates for the study-depth feature (no score migration). */
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const html={innerHTML:""},storage={};
const ctx=vm.createContext({console,Intl,document:{getElementById:id=>id==="app"?html:null,querySelector:()=>null,addEventListener:()=>{},hidden:false,createElement:()=>({remove:()=>{}}),body:{appendChild:()=>{}}},window:{scrollTo:()=>{}},navigator:{},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},location:{protocol:"file:",hostname:""},setInterval:()=>1,clearInterval:()=>{},setTimeout:()=>1,clearTimeout:()=>{},requestAnimationFrame:()=>{},confirm:()=>true});
for(const [,f] of fs.readFileSync("index.html","utf8").matchAll(/<script src="([^"]+)"><\/script>/g))vm.runInContext(fs.readFileSync(f,"utf8"),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
const {StudyBenchmark:B,StrictRubric:R,PaperEditions:P,BYID,StudyBenchmarkView:V}=run("({StudyBenchmark,StrictRubric,PaperEditions,BYID,StudyBenchmarkView})");
const current={contentEdition:P.CURRENT};
let n=0,criteria=0;function check(name,fn){fn();n++;console.log("PASS "+name);}
for(const id of ["o02","o11","m41"]){
 const t=B.topics[id];
 check(id+" complete and referenced note",()=>{assert.ok(t.quick.length>=4&&t.sections.length>=5&&t.approach.length>=5&&t.refs.length>=2);assert.ok(t.refs.every(([label,url])=>label&&url.startsWith("https://")));});
 const points=BYID[id].kind==="OSCE"?R.station(id).items:P.pages(id,current).flatMap((p,pi)=>p.questions.flatMap((q,qi)=>R.meqPoints(id,pi+"-"+qi,q)));
 for(const x of points){check(id+" "+x.id+" has an explicit credit and insufficient example",()=>{const c=B.criterion(id,x.id,current);assert.ok(c?.length===2&&c.every(s=>s.length>10));if(!/^An unrelated or overly broad/.test(c[1]))assert.match(V.criterion(id,x.id,current,x.weight,x.critical),/Insufficient|No mark if/);criteria++;});}
 check(id+" exact criterion coverage (no stale IDs)",()=>{assert.deepEqual(Object.keys(t.criteria).sort(),Array.from(points,x=>x.id).sort());});
 check(id+" all three modes render for an unattempted topic",()=>{
  run("state=fresh();state.simHistory=[];state.simSession=null;tab='library';openNote("+JSON.stringify(id)+")");
  assert.match(html.innerHTML,/Quick review/);
  run("StudyBenchmarkView.select('clinical');render()");
  assert.match(html.innerHTML,/Clinical references/);assert.match(html.innerHTML,/depth-section/);
  run("StudyBenchmarkView.select('walkthrough');render()");
  assert.match(html.innerHTML,/Exam-ready (sequence|answer)/);assert.match(html.innerHTML,/Insufficient/);
  assert.equal(run("state.simHistory.length"),0);
 });
 check(id+" historic editions never get current guidance",()=>{assert.equal(B.get(id,{}),undefined);assert.equal(V.criterion(id,points[0].id,{}),"");});
 check(id+" timed encounter never exposes study guide, mark rules or answers",()=>{
  run("state=fresh();state.simHistory=[];state.simSession=null;session=null;startSim("+JSON.stringify(BYID[id].kind)+",1,"+JSON.stringify(id)+");launchUnit()");
  assert.doesNotMatch(html.innerHTML,/depth-criterion|depth-answer|depth-note|Exam-ready sequence|Insufficient:/);
 });
}
check("m41 all six pages have specific answers matching existing 100 marks",()=>{
 const pages=P.pages("m41",current);assert.equal(pages.length,6);
 assert.equal(pages.flatMap(p=>p.questions).reduce((a,q)=>a+q.marks,0),100);
 for(const [pi,p] of pages.entries())for(const [qi,q] of p.questions.entries())assert.ok(B.answer("m41",pi+"-"+qi,current)?.length);
});
check("MEQ guided review only shows guidance after a page is sealed",()=>{
 run("state=fresh();state.simHistory=[];state.simSession=null;session=null;startSim('MEQ',1,'m41',true);launchUnit();saveAnswer(0,'ACS');render()");
 assert.doesNotMatch(html.innerHTML,/depth-criterion|depth-answer/);
 run("sim().sealed=true;render()");assert.match(html.innerHTML,/depth-criterion/);assert.match(html.innerHTML,/Exam-ready answer/);
 assert.equal(run("Object.values(sim().checked||{}).filter(Boolean).length"),0);
});
check("MEQ current review shows full answers and criteria; old edition unchanged",()=>{
 const r={id:"m41",kind:"MEQ",uid:"depth",contentEdition:2,rubricVersion:2,checked:{"meq2:0-0:0":true},answers:{"0-0":"ACS"},transcript:[]};
 ctx.rec=r;const before=R.meqMeasure(r).earned;const out=run("meqReview(rec)");assert.match(out,/depth-criterion/);assert.match(out,/You wrote/);assert.match(out,/Exam-ready answer/);assert.equal(R.meqMeasure(r).earned,before);assert.equal(before,3);
 ctx.rec={...r,contentEdition:1};assert.doesNotMatch(run("meqReview(rec)"),/depth-criterion|depth-answer/);
});
for(const id of ["o02","o11"])check(id+" station review shows mark rules, no new credit",()=>{
 const r={id,kind:"OSCE",uid:id,contentEdition:2,rubricVersion:2,checked:{},transcript:[]};ctx.rec=r;const out=run("stationReview(rec)");assert.match(out,/depth-criterion/);assert.match(out,/Exam-ready sequence/);assert.equal(R.measure(r).earned,0);
});
check("study library available without any attempt; unexpanded notes unchanged",()=>{
 run("state=fresh();state.simHistory=[];state.simSession=null;tab='library';openNote('')");for(const id of ["o02","o11","m41"]){run("noteSearch="+JSON.stringify(id)+";render()");assert.match(html.innerHTML,new RegExp('data-id="'+id+'"'));}
 run("noteSearch='';openNote('m01')");assert.doesNotMatch(html.innerHTML,/depth-note/);assert.match(html.innerHTML,/The case, page by page/);
});
check("offline app shell includes both new scripts and stylesheet",()=>{
 const sw=fs.readFileSync("sw.js","utf8");
 for(const f of ["study-benchmark.js","study-benchmark-view.js","study-benchmark.css"])assert.ok(sw.includes('"./'+f+'"')&&fs.existsSync(f));
});
console.log(n+" study-depth checks passed; "+criteria+" criteria mapped");
