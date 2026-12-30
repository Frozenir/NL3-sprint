/* Verify full-bank study coverage and unchanged score/attempt behavior. */
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const html={innerHTML:""},storage={};
const ctx=vm.createContext({console,Intl,document:{getElementById:id=>id==="app"?html:null,querySelector:()=>null,addEventListener:()=>{},hidden:false,createElement:()=>({remove:()=>{}}),body:{appendChild:()=>{}}},window:{scrollTo:()=>{}},navigator:{},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},location:{protocol:"file:",hostname:""},setInterval:()=>1,clearInterval:()=>{},setTimeout:()=>1,clearTimeout:()=>{},requestAnimationFrame:()=>{},confirm:()=>true});
for(const [,f] of fs.readFileSync("index.html","utf8").matchAll(/<script src="([^"]+)"><\/script>/g))vm.runInContext(fs.readFileSync(f,"utf8"),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx),{OSCE,BYID,StrictRubric:R,StudyBenchmark:B,PaperEditions:P,OSCE_DEPTH_MARKS:M,OSCE_DEPTH_CONTENT:C,StudyBenchmarkView:V}=run("({OSCE,BYID,StrictRubric,StudyBenchmark,PaperEditions,OSCE_DEPTH_MARKS,OSCE_DEPTH_CONTENT,StudyBenchmarkView})")||{};
const current={contentEdition:P.CURRENT};let n=0,criteria=0,manual=0,facts=0;
const check=(name,fn)=>{fn();n++;};
check("full OSCE coverage",()=>{assert.equal(OSCE.length,46);assert.equal(Object.keys(C).length,44);assert.equal(Object.keys(B.topics).length,88);assert.ok(OSCE.every(c=>B.get(c.id)));});
for(const c of OSCE){
 const t=B.get(c.id),items=R.station(c.id).items;
 check(c.id+" referenced comprehensive note and study walkthrough",()=>{assert.ok(t.quick.length>=4&&t.sections.length>=5&&t.approach.length>=5);assert.ok(t.refs.length>=1&&t.refs.every(([l,u])=>l&&u.startsWith("https://")));});
 check(c.id+" exact criterion coverage",()=>{assert.deepEqual(Object.keys(t.criteria).sort(),Array.from(items,x=>x.id).sort());});
 for(const id of Object.keys(M[c.id]||{}))check(c.id+" custom guidance maps to existing key "+id,()=>assert.ok(items.some(x=>x.id===id),"Unknown guidance "+c.id+" "+id));
 for(const x of items)check(c.id+" "+x.id+" valid non-credit example",()=>{
  const a=B.criterion(c.id,x.id,current);
  assert.ok(a?.length>=2&&a[0].length>10&&a[1].length>4,c.id+" "+x.id+" "+JSON.stringify(a));assert.ok(!a[0].includes("undefined")&&!a[1].includes("undefined"));
  const say=run("(i,l)=>sayIt(BYID[i],StrictRubric.station(i).items.find(x=>x.id===l))")(c.id,x.id);
  if(x.fact){assert.ok(say,"No Thai question "+c.id+" "+x.id);assert.ok(V.criterion(c.id,x.id,current,x.weight,x.critical,say).includes('lang="th"'));}
  if(a.length===2)assert.match(V.criterion(c.id,x.id,current,x.weight,x.critical,say),/Insufficient/);else assert.equal(V.tip(c.id,x.id,current,x.weight,x.critical),"");
  if(!x.fact)assert.doesNotMatch(a.join(" "),/State this explicitly|Explicitly request or demonstrate|Name this specific|Demonstrate the required/,"Generic rule "+c.id+" "+x.id);
  if(M[c.id]?.[x.id])manual++; if(a[2])facts++;criteria++;
 });
 check(c.id+" accessible before an attempt and all modes",()=>{
  run("state=fresh();state.simHistory=[];state.simSession=null;session=null;tab='library';openNote("+JSON.stringify(c.id)+")");
  assert.match(html.innerHTML,/Quick review/);assert.doesNotMatch(html.innerHTML,/Watch out\.[^]*Watch out\./);
  run("StudyBenchmarkView.select('clinical');render()");assert.match(html.innerHTML,/depth-section/);
  run("StudyBenchmarkView.select('walkthrough');render()");assert.match(html.innerHTML,/Exam-ready sequence/);assert.match(html.innerHTML,/Insufficient/);
  assert.equal(run("state.simHistory.length"),0);
 });
 check(c.id+" old editions never show new guidance",()=>assert.equal(B.get(c.id,{}),undefined));
 check(c.id+" timed encounters do not expose answers",()=>{
  run("state=fresh();state.simHistory=[];state.simSession=null;session=null;startSim('OSCE',1,"+JSON.stringify(c.id)+");launchUnit()");
  assert.doesNotMatch(html.innerHTML,/depth-note|depth-criterion|depth-answer|Exam-ready sequence|Insufficient:/);
 });
 check(c.id+" review shows guidance but no new automatic credit",()=>{
  const r={id:c.id,kind:"OSCE",uid:c.id,contentEdition:2,rubricVersion:2,checked:{},transcript:[]};ctx.rec=r;
  const out=run("stationReview(rec)");assert.match(out,/depth-tip/);assert.doesNotMatch(out,/<details class="fold depth-tip"[^>]*\sopen/);assert.equal(R.measure(r).earned,0);assert.equal(R.measure(r).total,items.reduce((a,x)=>a+x.weight,0));
 });
}
check("one search covers every note; wards split them by exam",()=>{
 run("state=fresh();state.simHistory=[];state.simSession=null;session=null;tab='library';openNote('');noteSearch='o40';render()");
 assert.match(html.innerHTML,/1 note found/);assert.match(html.innerHTML,/data-id="o40"/);
 run("noteSearch='';render()");assert.match(html.innerHTML,/OSCE, 46/);assert.match(html.innerHTML,/MEQ, 42/);
 for(const kind of ["OSCE","MEQ"]){let seen=[];for(const w of run("WARDS.map(w=>w.id)")){run("StudyBenchmarkView.kind("+JSON.stringify(kind)+");noteWard="+JSON.stringify(w)+";render()");seen.push(...[...html.innerHTML.matchAll(/data-action="note" data-id="(\w+)"/g)].map(m=>m[1]));}
  assert.deepEqual(seen.sort(),Array.from(kind==="OSCE"?OSCE:run("ACTIVE_MEQ"),c=>c.id).sort());}
 run("noteWard='';StudyBenchmarkView.kind('OSCE')");
});
check("Thai words find the right study note",()=>{
 for(const [q,id] of [["ไข้","o13"],["ปวดหัว","o04"],["หอบ","o32"],["หอบหืด","o32"],["ตัวเหลือง","o20"],["ท้องเสีย เด็ก","o17"],["นมแม่","o36"]]){run("noteSearch="+JSON.stringify(q)+";render()");assert.ok(html.innerHTML.includes('data-id="'+id+'"'),q);}
 run("noteSearch='xyz';render()");assert.match(html.innerHTML,/0 notes found/);run("noteSearch=''");
 assert.ok(run("ACTIVE_BANK.every(c=>NOTE_WORDS[c.id])"));
});
check("quick review names the key treatment",()=>{
 for(const [id,...words] of [["o01","aspirin","PCI"],["o27","epinephrine 1 mg"],["o32","salbutamol","ipratropium","prednisolone","magnesium"],["o35","expectant","misoprostol","aspiration"],["o37","copper IUD","levonorgestrel","ulipristal"]])for(const w of words)assert.ok(B.get(id).quick.join(" ").includes(w),id+" "+w);
 for(const c of OSCE)assert.doesNotMatch(B.get(c.id).quick.join(" "),/\.\./);
});
check("own notes come before the library, and testing yourself hides the answers",()=>{
 run("state=fresh();state.simHistory=[];state.myNotes={o32:'x'};tab='library';openNote('')");
 assert.ok(html.innerHTML.indexOf('id="notelist"')<html.innerHTML.indexOf("depth-library"));assert.match(html.innerHTML,/has your note/);
 run("openNote('o32')");assert.ok(html.innerHTML.indexOf("Practise, no clock")<html.innerHTML.indexOf("depth-note"));
 run("StudyBenchmarkView.select('walkthrough');noteCover=true;render()");assert.doesNotMatch(html.innerHTML,/depth-marklist|Quick review|<h2>Remember/);run("noteCover=false");
});
check("all three new files in service worker assets",()=>{const sw=fs.readFileSync("sw.js","utf8");for(const f of ["osce-depth-content.js","osce-depth-marks.js","osce-depth.js","osce-quick.js","osce-mark-tips.js","note-words.js"])assert.ok(sw.includes('"./'+f+'"'));});
console.log(n+" OSCE study-depth checks passed; "+criteria+" OSCE criteria covered; "+manual+" custom overrides, "+facts+" fact-specific case responses");
