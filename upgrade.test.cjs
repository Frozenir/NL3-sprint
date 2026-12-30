const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
let html={innerHTML:""}, stored={}, listeners={};
const document={getElementById:id=>id==="app"?html:null,querySelector:()=>null,addEventListener:(name,fn)=>(listeners[name]??=[]).push(fn),hidden:false,createElement:()=>({remove:()=>{}}),body:{appendChild:()=>{}}};
const context=vm.createContext({console,document,localStorage:{getItem:k=>stored[k]||null,setItem:(k,v)=>stored[k]=v},window:{scrollTo:()=>{}},navigator:{},location:{protocol:"file:",hostname:""},setInterval:()=>1,clearInterval:()=>{},setTimeout:()=>1,clearTimeout:()=>{},requestAnimationFrame:()=>{},confirm:()=>true,Intl});
const run=s=>vm.runInContext(s,context);
const scripts=[...fs.readFileSync("index.html","utf8").matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(f,"utf8"),context,{filename:f});
let n=0;
function check(name,fn){fn();console.log("PASS "+name);n++}
check("Old bank retained and new cases/station available",()=>{assert.equal(run("MEQ.length"),82);assert.equal(run("OSCE.length"),46);assert.match(html.innerHTML,/Today's flow/);});
for(const id of ["m23","m24","m25","m26","m27","m28","m29","m30","m31","m32","m33","m34","m35","m36","m37","m38","m39","m40"]){
 check(id+" eight-stage case and 100 marks",()=>{
   assert.equal(run(`MEQ_EXAM.${id}.length`),8);
   assert.equal(run(`MEQ_EXAM.${id}.flatMap(p=>p.questions).reduce((n,q)=>n+q.marks,0)`),100);
   assert.equal(run(`MEQ_EXAM.${id}.reduce((n,p)=>n+p.minutes,0)`),27);
   assert.ok(run(`MEQ_EXAM.${id}.every(p=>p.questions.every(q=>q.answer&&q.why&&q.points.length>=1))`));
 });
 check(id+" timed flow, results hidden then shown, model withheld",()=>{
   run(`startSim("MEQ",1,"${id}"); launchUnit()`);
   assert.match(html.innerHTML,/aria-label="Page 1 of 8"/);assert.doesNotMatch(html.innerHTML,/Investigation report · synthetic data|Exam-ready model answer/);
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
   assert.match(html.innerHTML,/data-action="mistake"/);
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
 assert.equal(run('StrictRubric.prepare(simRecord(sim().completed[0])).find(x=>x.id==="classify").evidence?.status==="recognized"'),true);
});
check("Existing saved keys remain accessible",()=>{
 run('state.results["m21:0"]={id:"m21",index:0,score:.75,rating:"building",due:0,at:1};save()');
 const data=JSON.parse(stored["nl3-sprint-v1"]);assert.equal(data.results["m21:0"].score,.75);
});
check("Library and progress views render",()=>{
 run('openNote("m21")');assert.match(html.innerHTML,/The case, page by page/);assert.match(html.innerHTML,/<strong>Why/);run('openNote("")');
 run('tab="progress";render()');assert.match(html.innerHTML,/Steps you missed/);
});
check("Historical slot totals and uniqueness",()=>{
 assert.equal(run("HistoryModel.records.length"),426);
 assert.equal(run('HistoryModel.filter({kind:"MEQ"}).length'),196);
 assert.equal(run('HistoryModel.filter({kind:"OSCE"}).length'),230);
 assert.equal(run('new Set(HistoryModel.records.map(r=>[r.kind,r.year,r.round,r.slot].join(":"))).size'),426);
 assert.equal(run("HistoryModel.official.length"),623);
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
   assert.match(run("historyPageView()"), /Past exam topics/);
 }
 run('state.officialChecked??={};state.officialChecked[HistoryModel.official[0].id]=true;save()');
 assert.ok(Object.values(JSON.parse(stored["nl3-sprint-v1"]).officialChecked).some(Boolean));
 assert.equal(run('HistoryModel.officialFilter({status:"Checked",checked:state.officialChecked}).length'),1);
});
check("Council numbered rows reconcile by category and source",()=>{
 assert.equal(run('HistoryModel.officialFilter().length'),597);
 assert.equal(run('HistoryModel.officialFilter({scope:"Study aids"}).length'),26);
 assert.equal(run('HistoryModel.officialFilter({scope:"All"}).length'),623);
 for(const [category,count] of [["Presentation",84],["Emergency",50],["Disease",325],["Investigation",52],["Procedure",86]])assert.equal(run('HistoryModel.officialFilter({category:'+JSON.stringify(category)+'}).length'),count);
 assert.equal(run('HistoryModel.official.filter(r=>r.verified&&r.source==="2567").length'),511);
 assert.equal(run('HistoryModel.officialFilter({group:"clinical:2"}).length'),155);
 assert.equal(run('HistoryModel.officialFilter({group:"clinical:3"}).length'),170);
 assert.equal(run('new Set(HistoryModel.official.map(r=>r.id)).size'),623);
 assert.equal(run('new Set(HistoryModel.official.filter(r=>r.verified).map(r=>r.source+":"+r.code)).size'),597);
});
check("Source page and row citations preserve stable study IDs",()=>{
 for(const [id,code,page] of [["S-084","2.1.84",58],["S-134","2.2.50",60],["S-207","2.3.5 · G3 #6",64],["S-459","2.3.19 · G3 #2",72],["S-460","3.1.1",72],["S-478","3.1.19",73],["S-479","3.2.1",73],["S-511","3.3.27",74]]){
  assert.equal(run('CouncilData.byId["'+id+'"].code'),code);
  assert.equal(run('CouncilData.byId["'+id+'"].page'),page);
 }
 assert.equal(run('CouncilData.byId["S-537"].verified'),false);
 assert.equal(run('CouncilData.byId["S-536"].page'),10);
 assert.equal(run('CouncilData.byId["S-520"].page'),52);
});
check("Procedures are distinct across cross-listed levels",()=>{
 for(const [level,count] of [["1.1",30],["1.2",32],["2.1",18],["2.2",15],["3",13],["4",7]]){
  assert.equal(run('HistoryModel.officialFilter({group:"procedure:'+level+'"}).length'),count);
 }
 assert.equal(run('CouncilData.procedures.reduce((n,p)=>n+p.levels.length,0)'),115);
 assert.equal(run('CouncilData.procedures.filter(p=>p.levels.some(l=>l.startsWith("1."))).length'),62);
 assert.equal(run('CouncilData.byId["P-086"].topic'),"Vasectomy");
 assert.equal(run('CouncilData.byId["P-031"].levels.join(",")'),"1.2,2.1");
 assert.match(run('CouncilData.url(CouncilData.byId["P-031"])'),/MCACNL2012-2-2563.pdf#page=9$/);
 assert.equal(run('HistoryModel.officialFilter({search:"lumbar puncture",category:"Procedure"}).length'),2);
});
check("Targeted practice links and gaps are not automatic completion",()=>{
 assert.equal(run('Object.keys(CouncilData.caseLinks).length'),128);
 assert.ok(run('Object.keys(CouncilData.caseLinks).every(c=>!!BYID[c])'));
 assert.ok(run('Object.values(CouncilData.caseLinks).flat().every(id=>CouncilData.byId[id].verified)'));
 assert.ok(run('HistoryModel.targetedCases("S-085",BANK).some(c=>c.id==="m23")'));
 assert.equal(run('HistoryModel.targetedCases("S-085",BANK).some(c=>c.id==="o01")'),false);
 assert.equal(run('HistoryModel.officialFilter({coverage:"Targeted"}).length+HistoryModel.officialFilter({coverage:"Gap"}).length'),597);
 assert.equal(run('HistoryModel.councilBonus("m21",{})'),1.5);
 assert.equal(run('HistoryModel.councilBonus("m21",{"S-085":true})'),0);
 assert.equal(run('!!state.officialChecked["S-085"]'),false);
});
check("Council reference view, filters and saved progress remain compatible",()=>{
 run('historyView="official";historyScope="Verified";historyCategory="Procedure";historyGroup="procedure:1.2";historySearch="";historyCoverage="All";historyPage=0');
 const view=run("historyPageView()");
 assert.match(view,/32 matching entries/);
 assert.match(view,/86 unique procedures/);
 assert.match(view,/Abdominal paracentesis/);
 assert.match(view,/Post-internship · independent/);
 assert.match(view,/MCACNL2012-2-2563.pdf#page=9/);
 run('state.officialChecked["P-031"]=true;save()');
 const data=JSON.parse(stored["nl3-sprint-v1"]);
 assert.equal(data.officialChecked["S-001"],true);
 assert.equal(data.officialChecked["P-031"],true);
 assert.ok(fs.readFileSync("sw.js","utf8").includes('"./council-data.js"'));
});
check("Expansion map explicitly covers every distinct recall label",()=>{
 assert.equal(run('Object.keys(ExpansionMap).length'),145);
 assert.equal(run('new Set(HistoryModel.records.map(r=>r.topic)).size'),145);
 assert.ok(run('HistoryModel.records.every(r=>!!ExpansionMap[r.topic])'));
 assert.ok(run('Object.values(ExpansionMap).every(m=>m.rows.every(id=>!!CouncilData.byId[id])&&[...m.targeted,...m.related].every(id=>!!BYID[id]))'));
});
check("Expansion plans count each recall slot once by topic and format",()=>{
 assert.equal(run('ExpansionPlanner.prepare("All",{}).topics.length'),177);
 assert.equal(run('ExpansionPlanner.prepare("All",{}).topics.reduce((n,p)=>n+p.evidence.count+p.evidence.uncertain,0)'),426);
 assert.equal(run('ExpansionPlanner.prepare("All",{}).topics.reduce((n,p)=>n+p.evidence.uncertain,0)'),7);
 assert.equal(run('ExpansionPlanner.prepare("All",{}).topics.filter(p=>p.status!=="Targeted"&&p.evidence.count>0).length'),102);
});
check("Format-aware matching leaves subtype and cross-format gaps intact",()=>{
 assert.equal(run('ExpansionPlanner.prepare("MEQ",{}).topics.find(p=>p.topic==="Acute coronary syndrome / MI").status'),"Targeted");
 assert.equal(run('ExpansionPlanner.prepare("OSCE",{}).topics.find(p=>p.topic==="Acute coronary syndrome / MI").status'),"Targeted");
 assert.equal(run('ExpansionPlanner.prepare("OSCE",{}).topics.find(p=>p.topic==="Essential tremor").direct.join(",")'),"o02");
 assert.equal(run('ExpansionPlanner.prepare("All",{}).topics.filter(p=>p.topic==="Thalassemia / HbH disease").some(p=>p.status==="Targeted")'),false);
 assert.ok(run('ExpansionPlanner.prepare("OSCE",{}).topics.find(p=>p.topic==="HSIL / cervical cancer disclosure").related.includes("o14")'));
});
check("Council plans represent each clinical row twice and procedures once",()=>{
 assert.equal(run('ExpansionPlanner.prepare("MEQ",{}).council.length'),511);
 assert.equal(run('ExpansionPlanner.prepare("OSCE",{}).council.length'),597);
 assert.equal(run('ExpansionPlanner.prepare("All",{}).council.length'),1108);
 assert.equal(run('ExpansionPlanner.prepare("All",{}).council.filter(p=>p.status!=="Targeted").length'),919);
 assert.ok(run('ExpansionPlanner.prepare("All",{}).council.every(p=>p.rows.every(id=>CouncilData.byId[id].verified))'));
 assert.equal(run('ExpansionPlanner.prepare("OSCE",{}).council.filter(p=>p.rows[0]==="S-085")[0].status'),"Targeted");
});
check("Uncertain-only evidence does not earn recurrence or appear in recall batch",()=>{
 assert.ok(run('ExpansionPlanner.prepare("All",{}).topics.filter(p=>!p.evidence.count&&p.evidence.uncertain).every(p=>p.points.recurrence===0&&p.points.recent===0)'));
 assert.ok(run('ExpansionPlanner.batch(ExpansionPlanner.prepare("All",{})).filter(p=>p.origin==="Recall topic").every(p=>p.evidence.count>0)'));
});
check("Personalized priority uses only reviewed current-rubric results",()=>{
 const key="OSCE|Essential tremor";
 const score=st=>run('ExpansionPlanner.prepare("OSCE",'+JSON.stringify(st)+').topics.find(p=>p.key==='+JSON.stringify(key)+').points.performance');
 assert.equal(score({}),0);
 assert.equal(score({simHistory:[{id:"o02",score:0,reviewed:false,rubricVersion:2,at:1}]}),0);
 assert.equal(score({simHistory:[{id:"o02",score:0,reviewed:true,rubricVersion:1,at:1}]}),0);
 assert.equal(score({simHistory:[{id:"o02",score:20,reviewed:true,rubricVersion:2,at:1}]}),10);
 assert.equal(score({simHistory:[{id:"o02",score:20,reviewed:true,rubricVersion:2,at:1},{id:"o02",score:100,reviewed:true,rubricVersion:2,at:2}]}),0);
 assert.equal(run('ExpansionPlanner.prepare("OSCE",{simHistory:[{id:"o01",score:0,reviewed:true,rubricVersion:2,at:1}]}).topics.find(p=>p.topic==="Acute coronary syndrome / MI").points.performance'),0);
});
check("Checklist changes only review component; planner never mutates progress",()=>{
 const before=run('JSON.stringify(state)');
 assert.equal(run('ExpansionPlanner.prepare("MEQ",{}).council.find(p=>p.key==="MEQ|S-087").points.review'),8);
 assert.equal(run('ExpansionPlanner.prepare("MEQ",{officialChecked:{"S-087":true}}).council.find(p=>p.key==="MEQ|S-087").points.review'),0);
 run('ExpansionPlanner.batch(ExpansionPlanner.prepare("All",state))');
 assert.equal(run('JSON.stringify(state)'),before);
});
check("Build batch is deterministic, format-balanced and reserves Council-only topics",()=>{
 const batch=JSON.parse(run('JSON.stringify(ExpansionPlanner.batch(ExpansionPlanner.prepare("All",{})))'));
 assert.equal(batch.length,6);
 assert.equal(new Set(batch.map(p=>p.key)).size,6);
 for(const kind of ["MEQ","OSCE"]){
  const p=batch.filter(p=>p.kind===kind);
  assert.equal(p.length,3);
  assert.equal(p.filter(x=>x.origin==="Council row"&&x.evidence.count===0).length,1);
  assert.ok(p.every(x=>x.status!=="Targeted"));
 }
 assert.equal(run('ExpansionPlanner.batch(ExpansionPlanner.prepare("OSCE",{}),{kind:"OSCE",perFormat:5}).length'),5);
 assert.ok(run('ExpansionPlanner.batch(ExpansionPlanner.prepare("OSCE",{}),{kind:"OSCE"}).some(p=>p.origin==="Council row"&&CouncilData.byId[p.verified[0]].category==="Procedure")'));
 assert.equal(run('JSON.stringify(ExpansionPlanner.batch(ExpansionPlanner.prepare("All",{})))'),JSON.stringify(batch));
});
check("Planner source links, score decomposition, search and export",()=>{
 assert.ok(run('ExpansionPlanner.prepare("All",{}).topics.every(p=>p.score===Object.values(p.points).reduce((a,b)=>a+b,0))'));
 assert.equal(run('ExpansionPlanner.filter(ExpansionPlanner.prepare("All",{}),{source:"Council row",kind:"OSCE",category:"Procedure",status:"All"}).length'),86);
 assert.equal(run('ExpansionPlanner.filter(ExpansionPlanner.prepare("All",{}),{source:"Recall topic",kind:"OSCE",status:"All",search:"essential tremor"}).length'),1);
 const exported=JSON.parse(run('JSON.stringify(ExpansionPlanner.exportBriefs(ExpansionPlanner.batch(ExpansionPlanner.prepare("All",{}))))'));
 assert.equal(exported.items.length,6);
 assert.ok(exported.items.every(p=>p.authoring.length&&p.validation.length&&p.council.length));
 assert.ok(exported.items.some(p=>p.council.some(r=>r.link.includes("MCACNL2012-2-2563.pdf"))));
 assert.ok(exported.items.every(x=>!["score","weak","points","simHistory","checked","transcript"].some(k=>Object.hasOwn(x,k))));
});
check("Planner UI uses existing navigation, real filters, and offline assets",()=>{
 run('plannerKind="All";plannerOrigin="Recall topic";plannerStatus="Gap";plannerCategory="All";plannerSearch="";plannerBatchSize="3";historyView="planner";historyPage=0;tab="history";render()');
 assert.match(html.innerHTML,/Next case build batch/);assert.match(html.innerHTML,/Ranked backlog/);assert.match(html.innerHTML,/Export build brief/);assert.match(html.innerHTML,/Next case build batch/);
 run('plannerKind="OSCE";plannerOrigin="Council row";plannerStatus="All";plannerCategory="Procedure";plannerSearch="lumbar puncture";historyPage=0;render()');
 assert.match(html.innerHTML,/Adult lumbar puncture/);assert.match(html.innerHTML,/Pediatric lumbar puncture/);
 assert.ok(fs.readFileSync("sw.js","utf8").includes('"./expansion-map.js"'));
 assert.ok(fs.readFileSync("sw.js","utf8").includes('"./expansion-planner.js"'));
});
check("Existing case selection uses a bounded exact-topic recall signal",()=>{
 assert.ok(run('BANK.every(c=>ExpansionPlanner.caseBonus(c.id,c.kind,{})>=0&&ExpansionPlanner.caseBonus(c.id,c.kind,{})<=14)'));
 assert.ok(run('ExpansionPlanner.caseBonus("m23","MEQ",{})>ExpansionPlanner.caseBonus("o01","OSCE",{})'));
 assert.equal(run('ExpansionPlanner.caseBonus("o14","OSCE",{})'),0);
 assert.equal(run('makeQueue("OSCE",1,"o19")[0]'),"o19");
 assert.equal(run('new Set(makeQueue("MEQ",5,"")).size'),5);
});
check("Phase 5 Council links and planner automatically close the intended format gaps",()=>{
 for(const [k,topic,id] of [["MEQ","Functional / uninvestigated dyspepsia","m29"],["MEQ","Bacterial pneumonia / complications","m30"],["OSCE","Acute coronary syndrome / MI","o22"],["OSCE","Periodic paralysis","o23"]]){
  const p=JSON.parse(run('JSON.stringify(ExpansionPlanner.prepare('+JSON.stringify(k)+',{}).topics.find(p=>p.topic==='+JSON.stringify(topic)+'))'));
  assert.equal(p.status,"Targeted");assert.ok(p.direct.includes(id));
 }
 assert.ok(run('HistoryModel.targetedCases("S-087",BANK).some(c=>c.id==="m31")'));
 assert.ok(run('HistoryModel.targetedCases("P-006",BANK).some(c=>c.id==="o24")'));
 assert.equal(run('ExpansionPlanner.prepare("OSCE",{}).council.find(p=>p.key==="OSCE|P-006").status'),"Targeted");
 assert.equal(run('ExpansionPlanner.prepare("OSCE",{}).council.find(p=>p.key==="OSCE|P-001").status'),"Targeted");
 assert.ok(run('ExpansionPlanner.batch(ExpansionPlanner.prepare("All",{})).every(p=>p.status!=="Targeted")'));
 assert.equal(run('!!state.officialChecked["P-006"]'),false);
});
check("Phase 5 stations return scoped bilingual and investigation findings",()=>{
 for(const [id,role,q,re] of [["o22","patient","เจ็บร้าวไปไหนไหม",/แขนซ้ายและกราม/],["o22","test","ECG",/ST depression/],["o22","test","ขอ troponin",/112 ng\/L/],["o23","patient","มีใจสั่น น้ำหนักลดไหม",/ร้อนง่าย/],["o23","exam","ตรวจ power",/2\/5/],["o23","test","ขอผล potassium",/2.4 mmol\/L/],["o23","test","TSH",/below 0.01/]]){
  assert.match(run('ClinicalEngine.resolve(BYID.'+id+','+JSON.stringify(q)+','+JSON.stringify(role)+',{}).text'),re);
 }
});
check("Manikin withholds post-attempt findings until explicit transition",()=>{
 const details=JSON.parse(run('JSON.stringify((()=>{const ctx={};const ask=(q,role)=>ClinicalEngine.resolve(BYID.o24,q,role,ctx);return [ask("capnography","test"),ask("physical examination","exam"),ask("do not simulate intubation attempt","exam"),ask("chest rise","exam"),ask("จำลองใส่ท่อ","exam"),ask("capnography","test"),ask("chest rise","exam"),ask("capnography","test")];})())'));
 assert.match(details[0].text,/No post-attempt waveform/);assert.equal(details[0].facts.length,0);
 assert.doesNotMatch(details[1].text,/After the simulated attempt/);
 assert.doesNotMatch(details[2].text,/completed the fixed simulated/);
 assert.match(details[3].text,/not available yet/);assert.ok(details[4].facts.includes("airwayAttempt"));
 assert.match(details[5].text,/no sustained exhaled/);assert.ok(details[5].facts.includes("t0"));
 assert.match(details[6].text,/some chest movement/);assert.ok(details[7].facts.includes("t0"));
});
check("Candidate-only marks: premature capnography, negated diagnosis and examiner results do not score",()=>{
 const mark=(id,transcript,key)=>run('(()=>{const r={id:'+JSON.stringify(id)+',kind:"OSCE",rubricVersion:2,checked:{},transcript:'+JSON.stringify(transcript)+'};StrictRubric.init(r);return StrictRubric.prepare(r).find(x=>x.id=== '+JSON.stringify(key)+')?.evidence?.status==="recognized"})()');
 assert.equal(mark("o24",[{role:"candidate",mode:"test",text:"check capnography",facts:[]}],"waveform"),false);
 assert.equal(mark("o24",[{role:"examiner",mode:"test",text:"capnography",facts:["t0"]}],"waveform"),false);
 assert.equal(mark("o24",[{role:"candidate",mode:"test",text:"capnography",facts:["t0"]}],"waveform"),true);
 assert.equal(mark("o22",[{role:"candidate",mode:"report",text:"ไม่ใช่ NSTEMI"}],"dx_nstemi"),false);
 assert.equal(mark("o22",[{role:"candidate",mode:"report",text:"NSTEMI"}],"dx_nstemi"),false);
 assert.equal(mark("o22",[{role:"candidate",mode:"test",text:"ECG",facts:["t0"]},{role:"candidate",mode:"test",text:"troponin",facts:["t1"]},{role:"candidate",mode:"report",text:"NSTEMI"}],"dx_nstemi"),true);
 assert.equal(mark("o23",[{role:"candidate",mode:"report",text:"thyrotoxic periodic paralysis"}],"dx_tpp"),false);
 assert.equal(mark("o23",[{role:"candidate",mode:"test",text:"potassium",facts:["t0"]},{role:"candidate",mode:"test",text:"TSH",facts:["t2"]},{role:"candidate",mode:"report",text:"thyrotoxic periodic paralysis"}],"dx_tpp"),true);
});
check("Manikin UI, staged transcript, strict review and persisted station score",()=>{
 run('startSim("OSCE",1,"o24",true);launchUnit()');
 assert.match(html.innerHTML,/Manikin room/);
 assert.match(html.innerHTML,/Supervised manikin scenario/);
 assert.equal(run('sim().transcript[0].role'),"examiner");
 run('(()=>{const s=sim();for(const [text,role] of [["capnography","test"],["จำลองใส่ท่อ","exam"],["capnography","test"],["No sustained waveform means esophageal tube","report"],["call senior help immediately","report"],["remove tube","report"]]){const response=ClinicalEngine.resolve(BYID.o24,text,role,s.patientContext);s.transcript.push({role:"candidate",mode:response.mode,text,facts:response.facts||[]},{role:"examiner",text:response.text})}})();settleUnit(true)');
 assert.match(html.innerHTML,/Exam-ready station approach/);
 assert.equal(run('StrictRubric.prepare(simRecord(sim().completed[0])).find(x=>x.id==="waveform").evidence?.status==="recognized"'),true);
 assert.equal(run('StrictRubric.prepare(simRecord(sim().completed[0])).find(x=>x.id==="interpret_absence").evidence?.status==="recognized"'),true);
 run('scoreRecord(sim().completed[0])');
 assert.ok(run('simRecord(sim().completed[0]).score')>0);
 assert.ok(JSON.parse(stored["nl3-sprint-v1"]).results["o24:0"]);
});
check("Phase 5 assets and references are present and retained offline",()=>{
 for(const f of ["batch1-meq.js","batch1-osce.js"]){
  assert.ok(scripts.includes(f));assert.ok(fs.readFileSync("sw.js","utf8").includes('"./'+f+'"'));
 }
 for(const id of ["m29","m30","m31","o22","o23","o24"])assert.ok(run('BYID.'+id+'.refs.every(k=>Array.isArray(REF[k])&&REF[k][1].startsWith("https://"))'));
});

check("Phase 6 recall links retained; Phase 7 adds neonatal procedural-format practice",()=>{
 for(const [format,topic,id] of [["MEQ","PCOS","m32"],["MEQ","Burn / inhalation injury","m33"],["OSCE","Upper GI bleeding / peptic ulcer","o26"],["OSCE","HIV testing / counselling","o25"]]){
  const x=JSON.parse(run('JSON.stringify(ExpansionPlanner.prepare('+JSON.stringify(format)+',{}).topics.find(p=>p.topic==='+JSON.stringify(topic)+'))'));
  assert.equal(x.status,"Targeted");assert.ok(x.direct.includes(id));
 }
 assert.equal(run('ExpansionPlanner.prepare("MEQ",{}).council.find(p=>p.key==="MEQ|S-125").status'),"Targeted");
 assert.equal(run('ExpansionPlanner.prepare("OSCE",{}).council.find(p=>p.key==="OSCE|P-018").status'),"Targeted");
 assert.equal(run('CouncilData.rows.filter(r=>r.verified&&CouncilData.targets[r.id]?.length).length'),149);
});
const encounter=(id,inputs)=>JSON.parse(run('JSON.stringify((()=>{const ctx={};return '+JSON.stringify(inputs)+'.map(([q,role])=>ClinicalEngine.resolve(BYID.'+id+',q,role,ctx))})())'));
check("HIV station patient speaks scoped history; no invented testing history or unsupported exam details",()=>{
 const r=encounter("o25",[["ครั้งสุดท้ายที่มีเพศสัมพันธ์เมื่อไร","patient"],["ใช้ถุงยางไหม","patient"],["เคยตรวจ HIV ไหม","patient"],["คุณเลี้ยงสุนัขพันธุ์อะไร","patient"]]);
 assert.ok(r[0].facts.includes("exposure"));assert.match(r[0].text,/หกสัปดาห์/);
 assert.deepEqual(r[1].facts,["condom"]);assert.deepEqual(r[2].facts,["prior_test"]);
 assert.ok(r[3].unavailable);assert.deepEqual(r[3].facts,[]);
});
check("HIV result stages and patient reaction depend on actual requested results",()=>{
 const r=encounter("o25",[["คุณติดเชื้อ HIV","report"],["HIV result","test"],["second sample","test"],["คุณติดเชื้อ HIV","report"],["confirm A2 A3","test"],["second sample","test"],["คุณติดเชื้อ HIV","report"]]);
 assert.match(r[0].text,/ยังไม่ทราบ/);
 assert.deepEqual(r[1].facts,["t0"]);assert.doesNotMatch(r[1].text,/A3 reactive|HIV positive/);
 assert.deepEqual(r[2].facts,[]);assert.match(r[2].text,/supplemental/);
 assert.deepEqual(r[3].facts,[]);assert.match(r[3].text,/ยืนยันได้เลย/);
 assert.deepEqual(r[4].facts,["t1"]);assert.match(r[4].text,/A2 and A3 reactive/);
 assert.deepEqual(r[5].facts,["t2"]);assert.match(r[5].text,/independently collected/);
 assert.deepEqual(r[6].facts,["disclosure"]);assert.match(r[6].text,/รักษาได้ไหม/);
});
check("UGIB station distinguishes history, instability and pending endoscopy",()=>{
 const r=encounter("o26",[["ถ่ายดำกี่ครั้ง","patient"],["กินยาแก้ปวดอะไรไหม","patient"],["มีหน้ามืดไหม","patient"],["vital signs","exam"],["CBC","test"],["EGD","test"]]);
 assert.match(r[0].text,/สามครั้ง/);assert.match(r[1].text,/ไดโคลฟีแนค/);assert.match(r[2].text,/ไม่ได้หมดสติ/);
 assert.match(r[3].text,/91\/58/);assert.match(r[4].text,/8.2 g\/dL/);assert.match(r[5].text,/not yet been performed/);
});
check("Adult CPR does not disclose future findings, accept negated commands or skip pulse/rhythm reassessment",()=>{
 const r=encounter("o27",[["simulate 2-minute CPR cycle","exam"],["potassium","test"],["capnography","test"],["check breathing and pulse","exam"],["ECG","test"],["simulate 2-minute CPR cycle","exam"],["potassium","test"],["do not simulate 2-minute CPR cycle","exam"],["simulate 2-minute CPR cycle","exam"],["check pulse","exam"],["ECG","test"],["จำลอง CPR รอบ 2 นาที","exam"],["check pulse","exam"],["ECG","test"],["BP","exam"],["simulate 2-minute CPR cycle","exam"]]);
 assert.equal(r[0].facts.length,0);assert.match(r[1].text,/not available/);assert.match(r[2].text,/No advanced airway/);
 assert.ok(r[3].facts.includes("pulse0"));assert.deepEqual(r[4].facts,["rhythm0"]);
 assert.deepEqual(r[5].facts,["cprCycle1"]);assert.match(r[6].text,/7.1 mmol\/L/);
 assert.equal(r[7].facts.length,0);assert.equal(r[8].facts.length,0);
 assert.match(r[9].text,/No definite central pulse/);assert.deepEqual(r[10].facts,["rhythm1"]);
 assert.deepEqual(r[11].facts,["cprCycle2"]);assert.match(r[12].text,/pulse is now palpable/);assert.deepEqual(r[13].facts,["rhythm2"]);
 assert.match(r[14].text,/92\/58/);assert.match(r[15].text,/complete/);
 assert.match(encounter("o27",[["check pulse","exam"]])[0].text,/No definite/);
});
check("Phase 6 strict scoring requires returned observations before interpretation",()=>{
 const mark=(id,records,key)=>run('(()=>{const r={id:'+JSON.stringify(id)+',kind:"OSCE",rubricVersion:2,checked:{},transcript:'+JSON.stringify(records)+'};StrictRubric.init(r);return StrictRubric.prepare(r).find(x=>x.id==='+JSON.stringify(key)+')?.evidence?.status==="recognized"})()');
 const candidate=(text,mode="report",facts=[])=>({role:"candidate",text,mode,facts});
 assert.equal(mark("o25",[candidate("คุณติดเชื้อ HIV")],"dx_hiv"),false);
 assert.equal(mark("o25",[{role:"examiner",text:"positive",facts:["t1"]},candidate("คุณติดเชื้อ HIV")],"dx_hiv"),false);
 assert.equal(mark("o25",[candidate("confirm A2 A3","test",["t1"]),candidate("คุณติดเชื้อ HIV")],"dx_hiv"),true);
 assert.equal(mark("o25",[candidate("HIV result","test",["t0"]),candidate("screen reactive not confirmed")],"screen_uncertain"),true);
 assert.equal(mark("o25",[candidate("confirm A2 A3","test",[])],"confirm"),false);
 assert.equal(mark("o27",[candidate("PEA")],"dx_pea"),false);
 const observations=[candidate("check pulse","exam",["pulse0"]),candidate("ECG","test",["rhythm0"])];
 assert.equal(mark("o27",[...observations,candidate("PEA")],"dx_pea"),true);
 assert.equal(mark("o27",[...observations,candidate("not PEA")],"dx_pea"),false);
 assert.equal(mark("o27",[...observations,candidate("PEA is nonshockable")],"no_shock"),true);
 assert.equal(mark("o27",[...observations,candidate("epinephrine 1 mg IV ASAP")],"epi"),true);
 assert.equal(mark("o27",[...observations,candidate("epinephrine 0.1 mg IV ASAP")],"epi"),false);
 assert.equal(mark("o27",[candidate("ROSC")],"rosc"),false);
 assert.equal(mark("o27",[candidate("ECG","test",["rhythm2"]),candidate("check pulse","exam",["pulse2"]),candidate("ROSC")],"rosc"),true);
});
check("Phase 6 manikin ready screen and simulation keep the actual procedure limitation explicit",()=>{
 run('startSim("OSCE",1,"o27",true)');
 assert.match(html.innerHTML,/instructor-led manikin encounter/);
 run('launchUnit()');assert.match(html.innerHTML,/manual procedural competence/);
 assert.equal(run('sim().transcript[0].role'),"examiner");
 run('settleUnit(true)');assert.match(html.innerHTML,/Exam-ready station approach/);
});
check("Phase 6 assets and references retained offline",()=>{
 for(const f of ["batch2-meq.js","batch2-osce.js"]){assert.ok(scripts.includes(f));assert.ok(fs.readFileSync("sw.js","utf8").includes('"./'+f+'"'));}
 for(const id of ["m32","m33","m34","o25","o26","o27"])assert.ok(run('BYID.'+id+'.refs.every(k=>Array.isArray(REF[k])&&REF[k][1].startsWith("https://"))'));
});

check("Phase 7 targeted cases close the selected format and Council gaps",()=>{
 for(const [format,topic,id] of [["MEQ","Pelvic fracture / hemorrhagic shock","m35"],["MEQ","Septic abortion","m36"],["OSCE","Type 2 diabetes / dyslipidemia","o28"],["OSCE","AUB / fibroid / heavy menstrual bleeding","o29"]]){
  const x=JSON.parse(run('JSON.stringify(ExpansionPlanner.prepare('+JSON.stringify(format)+',{}).topics.find(p=>p.topic==='+JSON.stringify(topic)+'))'));
  assert.equal(x.status,"Targeted");assert.ok(x.direct.includes(id));
 }
 assert.equal(run('ExpansionPlanner.prepare("MEQ",{}).council.find(p=>p.key==="MEQ|S-123").status'),"Targeted");
 assert.ok(run('HistoryModel.targetedCases("P-018",BANK).some(c=>c.id==="o30")'));
 assert.equal(run('!!state.officialChecked["P-018"]'),false);
});
check("DM patient history is scoped and results retain consistent chronic kidney/lipid risk",()=>{
 const r=encounter("o28",[["กินยาอะไรอยู่ครับ","patient"],["ลืมกินยาไหม","patient"],["น้ำตาลต่ำบ้างไหม","patient"],["สูบบุหรี่ไหม","patient"],["HbA1c","test"],["lipid profile","test"],["UACR","test"],["eGFR","test"],["คุณเลี้ยงสุนัขพันธุ์อะไร","patient"]]);
 assert.deepEqual(r[0].facts,["meds"]);assert.match(r[0].text,/metformin 500/);
 assert.deepEqual(r[1].facts,["adherence"]);assert.match(r[1].text,/สามวันต่อสัปดาห์/);
 assert.deepEqual(r[2].facts,["hypoglycemia"]);assert.deepEqual(r[3].facts,["smoking"]);
 assert.deepEqual(r[4].facts,["t0"]);assert.match(r[4].text,/8.4%/);
 assert.deepEqual(r[5].facts,["t1"]);assert.match(r[5].text,/LDL-C 151/);
 assert.deepEqual(r[6].facts,["t3"]);assert.match(r[6].text,/64 mg\/g.*52 mg\/g four months/);
 assert.deepEqual(r[7].facts,["t2"]);assert.match(r[7].text,/eGFR 75/);
 assert.ok(r[8].unavailable);assert.deepEqual(r[8].facts,[]);
});
check("AUB patient history and investigations distinguish plausible structural lesion from pending pathology",()=>{
 const r=encounter("o29",[["ประจำเดือนครั้งสุดท้ายเมื่อไร","patient"],["เปลี่ยนผ้าอนามัยกี่แผ่น","patient"],["มีเลือดออกหลังมีเพศสัมพันธ์ไหม","patient"],["มีหน้ามืดไหม","patient"],["urine pregnancy test","test"],["CBC","test"],["ferritin","test"],["TVS","test"],["endometrial biopsy","test"]]);
 assert.deepEqual(r[0].facts,["lmp"]);assert.deepEqual(r[1].facts,["quantity"]);assert.match(r[1].text,/หนึ่งถึงสองชั่วโมง/);
 assert.deepEqual(r[2].facts,["intermenstrual"]);assert.match(r[2].text,/ไม่มีเลือดหลังมีเพศสัมพันธ์/);
 assert.deepEqual(r[3].facts,["fatigue"]);assert.match(r[3].text,/ไม่หน้ามืด/);
 assert.deepEqual(r[4].facts,["t0"]);assert.match(r[4].text,/negative/);
 assert.match(r[5].text,/9.4 g\/dL/);assert.match(r[6].text,/9 ng\/mL/);
 assert.deepEqual(r[7].facts,["t3"]);assert.match(r[7].text,/submucosal fibroid/);
 assert.match(r[8].text,/not yet been performed/);
});
check("Newborn instructor stage gates block premature compression, skip attempts and future results",()=>{
 const r=encounter("o30",[
  ["simulate chest compressions and ventilation 60 seconds","exam"],
  ["glucose","test"],["HR and chest rise","exam"],
  ["simulate initial steps","exam"],["simulate ventilation 30 seconds","exam"],
  ["HR and breathing","exam"],["simulate ventilation 30 seconds","exam"],
  ["HR and chest rise","exam"],["simulate compressions and ventilation 60 seconds","exam"],
  ["do not simulate corrected ventilation 30 seconds","exam"],["simulate corrected ventilation 30 seconds","exam"],
  ["simulate compressions and ventilation 60 seconds","exam"],["HR and chest rise","exam"],
  ["simulate compressions and ventilation 60 seconds","exam"],["HR and breathing","exam"],
  ["simulate do not stop compressions and continue ventilation 30 seconds","exam"],
  ["simulate stop compressions and continue ventilation 30 seconds","exam"],["HR and breathing","exam"],["glucose","test"],
  ["simulate initial steps","exam"]
 ]);
 assert.deepEqual(r[0].facts,[]);assert.match(r[1].text,/no post-resuscitation.*available yet/i);
 assert.doesNotMatch(r[2].text,/HR 80|HR 55|HR 52|HR 78|HR 132/);
 assert.deepEqual(r[3].facts,["nrpStep1"]);assert.deepEqual(r[4].facts,[]);
 assert.deepEqual(r[5].facts,["hr1","breathing1"]);assert.match(r[5].text,/HR 80/);
 assert.deepEqual(r[6].facts,["nrpStep2"]);assert.deepEqual(r[7].facts,["hr2","chest2"]);assert.match(r[7].text,/No visible chest movement/);
 assert.deepEqual(r[8].facts,[]);assert.deepEqual(r[9].facts,[]);
 assert.deepEqual(r[10].facts,["nrpStep3"]);assert.deepEqual(r[11].facts,[]);
 assert.deepEqual(r[12].facts,["hr3","chest3"]);assert.match(r[12].text,/HR 52/);assert.match(r[12].text,/Visible bilateral chest movement/);
 assert.deepEqual(r[13].facts,["nrpStep4"]);assert.match(r[14].text,/HR 78/);
 assert.deepEqual(r[15].facts,[]);assert.deepEqual(r[16].facts,["nrpStep5"]);
 assert.deepEqual(r[17].facts,["hr5","breathing5"]);assert.match(r[17].text,/HR 132/);
 assert.match(r[18].text,/62 mg\/dL/);assert.match(r[19].text,/complete/);
 assert.doesNotMatch(encounter("o30",[["HR","exam"]])[0].text,/HR 132/);
});
check("Neonatal simulation accepts explicit Thai actions and staged assessment",()=>{
 const r=encounter("o30",[
  ["จำลอง initial steps","exam"],["อัตราการเต้นหัวใจและการหายใจ","exam"],
  ["จำลองช่วยหายใจ 30 วินาที","exam"],["ชีพจร ทรวงอกขยับไหม","exam"],
  ["จำลองแก้ไขการช่วยหายใจ 30 วินาที","exam"],["ชีพจร ทรวงอกขยับไหม","exam"],
  ["จำลองกดหน้าอกและช่วยหายใจ 60 วินาที","exam"],["ชีพจร การหายใจ","exam"],
  ["จำลองหยุดกดหน้าอกและช่วยหายใจต่อ 30 วินาที","exam"],["ชีพจร การหายใจ","exam"]]);
 assert.deepEqual(r[2].facts,["nrpStep2"]);assert.deepEqual(r[4].facts,["nrpStep3"]);
 assert.deepEqual(r[6].facts,["nrpStep4"]);assert.deepEqual(r[8].facts,["nrpStep5"]);
 assert.match(r[9].text,/HR 132/);
});
check("Phase 7 strict scoring needs actual retrieved evidence and correct timing",()=>{
 const mark=(id,records,key)=>run('(()=>{const r={id:'+JSON.stringify(id)+',kind:"OSCE",rubricVersion:2,checked:{},transcript:'+JSON.stringify(records)+'};StrictRubric.init(r);return StrictRubric.prepare(r).find(x=>x.id==='+JSON.stringify(key)+')?.evidence?.status==="recognized"})()');
 const c=(text,mode="report",facts=[])=>({role:"candidate",text,mode,facts});
 assert.equal(mark("o28",[c("CKD G2 A2 with albuminuria")],"albumin_ckd"),false);
 assert.equal(mark("o28",[c("eGFR","test",["t2"]),c("UACR","test",["t3"]),c("CKD G2 A2 with albuminuria")],"albumin_ckd"),true);
 assert.equal(mark("o28",[c("lipid","test",["t1"]),c("LDL target <70 with 50% reduction")],"ldlgoal"),true);
 assert.equal(mark("o29",[c("submucosal fibroid")],"dx_fibroid"),false);
 assert.equal(mark("o29",[c("TVS","test",["t3"]),c("likely submucosal fibroid")],"dx_fibroid"),true);
 assert.equal(mark("o29",[c("TVS","test",["t3"]),c("not a submucosal fibroid")],"dx_fibroid"),false);
 assert.equal(mark("o30",[c("start compressions for HR 52 after ventilation")],"compress_indicated"),false);
 assert.equal(mark("o30",[c("HR and chest rise","exam",["hr2","chest2"]),c("start compressions for HR 55 after ventilation")],"compress_indicated"),false);
 const assessed=[c("HR and chest rise","exam",["hr3","chest3"])];
 assert.equal(mark("o30",[...assessed,c("start compressions for HR 52 after effective ventilation")],"compress_indicated"),true);
 assert.equal(mark("o30",[...assessed,c("3:1")],"ratio"),true);
 assert.equal(mark("o30",[...assessed,c("30:2")],"ratio"),false);
 assert.equal(mark("o30",[...assessed,c("not 3:1")],"ratio"),false);
 assert.equal(mark("o30",[...assessed,c("start compressions for HR 52 after ineffective ventilation")],"compress_indicated"),false);
 assert.equal(mark("o30",[c("HR and breathing","exam",["hr4","breathing4"]),c("stop compressions and continue PPV")],"stop_compress"),true);
 assert.equal(mark("o30",[c("HR and breathing","exam",["hr4","breathing4"]),c("epinephrine not indicated")],"epi_not_indicated"),true);
 assert.equal(mark("o30",[c("HR and breathing","exam",["hr4","breathing4"]),c("give epinephrine 0.01–0.03 mg/kg IV now")],"epi_conditional"),false);
 assert.equal(mark("o30",[c("HR and breathing","exam",["hr4","breathing4"]),c("If HR <60 after 60 seconds of coordinated compressions and ventilation, give epinephrine 0.01–0.03 mg/kg IV")],"epi_conditional"),true);
 assert.equal(mark("o30",[{role:"examiner",text:"HR 52",facts:["hr3","chest3"]},c("start compressions for HR 52 after ventilation")],"compress_indicated"),false);
});
check("Newborn manikin simulation launches, persists stage context, and saves distinct review",()=>{
 run('startSim("OSCE",1,"o30",true);launchUnit()');assert.match(html.innerHTML,/Manikin room/);
 run('(()=>{const s=sim();for(const [text,role] of [["simulate initial steps","exam"],["HR and breathing","exam"],["simulate ventilation 30 seconds","exam"]]){const r=ClinicalEngine.resolve(BYID.o30,text,role,s.patientContext);s.transcript.push({role:"candidate",mode:r.mode,text,facts:r.facts||[]},{role:"examiner",text:r.text})}})();save()');
 assert.equal(JSON.parse(stored["nl3-sprint-v1"]).simSession.patientContext.nrpStage,2);
 run('settleUnit(true)');assert.match(html.innerHTML,/Exam-ready station approach/);assert.ok(run('StrictRubric.prepare(simRecord(sim().completed[0])).find(x=>x.id==="initial_ppv").evidence?.status==="recognized"'));
});
check("Phase 7 offline assets and reference links present",()=>{
 for(const f of ["batch3-meq.js","batch3-osce.js"]){assert.ok(scripts.includes(f));assert.ok(fs.readFileSync("sw.js","utf8").includes('"./'+f+'"'));}
 for(const id of ["m35","m36","m37","o28","o29","o30"])assert.ok(run('BYID.'+id+'.refs.every(k=>Array.isArray(REF[k])&&REF[k][1].startsWith("https://"))'));
});
check("New OSCE room keeps task, exits and modes, and review lists missed safety steps first",()=>{
 run('tab="exams";startSim("OSCE",1,"o01");launchUnit()');
 assert.match(html.innerHTML,/class="room"/);assert.match(html.innerHTML,/Hide task/);
 for(const label of ["Ask","Examine","Order test","Explain","Finish early","Leave"])assert.ok(html.innerHTML.includes(label));
 run('settleUnit(true)');
 assert.match(html.innerHTML,/\d+ to fix first/);
 assert.ok(html.innerHTML.indexOf("to fix first")<html.innerHTML.indexOf("Other steps missed"));
});
check("Every suggested Thai question names a real key step and is credited by the patient engine",()=>{
 const bad=run(`(()=>{const bad=[];
  for(const c of OSCE)for(const x of StrictRubric.station(c.id).items)if(x.fact&&x.critical&&!sayIt(c,x))bad.push("missing "+c.id+" "+x.label);
  for(const [id,m] of Object.entries(OSCE_PHRASES))for(const [label,q] of Object.entries(m)){
   const x=StrictRubric.station(id).items.find(x=>x.fact&&x.label===label);
   if(!x||!ClinicalEngine.resolve(BYID[id],q,"patient",{}).facts.includes(x.fact))bad.push(id+" "+label);}
  return bad.join("; ");})()`);
 assert.equal(bad,"");
});
check("A drug allergy question is answered wherever the script has the answer",()=>{
 const bad=run(`(()=>{const bad=[];
  for(const c of OSCE)if(ClinicalProfiles.cases[c.id].facts.some(f=>/แพ้ยา/.test(f.answer)))for(const q of ["แพ้ยาไหม","แพ้ยาอะไรไหม","มีประวัติแพ้ยาไหม","แพ้อาหารหรือแพ้ยาไหม","any drug allergy"])
   if(!/แพ้ยา/.test(ClinicalEngine.resolve(BYID[c.id],q,"patient",{}).text))bad.push(c.id+" "+q);
  for(const id of ["o17","o18","o21"]){const f=ClinicalEngine.resolve(BYID[id],"มีโรคประจำตัวหรือแพ้ยาไหม","patient",{}).facts;if(!f.includes("pmh")||!f.includes("meds"))bad.push(id+" both");}
  return bad.join("; ");})()`);
 assert.equal(bad,"");
});
check("OSCE screen files and fonts are retained offline",()=>{
 const sw=fs.readFileSync("sw.js","utf8"),css=fs.readFileSync("osce.css","utf8");
 for(const f of ["osce-view.js","osce-phrases.js","osce.css",...[...css.matchAll(/url\(["']?([^"')]+)/g)].map(m=>m[1])]){assert.ok(fs.existsSync(f),f);assert.ok(sw.includes('"./'+f+'"'),f);}
});
check("The computer layout is kept offline and never reaches a phone",()=>{
 assert.match(fs.readFileSync("index.html","utf8"),/<link[^>]*href="desktop\.css"[^>]*media="\(min-width:900px\)"/);
 assert.ok(fs.readFileSync("sw.js","utf8").includes('"./desktop.css"'));
});
check("Old MEQ papers are explained in My pack and left out of the count",()=>{
 const before=run('JSON.stringify([state,session,tab])');
 run('state={...fresh(),simHistory:[],simSession:null};session=null;for(const [i,q] of BYID.m01.qs.entries())state.results["m01:"+i]={id:"m01",index:i,rating:"confident",score:1,points:1,total:1,due:1,at:1};tab="progress";render()');
 assert.match(html.innerHTML,/88 left in your pack/);assert.match(html.innerHTML,/1 old MEQ paper/);
 assert.equal(run('packLeft("MEQ")'),42);
 run('[state,session,tab]='+before+';render()');
});
check("My pack, wards and notes follow what has been tried",()=>{
 const before=run('JSON.stringify([state,session,tab])');
 run('state={...fresh(),simHistory:[],simSession:null};session=null;tab="library";render()');
 assert.match(html.innerHTML,/Cases you try, star or write on are kept here/);assert.ok(!html.innerHTML.includes(run('BYID.m46.title')));
 run('examKind="MEQ";caseWard="med";tab="exam";render()');assert.ok(!html.innerHTML.includes(run('esc(BYID.m46.title)')));
 assert.equal(run('WARDS.reduce((n,w)=>n+ACTIVE_BANK.filter(c=>wardOf(c)===w.id).length,0)'),88);
 run('caseWard="";begin(BYID.m46);completeRating("confident");completeRating("confident")');assert.equal(run('state.toPop.length'),0);
 run('completeRating("confident");completeRating("confident");completeRating("confident")');assert.equal(run('state.toPop.join()'),"m46");assert.match(html.innerHTML,/Tap the pill to pop it/);
 run('tab="progress";render()');assert.match(html.innerHTML,/88 left in your pack/);
 run('popPill("m46");popping="";render()');assert.match(html.innerHTML,/87 left in your pack/);
 run('tab="library";render()');assert.match(html.innerHTML,/id="notelist"/);assert.ok(html.innerHTML.includes(run('esc(BYID.m46.title)')));
 assert.equal(run('validateBackup({...JSON.parse(JSON.stringify(state)),toPop:["nope","m46","m46"],lastBackup:"x"}).toPop.join()'),"m46");
 context.__b=before;run('[state,session,tab]=JSON.parse(__b);render()');
});
check("Every result picture belongs to a real finding, is stored offline and is credited",()=>{
 const sw=fs.readFileSync("sw.js","utf8");
 for(const f of ["result-pictures.js","exam-day.js"])assert.ok(sw.includes('"./'+f+'"'),f);
 const files=run('ResultPictures.CREDITS.map(c=>c[0]).join()').split(",");assert.equal(files.length,fs.readdirSync("media").filter(f=>f.endsWith(".jpg")).length);
 for(const f of files){assert.ok(fs.existsSync("media/"+f+".jpg"),f);assert.ok(sw.includes('"./media/'+f+'.jpg"'),f);assert.ok(fs.readFileSync("media/CREDITS.md","utf8").includes("`"+f+".jpg`"),f);}
 assert.equal(run('Object.keys(ResultPictures.MAP).filter(k=>k!=="m31:2"&&k!==FullRealismMEQ.revised.m31+":2"&&!ResultPictures.source(k)).join()'),"");
 assert.equal(run('Object.values(ResultPictures.MAP).filter(p=>!/<(svg|img)/.test(p.art())||/NaN|undefined/.test(p.art())).length'),0);
});
check("Drawn ECGs carry the finding and the limb leads agree with each other",()=>{
 // ST level measured 70 ms after the R peak against the level just before the P wave, in mV.
 const st=(name,lead)=>run(`(()=>{const e=ResultPictures.ECG["${name}"],rr=60/e.rate;let r=0,best=-9;for(let t=3;t<3+rr;t+=.002){const v=ResultPictures.volt("V5",t,e);if(v>best){best=v;r=t;}}return ResultPictures.volt("${lead}",r+.075,e)-ResultPictures.volt("${lead}",r-.07,e);})()`);
 for(const l of ["II","III","aVF"])assert.ok(st("inferior",l)>=.1,l+" "+st("inferior",l));
 for(const l of ["I","aVL"])assert.ok(st("inferior",l)<=-.05,l+" "+st("inferior",l));
 assert.ok(st("inferior","III")>st("inferior","II"));
 for(const l of ["V4","V5","V6"])assert.ok(st("lateral",l)<=-.08&&st("lateral",l)>-.16,l+" "+st("lateral",l));
 for(const l of ["I","II","III","aVF","V1","V2"])assert.ok(Math.abs(st("lateral",l))<.05,l);
 for(const l of ["I","II","III","aVF"])assert.ok(Math.abs(st("uwave",l))<.05,l);
});
check("A result picture replaces only its own text, and only when pictures are on",()=>{
 const before=run('JSON.stringify([state,session,tab])');
 run('state={...fresh(),simHistory:[],simSession:null};startSim("OSCE",1,"o01");launchUnit();{const s=sim(),q="ขอ ECG และ troponin",r=ClinicalEngine.resolve(BYID.o01,q,"test",{});s.transcript.push({role:"candidate",mode:"test",text:q,at:sNow(),facts:r.facts});postSimResponse(s,q,r,s.transcript.length-1);}');
 assert.match(html.innerHTML,/class="result-card/);assert.ok(!html.innerHTML.includes("Show the report"));
 assert.ok(!html.innerHTML.includes(run('esc(actors.o01.tests[0].t)')));assert.match(html.innerHTML,/troponin is elevated/);
 assert.ok(run('sim().transcript.at(-1).text.includes(actors.o01.tests[0].t)'));
 run('state.pictures=false;render()');assert.ok(!html.innerHTML.includes("result-card"));
 context.__b=before;run('[state,session,tab]=JSON.parse(__b);render()');
});
check("Timed OSCE ends in the corridor and practice does not",()=>{
 const before=run('JSON.stringify([state,session,tab])');
 run('state={...fresh(),simHistory:[],simSession:null};startSim("OSCE",2);launchUnit();sim().deadline=sNow()-1;settleUnit()');
 assert.match(html.innerHTML,/Time is up/);assert.match(html.innerHTML,/Walk to station 2/);
 run('corridor=null;render()');assert.match(html.innerHTML,/Hand over the sticker and go in/);
 run('launchUnit();settleUnit(true)');assert.match(html.innerHTML,/class="room review/);
 run('state.simSession=null;startSim("OSCE",2,"",true);launchUnit();settleUnit(true)');assert.ok(!html.innerHTML.includes("corridor"));
 context.__b=before;run('[state,session,tab]=JSON.parse(__b);corridor=null;render()');
});
check("Only work worth keeping asks before it is replaced",()=>{
 const before=run('JSON.stringify([state,session,tab])');
 run('state={...fresh(),simHistory:[],simSession:null};startSim("OSCE",3)');assert.equal(run('worthKeeping(sim())'),false);
 run('launchUnit()');assert.equal(run('worthKeeping(sim())'),true);
 run('state.simSession=null;startSim("OSCE",1,"o01",true);launchUnit()');assert.equal(run('worthKeeping(sim())'),false);
 run('sim().transcript.push({role:"candidate",text:"เจ็บตรงไหน"})');assert.equal(run('worthKeeping(sim())'),true);
 run('state.simSession=null;startSim("MEQ",1,"m01",true);launchUnit()');assert.equal(run('worthKeeping(sim())'),false);
 run('saveAnswer(0,"ACS")');assert.equal(run('worthKeeping(sim())'),true);
 context.__b=before;run('[state,session,tab]=JSON.parse(__b);render()');
});
check("The home screen icons exist and work offline",()=>{
 const m=JSON.parse(fs.readFileSync("manifest.webmanifest","utf8"));assert.ok(m.icons.some(i=>i.sizes==="512x512"&&i.purpose==="maskable"));
 for(const i of m.icons)assert.ok(fs.existsSync(i.src),i.src);
 for(const f of ["icon-180","icon-192","icon-512"])assert.ok(fs.readFileSync("sw.js","utf8").includes('"./icons/'+f+'.png"'),f);
});
console.log(n+" upgrade checks passed");
