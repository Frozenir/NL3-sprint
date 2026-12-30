const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const ctx=vm.createContext({console,Intl});
for(let f of ['data','simdata','pilot-meq','expansion-meq','batch1-meq','batch2-meq','batch3-meq','batch4-meq','realism-meq','full-realism-meq','batch6-meq','paper-editions','patient-language','clinical-profiles','pilot-osce','expansion-osce','batch1-osce','batch2-osce','batch3-osce','batch4-osce','batch5-osce','batch6-osce','full-realism-osce','clinical-engine','strict-rubric'])vm.runInContext(fs.readFileSync(f+'.js','utf8'),ctx,{filename:f+'.js'});
const app=vm.runInContext('({OSCE,MEQ,MEQ_EXAM,ClinicalEngine,ClinicalProfiles,StrictRubric})',ctx);
const {ClinicalEngine:E,StrictRubric:R,OSCE,MEQ,MEQ_EXAM}=app; const c=id=>OSCE.find(x=>x.id===id);
let passed=0,failed=0;
const check=(l,fn)=>{try{fn();passed++;}catch(e){failed++;console.error(l, e.message);}};
const questions={
o01:[['มีอะไรทำให้อาการดีขึ้นหรือแย่ลงไหมคะ','relief','aggravation'],['อาการเริ่มขึ้นตอนไหน','onset'],['เป็นมานานแค่ไหน','duration'],['เจ็บตรงไหนครับ','site'],['อาการเจ็บมันเป็นแบบไหน','quality'],['ร้าวไปไหนบ้าง','radiation'],['คะแนนปวดเท่าไร','severity'],['ปกติกินยาอะไรอยู่','meds'],['มีประวัติทางบ้านเป็นโรคหัวใจไหม','family'],['มีอาการอื่นร่วมไหม','associated'],['เคยเป็นแบบนี้มาก่อนมั้ย','previous'],['เคยแพ้ยาไหม','allergy'],['Have you had this before?','previous'],['Do you have any shortness of breath?','dyspnoea'],['does it get worse when you take a deep breath?','pleurisy'],['ปวดร้าวทะลุไปหลังไหม','tearing'],['เคยเดินทางไกลหรือนั่งเครื่องบินไหม','immobility'],['ไอมีเลือดปนไหม','haemoptysis'],['ขอผล EKG','@test'],['ขอฟังเสียงหัวใจ','@exam'],['ขอทราบชื่อหน่อย','identity'],['คุณอายุเท่าไหร่','age']],
o02:[['มือสั่นตอนวางมือเฉยๆมั้ย','rest'],['มือสั่นตอนจับแก้วหรือเขียนหนังสือมั้ย','action'],['คนที่บ้านมีใครมือสั่นเหมือนกันไหม','family'],['ส่งผลกระทบต่อชีวิตประจำวันยังไงบ้าง','function']],
o03:[['เริ่มเป็นตั้งแต่ตอนไหน','onset'],['กลืนลำบากไหม','swallow'],['เดินแล้วเซไปข้างไหน','balance'],['ตรวจ finger to nose','@exam']],
o04:[['ปวดเป็นพักๆหรือปวดตลอดเวลา','course'],['อะไรที่ทำให้ปวดมากขึ้น','aggravation'],['เคยเห็นแสงวูบๆก่อนปวดไหม','aura']],
o05:[['พลิกตัวไปทางไหนแล้วเป็น','aggravation'],['มีเสียงวิ้งในหูไหม','tinnitus'],['เคยหน้ามืดหมดสติไหม','syncope']],
o06:[['ปัสสาวะสีอะไร','urine'],['what makes your pain worse?','aggravation'],['ขออัลตราซาวด์ช่องท้อง','@test']],
o07:[['มีปัญหาเรื่องขับถ่ายไหม','stool'],['ทำอาชีพอะไร','occupation'],['มีชาบริเวณหว่างขาหรือก้นไหม','saddle']],
o08:[['ชาที่นิ้วอะไรบ้าง','site'],['how long has the numbness been there?','duration']],
o09:[['มีประวัติแพ้ยาไหม','allergy'],['ประจำเดือนครั้งสุดท้ายวันไหน','period'],['นี่เป็นท้องที่เท่าไร','pregnancy']],
o10:[['ต้องเปลี่ยนผ้าอนามัยบ่อยแค่ไหน','quantity'],['ใช้วิธีคุมกำเนิดอะไร','contracep']],
o11:[['น้องฉี่กี่ครั้งต่อวันคะ','urine'],['น้องทำอะไรได้บ้างแล้ว','development'],['คุณแม่ให้นมอะไรบ้าง','milk']],
o12:[['น้องทานอาหารอะไรเป็นหลักคะ','diet'],['ในครอบครัวใครเป็นโรคเลือดไหม','family']],
o13:[['ตอนฉี่น้องร้องไหม','dysuria'],['น้องยังดื่มน้ำได้หรือเปล่า','diet'],['น้องไม่ค่อยเล่น หรือซึมลงไหม','activity']],
o14:[['คุณทราบไหมว่ามาตรวจเรื่องอะไรวันนี้','perception'],['อยากให้หมอบอกรายละเอียดแค่ไหน','invitation'],['มาคนเดียวหรือมีคนมาด้วยคะ','support']],
o15:[['ที่ผ่านมาเคยชักมาก่อนไหม','previous'],['ชักนานเท่าไหร่คะ','seizure_description']],
o16:[['เคยมีคนใกล้ชิดเป็นวัณโรคไหม','exposure'],['ทำงานอะไรครับ','occupation'],['สูบบุหรี่ไหม','smoking']]
};
for(const [id,qs] of Object.entries(questions))for(let [q,...want] of qs)check(id+' '+q,()=>{const r=E.resolve(c(id),q,'patient',{});for(let k of want)assert.ok(k.startsWith('@')?r.mode===k.slice(1):r.facts.includes(k),JSON.stringify({facts:r.facts,mode:r.mode,text:r.text}));});
check('Context: medication duration does not become symptom duration',()=>{let x={};E.resolve(c('o01'),'ปกติกินยาอะไรอยู่','patient',x);let r=E.resolve(c('o01'),'กินมานานเท่าไหร่','patient',x);assert.ok(!r.facts.includes('duration'));});
check('Unknown fact not invented',()=>{let r=E.resolve(c('o01'),'คุณเลี้ยงสุนัขพันธุ์อะไร','patient',{});assert.equal(r.unavailable,true);assert.equal(r.facts.length,0);});
check('Specific allergy answer avoids other disclosures',()=>{let r=E.resolve(c('o01'),'แพ้ยาไหม','patient',{});assert.deepEqual([...r.facts],['allergy']);});
check('History question about ECG does not earn order credit',()=>{let m={role:'candidate',text:'เคยตรวจ ECG ไหม',mode:'patient',facts:[]};let r={kind:'OSCE',id:'o01',rubricVersion:2,transcript:[m],checked:{}};R.init(r);assert.ok(!r.checked['strict:urgent_ecg']);});
check('Examiner result and patient content alone earn zero',()=>{let r={kind:'OSCE',id:'o01',rubricVersion:2,transcript:[{role:'patient',text:'เจ็บแน่นหน้าอก',facts:['site','quality']},{role:'examiner',text:'ECG STEMI',mode:'test'}],checked:{}};R.init(r);assert.equal(R.measure(r).earned,0);});
check('Explicit investigation gets credit',()=>{let r={kind:'OSCE',id:'o01',rubricVersion:2,transcript:[{role:'candidate',text:'ขอ ECG',mode:'test'}],checked:{}};R.init(r);assert.equal(R.prepare(r).find(x=>x.id==='urgent_ecg').evidence.status,'recognized');assert.ok(!r.checked['strict:urgent_ecg']);});
check('Semantic matches require verification',()=>{let r={kind:'OSCE',id:'o01',rubricVersion:2,transcript:[{role:'candidate',text:'vague history',mode:'patient',facts:['site'],method:'semantic'}],checked:{}};R.init(r);assert.ok(!r.checked['strict:h_site']);});
check('Negated ACS not credited',()=>{let r={kind:'OSCE',id:'o01',rubricVersion:2,transcript:[{role:'candidate',text:'ไม่ใช่ ACS',mode:'report'}],checked:{}};R.init(r);assert.ok(!r.checked['strict:acs']);});
for(const s of OSCE)check(s.id+' rubric completeness',()=>{const items=R.station(s.id).items;assert.ok(items.length>=24);assert.equal(new Set(items.map(i=>i.id)).size,items.length);let r={kind:'OSCE',id:s.id,rubricVersion:2,contentEdition:2,transcript:[],checked:{}};R.init(r);assert.equal(R.measure(r).earned,0);for(const i of items)r.checked['strict:'+i.id]=true;assert.equal(R.measure(r).percent,100);});
for(const s of MEQ)check(s.id+' MEQ allocation',()=>{let r={kind:'MEQ',id:s.id,contentEdition:2,checked:{}};let marks=0;for(let [pi,p] of MEQ_EXAM[s.id].entries())for(let [qi,q] of p.questions.entries()){marks+=q.marks;let pts=R.meqPoints(s.id,pi+'-'+qi,q);assert.ok(pts.length);for(let item of pts)r.checked['meq2:'+item.id]=true;}let m=R.meqMeasure(r);assert.ok(Math.abs(m.total-marks)<1e-7);assert.ok(Math.abs(m.percent-100)<1e-7);});
console.log({passed,failed,questionTests:Object.values(questions).reduce((a,b)=>a+b.length,0),factCount:Object.values(app.ClinicalProfiles.cases).reduce((a,b)=>a+b.facts.length,0),rubricCount:OSCE.reduce((a,b)=>a+R.station(b.id).items.length,0)});
process.exitCode=failed?1:0;

