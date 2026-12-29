/* Independent regression gates for the eight pre-release standardized patients. */
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const html={innerHTML:""},storage={};
const ctx=vm.createContext({console,Intl,document:{getElementById:id=>id==="app"?html:null,querySelector:()=>null,addEventListener:()=>{},hidden:false,createElement:()=>({remove:()=>{}}),body:{appendChild:()=>{}}},window:{scrollTo:()=>{}},navigator:{},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},location:{protocol:"file:",hostname:""},setInterval:()=>1,clearInterval:()=>{},setTimeout:()=>1,clearTimeout:()=>{},requestAnimationFrame:()=>{},confirm:()=>true});
for(const [,f] of fs.readFileSync("index.html","utf8").matchAll(/<script src="([^"]+)"><\/script>/g))vm.runInContext(fs.readFileSync(f,"utf8"),ctx,{filename:f});
const run=s=>vm.runInContext(s,ctx);
const {BYID,ClinicalEngine:E,StrictRubric:R,Batch5OSCE:B,ClinicalProfiles,REF,actors}=run("({BYID,ClinicalEngine,StrictRubric,Batch5OSCE,ClinicalProfiles,REF,actors})");
let n=0;const check=(name,fn)=>{fn();n++;console.log("PASS "+name)};
const resolve=(id,text,mode="patient",ctx={})=>E.resolve(BYID[id],text,mode,ctx);
const row=(id,text,mode="patient",ctx={})=>({role:"candidate",mode,text,facts:resolve(id,text,mode,ctx).facts});
const status=(id,key,...transcript)=>R.prepare({id,kind:"OSCE",rubricVersion:2,contentEdition:2,checked:{},transcript}).find(r=>r.id===key)?.evidence?.status;
const said=text=>({role:"candidate",mode:"report",text});
for(const id of Object.keys(B.cases)){
 check(id+" complete stations, links, 24+ distinct criteria and authored history samples",()=>{
   const c=BYID[id],p=ClinicalProfiles.cases[id],r=R.station(id);assert.ok(c&&r.items.length>=24&&c.refs.every(k=>REF[k]));
   assert.equal(p.facts.length,new Set(p.facts.map(f=>f.id)).size);assert.equal(r.items.length,new Set(r.items.map(i=>i.id)).size);
   for(const f of p.facts){const x=resolve(id,f.sample);assert.ok(x.facts.includes(f.id),f.sample);assert.ok(x.text.includes(f.answer),f.sample);}
 });
 check(id+" unknown fact and premature teach-back must not fabricate history",()=>{
   const u=resolve(id,"คุณเลี้ยงสุนัขพันธุ์อะไรครับ");assert.ok(u.unavailable);assert.equal(u.facts.length,0);
   const b=resolve(id,"ช่วยทวนสิ่งที่หมออธิบายหน่อยค่ะ");assert.equal(b.facts.length,0);assert.doesNotMatch(b.text,/เข้าใจแล้ว|พอเข้าใจ/);
 });
 check(id+" patient dialogue and examiner statements never award marks",()=>{
   const r={id,kind:"OSCE",rubricVersion:2,checked:{},transcript:[{role:"patient",mode:"patient",text:actors[id].opening,facts:ClinicalProfiles.cases[id].facts.map(f=>f.id)},{role:"examiner",mode:"exam",text:"Normal examination"}]};
   R.init(r);assert.equal(R.measure(r).earned,0);
 });
 check(id+" opens timed practice room without leaking model answer; survives restore",()=>{
   run("state.simSession=null;session=null;startSim('OSCE',1,"+JSON.stringify(id)+");launchUnit()");
   assert.match(html.innerHTML,/Ask/);assert.match(html.innerHTML,/Explain/);assert.doesNotMatch(html.innerHTML,/Exam-ready model answer/);
   assert.equal(run("sim().queue[0]"),id);assert.equal(run("sim().contentEdition"),2);
   assert.equal(run("validateBackup(JSON.parse(JSON.stringify(state))).simSession.queue[0]"),id);
 });
}
check("HSIL result unavailable through patient opening; correct lab request reveals cytology",()=>{
 assert.doesNotMatch(actors.o34.opening,/HSIL/);assert.match(resolve("o34","ขอผล cervical cytology","test").text,/HSIL/);
 assert.notEqual(status("o34","hsil",said("HSIL high grade precancer")),"recognized");
 assert.equal(status("o34","hsil",row("o34","cervical cytology","test"),said("HSIL high grade precancer")),"recognized");
});
check("Pregnancy loss cannot receive diagnosis credit before repeat ultrasound",()=>{
 assert.notEqual(status("o35","loss",said("This is a miscarriage")),"recognized");
 assert.equal(status("o35","loss",row("o35","repeat ultrasound","test"),said("This is a miscarriage")),"recognized");
});
check("Shoulder independent active and passive ROM; diagnosis requires both",()=>{
 const x=row("o40","active range of motion","exam"),y=row("o40","passive range of motion","exam");
 assert.ok(x.facts.includes("e2")&&!x.facts.includes("e3"));assert.ok(y.facts.includes("e3")&&!y.facts.includes("e2"));
 assert.notEqual(status("o40","dx",x,said("Frozen shoulder")),"recognized");
 assert.equal(status("o40","dx",x,y,said("Frozen shoulder")),"recognized");
});
check("Medication and safety gates require explicit correct action",()=>{
 assert.notEqual(status("o37","lng",said("LNG")),"recognized");
 assert.equal(status("o37","lng",said("Give levonorgestrel 1.5 mg")),"recognized");
 assert.notEqual(status("o39","no_abx",said("Give antibiotics immediately")),"recognized");
 assert.equal(status("o39","no_abx",said("No immediate antibiotic")),"recognized");
 assert.notEqual(status("o36","room",said("Store for 4 hours at 30°C")),"recognized");
 assert.equal(status("o36","room",said("Store for 4 hours at 25°C")),"recognized");
 assert.notEqual(status("o41","cbti",said("Do not offer CBT-I")),"recognized");
 assert.equal(status("o41","cbti",said("Offer CBT-I")),"recognized");
});
check("All 8 new recall topics count as targeted OSCE; prior 40 MEQ remain active",()=>{
 const plan=run("ExpansionPlanner.prepare('OSCE',{})");for(const id of Object.keys(B.cases))assert.ok(plan.topics.some(t=>t.direct.includes(id)&&t.status==="Targeted"),id);
 assert.equal(run("ACTIVE_MEQ.length"),40);assert.equal(run("OSCE.length"),41);assert.equal(run("ACTIVE_BANK.length"),81);
});
console.log(n+" station expansion checks passed");
