const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
let html={innerHTML:""}, stored={}, listeners={};
const document={getElementById:id=>id==="app"?html:null,querySelector:()=>null,addEventListener:(name,fn)=>(listeners[name]??=[]).push(fn),hidden:false,createElement:()=>({remove:()=>{}}),body:{appendChild:()=>{}}};
const context=vm.createContext({console,document,localStorage:{getItem:k=>stored[k]||null,setItem:(k,v)=>stored[k]=v},window:{scrollTo:()=>{}},navigator:{},location:{protocol:"file:",hostname:""},setInterval:()=>1,clearInterval:()=>{},setTimeout:()=>1,clearTimeout:()=>{},requestAnimationFrame:()=>{},confirm:()=>true,Intl});
const run=s=>vm.runInContext(s,context);
const scripts=[...fs.readFileSync("index.html","utf8").matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(f,"utf8"),context,{filename:f});
let n=0;
function check(name,fn){fn();console.log("PASS "+name);n++}
check("Old bank retained and new cases/station available",()=>{assert.equal(run("MEQ.length"),28);assert.equal(run("OSCE.length"),21);assert.match(html.innerHTML,/One question at a time/);});
for(const id of ["m23","m24","m25","m26","m27","m28"]){
 check(id+" eight-stage case and 100 marks",()=>{
   assert.equal(run(`MEQ_EXAM.${id}.length`),8);
   assert.equal(run(`MEQ_EXAM.${id}.flatMap(p=>p.questions).reduce((n,q)=>n+q.marks,0)`),100);
   assert.equal(run(`MEQ_EXAM.${id}.reduce((n,p)=>n+p.minutes,0)`),27);
   assert.ok(run(`MEQ_EXAM.${id}.every(p=>p.questions.every(q=>q.answer&&q.why&&q.points.length>=1))`));
 });
 check(id+" timed flow, results hidden then shown, model withheld",()=>{
   run(`startSim("MEQ",1,"${id}"); launchUnit()`);
   assert.match(html.innerHTML,/1 \/ 8/);assert.doesNotMatch(html.innerHTML,/Investigation report · synthetic data|Exam-ready model answer/);
   run('saveAnswer(0,"test answer"); sim().sealed=true; saveAnswer(0,"late edit");');
   assert.equal(run('sim().answers["0-0"]'),"test answer");
   run('for(let i=0;i<4;i++)turnPage()');
   if(["m23","m24","m25"].includes(id))assert.match(html.innerHTML,/Investigation report · synthetic data/);
   assert.doesNotMatch(html.innerHTML,/Exam-ready model answer/);
   run('while(sim().phase==="running")turnPage()');
   assert.match(html.innerHTML,/Exam-ready model answer/);
   assert.match(html.innerHTML,/Performance by clinical skill/);
   assert.match(html.innerHTML,/test answer/);
   assert.match(html.innerHTML,/Investigation report · synthetic data/);
   run('scoreRecord(sim().completed[0]);');
   assert.equal(run('simRecord(sim().completed[0]).score'),0);
   assert.equal(run(`state.results["${id}:0"].score`),0);
   assert.ok(run('StudyUpgrade.mistakes(state.simHistory).length')>0);
   run('state.simSession=null;tab="today";render()');
   assert.match(html.innerHTML,/Missed marking criteria/);
 });
}
check("New dehydration examination findings are retrievable and scoped",()=>{
 for(const [query,re] of [["ขอตรวจตาลึก",/sunken/],["ตรวจ skin pinch",/skin pinch/],["ขอวัด capillary refill",/CRT 2/],["offer ORS to assess drinking",/Drinks eagerly/]])assert.match(run(`ClinicalEngine.resolve(BYID.o17,${JSON.stringify(query)},"exam",{}).text`),re);
 assert.match(run('ClinicalEngine.resolve(BYID.o17,"น้องฉี่ครั้งล่าสุดเมื่อไหร่","patient",{}).text'),/ฉี่น้อย|สี่ชั่วโมง/);
});
check("Patient and examiner statements never earn candidate marks",()=>{
  assert.equal(run('(()=>{const r={id:"o17",kind:"OSCE",rubricVersion:2,checked:{},transcript:[{role:"examiner",text:"some dehydration ORS 75 mL/kg over 4 h"}]};StrictRubric.init(r);return StrictRubric.measure(r).earned})()'),0);
});
check("Negated ORS does not get auto-credit",()=>{
 assert.equal(run('(()=>{const r={id:"o17",kind:"OSCE",rubricVersion:2,checked:{},transcript:[{role:"candidate",mode:"report",text:"do not give ORS"}]};StrictRubric.init(r);return !!r.checked["strict:oral"]})()'),false);
});
check("New station starts and saves with original scoring model",()=>{
 run('startSim("OSCE",1,"o17",true);launchUnit()');
 assert.match(html.innerHTML,/น้องถ่ายเหลว/);
 run('sim().transcript.push({role:"candidate",mode:"report",text:"some dehydration; ORS 75 mL/kg over 4 hours"});settleUnit(true)');
 assert.match(html.innerHTML,/Exam-ready station approach/);
 assert.match(html.innerHTML,/Clinical explanation/);
 assert.equal(run('simRecord(sim().completed[0]).checked["strict:classify"]'),true);
});
check("Existing saved keys remain accessible",()=>{
 run('state.results["m21:0"]={id:"m21",index:0,score:.75,rating:"building",due:0,at:1};save()');
 const data=JSON.parse(stored["nl3-sprint-v1"]);assert.equal(data.results["m21:0"].score,.75);
});
check("Library and progress views render",()=>{
 run('tab="library";render()');assert.match(html.innerHTML,/Detailed exam reference/);
 run('tab="progress";render()');assert.match(html.innerHTML,/Missed marking criteria/);
});
check("Historical slot totals and uniqueness",()=>{
 assert.equal(run("HistoryModel.records.length"),426);
 assert.equal(run('HistoryModel.filter({kind:"MEQ"}).length'),196);
 assert.equal(run('HistoryModel.filter({kind:"OSCE"}).length'),230);
 assert.equal(run('new Set(HistoryModel.records.map(r=>[r.kind,r.year,r.round,r.slot].join(":"))).size'),426);
 assert.equal(run("HistoryModel.official.length"),537);
 assert.equal(run('HistoryModel.filter({kind:"OSCE",year:2026,search:"essential tremor"}).length'),1);
 assert.equal(run('HistoryModel.filter({kind:"OSCE",year:2026,search:"essential tremor"})[0].round'),4);
 assert.equal(run('HistoryModel.filter({confidence:"uncertain"}).length'),7);
 assert.equal(run('HistoryModel.aggregate().reduce((n,g)=>n+g.counts.MEQ+g.counts.OSCE,0)'),426);
});
check("New stations have complete data and scoped patient answers",()=>{
 for(const [id,question,re] of [["o18","คู่นอนทราบสถานะ HIV ไหม",/ไม่ทราบสถานะ/],["o19","มือสั่นตอนวางมือบนตักไหม",/มือขวาสั่น/],["o20","น้องเกิดมากี่ชั่วโมง",/94 ชั่วโมง/],["o21","ตอนเช้าข้อฝืดนานไหม",/สิบนาที/]]){
  assert.match(run('ClinicalEngine.resolve(BYID.'+id+','+JSON.stringify(question)+',"patient",{}).text'),re);
  assert.ok(run('StrictRubric.station("'+id+'").items.length')>=24);
 }
});
check("New examination and investigation results are retrievable",()=>{
 for(const [id,mode,question,re] of [["o18","test","ขอผล HIV",/nonreactive/],["o19","exam","finger tap",/decrement/],["o20","test","ขอ TSB",/17.0 mg/],["o21","exam","range of motion",/110/]]){
  assert.match(run('ClinicalEngine.resolve(BYID.'+id+','+JSON.stringify(question)+','+JSON.stringify(mode)+',{}).text'),re);
 }
});
check("All history views render and self-check persists",()=>{
 for(const view of ["heatmap","archive","official","gaps"]){
   run('historyView='+JSON.stringify(view)+'; historyKind="MEQ"; historyFamily="All"; historySearch=""; historyTopic=""; historyPage=0');
   assert.match(run("historyPageView()"), /Exam intelligence/);
 }
 run('state.officialChecked??={};state.officialChecked[HistoryModel.official[0].id]=true;save()');
 assert.ok(Object.values(JSON.parse(stored["nl3-sprint-v1"]).officialChecked).some(Boolean));
 assert.equal(run('HistoryModel.officialFilter({status:"Checked",checked:state.officialChecked}).length'),1);
});
console.log(n+" upgrade checks passed");
