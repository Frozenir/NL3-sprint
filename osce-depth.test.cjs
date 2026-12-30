/* Verify full-bank study coverage and unchanged score/attempt behavior. */
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const html={innerHTML:""},storage={};
const ctx=vm.createContext({console,Intl,document:{getElementById:id=>id==="app"?html:null,querySelector:()=>null,addEventListener:()=>{},hidden:false,createElement:()=>({remove:()=>{}}),body:{appendChild:()=>{}}},window:{scrollTo:()=>{}},navigator:{},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},location:{protocol:"file:",hostname:""},setInterval:()=>1,clearInterval:()=>{},setTimeout:()=>1,clearTimeout:()=>{},requestAnimationFrame:()=>{},confirm:()=>true});
for(const [,f] of fs.readFileSync("index.html","utf8").matchAll(/<script src="([^"]+)"><\/script>/g))vm.runInContext(fs.readFileSync(f,"utf8"),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx),{OSCE,BYID,StrictRubric:R,StudyBenchmark:B,PaperEditions:P,OSCE_DEPTH_MARKS:M,OSCE_DEPTH_CONTENT:C,StudyBenchmarkView:V}=run("({OSCE,BYID,StrictRubric,StudyBenchmark,PaperEditions,OSCE_DEPTH_MARKS,OSCE_DEPTH_CONTENT,StudyBenchmarkView})")||{};
const current={contentEdition:P.CURRENT};let n=0,criteria=0,manual=0,facts=0;
const check=(name,fn)=>{fn();n++;};
check("full OSCE coverage",()=>{assert.equal(OSCE.length,41);assert.equal(Object.keys(C).length,39);assert.equal(Object.keys(B.topics).length,81);assert.ok(OSCE.every(c=>B.get(c.id)));});
for(const c of OSCE){
 const t=B.get(c.id),items=R.station(c.id).items;
 check(c.id+" referenced comprehensive note and study walkthrough",()=>{assert.ok(t.quick.length>=4&&t.sections.length>=5&&t.approach.length>=5);assert.ok(t.refs.length>=1&&t.refs.every(([l,u])=>l&&u.startsWith("https://")));});
 check(c.id+" exact criterion coverage",()=>{assert.deepEqual(Object.keys(t.criteria).sort(),Array.from(items,x=>x.id).sort());});
 for(const id of Object.keys(M[c.id]||{}))check(c.id+" custom guidance maps to existing key "+id,()=>assert.ok(items.some(x=>x.id===id),"Unknown guidance "+c.id+" "+id));
 for(const x of items)check(c.id+" "+x.id+" valid non-credit example",()=>{
  const a=B.criterion(c.id,x.id,current);
  assert.ok(a?.length>=2&&a[0].length>10&&a[1].length>4,c.id+" "+x.id+" "+JSON.stringify(a));assert.ok(!a[0].includes("undefined")&&!a[1].includes("undefined"));
  assert.match(V.criterion(c.id,x.id,current,x.weight,x.critical),/Insufficient/);
  if(x.critical)assert.match(V.criterion(c.id,x.id,current,x.weight,true),/Safety-critical/);
  if(M[c.id]?.[x.id])manual++; if(a[2])facts++;criteria++;
 });
 check(c.id+" accessible before an attempt and all modes",()=>{
  run("state=fresh();state.simHistory=[];state.simSession=null;session=null;tab='library';openNote("+JSON.stringify(c.id)+")");
  assert.match(html.innerHTML,/Quick review/);assert.match(html.innerHTML,/Key points for the exam/);
  run("StudyBenchmarkView.select('clinical');render()");assert.match(html.innerHTML,/depth-section/);
  run("StudyBenchmarkView.select('walkthrough');render()");assert.match(html.innerHTML,/Mark scheme/);assert.match(html.innerHTML,/Insufficient/);
  assert.equal(run("state.simHistory.length"),0);
 });
 check(c.id+" old editions never show new guidance",()=>assert.equal(B.get(c.id,{}),undefined));
 check(c.id+" timed encounters do not expose answers",()=>{
  run("state=fresh();state.simHistory=[];state.simSession=null;session=null;startSim('OSCE',1,"+JSON.stringify(c.id)+");launchUnit()");
  assert.doesNotMatch(html.innerHTML,/depth-note|depth-criterion|depth-answer|Exam-ready sequence|Insufficient:/);
 });
 check(c.id+" review shows guidance but no new automatic credit",()=>{
  const r={id:c.id,kind:"OSCE",uid:c.id,contentEdition:2,rubricVersion:2,checked:{},transcript:[]};ctx.rec=r;
  const out=run("stationReview(rec)");assert.match(out,/depth-criterion/);assert.equal(R.measure(r).earned,0);assert.equal(R.measure(r).total,items.reduce((a,x)=>a+x.weight,0));
 });
}
check("study search and format filtering",()=>{
 run("state=fresh();state.simHistory=[];state.simSession=null;session=null;tab='library';openNote('');StudyBenchmarkView.query('o40');render()");
 assert.match(html.innerHTML,/1 matching study topic/);assert.match(html.innerHTML,/data-id="o40"/);
 run("StudyBenchmarkView.query('');StudyBenchmarkView.kind('MEQ');render()");assert.match(html.innerHTML,/40 matching study topics/);assert.match(html.innerHTML,/data-id="m41"/);
 run("StudyBenchmarkView.kind('OSCE');render()");assert.match(html.innerHTML,/41 matching study topics/);
 run("StudyBenchmarkView.kind('');StudyBenchmarkView.query('');render()");assert.match(html.innerHTML,/81 matching study topics/);assert.match(html.innerHTML,/Page 1 of 9/);
});
check("all three new files in service worker assets",()=>{const sw=fs.readFileSync("sw.js","utf8");for(const f of ["osce-depth-content.js","osce-depth-marks.js","osce-depth.js"])assert.ok(sw.includes('"./'+f+'"'));});
console.log(n+" OSCE study-depth checks passed; "+criteria+" OSCE criteria covered; "+manual+" custom overrides, "+facts+" fact-specific case responses");
