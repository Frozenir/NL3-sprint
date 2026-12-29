/* Targeted realism acceptance tests: original source-informed benchmark papers,
 * student-facing reveal timing, and auditable bilingual patient/examiner evidence. */
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const html={innerHTML:""};
const context=vm.createContext({console,Intl,document:{getElementById:id=>id==="app"?html:null,querySelector:()=>null,addEventListener:()=>{},hidden:false},window:{scrollTo:()=>{}},navigator:{},localStorage:{getItem:()=>null,setItem:()=>{}},location:{protocol:"file:",hostname:""},setInterval:()=>1,clearInterval:()=>{},setTimeout:()=>1,clearTimeout:()=>{},requestAnimationFrame:()=>{},confirm:()=>true});
for(const [,f] of fs.readFileSync("index.html","utf8").matchAll(/<script src="([^"]+)"><\/script>/g))vm.runInContext(fs.readFileSync(f,"utf8"),context,{filename:f});
const run=s=>vm.runInContext(s,context);
const {BYID,MEQ_EXAM,RealismMEQ,ClinicalEngine:E,StrictRubric:R,actors}=run("({BYID,MEQ_EXAM,RealismMEQ,ClinicalEngine,StrictRubric,actors})");
let n=0;const check=(name,fn)=>{fn();n++;console.log("PASS "+name)};
const resolve=(id,question,role="patient",ctx={})=>E.resolve(BYID[id],question,role,ctx);
for(const [id,query,want] of [
 ["o01","เจ็บตรงไหนครับ แล้วอาการเจ็บร้าวไปที่อื่นไหมครับ?",["site","radiation"]],
 ["o01","คนในบ้านเป็นโรคหัวใจก่อนอายุ 50 ปีไหม",["family"]],
 ["o01","Where exactly is the pain, and does it spread anywhere?",["site","radiation"]],
 ["o01","เจ็บแล้วร้าวทะลุไปหลังไหม",["tearing"]],
 ["o02","สั่นตอนวางมือเฉย ๆ หรือขณะกินข้าวครับ",["rest","action"]],
 ["o02","Does the tremor occur at rest or while writing?",["rest","action"]],
 ["o12","น้องดื่มนมวันละกี่กล่อง และกินเนื้อสัตว์ไหม",["milk","diet"]],
 ["o14","ก่อนมาวันนี้คุณเข้าใจเรื่องโรคของตัวเองอย่างไรบ้างคะ",["perception"]]
]){
 check(id+" "+query,()=>{const r=resolve(id,query);for(const k of want)assert.ok(r.facts.includes(k),JSON.stringify(r));assert.equal(r.mode,"patient");
 const items=R.prepare({id,transcript:[{role:"candidate",mode:r.mode,text:query,facts:r.facts,method:r.method,confidence:r.confidence}]});
 for(const k of want){const i=items.find(x=>x.fact===k);if(i)assert.equal(i.evidence?.status,"recognized",k);}
 });
}
check("No patient result from unasked, unprovided or refused history",()=>{
 for(const query of ["คุณเลี้ยงสุนัขพันธุ์อะไร","ไม่ได้ถามว่าปวดร้าวไปไหน"])assert.equal(resolve("o01",query).facts.length,0);
 assert.deepEqual([...resolve("o01","ร้าวไปไหนไหม").facts],["radiation"]);
 assert.deepEqual([...resolve("o12","กินดินไหม").facts],["pica"]);
});
check("CBC, PBS, reticulocytes and ferritin are separately requested and returned",()=>{
 let r=resolve("o12","ขอ CBC, PBS และ retic count","test");
 assert.deepEqual([...r.facts],["t0","t2","t3"]);assert.ok(r.text.includes("Hb 8.7")&&r.text.includes("Microcytosis")&&r.text.includes("44 ×10³"));
 r=resolve("o12","ขอผล ferritin","test");assert.deepEqual([...r.facts],["t1"]);
 assert.deepEqual([...resolve("o12","ขอ retic","test").facts],["t3"]);
 assert.deepEqual([...resolve("o12","ขอ CBC แต่ไม่ขอ retic","test").facts],["t0"]);
});
check("BBN changes only after disclosure; teach-back does not invent an unspoken plan",()=>{
 const ctx={};let r=resolve("o14","ผลตรวจไม่เป็นอย่างที่หวังค่ะ","report",ctx);assert.equal(ctx.disclosed,undefined);assert.ok(r.text.includes("พร้อมฟัง"));
 r=resolve("o14","ผลชิ้นเนื้อยืนยันว่าเป็นมะเร็งเต้านมค่ะ","report",ctx);assert.equal(ctx.disclosed,true);assert.ok(r.text.includes("มะเร็ง"));
 r=resolve("o14","ช่วยทวนสิ่งที่เข้าใจให้หมอฟังได้ไหมคะ","report",ctx);assert.ok(r.text.includes("ยังไม่รู้"));
 resolve("o14","เราจะตรวจเพิ่มเติมเพื่อประเมินระยะโรคและส่งต่อทีมรักษาค่ะ","report",ctx);assert.equal(ctx.planExplained,true);
 r=resolve("o14","ช่วยทวนสิ่งที่เข้าใจให้หมอฟังได้ไหมคะ","report",ctx);assert.ok(r.text.includes("ตรวจเพิ่มเติม"));
});
check("No answers in o02/o12 candidate stems or spontaneous opening",()=>{
 assert.ok(!/เขียน|ถือแก้ว|เดินช้า/.test(BYID.o02.stem+" "+actors.o02.opening));
 assert.ok(!/Hb|MCV|นมวัว|เนื้อสัตว์/.test(BYID.o12.stem+" "+actors.o12.opening));
});
for(const [id,c] of Object.entries(RealismMEQ.cases)){
 check(id+" exact integer marks, unique archived ID, timing and staged questions",()=>{
   assert.ok(BYID[c.original]&&BYID[id]&&c.original!==id);
   const pages=MEQ_EXAM[id];assert.equal(pages.flatMap(p=>p.questions).reduce((n,q)=>n+q.marks,0),100);
   for(const p of pages)for(const q of p.questions){assert.equal(q.weights.reduce((a,b)=>a+b,0),q.marks);assert.ok(q.weights.every(Number.isInteger)&&q.answer&&q.why);}
   assert.ok([22,23].includes(pages.reduce((n,p)=>n+p.minutes,0)));
   assert.ok(pages.some(p=>p.results.length));
 });
}
check("Benchmark entry visible; later ECG and labs hidden until their page",()=>{
 run('tab="exam";examKind="MEQ";render()');assert.doesNotMatch(html.innerHTML,/Realism pilot|Revised ·/);
 run('startSim("MEQ",1,"m41");launchUnit()');assert.ok(!html.innerHTML.includes("Wire crossing")&&!html.innerHTML.includes("ST elevation")&&!html.innerHTML.includes("hs-cTnI"));
 run('sim().page=1;render()');assert.ok(html.innerHTML.includes('aria-label="Enlarge 12-lead ECG"'));assert.ok(html.innerHTML.includes("hs-cTnI")&&!html.innerHTML.includes("90 นาที"));
 run('state.pictures=false;render()');assert.ok(html.innerHTML.includes("aVF +2.5 mm"));
});
check("No credit for examiner or patient messages alone",()=>{
 const r={id:"o01",kind:"OSCE",rubricVersion:2,checked:{},transcript:[{role:"patient",mode:"patient",facts:["site","radiation"],text:"เจ็บตรงกลางร้าวแขนซ้าย"}]};R.init(r);assert.equal(R.measure(r).earned,0);
});
console.log(n+" clinical realism acceptance checks passed");
