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
// Everyday wording, by the authored answer it must reach. "" means the script has no answer,
// so the patient must stay unsure and no history mark may be given.
const everyday={
 o34:{"immune":["มีโรคประจำตัวไหม","มีโรคประจำตัวอะไรบ้าง","เป็นโรคอะไรอยู่ไหม","Do you have any medical conditions?","กินยากดภูมิไหม","เคยตรวจเอชไอวีไหม"],"concern":["กังวลเรื่องอะไร","มีอะไรที่กังวลเป็นพิเศษไหม"],"lmp":["ประจำเดือนมาล่าสุดเมื่อไหร่","ประจำเดือนมาปกติไหม","มีโอกาสตั้งครรภ์ไหม","ท้องอยู่ไหม"],"obstetric":["มีลูกไหม","เคยท้องไหม","มีลูกกี่คน","อยากมีลูกอีกไหม","วางแผนมีลูกไหม"],"prior":["เคยตรวจแปปสเมียร์ไหม","เคยตรวจคัดกรองมะเร็งปากมดลูกไหม","ครั้งก่อนตรวจเมื่อไหร่","เคยตรวจมะเร็งปากมดลูกมาก่อนไหม"],"hpv":["เคยฉีดวัคซีนมะเร็งปากมดลูกไหม","เคยฉีดวัคซีน HPV ไหม"],"bleeding":["มีเลือดออกผิดปกติไหม","หลังมีเพศสัมพันธ์มีเลือดไหม"],"discharge":["มีตกขาวไหม","ปวดท้องไหม"],"smoking":["สูบบุหรี่ไหม"],"perception":["รู้ไหมว่าวันนี้มาฟังผลอะไร","เข้าใจเรื่องการตรวจนี้ยังไงบ้าง"],"":["แพ้ยาอะไรไหม","เคยแพ้ยาไหม","Any drug allergies?","กินยาอะไรอยู่ไหม","ตอนนี้กินยาอะไรอยู่บ้าง","มียาที่กินประจำไหม","ใช้ยาอะไรอยู่ไหม","Are you taking any medicine?","คนในครอบครัวมีโรคประจำตัวไหม","พ่อแม่เป็นโรคอะไรไหม","เลี้ยงแมวไหม","เคยไปต่างประเทศไหม","ชอบกินอะไร"]},
 o35:{"meds":["มีโรคประจำตัวไหม","มีโรคประจำตัวอะไรบ้าง","เป็นโรคอะไรอยู่ไหม","Do you have any medical conditions?","กินยาอะไรอยู่ไหม","ตอนนี้กินยาอะไรอยู่บ้าง","มียาที่กินประจำไหม","ใช้ยาอะไรอยู่ไหม","Are you taking any medicine?"],"allergy":["แพ้ยาอะไรไหม","เคยแพ้ยาไหม","Any drug allergies?"],"concern":["กังวลเรื่องอะไร","มีอะไรที่กังวลเป็นพิเศษไหม"],"lmp":["ประจำเดือนมาครั้งสุดท้ายเมื่อไหร่","ท้องกี่สัปดาห์แล้ว","ตอนนี้ท้องกี่เดือนแล้ว","อายุครรภ์เท่าไหร่"],"bleeding":["มีเลือดออกไหม","มีเลือดไหม","เลือดออกเยอะไหม"],"pain":["ปวดท้องไหม","มีอาการปวดไหม"],"fever":["มีไข้ไหม"],"syncope":["เวียนหัวไหม","หน้ามืดไหม"],"pregnancy":["ท้องแรกหรือเปล่า","เคยท้องมาก่อนไหม","เคยแท้งไหม","มีลูกมาก่อนไหม"],"support":["วันนี้มากับใคร","มีใครมาด้วยไหม","อยากให้สามีเข้ามาฟังด้วยไหม"],"perception":["ครั้งที่แล้วหมอบอกว่าอย่างไร","พอทราบผลครั้งที่แล้วไหม"],"":["เลี้ยงแมวไหม","เคยไปต่างประเทศไหม","ชอบกินอะไร"]},
 o36:{"concern":["กังวลเรื่องอะไร","มีอะไรที่กังวลเป็นพิเศษไหม"],"feeding":["น้องกินนมอะไร","ลูกกินนมวันละกี่ครั้ง","ให้นมบ่อยแค่ไหน"],"birth":["น้องคลอดครบกำหนดไหม","แรกเกิดหนักเท่าไหร่","น้ำหนักแรกเกิดเท่าไหร่"],"urine":["น้องฉี่วันละกี่ครั้ง","น้องถ่ายปกติไหม","ถ่ายเป็นยังไง"],"weight":["น้ำหนักขึ้นดีไหม","ตอนนี้น้องหนักเท่าไหร่"],"latch":["เจ็บเต้านมไหม","เจ็บหัวนมไหม","น้องดูดนมดีไหม"],"work":["ทำงานวันละกี่ชั่วโมง","ที่ทำงานมีที่ปั๊มนมไหม","มีเวลาพักปั๊มนมไหม"],"fridge":["ที่ทำงานมีตู้เย็นไหม","มีที่เก็บนมไหม"],"pump":["มีเครื่องปั๊มนมไหม","เคยปั๊มนมไหม"],"caregiver":["ใครเลี้ยงน้องตอนไปทำงาน","ใครจะดูแลน้อง","เดินทางนานไหม"],"":["มีโรคประจำตัวไหม","มีโรคประจำตัวอะไรบ้าง","เป็นโรคอะไรอยู่ไหม","Do you have any medical conditions?","กินยาอะไรอยู่ไหม","ตอนนี้กินยาอะไรอยู่บ้าง","มียาที่กินประจำไหม","ใช้ยาอะไรอยู่ไหม","Are you taking any medicine?","แพ้ยาอะไรไหม","เคยแพ้ยาไหม","Any drug allergies?","เลี้ยงแมวไหม","เคยไปต่างประเทศไหม","ชอบกินอะไร"]},
 o37:{"meds":["กินยาอะไรอยู่ไหม","ตอนนี้กินยาอะไรอยู่บ้าง","มียาที่กินประจำไหม","ใช้ยาอะไรอยู่ไหม","Are you taking any medicine?"],"allergy":["แพ้ยาอะไรไหม","เคยแพ้ยาไหม","Any drug allergies?"],"preference":["กังวลเรื่องอะไร","มีอะไรที่กังวลเป็นพิเศษไหม"],"exposure_time":["มีเพศสัมพันธ์เมื่อไหร่","เกิดขึ้นเมื่อไหร่","ผ่านมากี่ชั่วโมงแล้ว","นานเท่าไหร่แล้ว","เป็นมานานเท่าไหร่แล้ว","ถุงยางแตกเมื่อไหร่","กี่วันแล้ว"],"other_exposure":["มีครั้งอื่นที่ไม่ได้ป้องกันไหม","ก่อนหน้านี้ป้องกันไหม"],"lmp":["ประจำเดือนครั้งสุดท้ายเมื่อไหร่","ประจำเดือนมาสม่ำเสมอไหม"],"pregnancy":["เคยท้องไหม","มีโอกาสท้องอยู่แล้วไหม"],"contracep":["ปกติคุมกำเนิดอย่างไร","ปกติคุมกำเนิดยังไง","กินยาคุมอยู่ไหม","ก่อนหน้านี้กินยาคุมไหม"],"sti":["แฟนมีโรคติดต่อทางเพศไหม","มีคู่นอนกี่คน","มีแฟนกี่คน"],"consensual":["ถูกบังคับไหม","ยินยอมไหม"],"":["มีโรคประจำตัวไหม","มีโรคประจำตัวอะไรบ้าง","เป็นโรคอะไรอยู่ไหม","Do you have any medical conditions?","แฟนกินยาอะไรอยู่ไหม","เลี้ยงแมวไหม","เคยไปต่างประเทศไหม","ชอบกินอะไร"]},
 o38:{"onset":["เป็นมานานเท่าไหร่แล้ว","เป็นมานานแค่ไหนแล้ว","เป็นมากี่วันแล้ว","เป็นมาตั้งแต่เมื่อไหร่","อาการเริ่มเมื่อไหร่","How long have you had this?","ปวดมานานเท่าไหร่แล้ว","ปวดมากี่เดือนแล้ว"],"pmh":["มีโรคประจำตัวไหม","มีโรคประจำตัวอะไรบ้าง","เป็นโรคอะไรอยู่ไหม","Do you have any medical conditions?","เคยหัวกระแทกไหม","เคยล้มหัวฟาดไหม"],"meds":["กินยาอะไรอยู่ไหม","ตอนนี้กินยาอะไรอยู่บ้าง","มียาที่กินประจำไหม","ใช้ยาอะไรอยู่ไหม","Are you taking any medicine?","กินยาอะไรมาบ้าง","กินยาแล้วดีขึ้นไหม"],"concern":["กังวลเรื่องอะไร","มีอะไรที่กังวลเป็นพิเศษไหม"],"frequency":["ปวดบ่อยไหม","ปวดครั้งละนานเท่าไหร่","ปวดแต่ละครั้งนานแค่ไหน","ปวดกี่ครั้งต่อเดือน"],"site":["ปวดตรงไหน","ปวดข้างเดียวหรือสองข้าง"],"quality":["ปวดแบบไหน","ปวดยังไง","ลักษณะการปวดเป็นยังไง"],"severity":["ปวดมากไหม","คะแนนความปวดเท่าไหร่"],"nausea":["คลื่นไส้ไหม","อาเจียนไหม"],"photo":["แพ้แสงไหม","เห็นแสงวาบไหม","มีไข้และแพ้แสงไหม"],"danger":["มีไข้ไหม","แขนขาอ่อนแรงไหม","ปวดรุนแรงทันทีไหม"],"triggers":["ช่วงนี้เครียดไหม","นอนพอไหม","พักผ่อนเพียงพอไหม","ทำงานอะไร"],"position":["ตื่นมากลางดึกเพราะปวดไหม","เวลาไอปวดมากขึ้นไหม"],"":["แพ้ยาอะไรไหม","เคยแพ้ยาไหม","Any drug allergies?","เลี้ยงแมวไหม","เคยไปต่างประเทศไหม","ชอบกินอะไร"]},
 o39:{"onset":["เป็นมานานเท่าไหร่แล้ว","เป็นมานานแค่ไหนแล้ว","เป็นมากี่วันแล้ว","เป็นมาตั้งแต่เมื่อไหร่","อาการเริ่มเมื่อไหร่","How long have you had this?","คัดจมูกมากี่วันแล้ว","เริ่มเป็นเมื่อไหร่"],"pmh":["มีโรคประจำตัวไหม","มีโรคประจำตัวอะไรบ้าง","เป็นโรคอะไรอยู่ไหม","Do you have any medical conditions?"],"meds":["กินยาอะไรอยู่ไหม","ตอนนี้กินยาอะไรอยู่บ้าง","มียาที่กินประจำไหม","ใช้ยาอะไรอยู่ไหม","Are you taking any medicine?","กินยาอะไรมาบ้าง"],"allergy":["แพ้ยาอะไรไหม","เคยแพ้ยาไหม","Any drug allergies?","เป็นมานานเท่าไหร่แล้ว และแพ้ยาไหม"],"expectation":["กังวลเรื่องอะไร","มีอะไรที่กังวลเป็นพิเศษไหม"],"fever":["มีไข้ไหม"],"discharge":["น้ำมูกสีอะไร","มีน้ำมูกไหม","คัดจมูกไหม"],"pain":["ปวดหน้าไหม","ปวดตรงไหน","ปวดมากไหม","ปวดฟันไหม"],"course":["อาการดีขึ้นไหม","แย่ลงไหม","ตอนนี้อาการเป็นยังไง"],"eye":["ตามัวไหม","ตาบวมไหม"],"neuro":["ปวดหัวมากไหม","คอแข็งไหม"],"":["เลี้ยงแมวไหม","เคยไปต่างประเทศไหม","ชอบกินอะไร"]},
 o40:{"onset":["เป็นมานานเท่าไหร่แล้ว","เป็นมานานแค่ไหนแล้ว","เป็นมากี่วันแล้ว","เป็นมาตั้งแต่เมื่อไหร่","อาการเริ่มเมื่อไหร่","How long have you had this?","ปวดมานานแค่ไหนแล้ว","ปวดมากี่เดือนแล้ว","ไหล่ติดมานานแค่ไหน"],"diabetes":["มีโรคประจำตัวไหม","มีโรคประจำตัวอะไรบ้าง","เป็นโรคอะไรอยู่ไหม","Do you have any medical conditions?","กินยาอะไรอยู่ไหม","ตอนนี้กินยาอะไรอยู่บ้าง","มียาที่กินประจำไหม","ใช้ยาอะไรอยู่ไหม","Are you taking any medicine?","เป็นเบาหวานไหม","มีโรคประจำตัวไหม แพ้ยาอะไรไหม"],"concern":["กังวลเรื่องอะไร","มีอะไรที่กังวลเป็นพิเศษไหม"],"site":["ปวดตรงไหน","ปวดร้าวไปไหนไหม"],"night":["ปวดตอนกลางคืนไหม","นอนหลับไหม","ปวดจนตื่นไหม"],"function":["ทำอะไรไม่ได้บ้าง","กระทบชีวิตประจำวันไหม","ยกแขนได้ไหม"],"trauma":["เคยหกล้มไหม","เคยได้รับบาดเจ็บไหม","มีอุบัติเหตุไหม","เคยผ่าตัดไหม"],"neuro":["มีชาไหม","มืออ่อนแรงไหม"],"danger":["มีไข้ไหม","น้ำหนักลดไหม"],"treatment":["รักษาอะไรมาบ้าง","กินยาอะไรมาบ้าง","ทำกายภาพไหม"],"":["แพ้ยาอะไรไหม","เคยแพ้ยาไหม","Any drug allergies?","คนในครอบครัวมีโรคประจำตัวไหม","พ่อแม่เป็นโรคอะไรไหม","เลี้ยงแมวไหม","เคยไปต่างประเทศไหม","ชอบกินอะไร"]},
 o41:{"duration":["เป็นมานานเท่าไหร่แล้ว","เป็นมานานแค่ไหนแล้ว","เป็นมากี่วันแล้ว","เป็นมาตั้งแต่เมื่อไหร่","อาการเริ่มเมื่อไหร่","How long have you had this?","นอนไม่หลับมานานแค่ไหนแล้ว","นอนไม่หลับมากี่เดือนแล้ว"],"meds":["มีโรคประจำตัวไหม","มีโรคประจำตัวอะไรบ้าง","เป็นโรคอะไรอยู่ไหม","Do you have any medical conditions?","กินยาอะไรอยู่ไหม","ตอนนี้กินยาอะไรอยู่บ้าง","มียาที่กินประจำไหม","ใช้ยาอะไรอยู่ไหม","Are you taking any medicine?"],"stress":["กังวลเรื่องอะไร","มีอะไรที่กังวลเป็นพิเศษไหม","เครียดเรื่องอะไร","มีเรื่องเครียดไหม"],"substance":["ดื่มเหล้าไหม","ดื่มแอลกอฮอล์ไหม","ดื่มกาแฟไหม","ดื่มสุราไหม"],"pattern":["เข้านอนกี่โมง","ตื่นกี่โมง","นอนวันละกี่ชั่วโมง","ตื่นกลางดึกไหม","หลับยากไหม"],"impact":["กลางวันง่วงไหม","มีผลกับการทำงานไหม","กระทบชีวิตประจำวันไหม"],"mood":["รู้สึกเศร้าไหม","ซึมเศร้าไหม","เบื่ออะไรไหม"],"safety":["เคยคิดฆ่าตัวตายไหม","เคยอยากตายไหม","คิดทำร้ายตัวเองไหม"],"osa":["นอนกรนไหม","ขาอยู่ไม่สุขไหม"],"habits":["เล่นมือถือก่อนนอนไหม","นอนกลางวันไหม"],"support":["มีคนคุยด้วยไหม"],"":["แพ้ยาอะไรไหม","เคยแพ้ยาไหม","Any drug allergies?","เลี้ยงแมวไหม","เคยไปต่างประเทศไหม","ชอบกินอะไร"]}
};
for(const [id,groups] of Object.entries(everyday))check(id+" answers everyday questions from the script and leaves the rest unknown",()=>{
 const end=ClinicalProfiles.cases[id].gender==="m"?"ครับ":"คะ";
 for(const [fact,questions] of Object.entries(groups))for(const q of questions)for(const text of /[a-z]\?$/.test(q)?[q]:[q,q+end]){
  const x=resolve(id,text);
  if(fact){assert.ok(x.facts.includes(fact),id+": "+text+" -> "+(x.facts.join()||x.text));assert.ok(x.text.includes(ClinicalProfiles.cases[id].facts.find(f=>f.id===fact)?.answer??actors[id].concern),text);}
  else assert.equal(x.facts.length,0,id+": "+text+" -> "+x.facts.join());
 }
});
console.log(n+" station expansion checks passed");
