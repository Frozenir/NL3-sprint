const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const html={innerHTML:""},storage={},listeners={},fields={};
const ctx=vm.createContext({console,Intl,document:{getElementById:id=>id==="app"?html:fields[id]||null,querySelector:()=>null,addEventListener:(name,fn)=>(listeners[name]??=[]).push(fn),hidden:false,createElement:()=>({remove:()=>{}}),body:{appendChild:()=>{}}},window:{scrollTo:()=>{}},navigator:{},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},location:{protocol:"file:",hostname:""},setInterval:()=>1,clearInterval:()=>{},setTimeout:()=>1,clearTimeout:()=>{},requestAnimationFrame:()=>{},confirm:()=>true});
for(const [,f] of fs.readFileSync("index.html","utf8").matchAll(/<script src="([^"]+)"><\/script>/g))vm.runInContext(fs.readFileSync(f,"utf8"),ctx,{filename:f});
const run=x=>vm.runInContext(x,ctx),{D,S,P,R,OSCE,G}=run("({D:GuidedStudyData,S:StationLearning,P:PracticalSkills,R:StrictRubric,OSCE,G:GuidedExpansion})");
const act=(a,d={})=>run("GuidedStudy.dispatch("+JSON.stringify(a)+",{dataset:"+JSON.stringify(d)+"})");
const check=(name,fn)=>{fn();console.log("PASS "+name)};
const reviewed=(checked,at=10)=>({draft:"example",spoken:false,revealed:true,reviewed:true,checked,at});
check("Every original station has a guide; existing 18 topics/90 stages/54 recalls intact",()=>{
 assert.equal(D.topics.length,64);assert.equal(D.allRapid().length,54);
 assert.equal(D.topics.reduce((n,t)=>n+t.stages.length,0),466);
 assert.equal(G.topics.length,18);
 for(const c of OSCE)assert.ok(D.byTopic.has("gs-"+c.id),c.id);
 for(const c of OSCE.slice(0,46)){
  const t=D.byTopic.get("gs-"+c.id),all=t.stages.flatMap(s=>s.points),items=R.station(c.id).items;
  assert.equal(all.length,items.length,c.id);assert.equal(new Set(all.map(x=>x.criterion)).size,items.length);
  for(const x of items){const p=all.find(p=>p.criterion===x.id);assert.ok(p&&p.answer&&p.why);assert.equal(p.marks,x.weight||1);assert.equal(p.critical,!!x.critical);}
  assert.ok(t.refs.length);assert.ok(t.stages.every(s=>s.question&&s.context&&s.points.length));
 }
});
check("Manikin drills preserve order and do not answer later phases at the start",()=>{
 assert.equal(D.keys("g","gs-o30").length,6);assert.match(D.get("g:gs-o30:2").context,/no chest rise/);
 assert.match(D.get("g:gs-o30:3").context,/HR 52/);assert.match(D.get("g:gs-o30:4").context,/HR 78/);
 assert.doesNotMatch(D.get("g:gs-o30:0").context,/HR 78|HR 52/);
 assert.equal(D.keys("g","gs-o33").length,4);assert.doesNotMatch(D.get("g:gs-o33:0").context,/2160/);
 assert.match(D.get("g:gs-o33:3").context,/2160/);
});
check("Review ranks critical omissions above larger non-critical misses; incomplete/unreviewed excluded",()=>{
 const first=D.get("g:gs-o30:2"),crit=first.points.findIndex(p=>p.critical);assert.ok(crit>=0);
 const a={"g:gs-o30:2":reviewed(first.points.map((_,i)=>i).filter(i=>i!==crit)),"g:gs-o02:0":reviewed([]),"g:gs-o03:0":{...reviewed([]),reviewed:false}};
 const list=D.reviewPlan({answers:a});assert.equal(list[0].key,"g:gs-o30:2");assert.equal(list.length,2);assert.ok(list[0].safety);
});
check("Exam omission maps to the specific criterion; later correct guided answer removes recommendation, not exam data",()=>{
 const key=D.keys("g","gs-o42").find(k=>D.get(k).points.some(p=>p.criterion==="site"));
 const q=D.get(key),miss=[{id:"o42",kind:"OSCE",key:"strict:site",at:10,critical:false}];
 assert.equal(D.reviewPlan(null,miss)[0].key,key);
 const old={answers:{[key]:reviewed(q.points.map((_,i)=>i),9)}};assert.equal(D.reviewPlan(old,miss).length,1);
 old.answers[key].at=11;assert.equal(D.reviewPlan(old,miss).length,0);assert.equal(miss[0].key,"strict:site");
});
check("New batch station marked criteria keep old point order and map to exam omissions",()=>{
 const k=D.keys("g","gs-o47")[0],q=D.get(k),p=q.points[0];
 assert.ok(p.criterion);assert.equal(D.reviewPlan(null,[{id:"o47",kind:"OSCE",key:"strict:"+p.criterion,at:1}])[0].key,k);
});
check("Practical sheets appear in notes, have temporary ticks and supervision cautions",()=>{
 assert.equal(Object.keys(P.sheets).length,15);
 run('state=fresh();state.simHistory=[];session=null;state.simSession=null;tab="library";openNote("o33")');
 assert.match(html.innerHTML,/Practical rehearsal/);assert.match(html.innerHTML,/supervised manikin/);assert.match(html.innerHTML,/data-skill-check/);
 assert.match(html.innerHTML,/Guided questions/);
});
check("Priority page opens just one guided question, without changing past exam marks",()=>{
 run('state=fresh();state.simHistory=[];state.guidedStudy={version:1,answers:{"g:gs-o02:0":{draft:"example",revealed:true,reviewed:true,checked:[],at:3}},last:""};tab="study";GuidedStudy.home();render()');
 assert.match(html.innerHTML,/Review missed marks/);
 const before=run("JSON.stringify({results:state.results,simHistory:state.simHistory})");
 act("priority",{key:"g:gs-o02:0"});assert.match(html.innerHTML,/Tick what you had/);assert.match(html.innerHTML,/>Finish</);
 act("retry");assert.doesNotMatch(html.innerHTML,/Tick what you had/);
 act("spoken");assert.match(html.innerHTML,/Tick what you had/);
 assert.equal(run("JSON.stringify({results:state.results,simHistory:state.simHistory})"),before);
});
check("Adapted and procedural assets are cached; existing references remain private",()=>{
 const sw=fs.readFileSync("sw.js","utf8");assert.match(sw,/station-learning.js/);assert.match(sw,/practical-skills.js/);assert.doesNotMatch(sw,/\.pdf|Babylonica/);
});
