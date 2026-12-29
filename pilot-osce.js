/* Original clinical station, independently written. */
REF.tremorMDS=["MDS tremor classification and essential tremor","https://www.movementdisorders.org/MDS/About/Movement-Disorder-Overviews/Tremor--Essential-Tremor.htm"];
REF.orsWHO=["WHO IMCI – dehydration","https://iris.who.int/bitstream/handle/10665/104772/9789241506823_Module-4_eng.pdf"];
REF.thaiDiarrhoea=["Thai pediatric acute diarrhea guideline","https://pthaigastro.org/Document/hz0tpx1bdldozf11z5minfimCPG_Blue.pdf"];
const PilotOSCE={
 o02:{type:"Focused physical examination",answer:"Introduce yourself, confirm identity and obtain consent. Ask about duration, onset, progression, rest vs action, drugs, caffeine, family history and functional impact. Examine hands at rest and then outstretched; finger–nose, writing/spiral, rapid finger tapping, tone, gait and thyroid signs. Summarise bilateral action/postural tremor without bradykinesia, rigidity or dysmetria. Explain likely essential tremor and discuss functional impact, trigger modification and follow-up.",explanation:"Isolated bilateral upper-limb action tremor for at least three years without additional neurological signs fits the MDS essential tremor syndrome. A writing task tests kinetic tremor; finger tapping and passive tone distinguish parkinsonism. Gait and coordination screen for cerebellar disease. This is a simulated verbal assessment; technique must be practised on a person.",pitfalls:["Do not equate every action tremor with essential tremor.","Describe the manoeuvre itself and the observed result.","Consider drug-induced tremor and hyperthyroidism."]},
 o14:{type:"Breaking bad news",answer:"Ensure privacy, sit at eye level and confirm identity. Ask what the patient knows and how much detail they want. Give a warning shot, then explain clearly that the biopsy shows breast cancer. Pause, acknowledge distress and ask about concerns and support. Explain that further assessment is needed before discussing prognosis or treatment choices. Agree on a practical next step with the breast team, invite questions and check understanding.",explanation:"SPIKES centres the patient's perspective, preference for information, direct communication, emotional response and shared next steps. Avoid false reassurance or guessing stage or prognosis from a biopsy alone.",pitfalls:["Allow silence after disclosure.","Acknowledge emotion before moving to investigations.","Do not guarantee cure or survival."]},
 o17:{type:"Integrated pediatric history, examination and counselling",answer:"Confirm identity and parent consent. Ask duration/frequency and nature of stool, vomiting, fluid intake, urine, activity, fever, exposure, medicines and relevant previous health. Assess appearance, vitals, perfusion, eyes, mouth, drinking response and abdominal skin pinch. Report WHO some dehydration (restless, sunken eyes, drinks eagerly, slow skin pinch), no current shock. Offer observed ORS 75 mL/kg over 4 h (12 kg → 900 mL), small frequent sips, continued breastmilk/feeding as tolerated, replacement of ongoing losses, reassessment and escalation if unable to drink or worsening.",explanation:"Clinical classification guides rehydration. WHO some dehydration requires at least two characteristic signs. This child's normal BP, warm extremities, good pulses and CRT 2 seconds are reassuring against shock now. The 900 mL target is a fictional Plan B calculation, with ongoing losses and response assessed. Local protocols and clinical supervision govern actual orders.",pitfalls:["Do not give IV fluid routinely when oral rehydration is feasible.","Reassess after the initial 4 hours, or sooner if deteriorating.","Explain reduced urine, lethargy, inability to drink and blood in stool as return precautions."]}
};
const tremor=ClinicalProfiles.cases.o02;
for(const fact of tremor.facts){if(fact.id==="onset"||fact.id==="duration")fact.answer=fact.answer.replaceAll("สองปี","สี่ปี");}
actors.o02.history[0].t=actors.o02.history[0].t.replaceAll("2 ปี","4 ปี");
OSCE.find(c=>c.id==="o02").refs.push("tremorMDS");
OSCE.push(O("o17","Pediatric dehydration assessment","Paediatrics","Core","เด็กชายไทยอายุ 2 ปี น้ำหนัก 12 กก. ถ่ายเหลวและอาเจียน 1 วัน มารดาพามาที่ OPD","ซักประวัติและตรวจร่างกายที่เกี่ยวข้อง ประเมินภาวะขาดน้ำ อธิบายการรักษาและคำแนะนำผู้ปกครอง",["Confirm identity and consent","Focused diarrhea/vomiting/intake/urine history","Assess vital signs, perfusion, eyes, oral mucosa, drinking and skin pinch","Classify some dehydration","Explain oral rehydration dose, reassessment and red flags"],["Assess dehydration clinically, including drinking and skin pinch.","If some dehydration and able to drink, use observed ORS and reassess.","Escalate if shock, inability to drink or deterioration."],"Avoid relying on stool frequency alone or prescribing antibiotics routinely.",["dehydration","orsWHO","thaiDiarrhoea"]));
A("o17","คุณแม่ของน้องต้น","น้องถ่ายเหลวตั้งแต่เมื่อวานค่ะ วันนี้ดื่มน้ำบ่อยแล้วก็ร้องกวน",
 [H("ถ่าย|stool|diarrh","ถ่ายเหลว 7 ครั้ง ไม่มีเลือดค่ะ"),H("อาเจียน|vomit","อาเจียน 2 ครั้งค่ะ"),H("กิน|ดื่ม|intake","ดื่มน้ำได้และกระหายน้ำมากค่ะ")],
 [H("ชีพจร|vital|heart rate|pulse rate|ความดัน|blood pressure|bp|อุณหภูมิ|temperature|spo2","T 37.8°C, HR 126/min, RR 26/min, BP 96/62 mmHg, SpO₂ 99%. Weight 12 kg."),
 H("appearance|general|ลักษณะทั่วไป|ซึม|mental status|conscious|รู้สึกตัว","Alert but restless/irritable."),
 H("capillary|crt|perfusion|ปลายมือ|ปลายเท้า|ชีพจรส่วนปลาย|peripheral pulse","Extremities warm, pulses palpable and CRT 2 seconds."),
 H("ตา|sunken|eyes","Eyes mildly sunken."),
 H("mouth|mucosa|เยื่อบุ|ปาก|ลิ้น","Oral mucosa mildly dry."),
 H("drinking|offer.*fluid|offer.*ors|ดื่ม|ให้น้ำ|ให้.*ors","Drinks eagerly when ORS is offered."),
 H("skin pinch|skin turgor|ความยืดหยุ่น|ดึงผิว|หยิบผิว|หยิกผิว","Abdominal skin pinch returns slowly (about 1–2 seconds)."),
 H("abdom|ท้อง|คลำ","Abdomen soft, non-distended, no focal tenderness.")],
 [],"น้องต้องให้น้ำเกลือทางเส้นไหมคะ?");
const fact=(id,g,label,answer,pattern)=>({id,g,label,answer,pattern,score:true,critical:["urine","activity","diet","bleeding"].includes(id),topic:id,examples:"",ask:label});
ClinicalProfiles.cases.o17={id:"o17",age:"2 ปี",gender:"f",person:"คุณแม่ของน้องต้น",parent:true,associated:["vomiting","fever"],facts:[
 fact("onset",0,"Diarrhoea onset","เริ่มเมื่อวานตอนเช้าค่ะ","เริ่ม|ตั้งแต่|when did|onset"),
 fact("frequency",0,"Stool frequency","ถ่ายเหลว 7 ครั้งค่ะ","กี่ครั้ง|บ่อย|frequency|how many"),
 fact("stool",0,"Stool character","เป็นน้ำ ไม่มีมูกค่ะ","ลักษณะ|ถ่ายแบบ|เป็นน้ำ|stool|watery"),
 fact("bleeding",0,"Blood in stool","ไม่มีเลือดปนค่ะ","เลือด|blood"),
 fact("vomiting",1,"Vomiting","อาเจียนสองครั้ง ไม่ใช่น้ำดีค่ะ","อาเจียน|อ้วก|vomit"),
 fact("fever",1,"Fever","ไข้ต่ำ ๆ ค่ะ","ไข้|fever"),
 fact("diet",2,"Fluid intake / thirst","ยังกินน้ำได้ค่ะ กระหายน้ำมาก","ดื่ม|กินนม|น้ำ|thirst|intake"),
 fact("urine",2,"Urine output","ฉี่น้อยลง ครั้งล่าสุดเมื่อสี่ชั่วโมงก่อนค่ะ","ฉี่|ปัสสาวะ|urine|wet diaper"),
 fact("activity",2,"Alertness and activity","ร้องกวนแต่ไม่ซึมค่ะ ยังรู้สึกตัวดี","ซึม|เล่น|ร้องกวน|activity|letharg"),
 fact("exposure",3,"Sick contacts / food exposure","พี่ชายเพิ่งถ่ายเหลวเหมือนกันค่ะ","คนป่วย|อาหาร|สัมผัส|contact|exposure"),
 fact("pmh",3,"Past health","ปกติแข็งแรง ไม่มีโรคประจำตัวค่ะ","โรคประจำตัว|โรคเดิม|past medical|medical history"),
 fact("meds",3,"Medication / allergy","ยังไม่ได้กินยาอะไร ไม่มีประวัติแพ้ยาค่ะ","ยา|แพ้|medicine|allerg")
]};
