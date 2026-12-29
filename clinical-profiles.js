/* Original simulated patient facts, based on established station scripts. Each fact
   is independently retrievable. These are fictional case details, not official marking keys. */
const ClinicalProfiles=(()=>{
 const C={};
 const base={
 onset:"เริ่มเมื่อ|เริ่มต้น|ตั้งแต่เมื่อ|ตอนไหน|เมื่อไหร่|เมื่อไร|เริ่มเป็น|เริ่มขึ้น|เริ่มมี|onset|when did|when (?:did|was)|start(?:ed)?|begin|began|since when",
 duration:"นานเท่า|นานแค่|มานาน|เป็นมา|กี่วัน|กี่เดือน|กี่ปี|กี่ชั่วโมง|กี่นาที|นานหรือยัง|how long|duration",
 course:"ค่อย.?ๆ|ทันที|เฉียบพลัน|กะทันหัน|มากขึ้นเรื่อย|แย่ลงเรื่อย|ค่อยเป็น|เป็นตลอด|เป็น.?ๆ.?หาย.?ๆ|เป็นพัก|หายเอง|sudden|gradual|progress|constant|intermittent|come and go",
 frequency:"บ่อยแค่ไหน|กี่ครั้ง|ถี่แค่ไหน|วันละกี่ครั้ง|เดือนละ|how often|frequency|how many times",
 site:"ตรงไหน|บริเวณไหน|แถวไหน|จุดไหน|ตำแหน่ง|ข้างไหน|ข้างเดียว|สองข้าง|where (?:is|does|do)|location|which side|site|distribution",
 quality:"แบบไหน|ลักษณะ|รู้สึกเหมือน|เหมือนอะไร|ปวดเป็นยังไง|เจ็บเป็นยังไง|ปวดอย่างไร|เจ็บอย่างไร|อธิบายอาการ|what kind|quality|character|feel like|describe (?:the |your )?(?:pain|symptom)",
 radiation:"ร้าว|ลาม|กระจาย|ปวดไป|เจ็บไป|โยง|radiat|spread|travel to|go down",
 severity:"เต็มสิบ|เต็ม 10|กี่คะแนน|คะแนน|รุนแรงแค่ไหน|หนักแค่ไหน|มากแค่ไหน|ระดับความ|how severe|how bad|severity|intensity|scale|out of (?:10|ten)",
 aggravation:"แย่ลง|หนักขึ้น|มากขึ้นเมื่อ|ทำให้.*มากขึ้น|ทำให้.*แย่|กระตุ้น|อะไรทำให้เป็น|เป็นตอน|สัมพันธ์กับ|worse|aggravat|provok|trigger|bring.*on",
 relief:"ดีขึ้น|ทุเลา|บรรเทา|หายเมื่อ|อะไรช่วย|อะไรทำให้หาย|better|reliev|alleviat|ease|improv",
 previous:"เคยเป็นแบบ|เคยเป็นมาก่อน|เคยมีอาการ|เคยปวด|ครั้งก่อน|ครั้งแรก|เคยเกิด|เคยเป็น.*ก่อน|similar before|first time|had this before|previous episode|prior episode",
 pmh:"โรคประจำตัว|โรคเดิม|โรคเรื้อรัง|โรคอะไรอยู่|โรคที่รักษา|มีโรคอะไร|ประวัติเจ็บป่วย|ประวัติสุขภาพ|underlying|past medical|medical history|medical condition|medical problem|chronic disease|comorbid|pmh",
 meds:"ยาประจำ|ยาอะไร|ทานยา|กินยา|รับยา|ใช้ยา|รับประทานยา|ยาอยู่|ยาที่ใช้|ยาที่หมอให้|medication|medicine|prescription|current meds|drug history|taking.*(?:meds|medicine|drug)",
 allergy:"แพ้ยา|แพ้อาหาร|แพ้อะไร|ประวัติแพ้|เคยแพ้|allerg|adverse reaction",
 surgery:"ผ่าตัด|เคยนอนโรงพยาบาล|เคยเข้าโรงพยาบาล|operation|surgery|surgical history|hospitali",
 family:"ครอบครัว|ทางบ้าน|ญาติพี่น้อง|คนที่บ้านมีใคร|คนในบ้าน|กรรมพันธุ์|พันธุกรรม|family|relatives|parents|siblings",
 smoking:"สูบบุหรี่|บุหรี่|สูบยา|smok|tobacco|cigarette",
 alcohol:"ดื่มเหล้า|ดื่มสุรา|แอลกอฮอล์|เหล้า|สุรา|เบียร์|alcohol",
 occupation:"อาชีพ|ทำงานอะไร|งานที่ทำ|ประกอบอาชีพ|occupation|job|work as|what do you do for",
 function:"ทำกิจวัตร|ชีวิตประจำวัน|ทำงานได้|ส่งผลต่อ|ผลกระทบ|กระทบ|ใช้ชีวิต|ช่วยเหลือตัวเอง|daily activit|function|activities of daily|impact",
 fatigue:"อ่อนเพลีย|เหนื่อยง่าย|ไม่มีแรง|fatigue|tired",
 nausea:"คลื่นไส้|พะอืดพะอม|nausea|feel sick",
 vomiting:"อาเจียน|อ้วก|vomit|throw up",
 dyspnoea:"หายใจลำบาก|หายใจไม่ออก|หายใจไม่อิ่ม|หอบ|หายใจเหนื่อย|เหนื่อยหายใจ|เหนื่อยร่วม|shortness of breath|short of breath|dyspn|breathless",
 sweat:"เหงื่อออก|เหงื่อแตก|เหงื่อท่วม|sweat|diaphor",
 syncope:"เป็นลม|หมดสติ|หน้ามืด|วูบ|faint|syncope|blackout|loss of consciousness",
 palpitations:"ใจสั่น|ใจเต้นเร็ว|หัวใจเต้นแรง|palpitat|heart racing",
 fever:"ไข้|ตัวร้อน|หนาวสั่น|fever|chill|temperature",
 weakness:"อ่อนแรง|แรงตก|ไม่มีแรง|ยกแขนไม่|weakness|weak leg|weak arm|weak muscles",
 numb:"ชา|ยิบๆ|เหน็บ|numb|tingl|paraesth|paresth",
 speech:"พูดไม่ชัด|พูดลำบาก|พูดติดขัด|slur|speech|dysarth",
 swallow:"กลืนลำบาก|กลืนติด|สำลัก|swallow|dysphag",
 vision:"ตาพร่า|ตามัว|เห็นภาพซ้อน|เห็นสองภาพ|มองเห็นผิดปกติ|vision|double vision|diplopia|blurry",
 balance:"เดินเซ|เดินลำบาก|ทรงตัว|เดินไม่ตรง|โคลงเคลง|ล้ม|gait|unsteady|balance|walk|fall",
 headache:"ปวดหัว|ปวดศีรษะ|headache",
 vertigo:"เวียนหัว|เวียนศีรษะ|บ้านหมุน|หมุนรอบ|dizz|vertigo|room spinning",
 urine:"ฉี่|เยี่ยว|ปัสสาวะ|pee|urine|urinary|void|wet diaper",
 stool:"อุจจาระ|ขี้|ถ่าย|ขับถ่าย|bowel|stool",
 diet:"อาหารการกิน|กินอะไร|ทานอะไร|อาหารอะไร|กินอาหาร|รับประทานได้|กินข้าว|เบื่ออาหาร|diet|appetite|feeding|food",
 bleeding:"เลือดออก|เลือดปน|ถ่ายดำ|ถ่ายเป็นเลือด|bleed|melena",
 weight:"น้ำหนักลด|น้ำหนักขึ้น|ผอมลง|weight loss|weight gain|weight change",
 pregnancy:"ตั้งครรภ์|เคยท้อง|ท้องครั้ง|ท้องที่|มีลูก|ลูกกี่คน|เคยคลอด|คลอดกี่|แท้ง|pregnan|gravida|parity|obstetric|miscarriage|children",
 period:"ประจำเดือน|เมนส์|รอบเดือน|ปจด|menstru|period|lmp|cycle",
 contracep:"คุมกำเนิด|ยาคุม|ถุงยาง|contracep|birth control|condom",
 vaccine:"วัคซีน|ฉีดวัคซีน|สมุดชมพู|สมุดสุขภาพ|vaccin|immuni",
 birth:"แรกเกิด|ประวัติคลอด|คลอดก่อนกำหนด|คลอดครบกำหนด|ตอนคลอด|น้ำหนักแรกเกิด|birth|gestation|prematur|delivery",
 concern:"กังวล|เป็นห่วง|กลัว|ห่วงอะไร|ห่วงเรื่อง|worried|worry|concern|afraid|scared|fear",
 exposure:"สัมผัส|คนป่วย|ใกล้ชิด|คนรอบตัว|ติดเชื้อจาก|sick contact|exposure|contact with"
 };
 // | separates alternate expressions; ~ separates model examples. One fact = one response and possible criterion.
 function f(id,g,label,answer,alts="",opts={}){
  return {id,g,label,answer,pattern:[base[id],alts].filter(Boolean).join("|"),examples:opts.examples||"",topic:opts.topic||id,score:opts.score!==false,critical:!!opts.critical,ask:opts.ask||label,context:opts.context||false};
 }
 function p(id,age,gender,person,fs,opts={}){C[id]={id,age,gender,person,facts:fs,...opts};}
 p("o01","55 ปี","m","สมชาย",[
 f("onset",0,"Establish onset / time of first symptoms","เริ่มประมาณหนึ่งชั่วโมงก่อนครับ","ตอนแรก|เวลาที่เริ่ม|ตอนไหนที่เริ่ม|last known well",{topic:"pain"}),
 f("duration",0,"Establish current duration","ปวดมาได้ประมาณหนึ่งชั่วโมงแล้ว ยังไม่หายครับ","เป็นกี่นาที|ปวดนาน|ยังปวดอยู่",{topic:"pain"}),
 f("course",0,"Sudden or gradual onset / persistence","เป็นขึ้นมาทันทีครับ แล้วก็ยังไม่หาย","เริ่มแบบฉับพลัน|ค่อยเป็นค่อยไป|ต่อเนื่อง",{topic:"pain"}),
 f("activity_onset",0,"Activity at onset","กำลังเดินขึ้นบันไดครับ","ทำอะไรอยู่|กำลังทำอะไร|ตอนเกิดอาการ|ขณะเริ่ม|activity at onset|doing when",{topic:"pain"}),
 f("site",1,"Site of pain","ตรงกลางหน้าอกครับ","เจ็บตรง|ปวดตรง|เจ็บที่ไหน",{topic:"pain"}),
 f("quality",1,"Character of pain","เจ็บแน่นเหมือนมีอะไรหนัก ๆ มากดหน้าอกครับ","แน่นแบบไหน|บีบ|เสียด|แทง|กดทับ|pressure|crush|tightness",{topic:"pain"}),
 f("radiation",1,"Radiation of pain","ร้าวไปแขนซ้ายครับ","ไปแขน|ไปกราม|ไปคอ|เจ็บไปถึง|left arm|jaw",{topic:"pain"}),
 f("severity",1,"Pain severity (0–10)","ประมาณ 8 เต็ม 10 ครับ","ให้คะแนน|ปวดเท่าไหร่|pain score",{topic:"pain"}),
 f("aggravation",2,"Exertional trigger / aggravation","เริ่มตอนออกแรงขึ้นบันไดครับ","ออกแรง|ออกกำลัง|เดินขึ้นบันได|exertion|exercise",{topic:"pain"}),
 f("relief",2,"Relieving factors / response to rest","นั่งพักแล้วก็ยังไม่หายครับ","พักแล้ว|นั่งพัก|relief with rest|rest",{topic:"pain"}),
 f("pleurisy",2,"Pleuritic pain","หายใจลึกแล้วไม่ได้เจ็บมากขึ้นครับ","หายใจลึก|เจ็บเวลาหายใจ|หายใจเข้า|เจ็บตอนหายใจ|pleuritic|deep breath",{topic:"pain",critical:true}),
 f("dyspnoea",3,"Associated breathlessness","เหนื่อยนิดหน่อยครับ","เหนื่อยไหม|เหนื่อยมั้ย|หายใจไม่สะดวก",{topic:"pain"}),
 f("sweat",3,"Diaphoresis","มีเหงื่อออกเยอะครับ","ตัวเย็น|เหงื่อ",{topic:"pain"}),
 f("nausea",3,"Nausea","คลื่นไส้ด้วยครับ","อยากอ้วก|พะอืด",{topic:"pain"}),
 f("vomiting",3,"Vomiting","ยังไม่ได้อาเจียนครับ","อ้วกไหม",{topic:"pain"}),
 f("syncope",3,"Syncope or presyncope","ไม่เคยหมดสติครับ","วูบไป|เป็นลมหมดสติ",{critical:true,topic:"pain"}),
 f("palpitations",3,"Palpitations","ไม่ได้รู้สึกใจสั่นผิดปกติครับ","หัวใจเต้นเร็วไหม",{topic:"pain"}),
 f("tearing",4,"Tearing pain / radiation to back","ไม่ได้เจ็บแบบฉีกร้าวไปหลังครับ","ฉีก|ทะลุ.*หลัง|หลังฉีก|ร้าวไปหลัง|ปวดหลัง|tearing|back pain",{critical:true,topic:"pain"}),
 f("legswelling",4,"Unilateral leg swelling or calf pain","ไม่ได้ขาบวมหรือเจ็บน่องครับ","ขาบวม|ขาข้างเดียวบวม|น่อง|ปวดขา|calf|leg swelling|dvt",{critical:true}),
 f("immobility",4,"Travel or immobilisation risk","ไม่ได้เดินทางไกลหรือนอนติดเตียงครับ","เดินทางไกล|นั่งรถนาน|เครื่องบิน|นอนติดเตียง|immobili|travel|flight",{critical:true}),
 f("haemoptysis",4,"Haemoptysis","ไม่ได้ไอเป็นเลือดครับ","ไอเป็นเลือด|ไอมีเลือด|เสมหะปนเลือด|hemoptysis|haemoptysis",{critical:true}),
 f("pmh",5,"Underlying medical conditions","เป็นเบาหวานกับความดันสูงครับ","เบาหวาน|ความดัน|ไขมันสูง|diabetes|hypertension|ud|u/d",{topic:"pmh"}),
 f("cardiac_history",5,"Previous cardiac disease","ไม่เคยได้รับการวินิจฉัยว่าเป็นโรคหัวใจครับ","เคยเป็นโรคหัวใจ|เคยหัวใจขาดเลือด|โรคหัวใจมาก่อน|heart disease|coronary history|previous mi",{topic:"pmh"}),
 f("pmh_duration",5,"Duration of comorbidities","เป็นมาหลายปีแล้วครับ","เบาหวาน.*นาน|ความดัน.*นาน|โรค.*ตั้งแต่|diagnosed when",{topic:"pmh",context:true,score:false}),
 f("smoking",6,"Smoking history and amount","สูบบุหรี่ประมาณวันละซองครับ","สูบไหม|สูบมั้ย|pack per day",{topic:"smoking"}),
 f("smoking_duration",6,"Duration of smoking","สูบมาประมาณ 30 ปีครับ","สูบ.*กี่ปี|สูบ.*นาน|pack.year|years.*smok",{topic:"smoking",context:true,score:false}),
 f("family",6,"Premature/family cardiac history","พ่อเคยเสียจากโรคหัวใจตอนอายุหกสิบกว่าครับ","ทางบ้านเป็นโรคหัวใจ|พ่อ.*โรคหัวใจ|แม่.*โรคหัวใจ",{topic:"family"}),
 f("meds",7,"Current medication","กินยาความดันกับยาเบาหวานครับ จำชื่อยาไม่ได้","กินอะไรอยู่|ยาอะไรอยู่|ยาลดความดัน|ยารักษาเบาหวาน",{topic:"meds"}),
 f("med_adherence",7,"Medication adherence","กินเป็นประจำครับ แต่มีลืมเป็นบางวัน","กินสม่ำเสมอ|กินครบ|ลืมกิน|ขาดยา|adher|compliance|missed dose",{topic:"meds",context:true,score:false}),
 f("med_duration",7,"Duration of medication use","กินยามาหลายปีแล้วครับ","ยา.*มานาน|ยา.*กี่ปี|กิน.*นานแล้ว|taking.*how long",{topic:"meds",context:true,score:false}),
 f("allergy",7,"Drug/food allergy","ไม่เคยแพ้ยาที่ทราบครับ","แพ้ยาไหม|แพ้ยาอะไร",{topic:"allergy"}),
 f("previous",8,"Prior episodes","ไม่เคยเจ็บแน่นมากขนาดนี้มาก่อนครับ","เคยเจ็บแน่นแบบนี้|ครั้งแรกไหม",{topic:"pain"}),
 f("alcohol",6,"Alcohol use","ดื่มบ้างเป็นครั้งคราวครับ","ดื่มไหม",{score:false}),
 f("occupation",6,"Occupation","ทำงานเป็นพนักงานสำนักงานครับ","",{score:false}),
 f("surgery",5,"Previous surgery / hospitalisation","ไม่เคยผ่าตัดใหญ่ครับ","",{score:false})
 ],{associated:["dyspnoea","sweat","nausea"],open:["onset","site"]});
 p("o02","49 ปี","f","มาลี",[
 f("onset",0,"Tremor onset","เริ่มเมื่อประมาณสองปีก่อนค่ะ"),
 f("duration",0,"Duration","มือสั่นมาได้ประมาณสองปีแล้วค่ะ"),
 f("course",0,"Progression","ค่อย ๆ เป็นมากขึ้น ไม่ได้เกิดขึ้นทันทีค่ะ"),
 f("rest",1,"Resting tremor","วางมือไว้บนตักเฉย ๆ แทบไม่สั่นค่ะ","อยู่นิ่ง|วางมือ|ตอนพัก|resting|at rest"),
 f("action",1,"Action/kinetic tremor","สั่นเมื่อเขียนหนังสือ หยิบของ หรือจับแก้วน้ำค่ะ","ทำงาน|เขียน|หยิบ|จับแก้ว|เคลื่อนไหว|action|kinetic|writing|holding"),
 f("posture",1,"Postural tremor","ถ้าเหยียดแขนออกไปก็สั่นค่ะ","เหยียดแขน|ยื่นแขน|ถือค้าง|postur|outstretch"),
 f("site",2,"Distribution and symmetry","ทั้งสองมือค่ะ ข้างขวาชัดกว่าเล็กน้อย","มือข้างไหน|ซ้ายขวา|สองมือ|bilateral|symmetr"),
 f("balance",3,"Gait/balance/falls","เดินได้ปกติ ไม่เคยล้มค่ะ"),
 f("brady",3,"Bradykinesia and rigidity","ไม่ได้เคลื่อนไหวช้าหรือตัวแข็งค่ะ","แข็ง|ช้าลง|ตัวแข็ง|brady|rigid|slowness"),
 f("aggravation",4,"Caffeine and emotional triggers","เวลาตื่นเต้นหรือดื่มกาแฟจะสั่นมากขึ้นค่ะ","กาแฟ|เครียด|ตื่นเต้น|caffeine|stress"),
 f("caffeine",4,"Caffeine intake","ดื่มกาแฟวันละสองแก้วค่ะ","ดื่มกาแฟ.*เท่า|กาแฟ.*กี่|coffee.*much|caffeine intake"),
 f("family",5,"Family history of tremor","คุณแม่เคยมือสั่นคล้ายกันตอนอายุมากขึ้นค่ะ"),
 f("weight",6,"Weight change","น้ำหนักเท่าเดิมค่ะ"),
 f("palpitations",6,"Palpitations","ไม่ใจสั่นค่ะ"),
 f("heat",6,"Heat intolerance","ไม่ขี้ร้อนค่ะ","ขี้ร้อน|ร้อนง่าย|heat intolerance"),
 f("meds",7,"Medication or substances","ไม่มียาประจำ ไม่ใช้ยาเสพติดค่ะ"),
 f("allergy",7,"Allergy","ไม่แพ้ยาค่ะ"),
 f("pmh",7,"Medical history","ไม่มีโรคประจำตัวที่ทราบค่ะ"),
 f("function",1,"Functional impact","เขียนหนังสือและถือแก้วน้ำลำบากขึ้นค่ะ"),
 f("alcohol",4,"Alcohol effect","ไม่แน่ใจว่าดื่มแล้วอาการเปลี่ยนไหมค่ะ","",{score:false})
 ],{associated:["balance","brady","palpitations","weight"]});
 p("o03","57 ปี","m","วิชัย",[
 f("onset",0,"Time last known well / acute onset","เริ่มเมื่อเช้านี้ ประมาณสองชั่วโมงก่อนครับ ก่อนหน้านั้นปกติดี","ครั้งสุดท้ายที่ปกติ|ตื่นมา|last known well|last seen well",{critical:true,topic:"symptom"}),
 f("duration",0,"Duration of current symptoms","เป็นมาประมาณสองชั่วโมงแล้วครับ","",{topic:"symptom"}),
 f("course",0,"Sudden onset","เริ่มค่อนข้างทันทีครับ","ทันใด|ฉับพลัน",{topic:"symptom"}),
 f("site",1,"Laterality / distribution","มือขวาครับ หยิบของไม่ค่อยตรง","มือข้างไหน|ข้างขวา|ข้างซ้าย|right hand|left hand",{topic:"symptom"}),
 f("weakness",1,"Limb weakness","ไม่ได้รู้สึกว่ากล้ามเนื้ออ่อนแรงครับ","แรงตก|หยิบของไม่มีแรง",{topic:"symptom"}),
 f("numb",1,"Sensory symptoms","ไม่มีอาการชาครับ","",{topic:"symptom"}),
 f("speech",2,"Dysarthria","ภรรยาบอกว่าพูดไม่ชัดกว่าปกตินิดหน่อยครับ","",{topic:"symptom"}),
 f("swallow",2,"Swallowing difficulty","ไม่ได้รู้สึกว่ากลืนลำบากครับ","",{topic:"symptom"}),
 f("vertigo",3,"Dizziness","เวียนศีรษะเล็กน้อยครับ","",{topic:"symptom"}),
 f("nausea",3,"Nausea","คลื่นไส้เล็กน้อยครับ","",{topic:"symptom"}),
 f("vomiting",3,"Vomiting","ยังไม่ได้อาเจียนครับ","",{topic:"symptom"}),
 f("headache",4,"Severe headache","ไม่ได้ปวดหัวรุนแรงครับ","",{critical:true,topic:"symptom"}),
 f("syncope",4,"Loss of consciousness","ไม่ได้หมดสติครับ","",{critical:true,topic:"symptom"}),
 f("trauma",4,"Head trauma","ไม่เคยมีอุบัติเหตุหรือบาดเจ็บศีรษะครับ","กระแทก|อุบัติเหตุ|บาดเจ็บ|trauma|injury",{topic:"symptom"}),
 f("balance",1,"Unsteadiness and mobility","เดินเซไปทางขวาครับ ต้องระวังล้ม","เดินไปทางไหน|เดิน.*เซ|เซไป|เอียงไปทางไหน",{topic:"symptom"}),
 f("pmh",5,"Vascular risk / hypertension","มีความดันสูงครับ","ความดัน|เบาหวาน|hypertension|diabetes",{topic:"pmh"}),
 f("meds",5,"Regular medications","มียาความดันครับ กินไม่ค่อยสม่ำเสมอ","",{topic:"meds"}),
 f("med_adherence",5,"Medication adherence","ลืมกินยาความดันเป็นบางวันครับ","กินสม่ำเสมอ|ลืมกิน|ขาดยา|adherence|compliance",{context:true,topic:"meds"}),
 f("smoking",5,"Smoking","สูบบุหรี่ครับ","",{topic:"smoking"}),
 f("vision",3,"Diplopia","ไม่ได้สังเกตว่ามองเห็นภาพซ้อนครับ","",{score:false}),
 f("allergy",5,"Allergies","ไม่เคยแพ้ยาที่ทราบครับ","",{score:false}),
 f("previous",0,"Previous similar episodes","ไม่เคยเป็นแบบนี้มาก่อนครับ","",{score:false})
 ],{associated:["speech","vertigo","nausea"]});
 p("o04","21 ปี","f","พิม",[
 f("onset",0,"Onset of headaches","เริ่มปวดหัวเป็น ๆ หาย ๆ เมื่อแปดเดือนก่อนค่ะ"),f("duration",0,"Episode duration","แต่ละครั้งประมาณ 12–24 ชั่วโมงค่ะ","ครั้งละ|ปวดแต่ละครั้ง"),
 f("frequency",0,"Headache frequency","เดือนละประมาณสองถึงสามครั้งค่ะ"),f("course",0,"Course","เป็น ๆ หาย ๆ ไม่ได้ปวดตลอดค่ะ"),f("site",1,"Headache location","ปวดข้างเดียว สลับข้างได้ค่ะ"),f("quality",1,"Headache character","ปวดตุบ ๆ ค่ะ","ตุบ|throbb"),f("severity",1,"Intensity","ประมาณเจ็ดเต็มสิบค่ะ"),
 f("aggravation",2,"Triggers","นอนน้อยและช่วงใกล้มีประจำเดือนมักปวดค่ะ","นอนน้อย|พักผ่อนไม่พอ|รอบเดือน"),f("relief",2,"Relieving factors","อยากพักในห้องมืด ๆ เงียบ ๆ ค่ะ"),f("photophobia",2,"Light and sound sensitivity","แสงจ้าและเสียงดังทำให้ปวดมากขึ้นค่ะ","แพ้แสง|แพ้เสียง|แสง|เสียง|photo|phono"),
 f("nausea",3,"Nausea","มีคลื่นไส้ค่ะ"),f("vomiting",3,"Vomiting","บางครั้งอาเจียนค่ะ"),
 f("aura",4,"Aura","ไม่เห็นแสงวูบวาบหรือมีชาก่อนเริ่มปวดค่ะ","ออร่า|แสงวูบ|แสงแฟลช|ก่อนปวด|aura"),
 f("thunder",5,"Thunderclap or worst headache","ไม่เคยปวดขึ้นมารุนแรงแบบระเบิดทันทีค่ะ","ปวดที่สุด|ปวดระเบิด|ทันที|thunderclap|worst headache",{critical:true}),
 f("fever",5,"Fever / meningism","ไม่มีไข้หรือคอแข็งค่ะ","คอแข็ง|mening",{critical:true}),
 f("weakness",5,"Focal weakness","ไม่มีแขนขาอ่อนแรงค่ะ","",{critical:true}),
 f("seizure",5,"Seizure / loss of consciousness","ไม่เคยชักหรือหมดสติค่ะ","ชัก|หมดสติ|seizure|syncope",{critical:true}),
 f("trauma",5,"Recent trauma","ไม่มีอุบัติเหตุศีรษะค่ะ","อุบัติเหตุ|กระแทก|trauma",{critical:true}),
 f("pregnancy",5,"Pregnancy possibility","ไม่ได้ตั้งครรภ์ค่ะ","",{critical:true}),
 f("meds",6,"Analgesic use and frequency","กินพาราเซตามอลบ้าง เดือนละไม่กี่วันค่ะ","แก้ปวด|painkiller|paracetamol"),f("allergy",6,"Allergy","ไม่แพ้ยาค่ะ"),f("family",7,"Family history","พี่สาวเป็นไมเกรนค่ะ"),f("function",1,"Impact","บางครั้งปวดจนทำงานไม่ได้ค่ะ"),f("pmh",6,"Medical history","ไม่มีโรคประจำตัวที่ทราบค่ะ")
 ],{associated:["nausea","vomiting","photophobia"]});
 p("o05","53 ปี","m","ประเสริฐ",[
 f("onset",0,"Onset","เริ่มสามวันก่อนครับ"),f("duration",0,"Episode duration","ครั้งละประมาณ 20–30 วินาทีแล้วดีขึ้นครับ","ครั้งละ|กี่วินาที|seconds"),f("course",0,"Episodic symptoms","เป็นช่วงสั้น ๆ แล้วหายครับ"),f("quality",1,"True vertigo","รู้สึกเหมือนบ้านหมุนครับ ไม่ใช่จะเป็นลม","บ้านหมุน|หมุน|vertigo"),
 f("aggravation",1,"Positional trigger","ตอนพลิกตัวทางขวาบนเตียงหรือเงยหน้ามองสูงจะเป็นครับ","พลิก|เปลี่ยนท่า|ลุก|เงย|ตะแคง|positional|rolling|turning|head position"),
 f("hearing",2,"Hearing loss","ได้ยินปกติครับ","หูตึง|หูอื้อ|ได้ยิน|hearing"),
 f("tinnitus",2,"Tinnitus","ไม่มีเสียงดังหรือวิ้งในหูครับ","เสียงดังในหู|เสียงวิ้ง|เสียงในหู|tinnitus|ringing"),
 f("weakness",3,"Focal weakness","ไม่มีอาการแขนขาอ่อนแรงครับ","",{critical:true}),f("numb",3,"Sensory symptoms","ไม่มีอาการชาครับ","",{critical:true}),f("vision",3,"Diplopia","ไม่เห็นภาพซ้อนครับ","",{critical:true}),f("speech",3,"Speech symptoms","ไม่ได้พูดไม่ชัดครับ","",{critical:true}),f("balance",3,"Gait between episodes","เดินได้ปกติระหว่างที่ไม่มีอาการครับ","",{critical:true}),f("headache",3,"New headache","ไม่มีปวดหัวใหม่ครับ","",{critical:true}),
 f("nausea",4,"Nausea","คลื่นไส้ตอนบ้านหมุนครับ"),f("vomiting",4,"Vomiting","ไม่ได้อาเจียนครับ"),f("syncope",5,"Syncope","ไม่เคยหมดสติครับ"),f("palpitations",5,"Palpitations","ไม่มีใจสั่นครับ"),f("pmh",6,"Vascular risk","มีความดันสูงที่คุมได้ดีครับ","ความดัน|hypertension"),f("meds",6,"Medication","กินยาความดันครับ จำชื่อไม่ได้"),f("surgery",6,"Neck surgery / trauma","ไม่เคยผ่าตัดหรือบาดเจ็บคอครับ","คอ|อุบัติเหตุ|neck|trauma",{critical:true})
 ],{associated:["nausea","vomiting"]});
 p("o06","42 ปี","f","รัตนา",[
 f("onset",0,"Onset","เริ่มหลังอาหารเมื่อคืนค่ะ"),f("duration",0,"Duration","ปวดต่อเนื่องมา 12 ชั่วโมงค่ะ"),f("course",0,"Persistence","ครั้งนี้ปวดต่อเนื่องไม่หายค่ะ"),f("site",1,"Abdominal pain site","ปวดชายโครงขวาค่ะ","ใต้ซี่โครง|ใต้ชายโครง|ruq"),f("radiation",1,"Radiation","ร้าวไปสะบักขวาค่ะ","สะบัก|ไหล่"),f("severity",1,"Intensity","เจ็บประมาณ 7 เต็ม 10 ค่ะ"),f("quality",1,"Character","ปวดตื้อ ๆ ต่อเนื่องค่ะ"),
 f("aggravation",2,"Relationship to meals","มักเป็นหลังทานอาหารมันค่ะ","อาหารมัน|ของทอด|หลังอาหาร|fatty|after eating|meal"),f("previous",2,"Prior biliary pain episodes","เคยปวดหลังอาหารมัน แต่พักเดียวก็หายค่ะ"),f("relief",2,"Relieving factors","เมื่อก่อนพักแล้วหาย แต่ครั้งนี้ไม่หายค่ะ"),
 f("fever",3,"Fever or chills","วันนี้มีไข้รู้สึกร้อน ๆ ค่ะ"),f("jaundice",4,"Jaundice","ไม่ได้ตัวเหลืองตาเหลืองค่ะ","เหลือง|jaundice|icter"),f("urine",4,"Urine colour","ปัสสาวะสีปกติค่ะ","ฉี่เข้ม|ปัสสาวะสี|dark urine"),f("stool",4,"Stool colour","อุจจาระสีปกติค่ะ","อึซีด|ถ่ายซีด|pale stool"),f("nausea",5,"Nausea","มีคลื่นไส้ค่ะ"),f("vomiting",5,"Vomiting","อาเจียนหนึ่งครั้งค่ะ"),f("pmh",6,"Medical history","ไม่มีโรคประจำตัวค่ะ"),f("surgery",6,"Abdominal surgery","ไม่เคยผ่าตัดท้องค่ะ"),f("allergy",6,"Allergy","ไม่แพ้ยาค่ะ"),f("meds",6,"Medication","ไม่มียาประจำค่ะ")
 ],{associated:["fever","nausea","vomiting"]});
 p("o07","40 ปี","m","อนันต์",[
 f("onset",0,"Onset","เริ่มห้าวันก่อนครับ"),f("duration",0,"Duration","เป็นมาห้าวันแล้วครับ"),f("trauma",0,"Mechanism / trauma","เริ่มหลังยกกล่องหนักครับ ไม่ได้หกล้ม","ยกของ|บาดเจ็บ|อุบัติเหตุ|trauma|heavy lifting"),f("site",1,"Pain location","ปวดจากบริเวณเอวครับ"),f("radiation",1,"Radicular distribution","ร้าวลงก้นและด้านหลังขาขวาถึงน่องครับ","ลงขา|น่อง|ก้น|sciatic"),f("aggravation",2,"Aggravating factors","ไอ จาม หรือนั่งนานจะปวดร้าวมากขึ้นครับ","ไอ|จาม|นั่งนาน|cough|sneeze|sitting"),f("numb",3,"Sensory changes","มีชาที่น่องขวาบ้างครับ"),f("weakness",3,"Motor weakness","ไม่รู้สึกว่าเท้าอ่อนแรงครับ","เดินลากเท้า|foot drop",{critical:true}),
 f("urinary_retention",4,"Urinary dysfunction","ปัสสาวะได้ตามปกติ ไม่กลั้นไม่อยู่หรือปัสสาวะไม่ออกครับ","ปัสสาวะ|ฉี่|กลั้นฉี่|urinary|retention|incontinence",{critical:true}),
 f("stool",4,"Bowel dysfunction","ขับถ่ายอุจจาระปกติครับ","กลั้นอุจจาระ|bowel dysfunction",{critical:true}),
 f("saddle",4,"Saddle sensory change","ไม่ชาบริเวณก้นหรืออวัยวะเพศครับ","อานม้า|ก้นชา|อวัยวะเพศ|หว่างขา|saddle|perineal",{critical:true}),
 f("fever",5,"Fever","ไม่มีไข้ครับ","",{critical:true}),f("weight",5,"Weight loss","น้ำหนักคงที่ครับ","",{critical:true}),f("cancer",5,"Malignancy history","ไม่มีประวัติมะเร็งครับ","มะเร็ง|cancer|malignan",{critical:true}),f("steroid",5,"Steroid / immune risk","ไม่ได้ใช้สเตียรอยด์หรือยากดภูมิครับ","สเตียรอยด์|กดภูมิ|ภูมิคุ้มกัน|steroid|immunosupp",{critical:true}),
 f("occupation",6,"Occupation","ทำงานโกดัง ยกของบ่อยครับ"),f("function",6,"Function","ยังเดินเองได้ครับ แต่ทำงานยกของลำบาก"),f("meds",7,"Medication","ยังไม่ได้ใช้ยาแก้ปวดอะไรครับ"),f("allergy",7,"Allergy","ไม่แพ้ยาครับ")
 ],{associated:["numb","weakness"]});
 p("o08","46 ปี","f","สุภา",[
 f("site",0,"Median-distribution symptoms","ชานิ้วโป้ง นิ้วชี้ และนิ้วกลางขวาค่ะ นิ้วก้อยไม่ชา","นิ้วไหน|นิ้วอะไร|นิ้วก้อย|นิ้วโป้ง|นิ้วชี้|นิ้วกลาง|which fingers|median"),f("numb",0,"Sensory symptoms","ชาที่นิ้วโป้ง ชี้ กลางค่ะ"),f("onset",1,"Onset","เริ่มประมาณสามเดือนก่อนค่ะ"),f("duration",1,"Duration","เป็นมาสามเดือนแล้วค่ะ"),f("night",1,"Nocturnal symptoms","เป็นมากตอนกลางคืน บางทีตื่นขึ้นมาค่ะ","กลางคืน|ตอนนอน|ตื่น|night|nocturnal"),f("relief",1,"Relief/hand shaking","ต้องเขย่าหรือสะบัดมือบ้างค่ะ","สะบัด|เขย่า|shake"),
 f("occupation",2,"Occupation / repetitive hand use","ทำงานเย็บผ้า ใช้มือซ้ำ ๆ หลายชั่วโมงค่ะ","เย็บ|ใช้มือ|พิมพ์|repetitive"),f("function",2,"Functional impact","ทำงานเย็บผ้าลำบากขึ้นค่ะ"),f("weakness",3,"Grip weakness","จับของไม่ค่อยมั่นคง แต่ยังไม่หล่นบ่อยค่ะ","ของหล่น|กำมือ|grip|drop"),
 f("neck",4,"Neck pain or proximal radiation","ไม่ปวดคอหรือร้าวจากคอค่ะ","ปวดคอ|คอร้าว|neck pain|radiat"),f("pmh",5,"Medical risk factors","ไม่มีโรคประจำตัวค่ะ","ไทรอยด์|เบาหวาน|thyroid|diabetes"),f("pregnancy",5,"Pregnancy","ไม่ได้ตั้งครรภ์ค่ะ"),f("allergy",5,"Allergy","ไม่แพ้ยาค่ะ"),f("meds",5,"Medication","ไม่มียาประจำค่ะ")
 ],{associated:["weakness","night"]});
 p("o09","25 ปี","f","นิดา",[
 f("period",0,"LMP and menstrual regularity","ประจำเดือนครั้งสุดท้ายประมาณเก้าสัปดาห์ก่อน มาตรงทุก 28 วันค่ะ","ครั้งสุดท้าย|วันแรก|lmp"),f("gestation",0,"Estimated gestation","คิดว่าประมาณเก้าสัปดาห์ค่ะ","อายุครรภ์|กี่สัปดาห์|gestational age|due date|กำหนดคลอด"),
 f("pregnancy",1,"Obstetric history / gravida","เป็นท้องแรกค่ะ ไม่เคยคลอดหรือแท้ง","ท้องแรก|ท้องที่เท่า|ท้องครั้งที่|g1"),
 f("confirmation",1,"Pregnancy confirmation","ตรวจปัสสาวะขึ้นสองขีดเมื่อสามสัปดาห์ก่อนค่ะ","ตรวจครรภ์|ตรวจตั้งครรภ์|สองขีด|pregnancy test"),
 f("nausea",2,"Nausea","คลื่นไส้ตอนเช้านิดหน่อยค่ะ"),f("bleeding",2,"Vaginal bleeding","ไม่มีเลือดออกทางช่องคลอดค่ะ","เลือดออก",{critical:true}),f("pain",2,"Abdominal pain","ไม่มีปวดท้องค่ะ","ปวดท้อง|ท้องน้อย|abdominal pain",{critical:true}),
 f("pmh",3,"Medical history","ไม่มีโรคประจำตัวค่ะ","ความดัน|เบาหวาน|ไทรอยด์"),f("meds",3,"Medication and supplements","ไม่กินยาประจำ ยังไม่ได้เริ่มวิตามินค่ะ","วิตามิน|โฟลิก|folate|supplement"),f("allergy",3,"Allergy","ไม่แพ้ยาค่ะ"),f("surgery",3,"Surgical history","ไม่เคยผ่าตัดค่ะ"),
 f("family",4,"Family history / haemoglobinopathy","ไม่ทราบประวัติธาลัสซีเมียในครอบครัว สามียังไม่เคยตรวจค่ะ","ธาลัส|thalass|โรคเลือด"),f("smoking",5,"Smoking","ไม่สูบบุหรี่ค่ะ"),f("alcohol",5,"Alcohol","ไม่ดื่มเหล้าค่ะ"),f("support",5,"Partner/support/safety","อยู่กับสามีที่สนับสนุนดีค่ะ รู้สึกปลอดภัย","สามี|คู่ครอง|คนดูแล|อยู่กับ|ปลอดภัย|support|partner|violence"),
 f("vaccine",6,"Vaccination status","ไม่แน่ใจประวัติวัคซีนค่ะ","หัดเยอรมัน|rubella"),f("screen",6,"Prior antenatal investigations","ยังไม่ได้ตรวจเลือดสำหรับครรภ์นี้ค่ะ","เคยตรวจเลือด|ตรวจคัดกรอง|screening|antenatal labs")
 ],{associated:["nausea","bleeding","pain"]});
 p("o10","38 ปี","f","อร",[
 f("onset",0,"Onset","เป็นมาประมาณสามเดือนค่ะ"),f("duration",0,"Bleeding duration","เลือดมาแต่ละครั้งนานแปดถึงเก้าวันค่ะ","กี่วัน|ครั้งละ"),f("period",0,"Cycle pattern and interval","รอบยังประมาณ 28 วัน แต่มีเลือดกะปริดกะปรอยระหว่างรอบค่ะ","รอบ|กะปริดกะปรอย|cycle|intermenstrual"),f("lmp",3,"LMP","ประจำเดือนครั้งล่าสุดสองสัปดาห์ก่อนค่ะ","ครั้งสุดท้าย|ครั้งล่าสุด|วันแรกของประจำเดือน|lmp|last period"),
 f("quantity",1,"Quantify blood loss / pads","วันที่มากสุดเปลี่ยนผ้าอนามัยเกือบทุกชั่วโมงค่ะ","ปริมาณ|กี่แผ่น|ผ้าอนามัย|เปลี่ยนผ้า|pad|soak|heavy"),f("clots",1,"Clots","มีก้อนเลือดบ้างค่ะ","ก้อนเลือด|ลิ่มเลือด|clot"),
 f("fatigue",2,"Anaemia symptoms","ช่วงนี้เหนื่อยง่ายค่ะ"),f("syncope",2,"Presyncope or syncope","หน้ามืดเวลาลุกเร็ว แต่ไม่เคยเป็นลมค่ะ","เวียน|หน้ามืด",{critical:true}),
 f("pregnancy",3,"Obstetric history / possibility","มีลูกสองคนค่ะ ใช้ถุงยาง ไม่แน่ใจเรื่องการตั้งครรภ์จนกว่าจะตรวจ",""),f("contracep",3,"Contraception","คุมกำเนิดด้วยถุงยางค่ะ"),f("pain",4,"Pelvic pain","หน่วงท้องน้อยบ้างค่ะ","ปวด|หน่วง|pain"),f("discharge",4,"Vaginal discharge","ไม่มีตกขาวผิดปกติค่ะ","ตกขาว|discharge"),f("postcoital",4,"Postcoital bleeding","ไม่ได้มีเลือดออกหลังร่วมเพศชัดเจนค่ะ","หลังร่วมเพศ|หลังมีเพศสัมพันธ์|postcoital"),f("dyspareunia",4,"Dyspareunia","ไม่ได้เจ็บเวลาร่วมเพศผิดปกติค่ะ","เจ็บร่วมเพศ|เจ็บตอนมีเพศ|dyspareun"),
 f("meds",5,"Anticoagulant / medication","ไม่กินยาละลายลิ่มเลือดค่ะ","ยาละลาย|ยาต้าน|anticoag"),f("bleeding",5,"Bleeding tendency","ไม่เคยมีเลือดออกง่ายหรือช้ำง่ายค่ะ","เลือดออกง่าย|จ้ำเลือด|ช้ำง่าย|bleeding tendency"),f("family",5,"Family history of malignancy","ไม่มีมะเร็งในครอบครัวที่ทราบค่ะ","มะเร็ง|cancer"),f("function",1,"Impact","ต้องเข้าห้องน้ำบ่อยเพื่อเปลี่ยนผ้าอนามัยค่ะ")
 ],{associated:["fatigue","syncope"]});
 p("o11","6 เดือน","f","คุณแม่ของน้องอิง",[
 f("birth",0,"Birth history","คลอดครบกำหนด น้ำหนักแรกเกิด 3.1 กิโลกรัม ไม่มีภาวะแทรกซ้อนค่ะ"),f("milk",1,"Milk feeding","กินนมแม่เป็นหลักค่ะ","นมแม่|นมผง|กินนม|ให้นม|milk|breastfeed|formula"),f("diet",1,"Complementary feeding","ยังไม่ได้เริ่มอาหารเสริมจริงจังค่ะ","อาหารเสริม|อาหารตามวัย|solid food|complementary"),f("urine",2,"Urine output","ปัสสาวะวันละหลายครั้งค่ะ","ผ้าอ้อมเปียก"),f("stool",2,"Stools","อุจจาระปกติค่ะ"),
 f("gross",3,"Gross motor milestones","พลิกคว่ำหงายได้ นั่งโดยมีคนช่วยค่ะ","คว่ำ|พลิก|นั่ง|ชันคอ|ยืน|gross motor"),f("fine",3,"Fine motor milestones","พยายามเอื้อมหยิบของค่ะ","หยิบ|จับของ|เอื้อม|fine motor"),f("language",3,"Language milestones","ส่งเสียงอ้อแอ้ค่ะ","เสียง|อ้อแอ้|พูด|ภาษา|language|babbl"),f("social",3,"Social milestones","ยิ้มตอบและมองตามค่ะ","ยิ้ม|สบตา|มองตาม|social smile|social milestone"),
 f("vaccine",4,"Immunisation history","นำสมุดวัคซีนมาด้วยค่ะ แรกเกิดได้ BCG และ HB ตามนัด; 2 และ 4 เดือนได้ DTP-HB-Hib 1–2, IPV 1–2 และ Rotarix ครบสองครั้ง ในสมุดยังไม่มีวัคซีนนิวโมคอคคัส (PCV) และยังไม่ได้ฉีดของวันนี้ค่ะ"),f("pmh",5,"Previous illness","ที่ผ่านมาแข็งแรง ไม่มีโรคประจำตัวค่ะ","เจ็บป่วย|ป่วยบ่อย"),f("allergy",5,"Allergy","ไม่เคยแพ้ยาหรืออาหารที่ทราบค่ะ"),f("sleep",6,"Sleep position","นอนหงายในเตียงเด็กค่ะ","นอน|เตียง|sleep"),f("caregiver",6,"Primary caregiver / safety","แม่เป็นผู้ดูแลหลักค่ะ","ใครเลี้ยง|ใครดูแล|อยู่กับใคร|caregiver|support"),f("concern",7,"Caregiver concerns","อยากเริ่มอาหารเสริม แต่ยังไม่รู้เริ่มอะไรและให้เท่าไรค่ะ")
 ],{parent:true,development:["gross","fine","language","social"],associated:["concern"]});
 p("o12","2 ปี","f","คุณแม่ของน้องต้น",[
 f("onset",0,"Onset of pallor","สังเกตว่าซีดมาสองเดือนค่ะ"),f("duration",0,"Duration","ซีดมาประมาณสองเดือนค่ะ"),f("course",0,"Progression","ค่อย ๆ ซีดลงค่ะ"),
 f("milk",1,"Milk volume","ดื่มนมวัวประมาณสี่ถึงห้ากล่องต่อวันค่ะ","นม|กี่กล่อง|milk|cow"),f("diet",1,"Iron-rich food / diet","ไม่ค่อยกินเนื้อสัตว์หรือผักค่ะ","เนื้อ|ผัก|อาหาร|iron intake"),f("fatigue",2,"Fatigue/activity","ยังเล่นได้ แต่เหนื่อยง่ายขึ้นค่ะ","เล่น|activity"),f("pica",2,"Pica","ไม่กินดินหรือของแปลก ๆ ค่ะ","กินดิน|กินแปลก|pica"),f("bleeding",3,"Bleeding","ไม่เห็นเลือดและไม่มีเลือดออกง่ายค่ะ","เลือดออกง่าย"),f("stool",3,"Melena or stool blood","ไม่ถ่ายดำหรือเห็นเลือดปนค่ะ","ถ่ายดำ|ถ่ายเลือด|melena"),f("fever",4,"Chronic fever/infection","ไม่มีไข้เรื้อรังค่ะ","ติดเชื้อ|infection"),f("jaundice",4,"Jaundice","ไม่ตัวเหลืองตาเหลืองค่ะ","เหลือง|jaundice"),f("family",5,"Haemoglobinopathy family history","ไม่ทราบว่ามีธาลัสซีเมียในครอบครัวไหม พ่อแม่ไม่เคยตรวจค่ะ","ธาลัส|thalass|โรคเลือด"),f("birth",6,"Birth history","คลอดครบกำหนดค่ะ"),f("development",6,"Development","พัฒนาการตามวัยค่ะ","พัฒนาการ|เดิน|พูด|development"),f("weight",6,"Growth trajectory","น้ำหนักขึ้นช้าช่วงหลังค่ะ","โต|growth")
 ],{parent:true,associated:["fatigue"]});
 p("o13","18 เดือน","f","คุณแม่ของน้องข้าว",[
 f("onset",0,"Fever onset","เริ่มมีไข้เมื่อสองวันก่อนค่ะ"),f("duration",0,"Duration","สองวันแล้วค่ะ"),f("fever",0,"Measured temperature","สูงสุด 39.1 องศาค่ะ","วัดไข้|สูงสุด|กี่องศา"),f("relief",0,"Response to antipyretic","ไข้ลงบ้างหลังให้ยาลดไข้ค่ะ","หลังให้ยา|ลดไข้|ตอบสนอง|พาราแล้ว"),
 f("diet",1,"Fluid/food intake","ยังดื่มน้ำได้ แต่กินข้าวลดลงค่ะ","ดื่ม|กินได้|กินนม|feeding|intake"),f("urine",1,"Urine output","ยังปัสสาวะหลายครั้งค่ะ","ฉี่น้อย|เปียก|ปัสสาวะกี่|wet diaper"),
 f("cough",2,"Cough / coryza","ไม่มีไอหรือน้ำมูกค่ะ","ไอ|น้ำมูก|คัดจมูก|cough|runny nose"),f("dyspnoea",2,"Respiratory distress","ไม่มีหายใจหอบค่ะ","หายใจเร็ว|หอบ",{critical:true}),f("stool",2,"Diarrhoea","ไม่มีถ่ายเหลวค่ะ","ท้องเสีย|ถ่ายเหลว|diarr"),f("vomiting",2,"Vomiting","ไม่ได้อาเจียนค่ะ"),
 f("dysuria",3,"Dysuria / urinary discomfort","ยังบอกอาการไม่ได้ ไม่เห็นร้องตอนฉี่ค่ะ","ฉี่แสบ|ปัสสาวะแสบ|ร้องตอนฉี่|ตอนฉี่.*ร้อง|dysuria"),f("urine_odor",3,"Urine odour","กลิ่นปัสสาวะแรงขึ้นนิดหน่อยค่ะ","กลิ่นฉี่|ฉี่เหม็น|กลิ่นปัสสาวะ|urine odor|foul smell"),f("pain",3,"Abdominal/flank pain","น้องยังบอกไม่ได้ค่ะ ไม่ได้สังเกตว่าปวดท้อง","ปวดท้อง|ปวดเอว|สีข้าง|abdominal pain|flank"),
 f("activity",4,"Activity / lethargy","ยังเล่นได้ ไม่ได้ซึมลงค่ะ","ซึม|ปลุกยาก|ไม่เล่น|เล่นได้|activity|letharg",{critical:true}),f("seizure",4,"Seizures","ไม่มีชักค่ะ","ชัก|seizure",{critical:true}),f("rash",4,"Rash","ไม่มีผื่นค่ะ","ผื่น|rash",{critical:true}),f("neck",4,"Meningism","ไม่ได้สังเกตว่าคอแข็งค่ะ","คอแข็ง|mening",{critical:true}),f("vaccine",5,"Immunisations","ได้วัคซีนตามวัยค่ะ"),f("pmh",5,"Medical history","ไม่มีโรคประจำตัวค่ะ"),f("prior_uti",5,"Prior UTI","ไม่เคยเป็น UTI มาก่อนค่ะ","เคยเป็น.*ปัสสาวะ|เคย.*uti|กระเพาะปัสสาวะอักเสบ|urinary infection"),f("exposure",6,"Sick contacts","ไม่มีคนป่วยใกล้ชิดค่ะ"),f("meds",6,"Medication / recent antibiotics","ให้พาราเซตามอลอย่างเดียว ยังไม่ได้ยาฆ่าเชื้อค่ะ","ยาอะไร|antibiotic|ยาฆ่าเชื้อ|พารา"),f("allergy",6,"Allergy","ไม่แพ้ยาค่ะ")
 ],{parent:true,associated:["cough","stool","vomiting","activity"]});
 p("o14","46 ปี","f","กานต์",[
 f("perception",0,"Explore patient's understanding","ทราบว่ามีก้อนที่เต้านมและคุณหมอตัดชิ้นเนื้อไปตรวจค่ะ หวังว่าจะไม่เป็นอะไรร้ายแรง","ทราบอะไร|รู้อะไร|รู้อะไรมาบ้าง|ทราบไหม|เข้าใจว่า|คิดว่าผล|คิดว่าเป็น|เข้าใจเกี่ยว|what do you know|what have you been told|your understanding|understand so far"),
 f("invitation",1,"Ask information preference","อยากรู้ผลตรง ๆ ค่ะ แต่ขอค่อย ๆ อธิบายได้ไหมคะ","อยากรู้|อยากทราบ|อยากฟัง|พร้อมฟัง|อยากให้บอก|รายละเอียด|มากแค่ไหน|how much|want to know|ready to hear|information preference"),
 f("support",2,"Ask support person preference","วันนี้มาคนเดียวค่ะ ถ้าเป็นเรื่องร้ายแรงอาจให้สามีมาด้วยนัดครั้งหน้าค่ะ","ญาติ|คนมาด้วย|คนเดียว|ใครมาด้วย|คนที่ไว้ใจ|ให้ใคร|ครอบครัว|someone with you|bring someone|support person|family"),
 f("concern",3,"Explore emotions and fears","กลัวว่าจะไม่ได้เห็นลูกโตค่ะ แล้วจะรักษาหายไหมคะ","รู้สึกอย่างไร|รู้สึกยังไง|รู้สึกยังงัย|ความรู้สึก|how do you feel|what worries|feeling"),
 f("plan",5,"Explore next steps preference","ถ้ามีทางรักษาอยากทราบว่าต้องเริ่มอย่างไรต่อค่ะ","ขั้นตอนต่อไป|แผน|ทางเลือก|รักษา|next step|treatment|plan",{score:false}),
 f("name",0,"Confirm identity","ชื่อกานต์ค่ะ","ชื่ออะไร|ขอทราบชื่อ|your name|what.s your name",{score:false})
 ],{communication:true,associated:["concern"]});
 p("o15","22 เดือน","f","คุณแม่ของน้องมีนา",[
 f("seizure_description",0,"Seizure description and duration","ชักเกร็งกระตุกทั้งตัวประมาณสองนาที ครั้งเดียวค่ะ ตอนนี้กลับมาเล่นได้เหมือนเดิม","ชักยังไง|ลักษณะชัก|เกร็ง|กระตุก|ชักนาน|กี่นาที|กี่ครั้ง|seizure|duration"),f("fever",1,"Fever and preceding illness","มีไข้ 39 องศากว่า ๆ จากหวัดตามที่แพทย์ตรวจเมื่อกี้ค่ะ"),f("previous",2,"Previous seizure","ไม่เคยชักมาก่อนค่ะ","เคยชัก|ชักมาก่อน|first seizure"),f("family",2,"Family history","ไม่มีคนในครอบครัวเป็นลมชักค่ะ"),f("concern",3,"Caregiver concern","กลัวว่าลูกสมองจะเสียหรือเป็นลมชักตลอดชีวิตค่ะ","ลมชัก|สมองเสีย|epilepsy"),f("first_aid",4,"Prior first aid / concern","ตอนชักดิฉันตกใจ อยากทราบว่าคราวหน้าควรทำอย่างไรค่ะ","ตอนชักทำอะไร|ปฐมพยาบาล|ทำยังไง|first aid|ช่วย"),f("prevention",5,"Ask prevention beliefs","ถ้าให้ยาลดไข้ตลอด จะช่วยไม่ให้ชักอีกไหมคะ?","ป้องกัน|ลดไข้|ชักซ้ำ|prevent|recurrence|antipyretic")
 ],{parent:true,communication:true,associated:["fever"]});
 p("o16","36 ปี","m","มนตรี",[
 f("onset",0,"Onset of cough","เริ่มไอเมื่อเกือบห้าสัปดาห์ก่อนครับ"),f("duration",0,"Cough duration","ไอมาเกือบห้าสัปดาห์ครับ"),f("sputum",0,"Sputum","มีเสมหะขาวเหลืองบ้างครับ","เสมหะ|sputum|productive"),f("haemoptysis",0,"Haemoptysis","ไม่เคยไอเป็นเลือดครับ","ไอเป็นเลือด|เสมหะปนเลือด|hemoptysis|haemoptysis"),f("fever",1,"Fever","ไข้ต่ำ ๆ ตอนเย็นครับ"),f("sweat",1,"Night sweats","เหงื่อออกกลางคืนครับ","เหงื่อกลางคืน|night sweat"),f("weight",1,"Weight loss","น้ำหนักลดประมาณสี่กิโลกรัมครับ"),f("exposure",2,"TB contact","เคยทำงานกับคนที่รักษาวัณโรคครับ แต่ไม่แน่ใจรายละเอียด","วัณโรค|tb contact|คนเป็นวัณโรค"),f("hiv",3,"HIV status","ยังไม่เคยตรวจ HIV ครับ","hiv|เอชไอวี|ภูมิคุ้มกัน"),f("pmh",3,"Medical history","ไม่มีโรคประจำตัวที่ทราบครับ","เบาหวาน"),f("meds",3,"Medication","ไม่มียาประจำครับ"),f("occupation",4,"Occupation","ทำงานโรงงานครับ"),f("concern",4,"Employment and stigma concerns","กลัวนายจ้างรู้แล้วไม่ให้ทำงานครับ ต้องเลี้ยงครอบครัว","นายจ้าง|ตกงาน|งาน|เลี้ยงครอบครัว|stigma|employment|employer"),f("smoking",5,"Smoking","สูบบุหรี่บ้าง วันละประมาณห้ามวนครับ"),f("previous",6,"Previous TB treatment","ไม่เคยรักษาวัณโรคมาก่อนครับ","เคยรักษา|previous tb|prior treatment"),f("household",6,"Household concern","อยากรู้ว่าจะติดคนที่บ้านไหมครับ","คนที่บ้าน|ครอบครัว|แพร่เชื้อ|ติดคนอื่น|contagious",{score:false})
 ],{associated:["fever","sweat","weight"],communication:true});
 return {cases:C,base};
})();

