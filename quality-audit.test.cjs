/* Expansion-free checkpoint: structural integrity, new simulation replay, scoring
   safety and reference presence. Passing tests are not clinical certification. */
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const context=vm.createContext({console,Intl,document:{getElementById:()=>({innerHTML:""}),querySelector:()=>null,addEventListener:()=>{},hidden:false},window:{scrollTo:()=>{}},navigator:{},localStorage:{getItem:()=>null,setItem:()=>{}},location:{protocol:"file:",hostname:""},setInterval:()=>1,clearInterval:()=>{},setTimeout:()=>1,clearTimeout:()=>{},requestAnimationFrame:()=>{},confirm:()=>true});
const scripts=[...fs.readFileSync("index.html","utf8").matchAll(/<script src="([^"]+)"><\/script>/g)].map(x=>x[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(f,"utf8"),context,{filename:f});
const run=s=>vm.runInContext(s,context);
const {BANK,MEQ,OSCE,BYID,REF,MEQ_EXAM,PilotMEQ,ClinicalProfiles,ClinicalEngine:E,StrictRubric:R,CouncilData,ExpansionMap,StudyUpgrade}=run("({BANK,MEQ,OSCE,BYID,REF,MEQ_EXAM,PilotMEQ,ClinicalProfiles,ClinicalEngine,StrictRubric,CouncilData,ExpansionMap,StudyUpgrade})");
const RealismIds=new Set(run("FullRealismMEQ.ids"));
let n=0;const check=(l,fn)=>{fn();console.log("PASS "+l);n++};
check("Unique 128 versioned case identifiers, correct formats and resolvable references",()=>{
 assert.equal(BANK.length,128);assert.equal(new Set(BANK.map(c=>c.id)).size,128);
 for(const c of BANK){assert.ok(c.title&&c.stem&&c.system&&c.refs.length,c.id);assert.equal(BYID[c.id],c);for(const k of c.refs){assert.ok(REF[k]?.[0]&&/^https:\/\//.test(REF[k][1]),c.id+" "+k)}}
});
for(const c of MEQ)check(c.id+" all page questions, point weights and review totals",()=>{
 const pages=MEQ_EXAM[c.id];assert.ok(pages?.length);let total=0;
 for(const [pi,p] of pages.entries()){assert.ok(p.scenario&&Number.isFinite(p.minutes)&&p.minutes>0&&p.questions.length,c.id+" page "+pi);
 for(const [qi,q] of p.questions.entries()){assert.ok(q.ask&&q.marks>0,c.id+" question "+qi);let ps=R.meqPoints(c.id,pi+"-"+qi,q);assert.ok(ps.length&&ps.every(x=>x.label&&x.weight>0));assert.ok(Math.abs(ps.reduce((s,x)=>s+x.weight,0)-q.marks)<1e-8,c.id+" "+pi+"-"+qi);total+=q.marks;}
 for(const row of p.results||[])assert.ok(Array.isArray(row)&&row.length>=2&&row[0]&&row[1],c.id+" malformed result");
 }
 const score=R.meqMeasure({id:c.id,checked:{}});assert.ok(Math.abs(score.total-total)<1e-7);assert.equal(score.earned,0);
 if(RealismIds.has(c.id)||["m81","m82"].includes(c.id)){assert.ok(pages.length>=5&&pages.length<=8);assert.equal(total,100);assert.ok(pages.reduce((s,p)=>s+p.minutes,0)>=22&&pages.reduce((s,p)=>s+p.minutes,0)<=27);}else if(PilotMEQ[c.id]){assert.equal(pages.length,8);assert.equal(total,100);assert.equal(pages.reduce((s,p)=>s+p.minutes,0),27);}
});
for(const c of OSCE)check(c.id+" actor, unique rubric IDs, evidence regex and zero-credit empty transcript",()=>{
 const p=ClinicalProfiles.cases[c.id],r=R.station(c.id);assert.ok(p&&r&&c.task&&c.points.length);
 assert.equal(new Set(p.facts.map(f=>f.id)).size,p.facts.length);assert.equal(new Set(r.items.map(i=>i.id)).size,r.items.length);
 for(const f of p.facts){assert.ok(f.answer&&f.label&&f.pattern);new RegExp(f.pattern,"i");}
 for(const i of r.items){assert.ok(i.label&&i.weight>0);for(const p of [...(i.patterns||[]),...(i.rejectPatterns||[])])new RegExp(p,"i");if(i.fact)assert.ok(p.facts.some(f=>f.id===i.fact));}
 let record={id:c.id,kind:"OSCE",rubricVersion:2,checked:{},transcript:[]};R.init(record);assert.equal(R.measure(record).earned,0);
});
check("All mapped references exist; Council links only verified numbered rows",()=>{
 for(const [id,refs] of Object.entries(CouncilData.caseLinks)){assert.ok(BYID[id]);for(const ref of refs)assert.ok(CouncilData.byId[ref]?.verified);}
 for(const m of Object.values(ExpansionMap)){for(const id of [...m.targeted,...m.related])assert.ok(BYID[id]);}
 for(const [id,ref] of [["m38","S-192"],["m39","S-258"],["m40","S-110"],["o31","S-298"],["o32","S-095"],["o33","P-016"]])assert.ok(CouncilData.caseLinks[id].includes(ref));
});
check("Every script and stylesheet in index is cached for offline replay",()=>{
 const sw=fs.readFileSync("sw.js","utf8");for(const f of [...scripts,...[...fs.readFileSync("index.html","utf8").matchAll(/href="([^"]+\.css)"/g)].map(m=>m[1])]){assert.ok(fs.existsSync(f));assert.ok(sw.includes('"./'+f+'"'),f);}
});
const replay=(id,inputs,ctx={})=>inputs.map(([text,mode])=>({text,mode,r:E.resolve(BYID[id],text,mode,ctx)}));
const rec=(id,rows)=>({id,kind:"OSCE",rubricVersion:2,checked:{},transcript:rows.map(x=>({role:"candidate",mode:x.mode,text:x.text,facts:x.r?.facts||[]}))});
const mark=(record,id)=>{R.init(record);return R.prepare(record).find(x=>x.id===id)?.evidence?.status==="recognized"};
check("SBO history, danger findings and CT stay scoped and coherent",()=>{
 const x=replay("o31",[["เคยผ่าตัดไหม","patient"],["ถ่ายครั้งสุดท้ายเมื่อไร ผายลมหรือยัง","patient"],["มีไข้ไหม","patient"],["ตรวจท้อง","exam"],["contrast CT","test"]]);
 assert.ok(x[0].r.facts.includes("surgery"));assert.ok(x[1].r.facts.includes("bowel"));assert.ok(x[2].r.facts.includes("danger"));
 assert.match(x[3].r.text,/no guarding or rebound/);assert.match(x[4].r.text,/single transition/);
 assert.doesNotMatch(x[0].r.text,/transition|lactate/);
 assert.equal(mark(rec("o31",[{mode:"report",text:"Adhesive small bowel obstruction"}]),"dx"),false);
 assert.equal(mark(rec("o31",[x[4],{mode:"report",text:"Probable adhesive small bowel obstruction"}]),"dx"),true);
});
check("Asthma patient gives short relevant responses and pretreatment observations",()=>{
 const x=replay("o32",[["พ่นยาแล้วดีขึ้นไหม","patient"],["เคยใส่ท่อไหม","patient"],["vital signs","exam"],["peak flow","test"],["ABG","test"]]);
 assert.ok(x[0].r.facts.includes("inhaler"));assert.ok(x[1].r.facts.includes("prior"));assert.match(x[2].r.text,/89%/);assert.match(x[3].r.text,/38%/);assert.match(x[4].r.text,/No ABG available/);
 assert.equal(mark(rec("o32",[{mode:"report",text:"Severe asthma"}]),"severity"),true);
 assert.equal(mark(rec("o32",[{mode:"report",text:"Not severe asthma"}]),"severity"),false);
 assert.equal(mark(rec("o32",[{mode:"report",text:"Titrate oxygen to 92–95%"}]),"oxygen"),true);
 assert.equal(mark(rec("o32",[{mode:"report",text:"Titrate oxygen to 98–100%"}]),"oxygen"),false);
});
check("LP results locked until explicitly requested safety observations and procedure",()=>{
 const inputs=[["CSF", "test"],["simulate lumbar puncture","exam"],["vital signs","exam"],["GCS neurological examination","exam"],["lumbar skin site","exam"],["bleeding history anticoagulants","exam"],["platelets and coagulation","test"],["serum glucose","test"],["do not simulate lumbar puncture","exam"],["CSF","test"],["simulate lumbar puncture","exam"],["opening pressure","exam"],["CSF cell count","test"]];
 const x=replay("o33",inputs);
 assert.match(x[0].r.text,/No CSF findings/);assert.match(x[1].r.text,/incomplete/);assert.equal(x[8].r.facts.length,0);assert.match(x[9].r.text,/No CSF findings/);assert.ok(x[10].r.facts.includes("lpDone"));assert.match(x[11].r.text,/28 cm/);assert.match(x[12].r.text,/ratio 0.23/);assert.match(x[12].r.text,/pending/);
 assert.equal(mark(rec("o33",[{mode:"report",text:"Bacterial meningitis"}]),"interpret"),false);
 assert.equal(mark(rec("o33",[...x,{mode:"report",text:"Bacterial meningitis"}]),"interpret"),true);
 assert.equal(mark(rec("o33",[...x,{mode:"report",text:"Not bacterial meningitis"}]),"interpret"),false);
 assert.equal(mark(rec("o33",x),"simulation"),false);
 assert.equal(mark(rec("o33",x.filter((_,i)=>i!==8)),"simulation"),true);
 assert.equal(mark(rec("o33",x.slice(0,2)),"simulation"),false);
 assert.match(E.resolve(BYID.o33,"CSF","test",{}).text,/No CSF findings/);
});
check("Mixed-page domains reflect what is actually asked, not generic page numbers",()=>{
 const x=StudyUpgrade.domains({id:"m38",kind:"MEQ",checked:{}});
 assert.equal(x["Examination"].total,15);assert.equal(x["Investigations"].total,15);assert.equal(x["Safety counselling"].total,10);
 const y=StudyUpgrade.domains({id:"m31",kind:"MEQ",checked:{}});assert.equal(y.Management.total,65);assert.equal(y.Differential,undefined);
});

// Phase 9: regression checks for substantive clinical and scoring corrections.
check("Declined clinical requests return no observations or automatic marks",()=>{
 const rows=replay("o22",[["do not order ECG","test"],["ไม่ขอตรวจ troponin","test"]]);
 for(const row of rows){assert.equal(row.r.facts.length,0);assert.match(row.r.text,/No examination or investigation/);}
 assert.equal(mark(rec("o22",rows),"ecg"),false);assert.equal(mark(rec("o22",rows),"troponin"),false);
});
check("ACS diagnosis and interpretation require staged clinical evidence",()=>{
 const report={mode:"report",text:"NSTEMI with ST depression and rising troponin"};
 assert.equal(mark(rec("o22",[report]),"dx_nstemi"),false);
 const rows=replay("o22",[["ECG","test"],["troponin","test"]]);
 assert.equal(mark(rec("o22",[...rows,report]),"dx_nstemi"),true);
 assert.equal(mark(rec("o22",[...rows,{mode:"report",text:"no ST depression"}]),"ecg_interpret"),false);
 assert.equal(mark(rec("o22",[{mode:"report",text:"ECG now"}]),"ecg_time"),false);
 assert.equal(mark(rec("o22",[{mode:"report",text:"ECG within 10 minutes"}]),"ecg_time"),true);
});
check("Thyrotoxic periodic paralysis requires retrieved potassium and thyroid findings",()=>{
 const report={mode:"report",text:"Thyrotoxic periodic paralysis"};
 const rows=replay("o23",[["potassium","test"],["TSH","test"]]);
 assert.equal(mark(rec("o23",[report]),"dx_tpp"),false);
 assert.equal(mark(rec("o23",[rows[0],report]),"dx_tpp"),false);
 assert.equal(mark(rec("o23",[...rows,report]),"dx_tpp"),true);
});
check("Cancer disclosure does not award false reassurance or trigger distress on negated diagnoses",()=>{
 const ctx={};
 const bad=E.resolve(BYID.o14,"ผลตรวจไม่พบมะเร็ง","report",ctx);
 assert.ok(!bad.facts.includes("disclosure"));assert.ok(!ctx.disclosed);
 assert.equal(mark(rec("o14",[{mode:"report",text:"ผลตรวจไม่พบมะเร็ง"}]),"disclose"),false);
 const good=E.resolve(BYID.o14,"ผลชิ้นเนื้อพบว่าเป็นมะเร็งเต้านม","report",ctx);
 assert.ok(good.facts.includes("disclosure"));assert.ok(ctx.disclosed);
 assert.equal(mark(rec("o14",[{mode:"report",text:"ผลชิ้นเนื้อพบว่าเป็นมะเร็งเต้านม"}]),"disclose"),true);
});
check("Febrile seizure safety counselling requires the actual emergency action",()=>{
 assert.equal(mark(rec("o15",[{mode:"report",text:"5 minutes"}]),"emergency"),false);
 assert.equal(mark(rec("o15",[{mode:"report",text:"If seizure lasts 5 minutes call emergency services"}]),"emergency"),true);
});
check("Adult arrest epinephrine is a fixed IV/IO dose, not IM or weight based",()=>{
 const rows=[{role:"candidate",mode:"exam",text:"pulse and rhythm",facts:["pulse0","rhythm0"]}];
 function score(text){const r=rec("o27",[]);r.transcript=[...rows,{role:"candidate",mode:"report",text}];return mark(r,"epi");}
 assert.equal(score("Give epinephrine 1 mg IV immediately"),true);
 assert.equal(score("Give epinephrine 1 mg IM immediately"),false);
 assert.equal(score("Give epinephrine 1 mg/kg IV immediately"),false);
});
check("Neonatal epinephrine requires weight-based IV/IO dose and prior ventilation/compressions",()=>{
 function score(text){const r=rec("o30",[]);r.transcript=[{role:"candidate",mode:"exam",text:"heart rate",facts:["hr4"]},{role:"candidate",mode:"report",text}];return mark(r,"epi_conditional");}
 assert.equal(score("If HR <60 after 60 seconds of coordinated compressions and ventilation, give epinephrine 0.01–0.03 mg/kg IV"),true);
 assert.equal(score("If HR <60 after 60 seconds of coordinated compressions and ventilation, give epinephrine 0.01–0.03 mg IV"),false);
 assert.equal(score("If HR <60 after 60 seconds of ventilation, give epinephrine 0.01–0.03 mg/kg IV"),false);
});
check("Jaundice chart and source context are case-specific; routine phototherapy does not score",()=>{
 const rows=replay("o20",[["TSB","test"],["phototherapy chart","test"]]);
 assert.match(rows[0].r.text,/17.0 mg\/dL at 94 hours/);assert.match(rows[1].r.text,/21.3 mg\/dL/);
 assert.equal(mark(rec("o20",[...rows,{mode:"report",text:"Start phototherapy now"}]),"photo"),false);
 assert.equal(mark(rec("o20",[...rows,{mode:"report",text:"Phototherapy not indicated now, below threshold"}]),"photo"),true);
});
check("Thai guideline anchors, age-specific vaccine booklet, and reference shelf remain coherent",()=>{
 assert.ok(BYID.m09.refs.includes("pidThai2024"));assert.ok(BYID.m05.refs.includes("dkaThai2023"));
 assert.ok(BYID.m26.refs.includes("dengueThai2023"));assert.ok(BYID.o11.refs.includes("vaccineThai2026"));
 assert.ok(BYID.o20.refs.includes("biliTable"));
 assert.ok(run("Object.values(REF).every(r=>SOURCES.some(s=>s[1]===r[1]))"));
 const r=E.resolve(BYID.o11,"ขอดูสมุดวัคซีน","patient",{});assert.match(r.text,/IPV|ไอพีวี|โปลิโอ/i);
});

check("No authored rubric regex contains a literal backspace from an incorrectly escaped word boundary",()=>{
 for(const c of OSCE)for(const i of R.station(c.id).items)for(const p of [...(i.patterns||[]),...(i.rejectPatterns||[])])assert.ok(!p.includes(String.fromCharCode(8)),c.id+":"+i.id);
});
check("Abbreviated assessments and investigations are recognized, not automatically credited if critical",()=>{
 const cases=[["o01","acs","ACS","report"],["o01","pe","PE","report"],["o02","et","ET","report"],["o05","bppv","BPPV","report"],["o06","us","US","test"],["o08","cts","CTS","report"],["o09","bloodgroup","Rh","test"],["o09","cbc","CBC","test"],["o12","ida","IDA","report"],["o13","uti","UTI","report"],["o16","why","TB","report"]];
 for(const [id,criterion,text,mode] of cases){
   const r=rec(id,[{text,mode}]),item=R.prepare(r).find(x=>x.id===criterion);
   assert.equal(item?.evidence?.status,"recognized",id+":"+criterion);
   R.init(r);assert.equal(!!r.checked["strict:"+criterion],!item.critical);
 }
});
check("Negated clinical advice and diagnoses cannot preselect the corresponding criterion",()=>{
 const cases=[["o01","acs","not ACS","report"],["o03","urgent","not urgent, go home","report"],["o13","uti","ไม่ใช่ UTI","report"],["o09","cbc","do not order CBC","test"],["o15","side","ไม่ต้องตะแคงตัว","report"],["o01","urgent_ecg","ไม่ต้องทำ ECG","test"]];
 for(const [id,criterion,text,mode] of cases){const r=rec(id,[{text,mode}]);R.init(r);assert.equal(R.prepare(r).find(x=>x.id===criterion)?.evidence?.status,"contradicted",id+":"+criterion);assert.ok(!r.checked["strict:"+criterion]);}
 const r=rec("o01",[{mode:"report",text:"ACS"},{mode:"report",text:"not ACS"}]);R.init(r);assert.equal(R.prepare(r).find(x=>x.id==="acs").evidence.status,"needs-review");assert.ok(!r.checked["strict:acs"]);
});
check("Explicit history stays within the authored scenario, and generic examination needs clarification",()=>{
 const a=E.resolve(BYID.o06,"LMP","patient",{});assert.equal(a.unavailable,true);assert.equal(a.facts.length,0);
 const b=E.resolve(BYID.o10,"Do you take anticoagulants?","patient",{});assert.ok(b.facts.includes("meds"));assert.match(b.text,/ยาละลาย/);
 const c=E.resolve(BYID.o10,"LMP","patient",{});assert.ok(c.facts.some(f=>["lmp","period"].includes(f)));
 const d=E.resolve(BYID.o06,"ตรวจร่างกาย","exam",{});assert.equal(d.facts.length,0);assert.match(d.text,/specify/i);
});
check("Relevant clinical safety evidence remains provisional until a human confirms it",()=>{
 const r=rec("o01",[{mode:"test",text:"ECG"}]);R.init(r);assert.equal(r.markingPolicy,4);
 const item=R.prepare(r).find(x=>x.id==="urgent_ecg");assert.equal(item.evidence.status,"recognized");assert.ok(item.evidence.suggested);assert.ok(!r.checked["strict:urgent_ecg"]);
 r.checked["strict:urgent_ecg"]=true;assert.ok(R.measure(r).earned>=item.weight);
});


// Independent re-check (56aa132): named external reviewer examples, plus
// paired controls. Assert both evidence state AND the actual persisted tick.
const reviewPairs=[
 ["o05","bppv","BPPV ไม่มี central sign","report","recognized",true],
 ["o08","cts","CTS ไม่มี thenar wasting","report","recognized",true],
 ["o01","dissection","need to rule out aortic dissection","report","recognized",true],
 ["o01","troponin","ขอ troponin ไม่ต้องรอผลก่อนส่ง PCI","report","recognized",true],
 ["o08","cts","ไม่น่าใช่ CTS","report","contradicted",false],
 ["o12","ida","ไม่เหมือน IDA","report","contradicted",false],
 ["o13","uti","UTI is excluded","report","contradicted",false],
 ["o05","bppv","BPPV ruled out","report","contradicted",false],
 ["o12","diet","ให้กินนมเพิ่ม ลดเนื้อสัตว์","report","contradicted",false],
 ["o08","cts","CTS is likely, no thenar wasting","report","recognized",true],
 ["o05","bppv","BPPV without central neurological signs","report","recognized",true],
 ["o12","ida","IDA ไม่มี jaundice","report","recognized",true],
 ["o13","uti","UTI without flank pain","report","recognized",true],
 ["o01","troponin","Order troponin without delaying reperfusion","report","recognized",true],
 ["o01","acs","DDx ACS, no tearing back pain","report","recognized",false],
 ["o01","pe","DDx PE without chest wall tenderness","report","recognized",true],
 ["o12","diet","ลดนม เพิ่มเนื้อสัตว์","report","recognized",true],
 ["o12","diet","increase milk","report","contradicted",false],
 ["o12","diet","reduce meat","report","contradicted",false],
 ["o12","diet","do not increase milk","report","needs-review",false],
 ["o12","diet","ไม่ควรเพิ่มนม","report","needs-review",false],
 ["o05","bppv","BPPV is not the diagnosis","report","contradicted",false],
 ["o13","uti","Ruled out UTI","report","contradicted",false],
 ["o01","dissection","no need to rule out aortic dissection","report","contradicted",false],
 ["o01","dissection","do not consider aortic dissection","report","contradicted",false],
 ["o01","pe","no ACS, PE","report","needs-review",false],
 ["o05","bppv","rule out BPPV","report","needs-review",false],
 ["o05","bppv","BPPV is not excluded","report","needs-review",false],
 ["o05","bppv","BPPV but BPPV ruled out","report","needs-review",false],
 ["o01","urgent_ecg","ECG not necessary","test","contradicted",false],
 ["o01","urgent_ecg","Order ECG, don't wait for troponin","test","recognized",false],
 ["o03","urgent","not urgent, go home","report","contradicted",false],
 ["o15","side","ไม่ต้องตะแคงตัว","report","contradicted",false],
 ["o05","bppv","maybe BPPV","report","needs-review",false],
];
for(const [id,criterion,text,mode,status,tick] of reviewPairs)check("Scoped marker "+id+":"+criterion+" — "+text,()=>{
 const r=rec(id,[{text,mode}]);R.init(r);const item=R.prepare(r).find(x=>x.id===criterion);
 assert.equal(item.evidence?.status,status);
 assert.equal(!!r.checked["strict:"+criterion],tick);
});
check("Earlier policy keeps explicitly reviewed selections instead of silently regrading",()=>{
 const r=rec("o05",[{text:"BPPV ไม่มี central sign",mode:"report"}]);r.strictInitialized=true;r.markingPolicy=3;r.checked["strict:bppv"]=false;r.reviewed=true;R.init(r);assert.equal(r.markingPolicy,3);assert.equal(r.checked["strict:bppv"],false);assert.equal(R.prepare(r).find(x=>x.id==="bppv").evidence.status,"recognized");
});
check("Focused patient questions do not return unrelated facts",()=>{
 const q=E.resolve(BYID.o04,"เคยปวดรุนแรงที่สุดในชีวิตแบบทันทีไหม","patient",{});assert.deepEqual(Array.from(q.facts),["thunder"]);assert.match(q.text,/ไม่เคยปวด/);
 const contraception=E.resolve(BYID.o10,"กินยาคุมอยู่ไหม","patient",{});assert.deepEqual(Array.from(contraception.facts),["contracep"]);assert.match(contraception.text,/ถุงยาง/);
 const screen=E.resolve(BYID.o10,"เคยตรวจมะเร็งปากมดลูกไหม","patient",{});assert.equal(screen.unavailable,true);assert.equal(screen.facts.length,0);
 const exam=E.resolve(BYID.o06,"physical exam","exam",{});assert.match(exam.text,/specify the examination/);assert.equal(exam.facts.length,0);
});

console.log(n+" quality checkpoint checks passed");
