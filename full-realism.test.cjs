/* Educational integrity/interaction tests, not clinical certification. */
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
let html={innerHTML:""};
const context=vm.createContext({console,Intl,document:{getElementById:id=>id==="app"?html:null,querySelector:()=>null,addEventListener:()=>{},hidden:false,createElement:()=>({remove:()=>{}}),body:{appendChild:()=>{}}},window:{scrollTo:()=>{}},navigator:{},localStorage:{getItem:()=>null,setItem:()=>{}},location:{protocol:"file:",hostname:""},setInterval:()=>1,clearInterval:()=>{},setTimeout:()=>1,clearTimeout:()=>{},requestAnimationFrame:()=>{},confirm:()=>true});
const scripts=[...fs.readFileSync("index.html","utf8").matchAll(/<script src="([^"]+)"><\/script>/g)].map(m=>m[1]);
for(const f of scripts)vm.runInContext(fs.readFileSync(f,"utf8"),context,{filename:f});
const run=s=>vm.runInContext(s,context);
const {BANK,ACTIVE_BANK,ACTIVE_MEQ,BYID,OSCE,MEQ_EXAM,FullRealismMEQ:M,FullRealismOSCE:O,StrictRubric:R,ClinicalEngine:E,ClinicalProfiles,actors}=run("({BANK,ACTIVE_BANK,ACTIVE_MEQ,BYID,OSCE,MEQ_EXAM,FullRealismMEQ,FullRealismOSCE,StrictRubric,ClinicalEngine,ClinicalProfiles,actors})");
let n=0;const check=(name,fn)=>{fn();n++;console.log("PASS "+name)};
check("40 revised and 2 new active MEQs, 46 OSCEs, all earlier papers available",()=>{
 assert.equal(BANK.length,136);assert.equal(ACTIVE_BANK.length,96);assert.equal(ACTIVE_MEQ.length,42);assert.equal(M.archived.size,40);
 assert.equal(new Set(M.ids).size,40);assert.ok(ACTIVE_BANK.every(c=>!M.archived.has(c.id)));
 assert.equal(run('idsFor("MEQ").length'),42);assert.ok(run('makeQueue("MEQ",99).every(id=>!FullRealismMEQ.archived.has(id))'));
});
for(const [old,id] of Object.entries(M.revised))check(old+" → "+id+" complete revised paper, separate version and source links",()=>{
 assert.ok(BYID[old]&&BYID[id]&&M.archived.has(old)&&!M.archived.has(id));
 assert.ok(ACTIVE_MEQ.some(c=>c.id===id));if(M.versions[id])assert.ok(BYID[id].refs.every(r=>BYID[old].refs.includes(r)));else assert.ok(BYID[id].refs.length);
 const pages=MEQ_EXAM[id];assert.ok(pages.length>=5&&pages.length<=8);assert.ok(pages.every(p=>p.questions.length===1&&p.questions[0].ask&&p.scenario));
 const total=pages.reduce((s,p)=>s+p.minutes,0);assert.ok(total>=22&&total<=27);
 const r={id,kind:"MEQ",rubricVersion:2,checked:{}};assert.ok(Math.abs(R.meqMeasure(r).total-100)<1e-8);assert.equal(R.meqMeasure(r).earned,0);
 for(const [pi,p] of pages.entries())for(const point of R.meqPoints(id,pi+"-0",p.questions[0]))r.checked["meq2:"+point.id]=true;
 assert.ok(Math.abs(R.meqMeasure(r).percent-100)<1e-8);assert.equal(BYID[id].qs.length,pages.length);
});
for(const c of OSCE)check(c.id+" revised brief and independently scoped patient/examiner role",()=>{
 assert.ok(O.ids.includes(c.id)&&c.stem&&c.task&&actors[c.id].opening);
 assert.ok(R.station(c.id)?.items.length);
 const p=ClinicalProfiles.cases[c.id];if(p.manikin){const r=E.resolve(c,"คุณชื่ออะไรครับ","patient",{});assert.ok(r.examiner);assert.equal(r.facts.length,0);}
 else{const r=E.resolve(c,"วันนี้มาด้วยอะไรครับ","patient",{});assert.ok(r.facts.includes("opening"));assert.equal(r.text,actors[c.id].opening);}
});
for(const c of OSCE)for(const [id,re,sample] of O.anchors[c.id])check(c.id+" "+id+" recognizes natural history question",()=>{
 const r=E.resolve(c,sample,"patient",{});assert.ok(r.facts.includes(id),JSON.stringify(r));assert.equal(r.mode,"patient");
 const candidate={id:c.id,kind:"OSCE",rubricVersion:2,checked:{},transcript:[{role:"candidate",mode:r.mode,text:sample,facts:r.facts,method:r.method,confidence:r.confidence}]};
 R.init(candidate);const criterion=R.station(c.id).items.find(i=>i.fact===id);if(criterion)assert.ok(candidate.checked["strict:"+criterion.id]||criterion.critical||r.confidence!=="high","Candidate evidence not credited: "+criterion.id);
 const patient={...candidate,checked:{},transcript:[{role:"patient",mode:"patient",text:r.text,facts:r.facts}]};R.init(patient);assert.equal(R.measure(patient).earned,0);
});
check("Named compound orders return separately requested data, not explicitly declined findings",()=>{
 let r=E.resolve(BYID.o22,"ขอ ECG และ troponin","test",{});assert.ok(r.facts.includes("t0")&&r.facts.includes("t1"));
 r=E.resolve(BYID.o22,"ขอ ECG แต่ไม่ขอตรวจ troponin","test",{});assert.ok(!r.facts.includes("t1"));
});
check("A caregiver cannot teach back first aid before it has been described",()=>{
 const r=E.resolve(BYID.o15,"ช่วยทวนวิธีปฐมพยาบาลหน่อยค่ะ","report",{});assert.match(r.text,/ยังไม่แน่ใจ/);
});
check("Legacy answer keys remain valid",()=>{
 assert.ok(run('(()=>{let d=fresh();d.results["m01:0"]={id:"m01",index:0,rating:"again",score:0,points:0,total:1,due:1,at:1,answer:"old"};let v=validateBackup(d);return v.results["m01:0"].answer==="old"})()'));
});
const HISTORY=["มีไข้ไหมคะ","ดื่มแอลกอฮอล์ไหมคะ","สูบบุหรี่ไหม","ช่วยทวนสิ่งที่หมออธิบายหน่อยค่ะ"];
for(const c of OSCE.filter(c=>!ClinicalProfiles.cases[c.id].manikin))check(c.id+" patient stays in character for questions the case does not cover",()=>{
 for(const q of HISTORY){const r=E.resolve(c,q,"patient",{});assert.ok(r.text.trim(),q);assert.doesNotMatch(r.text,/สถานการณ์จำลอง|ไม่ได้ระบุ/,q);if(r.unavailable)assert.equal(r.facts.length,0,q);}
});
check("MEQ results give the value and the normal range, never the reading",()=>{
 const bad=[];let rows=0;
 for(const id of M.ids)for(const [pi,p] of MEQ_EXAM[id].entries())for(const [test,,range=""] of p.results||[]){rows++;
  if(/synthetic|suggest|consistent|elevat|\b(?:low|high|abnormal|marked|severe|positive)\b|do not/i.test(range))bad.push(id+" p"+(pi+1)+" "+test+": "+range);}
 assert.ok(rows>50,"Only "+rows+" result rows found");
 assert.equal(bad.join("; "),"");
});
check("TXA in m61, a believable pulse pressure in m66, PCV in the o11 vaccine book",()=>{
 assert.match(JSON.stringify(MEQ_EXAM.m61),/tranexamic|TXA/i);
 assert.match(JSON.stringify(MEQ_EXAM.m66),/102\/84/);assert.doesNotMatch(JSON.stringify(MEQ_EXAM.m66),/104\/83/);
 assert.match(E.resolve(BYID.o11,"รับวัคซีนอะไรมาบ้างคะ","patient",{}).text,/PCV/);
 assert.ok(R.station("o11").items.some(i=>/PCV/.test(i.label)));
});
for(const id of M.ids)check(id+" timed progression, no answer leak before review, separate score record",()=>{
 run('state.simSession=null;startSim("MEQ",1,'+JSON.stringify(id)+');launchUnit()');
 assert.match(html.innerHTML,/aria-label="Page 1 of/);assert.doesNotMatch(html.innerHTML,/Exam-ready model answer|Why it matters/);
 run('saveAnswer(0,"candidate practice response");');
 while(run('sim().phase==="running"')){assert.doesNotMatch(html.innerHTML,/Exam-ready model answer|Why it matters/);run('turnPage()');}
 assert.match(html.innerHTML,/Exam-ready model answer|Why it matters/);assert.match(html.innerHTML,/candidate practice response/);
 run('scoreRecord(sim().completed[0])');
 assert.equal(run('simRecord(sim().completed[0]).score'),0);
 assert.equal(run('state.results['+JSON.stringify(id+":0")+'].answer'),"candidate practice response");
});
check("Explicitly declining a history question gives no fact or mark",()=>{
 for(const c of OSCE.filter(c=>O.anchors[c.id].length)){const r=E.resolve(c,"ไม่ถาม "+O.anchors[c.id][0][2],"patient",{});assert.equal(r.facts.length,0);}
});
console.log(n+" full realism checks passed");
