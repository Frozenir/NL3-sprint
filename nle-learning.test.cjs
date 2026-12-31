/* New study bank acceptance and non-interference regression. */
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const html={innerHTML:""},storage={},listeners={},fields={},messages=[];
const ctx=vm.createContext({console,Intl,document:{getElementById:id=>id==="app"?html:fields[id]||null,querySelector:()=>null,addEventListener:(name,fn)=>(listeners[name]??=[]).push(fn),hidden:false,createElement:()=>({remove:()=>{}}),body:{appendChild:()=>{}}},window:{scrollTo:()=>{}},navigator:{},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},location:{protocol:"file:",hostname:""},setInterval:()=>1,clearInterval:()=>{},setTimeout:()=>1,clearTimeout:()=>{},requestAnimationFrame:()=>{},confirm:()=>true});
for(const [,f] of fs.readFileSync("index.html","utf8").matchAll(/<script src="([^"]+)"><\/script>/g))vm.runInContext(fs.readFileSync(f,"utf8"),ctx,{filename:f});
const run=x=>vm.runInContext(x,ctx);
const {B,R,E,BYID,D,SB}=run("({B:Batch7Learning,R:StrictRubric,E:ClinicalEngine,BYID,D:GuidedStudyData,SB:StudyBenchmark})");
const rec=(id,transcript=[])=>({id,kind:"OSCE",rubricVersion:2,contentEdition:2,checked:{},transcript});
const said=text=>({role:"candidate",mode:"report",text});
const status=(r,id)=>R.prepare(r).find(x=>x.id===id)?.evidence?.status;
const check=(name,fn)=>{fn();console.log("PASS "+name)};
check("Eight cases, 40 guided stages and 24 recalls; case notes and weighted, atomic practice marks",()=>{
 assert.equal(B.cases.length,8);assert.equal(B.guided.length,8);
 for(const c of B.cases){const rub=R.station(c.id);assert.ok(rub.items.length>=24);assert.ok(new Set(rub.items.map(i=>i.weight)).size>=3);assert.ok(SB.get(c.id));assert.equal(D.keys("g","gs-"+c.id).length,5);assert.equal(D.keys("r","gs-"+c.id).length,3);
 for(const f of c.hx){const reply=E.resolve(BYID[c.id],f.sample,"patient",{});assert.ok(reply.facts.includes(f.id),c.id+" "+f.id);assert.ok(reply.text.includes(f.answer));}
 const r=rec(c.id,c.hx.map(f=>({role:"patient",mode:"patient",text:f.answer,facts:[f.id]})));R.init(r);assert.equal(R.measure(r).earned,0);
 }
});
check("Pneumothorax regression: incomplete details do not get automatic credit; full details do",()=>{
 for(const [id,bad,good] of [
 ["site","mid-axillary","4th ICS at mid-axillary line"],
 ["support","Give oxygen","Give analgesia and oxygen if hypoxaemic"],
 ["fly","No flying","No flying until 7 days after complete resolution and no scuba diving"]]){
 const r=rec("o42",[said(bad)]);R.init(r);assert.notEqual(r.checked["strict:"+id],true);
 const q=rec("o42",[said(good)]);R.init(q);assert.equal(q.checked["strict:"+id],true);
 }
 const archived=rec("o42",[said("No flying")]);archived.strictInitialized=true;archived.checked["strict:fly"]=true;R.init(archived);assert.equal(R.measure(archived).earned,1,"existing reviewed marks preserved");
});
check("Antenatal inheritance claims require both result requests before recognition",()=>{
 const expect="25% beta-thalassemia Hb E disease";
 assert.notEqual(status(rec("o53",[said(expect)]),"disease"),"recognized");
 const row=text=>({role:"candidate",mode:"test",text,facts:E.resolve(BYID.o53,text,"test",{}).facts});
 const m=row("ขอผลเลือดมารดา"),f=row("ขอผลเลือดสามี");
 assert.ok(m.facts.includes("t0"));assert.ok(f.facts.includes("t1"));
 assert.equal(status(rec("o53",[m,f,said(expect)]),"disease"),"recognized");
 assert.notEqual(status(rec("o53",[m,f,said("25% Hb E trait")]),"disease"),"recognized");
});
check("Opening a new note links to its guided questions and timed exam still hides notes",()=>{
 run('state=fresh();state.simHistory=[];session=null;state.simSession=null;tab="library";openNote("o47")');
 assert.match(html.innerHTML,/data-guided-action="open" data-id="gs-o47"/);
 run('GuidedStudy.dispatch("open",{dataset:{id:"gs-o47"}})');
 assert.equal(run("tab"),"study");assert.match(html.innerHTML,/History: establish the nature of the swelling/);
 const before=run("JSON.stringify(state.simHistory)");
 run('GuidedStudy.dispatch("start",{dataset:{id:"gs-o47"}})');
 assert.doesNotMatch(html.innerHTML,/Tick what you had/);
 run('GuidedStudy.dispatch("spoken",{dataset:{}})');
 assert.match(html.innerHTML,/Tick what you had/);assert.equal(run("JSON.stringify(state.simHistory)"),before);
});
check("Both new scripts cached; source PDFs remain private",()=>{
 const sw=fs.readFileSync("sw.js","utf8");assert.match(sw,/batch7-osce\.js/);assert.match(sw,/batch7-notes\.js/);assert.doesNotMatch(sw,/Babylonica|\.pdf/);
});
