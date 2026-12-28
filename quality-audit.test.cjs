/* Expansion-free checkpoint: structural integrity, new simulation replay, scoring
   safety and reference presence. Passing tests are not clinical certification. */
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const context=vm.createContext({console,Intl,document:{getElementById:()=>({innerHTML:""}),querySelector:()=>null,addEventListener:()=>{},hidden:false},window:{scrollTo:()=>{}},navigator:{},localStorage:{getItem:()=>null,setItem:()=>{}},location:{protocol:"file:",hostname:""},setInterval:()=>1,clearInterval:()=>{},setTimeout:()=>1,clearTimeout:()=>{},requestAnimationFrame:()=>{},confirm:()=>true});
const scripts=[...fs.readFileSync("index.html","utf8").matchAll(/<script src="([^"]+)"><\/script>/g)].map(x=>x[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(f,"utf8"),context,{filename:f});
const run=s=>vm.runInContext(s,context);
const {BANK,MEQ,OSCE,BYID,REF,MEQ_EXAM,PilotMEQ,ClinicalProfiles,ClinicalEngine:E,StrictRubric:R,CouncilData,ExpansionMap,StudyUpgrade}=run("({BANK,MEQ,OSCE,BYID,REF,MEQ_EXAM,PilotMEQ,ClinicalProfiles,ClinicalEngine,StrictRubric,CouncilData,ExpansionMap,StudyUpgrade})");
let n=0;const check=(l,fn)=>{fn();console.log("PASS "+l);n++};
check("Unique 73 case identifiers, correct formats and resolvable references",()=>{
 assert.equal(BANK.length,73);assert.equal(new Set(BANK.map(c=>c.id)).size,73);
 for(const c of BANK){assert.ok(c.title&&c.stem&&c.system&&c.refs.length,c.id);assert.equal(BYID[c.id],c);for(const k of c.refs){assert.ok(REF[k]?.[0]&&/^https:\/\//.test(REF[k][1]),c.id+" "+k)}}
});
for(const c of MEQ)check(c.id+" all page questions, point weights and review totals",()=>{
 const pages=MEQ_EXAM[c.id];assert.ok(pages?.length);let total=0;
 for(const [pi,p] of pages.entries()){assert.ok(p.scenario&&Number.isFinite(p.minutes)&&p.minutes>0&&p.questions.length,c.id+" page "+pi);
 for(const [qi,q] of p.questions.entries()){assert.ok(q.ask&&q.marks>0,c.id+" question "+qi);let ps=R.meqPoints(c.id,pi+"-"+qi,q);assert.ok(ps.length&&ps.every(x=>x.label&&x.weight>0));assert.ok(Math.abs(ps.reduce((s,x)=>s+x.weight,0)-q.marks)<1e-8,c.id+" "+pi+"-"+qi);total+=q.marks;}
 for(const row of p.results||[])assert.ok(Array.isArray(row)&&row.length>=2&&row[0]&&row[1],c.id+" malformed result");
 }
 const score=R.meqMeasure({id:c.id,checked:{}});assert.ok(Math.abs(score.total-total)<1e-7);assert.equal(score.earned,0);
 if(PilotMEQ[c.id]){assert.equal(pages.length,8);assert.equal(total,100);assert.equal(pages.reduce((s,p)=>s+p.minutes,0),27);}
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
const mark=(record,id)=>{R.init(record);return !!record.checked["strict:"+id]};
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
 assert.equal(mark(rec("o33",x),"simulation"),true);
 assert.equal(mark(rec("o33",x.slice(0,2)),"simulation"),false);
 assert.match(E.resolve(BYID.o33,"CSF","test",{}).text,/No CSF findings/);
});
check("Mixed-page domains reflect what is actually asked, not generic page numbers",()=>{
 const x=StudyUpgrade.domains({id:"m38",kind:"MEQ",checked:{}});
 assert.equal(x["Examination"].total,15);assert.equal(x["Investigations"].total,15);assert.equal(x["Safety counselling"].total,10);
 const y=StudyUpgrade.domains({id:"m31",kind:"MEQ",checked:{}});assert.equal(y.Management.total,65);assert.equal(y.Differential,undefined);
});
console.log(n+" quality checkpoint checks passed");
