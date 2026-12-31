/* Original educational practice rubrics. Marks are not official NL3 scores.
   Every mark has a criterion and candidate evidence; uncertain items remain unchecked
   until explicitly verified. Patient/examiner volunteered content is never credited. */
const StrictRubric=(()=>{
 const C=ClinicalProfiles.cases, R={};
 const I=(id,label,patterns,opts={})=>({id,label,patterns:Array.isArray(patterns)?patterns:[patterns],weight:opts.weight||1,critical:!!opts.critical,mode:opts.mode||"any",allowNeg:!!opts.allowNeg,explain:opts.explain||"",category:opts.category||"Assessment",requireFacts:opts.requireFacts||[],afterFacts:opts.afterFacts||[],rejectPatterns:opts.rejectPatterns||[],rejectStandalone:!!opts.rejectStandalone});
 const P=(id,label,p,opts={})=>I(id,label,p,{category:"Communication",...opts});
 const E=(id,label,p,opts={})=>I(id,label,p,{mode:"exam",category:"Physical examination",...opts});
 const T=(id,label,p,opts={})=>I(id,label,p,{mode:"test",category:"Investigations",...opts});
 const A=(id,label,p,opts={})=>I(id,label,p,{mode:"statement",category:"Clinical assessment & plan",...opts});
 const common=[
 P("intro","Introduce yourself and your professional role","(?:ชื่อ|ผม|ดิฉัน|ฉัน|หนู|เรา|I am|I'm|my name).*(?:แพทย์|หมอ|นักศึกษา|medical student|doctor|physician)|แนะนำตัว|introduce myself"),
 P("identity","Confirm the patient's identity","ขอทราบชื่อ|ชื่ออะไร|ขอชื่อ|ชื่อ.*นามสกุล|confirm.*name|what.s your name|what is your name"),
 P("consent","Seek consent for the encounter","ขออนุญาต(?:ถาม|ซัก|คุย|ตรวจ|พูดคุย)|ขอซักประวัติ|ขอถามประวัติ|may i|can i (?:ask|examine)|obtain consent|consent|ยินยอม")
 ];
 function h(id,keys){const p=C[id];return keys.split(" ").filter(Boolean).map(k=>{const f=p.facts.find(x=>x.id===k);if(!f)throw Error(id+" missing "+k);return {id:"h_"+k,fact:k,label:f.label,category:"History & patient perspective",weight:f.weight||1,critical:f.critical,explain:f.answer,ask:f.ask};});}
 function allH(id){return C[id].facts.filter(f=>f.score).map(f=>f.id).join(" ")}
 function set(id,history,items,opts={}){R[id]={items:[...(opts.common===false?[]:common),...h(id,history),...items],notes:opts.notes||"The score reflects only explicitly stated clinical actions or answers. Technique requires hands-on practice."};}
 const safeGait=E("safe_gait","Ensure patient safety during stance and gait","ป้องกันล้ม|กันล้ม|พยุง|ให้คนช่วย|จับไว้|supervis|support.*gait|guard|stand close|fall risk",{critical:true,mode:"any"});
 const vital=E("vital","Assess vital signs","vital signs|สัญญาณชีพ|วัดความดัน|ตรวจชีพจร|bp|heart rate|spo2");
 const neuro=E("neuro","Focused neurological examination","ตรวจระบบประสาท|neurological exam|neuro exam|cranial nerve|ตรวจเส้นประสาทสมอง");
 const safety=P("safety_net","Provide specific safety-net advice","กลับมา.*(?:ฉุกเฉิน|โรงพยาบาล|ทันที)|ถ้า.*(?:รีบมา|มารพ|ฉุกเฉิน)|return.*(?:urgent|emergency|if)|seek.*medical|red flag|warning sign",{mode:"statement",critical:true});
 const follow=P("followup","Arrange follow-up / explain review plan","นัดติดตาม|มาติดตาม|นัดครั้งหน้า|นัดอีก|follow.?up|arrange.*review|follow up",{mode:"statement"});
 const teach=P("teachback","Check understanding / invite teach-back","ช่วยทวน|ทวนให้ฟัง|สรุปให้ฟัง|เข้าใจไหม|เข้าใจหรือไม่|tell me what|teach.?back|explain back|do you understand");
 const invite=P("questions","Invite questions or concerns","มีอะไรสงสัย|มีคำถาม|อยากถามอะไร|กังวลอะไรอีก|any questions|questions or concerns");
 set("o01","onset duration course activity_onset site quality radiation severity aggravation relief pleurisy dyspnoea sweat nausea vomiting syncope palpitations tearing legswelling immobility haemoptysis pmh cardiac_history smoking family meds allergy previous",[
 E("distress","Assess general appearance / distress","general appearance|general condition|ลักษณะทั่วไป|ดูอาการทั่วไป|ประเมินความรุนแรง|ประเมิน distress|ประเมินความรู้สึกตัว"),
 vital,E("cardiac","Auscultate heart / assess cardiac findings","ฟัง(?:เสียง)?หัวใจ|auscultate.*heart|heart sounds|cardiac exam"),
 E("lungs","Auscultate lungs","ฟัง(?:เสียง)?ปอด|auscultate.*lung|breath sounds"),
 E("pulses","Assess peripheral pulses / compare arms","คลำชีพจร|ชีพจรสองข้าง|ความดัน.*สองข้าง|peripheral pulse|both arms"),
 E("leg_exam","Assess lower limbs for unilateral swelling","ตรวจขา|ดูขาบวม|คลำ(?:ขา|น่อง)|leg swelling|calf tenderness"),
 A("urgent_ecg","Request prompt 12-lead ECG","ecg|ekg|คลื่นไฟฟ้าหัวใจ",{weight:2,critical:true,mode:"investigation"}),
 A("troponin","Request cardiac troponin","troponin|trop.t|trop.i|cardiac biomarker",{mode:"investigation"}),
 A("escalate","Recognise need for urgent assessment / escalation","รีบ.*(?:ประเมิน|รักษา|ส่ง|แจ้ง)|ฉุกเฉิน|เรียก.*แพทย์|consult.*(?:cardio|senior)|urgent|emergency|escalate|activate.*(?:cath|stemi)",{critical:true,weight:2}),
 A("acs","Differential: acute coronary syndrome / MI","acute coronary syndrome|\\bacs\\b|myocardial infarction|\\bstemi\\b|\\bnstemi\\b|กล้ามเนื้อหัวใจขาดเลือด|กล้ามเนื้อหัวใจตาย",{critical:true}),
 A("dissection","Differential: aortic dissection","aortic dissection|หลอดเลือดแดงใหญ่.*(?:ฉีก|แยก)|dissection"),
 A("pe","Differential: pulmonary embolism or pneumothorax","pulmonary embol|\\bpe\\b|ลิ่มเลือดอุดตัน.*ปอด|pneumothorax|ลมรั่ว.*ปอด"),
 P("summary","Summarise the relevant findings to patient/examiner","สรุป|จากประวัติ|จากอาการ|summary|to summarise|to summarize",{mode:"statement"}),
 P("explain_urgent","Explain why urgent tests are needed",["ตรวจ|ประเมิน|คลื่นไฟฟ้า|ecg|ekg|test","เนื่องจาก|เพราะ|เพื่อ|อันตราย|หัวใจ|because|rule out|risk"],{mode:"statement"})
 ]);
 set("o02","rest action posture site balance brady aggravation caffeine family weight palpitations heat meds function",[
 E("rest_obs","Observe tremor at rest","พักมือ|วางมือ|resting tremor|at rest"),
 E("posture_obs","Observe with arms outstretched","ยื่นแขน|เหยียดแขน|outstretched|postural"),
 E("finger_nose","Finger-to-nose / kinetic test","finger.to.nose|นิ้ว.*จมูก|แตะจมูก|kinetic"),
 E("writing","Writing or spiral task","เขียน|วาดก้นหอย|spiral|writing"),
 E("brady_exam","Finger tapping / bradykinesia","finger tap|กำแบมือ|เคาะนิ้ว|bradykinesia"),
 E("tone","Assess rigidity / tone","rigid|tone|cogwheel|ตรวจ.*แข็ง|ตรวจ tone"),
 E("gait","Assess gait and balance","gait|เดิน|ทรงตัว|balance"),
 E("thyroid","Examine for thyroid signs","ไทรอยด์|goitre|thyroid|lid lag"),
 A("et","Identify likely essential tremor","essential tremor|เอสเซนเชียล|\\bet\\b"),
 A("parkinson","Distinguish parkinsonian rest/bradykinesia","parkinson|พาร์กินสัน|rest tremor|bradykinesia"),
 A("cerebellar","Distinguish cerebellar/intention features","cerebellar|dysmetria|intention"),
 A("caffeine_advice","Discuss caffeine reduction / trigger modification","ลด.*กาแฟ|ลด.*คาเฟอีน|caffeine.*(?:reduce|avoid)|avoid.*caffeine",{allowNeg:true,rejectPatterns:["(?:no need to|do not|don.t).*avoid.*caffeine|ไม่(?:ต้อง|ควร).*ลด.*(?:กาแฟ|คาเฟอีน)"]}),
 follow,safety
 ]);
 set("o03","onset course site weakness numb speech swallow vertigo headache syncope trauma pmh meds smoking",[
 P("exposure","Explain examination and obtain appropriate exposure","อธิบายการตรวจ|ขออนุญาตตรวจ|explain.*exam|expose|เปิดแขนขา"),
 safeGait,E("speech_exam","Assess speech / dysarthria","ให้พูด|พูดตาม|อ่านประโยค|ตรวจการพูด|speech|dysarthria"),
 E("eye_movements","Assess extraocular movements","กลอกตา|ให้มองตาม|extraocular|eye movement|eom"),
 E("nystagmus","Assess nystagmus","nystag|ตากระตุก"),
 E("finger_nose","Finger–nose test","finger.to.nose|นิ้ว.*จมูก|แตะจมูก|ชี้จมูก"),
 E("compare_upper","Compare upper-limb coordination bilaterally","สองข้าง|ทั้งสองแขน|bilateral|both sides|compare.*side"),
 E("ram","Rapid alternating hand movements","rapid alternat|dysdiado|คว่ำหงาย|สลับมือ|pronation|supination"),
 E("heel_shin","Heel–shin test","heel.to.shin|ส้นเท้า.*หน้าแข้ง|ลากส้น"),
 E("stance","Assess stance / Romberg where appropriate","romberg|ยืนเท้าชิด|stand.*feet|stance"),
 E("gait_test","Assess gait with supervision","ตรวจ gait|ตรวจเดิน|ให้เดิน|ดูการเดิน|gait"),
 E("tandem","Assess tandem gait if safe","tandem|เดินต่อเท้า|ส้น.*ปลายเท้า",{explain:"Describe safe assessment; do not attempt unsupported gait when unsafe."}),
 E("power","Assess limb power","ตรวจแรง|motor power|strength|power"),
 E("sensation","Assess sensation","ตรวจชา|ตรวจความรู้สึก|sensory|sensation"),
 E("reflex","Assess reflexes","reflex|dtr|รีเฟล็กซ์"),
 E("tone","Assess tone","tone|ความตึงตัว|กล้ามเนื้อเกร็ง"),
 A("report_nys","Report gaze-evoked nystagmus","nystag|ตากระตุก"),
 A("report_dys","Report right-sided dysmetria / intention tremor",["dysmetria|intention tremor|ชี้ไม่ตรง|สั่นปลายทาง","right|ขวา"]),
 A("report_ram","Report dysdiadochokinesia","dysdiado|rapid alternating.*ผิดปกติ|คว่ำหงาย.*ผิดปกติ"),
 A("report_gait","Report broad-based ataxic gait","ataxic|ataxia|broad.based|เดินเซ|เดินขากว้าง"),
 A("localization","Localise to right cerebellar hemisphere",["cerebell|สมองน้อย","right|ขวา"],{critical:true,weight:2}),
 A("stroke","Recognise possible acute posterior circulation/cerebellar stroke","stroke|cerebellar infarct|posterior circulation|หลอดเลือดสมอง",{critical:true,weight:2}),
 A("urgent","Escalate urgently / stroke pathway","ส่ง.*ฉุกเฉิน|รีบ.*(?:ส่ง|ประเมิน|ปรึกษา)|stroke code|urgent|emergency|activate.*stroke",{critical:true,weight:2}),
 A("imaging","Request urgent brain imaging","ct.*brain|ct.*head|mri|ภาพสมอง|scan.*brain|brain imaging",{critical:true,mode:"investigation"})
 ]);
 set("o04",allH("o04"),[vital,neuro,E("fundus","Fundoscopy","fundosc|fundus|papilloedema|ส่อง.*จอประสาทตา|ตรวจจอประสาทตา"),E("neck","Check meningism","neck stiffness|คอแข็ง|mening"),A("migraine","Recognise likely migraine without aura","migraine|ไมเกรน"),A("acute","Discuss appropriate acute headache treatment","analgesic|paracetamol|nsaid|triptan|ยาแก้ปวด|พารา"),A("diary","Headache diary and trigger plan","headache diary|จด.*ปวด|บันทึก.*ปวด|หลีกเลี่ยง.*กระตุ้น"),follow,safety]);
 set("o05",allH("o05"),[vital,neuro,E("ear","Otoscopic / hearing assessment","otoscop|ส่องหู|ตรวจหู|hearing"),P("dix_consent","Explain and consent to positional manoeuvre","ขออนุญาต.*(?:ท่า|ทดสอบ|dix)|อธิบาย.*(?:ท่า|ทดสอบ)|explain.*dix|consent.*dix"),E("dix","Perform/describe Dix–Hallpike","dix.hallpike|ดิ[กค]ซ์|ฮอลไพค์"),A("bppv","Identify consistent positional vertigo / BPPV","\\bbppv\\b|benign paroxysmal positional vertigo|หินปูน.*หู"),A("nystagmus","Explain brief positional nystagmus","nystag|ตากระตุก"),A("epley","Discuss repositioning manoeuvre","epley|canalith reposition|จัดท่า|หมุนตะกอน"),follow,safety]);
 set("o06","site onset duration radiation severity aggravation fever jaundice urine stool nausea vomiting pmh surgery allergy",[
 P("chaperone","Appropriate exposure/chaperone/comfort","chaperone|ผู้ช่วย|เปิดหน้าท้อง|exposure|จัดท่า"),P("pain_first","Ask where it hurts before palpation","เจ็บตรงไหน|ปวดตรงไหน|where.*pain|ถามตำแหน่ง"),
 vital,E("general","General appearance and jaundice","general|ซีด|เหลือง|jaundice|ดูทั่วไป"),E("inspect","Inspect abdomen","inspect.*abd|ดูท้อง|ดูหน้าท้อง|inspection"),E("ausc","Auscultate bowel sounds","ฟัง.*ลำไส้|bowel sounds|auscultat"),E("palp","Gentle palpation starting away from pain",["คลำ|palpat","เบา|gentle|away|ห่าง.*เจ็บ|เริ่ม.*ไม่เจ็บ"]),E("guard","Assess guarding / peritoneal irritation","guarding|rigidity|เกร็ง|rebound|periton"),E("murphy","Elicit Murphy sign","murphy|เมอร์ฟี|เมอร์ฟี่"),E("percuss","Percuss abdomen","percuss|เคาะท้อง"),
 A("dx","Recognise possible acute cholecystitis","acute cholecystitis|ถุงน้ำดีอักเสบ"),T("cbc","CBC","cbc|เม็ดเลือดขาว|blood count"),T("lft","Liver tests","lft|liver|ตับ|bilirubin"),T("us","RUQ ultrasound","ultrasound|อัลตราซาว|u/s|\\bus\\b"),A("escalation","Escalate suspected complications or sepsis","sepsis|cholangitis|ท่อน้ำดี|ติดเชื้อ.*กระแสเลือด|escalate|urgent",{critical:true})
 ]);
 set("o07",allH("o07"),[E("inspect","Inspect posture and gait","inspect|gait|ดูท่าเดิน|ท่าทาง"),E("rom","Lumbar range of movement","range|rom|ก้ม|เงย|ขยับหลัง"),E("power","Lower-limb power","motor|power|แรงกล้ามเนื้อ|dorsiflex"),E("sens","Lower-limb sensation","sensation|sensory|dermatome|ตรวจชา|ตรวจความรู้สึก"),E("reflex","Lower-limb reflexes","reflex|dtr|รีเฟล็กซ์|ankle jerk"),E("slr","Straight-leg raise","straight leg raise|slr|ยกขาตรง"),A("radiculopathy","Identify possible radiculopathy","radiculopathy|sciatica|รากประสาท|หมอนรองกระดูก"),A("ces","Urgent assessment for cauda equina red flags","cauda equina|กลั้น.*ไม่ได้|ปัสสาวะไม่ออก|saddle",{critical:true}),A("activity","Advise activity as tolerated","activity|เคลื่อนไหว|ทำกิจกรรม|ไม่.*นอนตลอด"),follow,safety]);
 set("o08","site night relief occupation function weakness neck pmh pregnancy",[
 E("inspect","Inspect both hands / thenar wasting","thenar|กล้ามเนื้อ.*ลีบ|ตรวจ.*มือ|inspect"),E("compare","Compare both hands","สองข้าง|both hands|bilateral|compare"),E("median","Assess median sensory distribution","median|นิ้วโป้ง|นิ้วชี้|sensory|sensation"),E("ulnar_radial","Assess ulnar and radial distribution","ulnar|radial|นิ้วก้อย"),E("opposition","Thumb opposition/abduction","opposition|abduction|จับนิ้วโป้ง|นิ้วโป้ง"),E("phalen","Phalen manoeuvre","phalen|เฟเลน|งอข้อมือ"),E("tinel","Tinel manoeuvre","tinel|ทิเนล|เคาะข้อมือ"),E("neck","Check neck/proximal entrapment","ตรวจคอ|neck|spurling"),A("cts","Carpal tunnel syndrome","carpal tunnel|\\bcts\\b|เส้นประสาท.*ข้อมือ"),A("splint","Splint or activity modification","splint|เฝือก|พักข้อมือ|ปรับ.*งาน"),A("refer","Referral if severe/persistent","ส่งต่อ|refer|persistent|อ่อนแรง.*มาก"),follow]);
 set("o09",allH("o09"),[vital,E("bmi","Measure weight/height or BMI","bmi|ชั่งน้ำหนัก|วัดส่วนสูง|weight|height"),E("obexam","Appropriate obstetric assessment with consent","ตรวจท้อง|คลำหน้าท้อง|obstetric|uterus"),T("dating","Dating ultrasound","ultrasound|อัลตราซาว|u/s"),A("bloodgroup","Blood group and Rh","blood group|\\brh\\b|หมู่เลือด",{mode:"any"}),A("cbc","CBC","\\bcbc\\b|blood count|ความสมบูรณ์ของเลือด",{mode:"any"}),A("infection","Appropriate infectious screening","hiv|syphilis|vdrl|hbsag|เอชไอวี|ซิฟิลิส",{mode:"any"}),A("thal","Haemoglobinopathy screening","thalass|ธาลัส|hb typing",{mode:"any"}),A("urine","Urine testing","urinalysis|urine|ปัสสาวะ",{mode:"any"}),A("folate","Discuss folate and iron","folate|folic|โฟลิก|ธาตุเหล็ก|iron"),A("nutrition","Nutrition and safe exposures","อาหาร|nutrition|สูบบุหรี่|เหล้า|alcohol|smok"),follow,safety]);
 set("o10",allH("o10"),[vital,E("pallor","Assess pallor","pallor|ตรวจซีด|ดูซีด|conjunctiva"),E("abd","Abdominal examination","ตรวจท้อง|คลำท้อง|abdominal exam"),P("chaperone","Consent and chaperone for pelvic exam","chaperone|ผู้ช่วย|ขออนุญาตตรวจภายใน"),E("pelvic","Appropriate pelvic examination","pelvic|speculum|bimanual|ตรวจภายใน"),T("preg","Pregnancy test","pregnancy test|hcg|upt|ตรวจการตั้งครรภ์|ตรวจครรภ์",{critical:true}),T("cbc","CBC / Hb","cbc|hb|hemoglobin|haemoglobin|ตรวจเลือด"),T("us","Pelvic ultrasound","ultrasound|อัลตราซาว|u/s"),A("palm","Consider structural/nonstructural causes","palm|leiomyoma|myoma|fibroid|เนื้องอกมดลูก|polyp|coagulopathy"),A("referral","Risk-based follow-up/endometrial evaluation","endometrial|biopsy|เยื่อบุโพรงมดลูก|ส่งต่อ|refer"),safety]);
 set("o11",allH("o11"),[
 E("weight","Measure weight","weight|ชั่งน้ำหนัก|น้ำหนัก"),E("length","Measure length","length|วัดความยาว|วัดส่วนสูง"),E("head","Measure head circumference","head circumference|รอบศีรษะ"),E("growth","Plot growth trajectory","growth chart|กราฟการเจริญเติบโต|กราฟน้ำหนัก"),E("development","Age-appropriate developmental assessment","development|ตรวจพัฒนาการ"),A("breast","Discuss continued breastfeeding","นมแม่|breastfeed"),A("complementary","Explain age-appropriate complementary feeding from 6 months","อาหารเสริม|อาหารตามวัย|complementary|solid food",{rejectPatterns:["(?:wait|delay).*until.*(?:9|12)\\s*months|งด.*อาหารเสริม.*(?:9|12).*เดือน"]}),A("iron","Iron-rich foods","ธาตุเหล็ก|iron|อาหาร.*เนื้อ"),A("vax_dtp3","Give DTP-HB-Hib dose 3 today",["dtp[- /]?hb[- /]?hib|dta[p]?[- /]?hb[- /]?hib|pentavalent|วัคซีนรวม(?:ห้า|5)|วัคซีนห้ารวม","(?:dose|เข็ม|ครั้ง|ชุด)\\s*(?:ที่\\s*)?3|(?:hib|pentavalent)\\s*3|third|เข็มสาม","ให้|ฉีด|รับ|วันนี้|give|administer|due|today"]),A("vax_opv3","Give OPV dose 3 today",["\\bopv\\b|opv3|วัคซีนโปลิโอชนิดกิน|หยอดโปลิโอ|oral polio","(?:dose|เข็ม|ครั้ง|ชุด)\\s*(?:ที่\\s*)?3|opv\\s*3|third|เข็มสาม","ให้|หยอด|รับ|วันนี้|give|administer|due|today"]),A("vax_pcv_catchup","Arrange PCV catch-up for the undocumented series",["pcv|นิวโมคอคคัส|pneumococcal","catch[- ]?up|ตกหล่น|ตามเก็บ|เก็บตก|เริ่ม(?:ฉีด|ให้|รับ)|start|initiat|จัด(?:นัด|แผน)|arrange|นัดฉีด"]),A("sleep","Safe sleep","นอนหงาย|safe sleep|back to sleep"),A("injury","Injury prevention / safety","ป้องกัน.*อุบัติเหตุ|injury|safety|สำลัก"),A("oral","Oral health","ฟัน|ช่องปาก|oral health"),follow,invite,safety]);
 set("o12",allH("o12"),[vital,E("pallor","Assess pallor","pallor|ซีด"),E("jaundice","Assess jaundice","jaundice|เหลือง"),E("abd","Assess liver/spleen","ตับ|ม้าม|liver|spleen|hepatosplen"),E("growth","Assess growth","growth|ชั่งน้ำหนัก|วัดส่วนสูง"),A("ida","Recognise possible iron deficiency anaemia","iron deficiency|\\bida\\b|โลหิตจาง.*ขาดธาตุเหล็ก"),A("thal","Consider thalassaemia","thalass|ธาลัส"),T("cbc","Interpret CBC/indices","cbc|mcv|hb|เม็ดเลือด"),T("ferritin","Ferritin / iron profile","ferritin|iron stud|เฟอร์ริติน"),T("film","Peripheral smear","smear|film|pbs|สเมียร์"),A("iron","Discuss indicated oral iron","oral iron|ธาตุเหล็ก.*กิน|ยาธาตุเหล็ก"),A("diet","Discuss milk reduction and iron-rich diets","ลด(?:ปริมาณ|การดื่ม|การกิน)?\\s*(?:นม|การให้นม)|(?:เพิ่ม|แนะนำ|ให้กิน|ให้รับประทาน).*?(?:เนื้อสัตว์|เนื้อแดง|อาหาร.*ธาตุเหล็ก)|อาหาร.*ธาตุเหล็ก|iron.rich|(?:reduce|limit|decrease).*milk|milk.*(?:reduce|limit|decrease)",{rejectStandalone:true,rejectPatterns:["(?:เพิ่ม|ให้กินเพิ่ม|ให้ดื่มเพิ่ม)(?:ปริมาณ|การดื่ม|การกิน)?\\s*นม|(?:กิน|ดื่ม|ให้)นม(?:วัว)?\\s*เพิ่ม|ลด(?:ปริมาณ|การกิน|การรับประทาน)?\\s*(?:เนื้อสัตว์|เนื้อแดง|อาหารที่มีธาตุเหล็ก)|(?:increase|more)(?:\\s+(?:the|amount of|cow.s|cow|whole)){0,3}\\s+milk|(?:reduce|avoid|decrease|less)(?:\\s+(?:the|amount of|intake of|red)){0,3}\\s+(?:meat|iron.rich|iron intake)"]}),follow,safety]);
 set("o13",allH("o13"),[vital,E("hydration","Assess perfusion and hydration","hydration|ขาดน้ำ|capillary|perfusion"),E("ent","ENT examination","หู|คอ|ent|otoscop"),E("lungs","Respiratory examination","ฟังปอด|auscult|lung"),E("abd","Abdominal/flank examination","คลำท้อง|ตรวจท้อง|flank|cva"),E("skin_neuro","Skin/neurological red flags","ตรวจผื่น|คอแข็ง|neuro|mening|skin"),A("uti","Consider UTI","\\buti\\b|urinary tract infection|ติดเชื้อ.*ปัสสาวะ"),A("urine","Obtain suitable urine sample","ตรวจปัสสาวะ|urinalysis|urine sample|เก็บปัสสาวะ",{mode:"any",critical:true}),A("culture","Obtain urine culture before antibiotics when indicated","urine culture|เพาะเชื้อ.*ปัสสาวะ|culture.*ก่อน.*ยา",{mode:"any",critical:true}),A("guided","Testing/treatment guided by clinical condition","clinical appearance|age|ตามอาการ|ตามความรุนแรง|ตามผลตรวจ|antibiotic"),follow,safety]);
 set("o14","perception invitation support concern",[
 P("privacy","Ensure privacy / appropriate setting","ส่วนตัว|เป็นส่วนตัว|ห้องเงียบ|privacy|private room|quiet room"),
 P("support_choice","Offer option to have trusted person present","อยาก.*(?:ญาติ|สามี|คนมาด้วย|คนที่ไว้ใจ|คนอยู่ด้วย)|ให้.*(?:ญาติ|สามี).*อยู่ด้วย|would you like.*someone|support person"),
 P("warning","Give a warning shot before disclosure","มีข่าว.*(?:ไม่ดี|ไม่ค่อยดี)|ผล.*ไม่เป็นอย่างที่หวัง|ผล.*น่าเป็นห่วง|เรื่องยาก.*บอก|unfortunately|difficult news|bad news|not.*hoped"),
 P("disclose","Clearly state diagnosis in accessible language","ผล.*(?:มะเร็ง|เนื้อร้าย)|เป็นมะเร็ง|you have.*cancer|biopsy.*(?:cancer|carcinoma)",{mode:"statement",critical:true,weight:2,rejectPatterns:["ไม่(?:ได้|ใช่|พบ|เป็น|มี|ยืนยัน).*?(?:มะเร็ง|เนื้อร้าย)","(?:no|not|negative for|benign).*?(?:cancer|carcinoma)","(?:is it|could it be|สงสัยว่า|อาจจะเป็น).*?(?:cancer|มะเร็ง)"]}),
 P("simple","Use plain language / avoid jargon","เซลล์ผิดปกติ|เซลล์มะเร็ง|อธิบาย.*ง่าย|คำง่าย|plain language|not.*medical jargon",{mode:"statement",allowNeg:true,rejectPatterns:["not.*plain language"]}),
 P("pause","Allow silence / time to absorb","ให้เวลา|ใช้เวลา|พักก่อน|ค่อย.?ๆ|พร้อมเมื่อ|take your time|pause|silence"),
 P("emotion","Acknowledge emotional response","เข้าใจว่า.*(?:กลัว|กังวล|ยาก|เสียใจ)|เข้าใจ.*ความรู้สึก|คง.*(?:หนักใจ|ตกใจ|เสียใจ)|must be.*(?:hard|difficult)|i understand|acknowledge"),
 P("empathy","Respond empathetically without false reassurance","เสียใจที่ต้องบอก|ขอโทษที่.*ข่าว|อยู่ตรงนี้|จะช่วย|ไม่ต้องผ่าน.*คนเดียว|i am sorry|we are here|help you through"),
 A("next","Explain further assessment/staging and treatment planning","ตรวจเพิ่มเติม|ประเมินระยะ|staging|วางแผนการรักษา|treatment planning|ประเมิน.*ระยะ",{critical:true}),
 A("refer","Arrange oncology/breast specialist team involvement","ส่งต่อ|ทีม.*มะเร็ง|oncolog|breast specialist|ทีมสหสาขา"),
 A("avoid_prognosis","Acknowledge prognosis remains uncertain pending work-up","ยังบอก.*ไม่ได้|ยังไม่ทราบ.*ระยะ|ต้อง.*ตรวจเพิ่มเติมก่อน|cannot.*(?:predict|say)|depends.*stage|prognosis.*pending",{allowNeg:true}),
 P("support","Offer ongoing support / contact and resources","ช่วยเหลือ|ทีม.*ดูแล|ติดต่อ|support|contact|nurse"),
 P("written","Offer written information or notes","เอกสาร|ข้อมูลเป็นลายลักษณ์|written information|written summary"),
 follow,teach,invite,P("summary","Summarise next steps","สรุป|summary|to summarise",{mode:"statement"})
 ]);
 set("o15","seizure_description fever previous family concern first_aid prevention",[
 A("explain","Explain fever-associated seizure","ชัก.*ไข้|ไข้.*ชัก|febrile seizure"),A("prognosis","Reassure about typical simple febrile seizure prognosis","ส่วนใหญ่.*(?:หาย|ไม่เป็นอันตราย)|typically.*benign|good prognosis|ไม่.*สมองเสีย",{allowNeg:true}),A("recurrence","Discuss recurrence possibility","ชักซ้ำ|เป็นซ้ำ|recurr"),A("epilepsy","Distinguish from epilepsy without certainty","ไม่ใช่.*ลมชัก|ไม่จำเป็น.*ลมชัก|not.*epilepsy",{allowNeg:true}),A("side","Safe side position","ตะแคง|side position|recovery position",{critical:true}),A("safe","Protect from injury","ป้องกัน.*บาดเจ็บ|สิ่งของ.*ออก|protect.*injur|safe area",{critical:true}),A("time","Time the event","จับเวลา|ดูเวลา|time.*seizure",{critical:true}),A("nothing","Nothing in mouth","ไม่.*(?:ใส่|เอา).*ปาก|nothing.*mouth|do not.*mouth",{allowNeg:true,critical:true}),A("emergency","Seek emergency help for seizure ≥5 minutes",["(?:5|ห้า|five)\\s*(?:นาที|minutes?|mins?)","emergency|ambulance|call.*(?:help|1669)|seek.*(?:help|care)|รีบ.*(?:มา|พา|โทร)|ฉุกเฉิน|1669|เรียก.*รถ"],{critical:true,weight:2,rejectPatterns:["(?:wait|delay).*10\\s*(?:min|minutes)|รอ.*10.*นาที"]}),A("breathing","Emergency for breathing difficulty or poor recovery","หายใจลำบาก|ไม่ฟื้น|ไม่รู้สึกตัว|breathing|poor recovery",{critical:true}),A("fevercomfort","Treat fever for comfort / assess illness","ลดไข้.*สบาย|ประเมิน.*สาเหตุไข้|comfort|underlying illness"),teach,follow,safety
 ]);
 set("o16",allH("o16"),[P("privacy","Ensure privacy","ส่วนตัว|privacy|private"),P("empathy","Acknowledge work concerns and avoid stigma","เข้าใจ.*(?:กังวล|งาน)|ไม่.*ตีตรา|stigma|concern.*work|support",{allowNeg:true}),A("why","Explain why TB is suspected","วัณโรค|tuberculosis|\\btb\\b"),A("sputum","Explain sputum collection and molecular/culture tests","เสมหะ|sputum|xpert|molecular|culture",{mode:"any"}),A("cxr","Explain chest imaging","เอ็กซเรย์|เอกซเรย์|cxr|chest x.ray",{mode:"any"}),A("airborne","Explain airborne transmission/precautions","อากาศ|airborne|ventilation|ระบายอากาศ",{critical:true}),A("mask","Discuss mask / respiratory hygiene","หน้ากาก|mask|ปิดปาก|cough etiquette"),A("hiv","Discuss HIV testing with consent","hiv|เอชไอวี"),A("treatment","Explain susceptibility-guided treatment and adherence","susceptib|รักษา.*ต่อเนื่อง|กินยา.*ครบ|adher|ตามผล.*ยา"),A("contacts","Close-contact evaluation","คนใกล้ชิด|คนที่บ้าน.*ตรวจ|contact tracing|household contact"),follow,teach,invite]);
 set("o17",allH("o17"),[
 vital,E("appearance","Assess general appearance and alertness","general appearance|mental status|alert|conscious|ลักษณะทั่วไป|รู้สึกตัว|ซึม"),
 E("perfusion","Assess peripheral perfusion / CRT","capillary|crt|perfusion|ปลายมือ|ปลายเท้า|ชีพจรส่วนปลาย",{critical:true}),
 E("eyes","Assess sunken eyes","sunken|eyes|ตาลึก|ตาโหล|ตา"),
 E("mouth","Assess oral mucosa","mucosa|mouth|เยื่อบุ|ปาก|ลิ้น"),
 E("drinking","Observe ability to drink / eagerness","offer.*(?:fluid|ors)|drinking|ให้.*ดื่ม|ให้น้ำ|ให้.*ors",{critical:true}),
 E("pinch","Assess abdominal skin pinch","skin pinch|skin turgor|ความยืดหยุ่น|ดึงผิว|หยิบผิว|หยิกผิว"),
 E("abdomen","Examine abdomen for tenderness","abdom|ท้อง"),
 A("classify","Classify some dehydration","some dehydration|ขาดน้ำปานกลาง|moderate dehydration",{critical:true,weight:2}),
 A("oral","Use oral rehydration solution","ors|oral rehydration|สารละลายเกลือแร่|เกลือแร่",{critical:true}),
 A("dose","Specify 75 mL/kg over 4 hours or 900 mL over 4 h",["75\\s*(?:ml|มล)|900\\s*(?:ml|มล)","4\\s*(?:h|ชั่วโมง|ชม)"],{weight:2}),
 A("sips","Offer frequent small sips","small.*sip|จิบ|ทีละน้อย|ครั้งละน้อย"),
 A("losses","Replace ongoing losses","ongoing loss|หลังถ่าย|ทดแทน.*ถ่าย|replace.*stool"),
 A("feeding","Continue feeding/breastfeeding","continue.*feed|กินนมต่อ|ให้นมต่อ|อาหารตามวัย|ให้อาหาร"),
 A("reassessment","Reassess hydration after four hours or earlier if worse","reassess|ประเมินซ้ำ|ตรวจซ้ำ",{critical:true}),
 A("redflag","Warn about inability to drink, lethargy or reduced urine","ดื่มไม่ได้|ซึม|ฉี่น้อย|ปัสสาวะน้อย|unable to drink|letharg|reduced urine",{critical:true}),
 safety,teach,invite
 ]);
 set("o18",allH("o18"),[
 P("privacy","Ensure privacy and confidentiality","ความลับ|ส่วนตัว|privacy|confidential", {critical:true}),P("nonjudgment","Use nonjudgmental supportive language","ไม่ตัดสิน|ไม่ตำหนิ|เข้าใจ.*กังวล|nonjudgment|non.judgment|support"),
 T("baseline","Baseline HIV Ag/Ab test","hiv|เอชไอวี",{critical:true}),
 A("window","Explain negative baseline does not exclude recent acquisition","window period|ยัง.*(?:ตัด|ยืนยัน)|ผลลบ.*(?:ยัง|ไม่ได้)|negative.*(?:not exclude|not rule out)|ระยะฟักตัว",{allowNeg:true,critical:true}),
 A("indication","Recognize indication for urgent PEP","(?:เริ่ม|ให้|start|initiate|indicated).*pep|pep.*(?:โดยเร็ว|ทันที|urgently|now)",{critical:true,weight:2}),
 A("timing","Start within 72 hours","72.*(?:h|ชั่วโมง|ชม)|สามวัน|three days",{critical:true}),
 A("duration","28-day PEP course","28.*(?:วัน|day)|สี่สัปดาห์|4 weeks",{critical:true}),
 A("notdelay","Do not delay indicated PEP for pending tests","ไม่.*รอ.*ผล|without waiting|do not delay|not delay",{allowNeg:true,critical:true}),
 A("labs","Assess baseline renal/liver tests","renal|creatinine|ตับ|ไต|liver",{mode:"any"}),
 A("sti","Offer other STI/HBV/HCV assessment","sti|syphilis|ซิฟิลิส|hbv|hcv|ตับอักเสบ|หนองใน",{mode:"any"}),
 A("hbvplan","Address HBV immunization/prophylaxis as indicated","(?:hepatitis b|hbv|ตับอักเสบบี).*(?:vaccin|วัคซีน|prophylaxis)|(?:วัคซีน|vaccin).*บี"),
 A("adherence","Discuss adherence and adverse effects","กินยา.*ครบ|สม่ำเสมอ|adher|side effect|ผลข้างเคียง"),
 A("repeat","Arrange repeat HIV testing per protocol","ตรวจ.*(?:hiv|เอชไอวี).*ซ้ำ|repeat.*hiv|follow.up.*hiv",{critical:true}),
 A("prevention","Discuss condoms and future PrEP","ถุงยาง|condom|prep"),
 follow,teach,invite
 ]);
 set("o19",allH("o19"),[
 E("appearance","Observe facial expression and blinking","face|facial|สีหน้า|blink|appearance"),
 E("speech","Assess speech","speech|voice|เสียงพูด|hypophonia"),
 E("rest","Observe hands at rest","rest|วางมือ|ขณะพัก"),
 E("action","Compare action or postural tremor","postur|action|outstretch|ยื่นมือ|เหยียดแขน|finger.to.nose"),
 E("tapping","Assess repetitive finger tapping for decrement","finger tap|rapid alternating|hand opening|แตะนิ้ว|เปิดปิดมือ",{critical:true,weight:2}),
 E("tone","Assess passive tone for rigidity","tone|rigid|cogwheel|ความตึงตัว|แรงต้าน|ขยับ.*ข้อ",{critical:true}),
 E("gait","Observe gait and arm swing","gait|walking|เดิน|arm swing",{critical:true}),
 E("balance","Assess posture / turning / balance","posture|turn|balance|กลับตัว|ทรงตัว|pull test"),safeGait,
 E("power","Assess limb strength","power|strength|กำลัง|แรงกล้ามเนื้อ"),
 E("gaze","Assess eye movements","eye movement|ocular|กลอกตา|vertical gaze"),
 A("syndrome","Recognize parkinsonism","parkinsonism|parkinson.s disease|พาร์กินสัน",{critical:true}),
 A("brady","Report bradykinesia with decrement","bradykinesia|decrement|ช้าลง.*(?:ขนาด|ความกว้าง)|ช้าลง.*ลดลง"),
 A("asym","Report asymmetry, resting tremor or rigidity","asymmetr|rest.*tremor|rigidity|สั่น.*พัก|แข็งเกร็ง"),
 A("refer","Specialist assessment for suspected Parkinson disease","ส่ง.*(?:ประสาท|ผู้เชี่ยวชาญ)|neurology|specialist|refer"),
 follow,invite
 ]);
 set("o20",allH("o20"),[
 vital,E("weight","Measure current weight and assess loss","weight|ชั่ง|น้ำหนัก",{critical:true}),
 E("appearance","Assess jaundice / sclera","jaundice|เหลือง|sclera"),
 E("hydration","Assess hydration","hydration|dehydrat|กระหม่อม|mucosa|ปาก"),
 E("neuro","Assess tone, suck, alertness","tone|suck|neuro|alert|ดูด|เกร็ง|ระบบประสาท",{critical:true}),
 E("abdomen","Assess hepatosplenomegaly","abdomen|ตับ|ม้าม|liver|spleen"),
 E("bruise","Assess scalp bruising","bruise|scalp|ช้ำ|ศีรษะ|cephalhematoma"),
 E("feed","Observe feed and latch","observ.*feed|latch|เข้าเต้า|สังเกต.*ดูด"),
 T("tsb","Obtain total serum bilirubin","bilirubin|บิลิรูบิน|tsb",{critical:true,weight:2}),
 T("hemolysis","Consider hemolysis workup","blood group|กรุ๊ปเลือด|dat|coombs|g6pd|reticulocyte"),
 A("chart","Use gestation, age in hours and applicable risk-adjusted treatment chart",["chart|กราฟ|nomogram|threshold","age|อายุ|ชั่วโมง|gestation"],{critical:true,weight:2}),
 A("feedingplan","Support feeding and latch","lactation|เข้าเต้า|นมแม่|breastfeed|feeding support"),
 A("repeat","Plan repeat bilirubin based on threshold and clinical course","repeat.*bilirubin|ตรวจ.*(?:บิลิรูบิน|bilirubin).*ซ้ำ|reassess.*bilirubin",{critical:true}),
 A("photo","Recognize below no-risk threshold; use risk-adjusted chart and phototherapy when indicated",["phototherapy|ส่องไฟ","(?:if|when|ถ้า|หาก|เมื่อ).*(?:threshold|เกณฑ์)|not.*(?:indicated|needed|necessary)|below.*threshold|ต่ำกว่า.*เกณฑ์|ยังไม่.*(?:จำเป็น|ต้อง)|no.*phototherapy.*now"],{afterFacts:["t0"],allowNeg:true,rejectPatterns:["(?:start|give|begin).*phototherapy.*now|ส่องไฟทันที|เริ่ม.*ส่องไฟ.*ตอนนี้"]}),
 A("danger","Warn about poor feeding, lethargy or abnormal cry","ซึม|ดูด.*ไม่|ร้อง.*ผิดปกติ|poor feeding|letharg|abnormal cry",{critical:true}),
 A("nosun","Avoid sunlight as treatment","ไม่.*ตากแดด|ไม่.*แดด|avoid.*sunlight|no sunlight",{allowNeg:true}),
 safety,teach,invite
 ]);
 set("o21",allH("o21"),[
 E("gait","Observe gait","gait|walking|เดิน"),
 E("inspect","Inspect knee alignment and appearance","inspect|alignment|varus|ดูข้อ|ลักษณะ"),
 E("palpation","Palpate joint line and warmth","palpat|tender|joint line|warmth|คลำ|กดเจ็บ"),
 E("effusion","Assess effusion","effusion|bulge|patellar tap|น้ำในข้อ|บวม"),
 E("rom","Assess knee range of motion and crepitus","range|rom|flexion|extension|crepitus|งอเข่า|เหยียดเข่า"),
 E("stability","Assess ligament stability","stability|ligament|drawer|valgus|varus stress|เอ็น"),
 E("hip","Assess hip as relevant","hip|สะโพก"),
 A("dx","Identify typical knee osteoarthritis","osteoarthritis|ข้อเข่าเสื่อม|knee oa",{critical:true,weight:2}),
 A("imaging","Explain imaging not routinely required for typical OA","ไม่.*(?:เอกซเรย์|เอ็กซเรย์)|ไม่จำเป็น.*ตรวจ.*ภาพ|imaging.*not routine|no routine imaging",{allowNeg:true}),
 A("exercise","Offer tailored therapeutic exercise / strengthening","ออกกำลัง|บริหาร.*เข่า|strengthen|exercise",{critical:true}),
 A("activity","Activity modification or physiotherapy","ปรับกิจกรรม|กายภาพ|activity modification|physiotherap"),
 A("weight","Discuss weight management if appropriate","น้ำหนัก|weight management"),
 A("topical","Discuss topical NSAID if appropriate","topical nsaid|ยา.*ทา|ยาทา"),
 A("risks","Consider medication risks / renal, GI, cardiovascular","contraindication|renal|ไต|กระเพาะ|cardiovascular|ความเสี่ยง"),
 A("refer","Refer if persistent disabling symptoms despite appropriate nonsurgical care","ส่งต่อ|refer|ปรึกษา.*ออร์โธ"),
 A("danger","Safety-net acute hot swollen joint or fever","ข้อ.*(?:แดง|ร้อน)|ไข้|hot.*joint|fever",{critical:true}),
 follow,teach,invite
 ]);
 set("o22",allH("o22"),[
  E("vital","Assess vital signs and oxygen saturation","vital signs|spo2|สัญญาณชีพ|วัดความดัน|วัดชีพจร",{critical:true}),
  E("appearance","Assess distress and general appearance","general appearance|distress|ลักษณะทั่วไป|ประเมินอาการทั่วไป"),
  E("heart","Auscultate heart","heart sounds|auscultate.*heart|ฟัง.*หัวใจ"),
  E("lungs","Assess lung fields","lung|breath sounds|ฟัง.*ปอด"),
  E("perfusion","Assess peripheral perfusion and pulses","perfusion|pulse|ชีพจร|capillary refill"),
  E("leg","Look for unilateral leg swelling if relevant","leg swelling|calf|ตรวจขา|ขาบวม"),
  T("ecg","Obtain prompt 12-lead ECG","ecg|ekg|คลื่นไฟฟ้าหัวใจ",{critical:true,weight:2,requireFacts:["t0"]}),
  A("ecg_time","State ECG target within 10 minutes",["ecg|ekg|คลื่นไฟฟ้าหัวใจ","(?:within|under|≤|ภายใน|ไม่เกิน|ทันที.*)\\s*(?:10|ten|สิบ)\\s*(?:min|นาที)|(?:10|สิบ)\\s*(?:min|นาที)\\s*(?:from|after|นับจาก)"],{critical:true}),
  T("troponin","Obtain serial high-sensitivity troponin","troponin|trop.i|trop.t|โทรโปนิน",{critical:true,weight:2,requireFacts:["t1"]}),
  A("ecg_interpret","Interpret lateral ST depression without persistent ST elevation","st depression|st.+กดต่ำ|st.*ต่ำ",{afterFacts:["t0"],rejectPatterns:["no.*st depression|not.*st depression|ไม่มี.*st depression"]}),
  A("trop_interpret","Recognize dynamic rise above the assay threshold",["troponin|trop.i|trop.t|โทรโปนิน","rise|rising|38.*112|เพิ่มขึ้น|สูงขึ้น"],{critical:true,afterFacts:["t1"],rejectPatterns:["no.*rise|not.*rising|ไม่.*สูงขึ้น|ไม่.*เพิ่มขึ้น"]}),
  A("dx_nstemi","Diagnose NSTEMI / non-ST-elevation myocardial infarction","nstemi|non.st.elevation myocardial infarction|กล้ามเนื้อหัวใจตาย.*(?:ไม่มี|ไม่).*st",{critical:true,weight:2,afterFacts:["t0","t1"],rejectPatterns:["not.*nstemi|no.*nstemi|rule out.*nstemi|unlikely.*nstemi|ไม่ใช่"]}),
  A("admit","Arrange monitored hospital admission and reassessment","admit|รับ.*โรงพยาบาล|นอนโรงพยาบาล|monitor|ติดตาม.*คลื่นไฟฟ้า",{critical:true}),
  A("escalate","Urgent senior / cardiology consultation and risk-guided invasive evaluation",["cardiol|cardiac team|โรคหัวใจ|แพทย์อาวุโส","urgent|consult|รีบ|ด่วน|ปรึกษา|แจ้ง"],{critical:true,weight:2}),
  A("aspirin","Recommend aspirin if no contraindication",["aspirin|แอสไพริน","ให้|เริ่ม|give|administer|load|start|chew"],{critical:true}),
  A("antithrombotic","Discuss protocol-directed antithrombotic treatment and bleeding risk","antithrombotic|anticoag|heparin|ยาต้านเกล็ดเลือด|ยาต้านการแข็งตัว"),
  A("no_lysis","Avoid fibrinolysis in NSTEMI","ไม่.*(?:ยาละลายลิ่มเลือด|fibrinolysis|thrombolysis)|(?:no|avoid|not indicated|do not give).*(?:fibrinolysis|thrombolysis)",{critical:true,allowNeg:true}),
  A("oxygen","Avoid routine oxygen while saturation adequate","ไม่.*ให้ออกซิเจน|no routine oxygen|oxygen.*(?:not indicated|only if hypox|if low)|ออกซิเจน.*(?:ถ้า|เมื่อ).*ต่ำ",{allowNeg:true}),
  A("worsening","Escalate recurrent severe pain, hypotension, arrhythmia or instability",["recurrent|worsening|persistent|refractor|ซ้ำ|แย่ลง|เจ็บมาก|ความดันต่ำ|arrhythmia|unstable","urgent|escalat|immediate|รีบ|ด่วน|แจ้ง"],{critical:true}),
  A("explain","Explain suspected heart ischemia and need for further treatment","เลือดไปเลี้ยงหัวใจ|หัวใจขาดเลือด|กล้ามเนื้อหัวใจ|heart.*blood|heart attack|heart ischemia"),
  teach,invite
 ],{notes:"Original NSTEMI station. Award diagnosis only for candidate assertion, not a question or an examiner's results. Specific therapies depend on senior review and applicable Thai/local ACS protocol."});
 set("o23",allH("o23"),[
  E("vital","Assess vital signs and cardiac/respiratory stability","vital signs|spo2|สัญญาณชีพ|วัดความดัน"),
  E("power","Assess limb strength and distribution","power|strength|motor|กำลัง|แรงกล้ามเนื้อ",{critical:true,weight:2}),
  E("tone","Assess muscle tone","tone|flaccid|ความตึงตัว"),
  E("reflex","Assess deep tendon reflexes","reflex|dtr|รีเฟล็กซ์",{critical:true}),
  E("sensation","Assess sensation / sensory level","sensory|sensation|ความรู้สึก|ระดับชา",{critical:true}),
  E("cranial","Assess cranial nerves and bulbar function","cranial nerve|bulbar|กลืน|เส้นประสาทสมอง",{critical:true}),
  E("respiratory","Assess respiratory effort / respiratory muscle function","respiratory|breath|หายใจ|ปอด",{critical:true}),
  E("thyroid","Assess thyroid size and tremor","thyroid|goiter|tremor|ไทรอยด์|คอพอก"),
  A("fall_precaution","Protect weak patient from falls","fall risk|fall precaution|assist.*mobil|ป้องกัน.*ล้ม|อย่า.*เดิน|ช่วยพยุง",{critical:true}),
  T("k","Request serum potassium/electrolytes","potassium|electrolyte|เกลือแร่|โพแทสเซียม",{critical:true,weight:2,requireFacts:["t0"]}),
  T("ecg","Request ECG","ecg|ekg|คลื่นไฟฟ้าหัวใจ",{critical:true,requireFacts:["t1"]}),
  T("tft","Request thyroid function tests","tsh|tft|ft4|free t4|thyroid function|ตรวจไทรอยด์",{critical:true,weight:2,requireFacts:["t2"]}),
  T("mg","Assess magnesium and phosphate","magnesium|phosphate|แมกนีเซียม|ฟอสเฟต"),
  T("renal","Assess renal function","creatinine|renal function|ไต"),
  A("dx_tpp","Identify thyrotoxic hypokalemic periodic paralysis",["periodic paralysis|อัมพาตเป็นระยะ|กล้ามเนื้ออ่อนแรงเป็นพัก","thyrotoxic|thyrotoxicosis|hyperthyroid|ไทรอยด์เป็นพิษ"],{critical:true,weight:2,afterFacts:["t0","t2"],rejectPatterns:["not.*(?:periodic paralysis|thyrotoxic)|ไม่ใช่"]}),
  A("hypok","Recognize marked hypokalemia and ECG consequences","hypokala?emia|hypokalemia|โพแทสเซียมต่ำ|k.*2\.4|u waves|u wave",{afterFacts:["t0"],rejectPatterns:["no.*hypokal|not.*hypokal|ไม่.*โพแทสเซียมต่ำ"]}),
  A("shift","Explain redistribution rather than assumed total-body deficit","intracellular shift|redistribution|shift.*(?:cell|muscle)|เข้า.*เซลล์|เคลื่อน.*เข้า"),
  A("monitor","Arrange urgent monitored care, telemetry and serial potassium",["monitor|telemetry|ecg|ติดตาม|เฝ้าระวัง","potassium|เกลือแร่|โพแทสเซียม|serial|ซ้ำ"],{critical:true,weight:2}),
  A("replace","Cautious supervised potassium replacement",["potassium|โพแทสเซียม|kcl","cautious|careful|small|ระมัดระวัง|ทีละน้อย|ตามแผน|controlled|monitor"],{critical:true,weight:2}),
  A("rebound","Warn against overreplacement / rebound hyperkalemia","rebound hyperkal|overcorrect|overreplacement|โพแทสเซียมสูง.*(?:กลับ|ตามมา)|ให้.*มากเกิน",{critical:true,allowNeg:true}),
  A("beta","Consider nonselective beta blocker if appropriate and no contraindication","propranolol|nonselective beta.blocker|โพรพราโนลอล"),
  A("definitive","Treat thyrotoxicosis with endocrinology assessment","endocrin|thyroid.*treat|treat.*thyroid|ไทรอยด์.*รักษา|รักษา.*ไทรอยด์|ส่งต่อ.*ต่อมไร้ท่อ"),
  A("triggers","Explain triggers and prevention pending euthyroidism","trigger|precipitant|อาหารมื้อใหญ่|คาร์โบไฮเดรต|ออกกำลังหนัก|พักหลังออกกำลัง"),
  A("urgent_return","Safety net worsening weakness, dyspnea, dysphagia or palpitations",["หอบ|กลืน|ใจสั่น|อ่อนแรง.*แย่|dyspnea|dysphagia|palpitation|worsen","รีบ|ฉุกเฉิน|ทันที|urgent|emergency"],{critical:true}),
  follow,teach,invite
 ],{notes:"Assess dangerous causes of acute weakness before anchoring on thyrotoxic periodic paralysis. Potassium therapy is clinician-directed with monitoring; no memorized large replacement dose is required."});
 set("o24","",[
  A("supervision","Identify supervising airway clinician and ask for team support","supervis|instructor|senior|airway team|อาจารย์|วิสัญญี|ผู้ชำนาญ|ผู้ควบคุม",{critical:true}),
  A("indication","Explain indication: impaired airway protection","airway protection|protect.*airway|ป้องกัน.*ทางเดินหายใจ|ไม่สามารถ.*ปกป้อง|consciousness|ความรู้สึกตัว"),
  A("risk","Assess predicted anatomical difficulty","difficult airway|mouth opening|neck mobility|mallampati|dentition|อ้าปาก|ประเมิน.*ทางเดินหายใจ"),
  A("physiology","Consider physiologic/aspiration risk","aspirat|hypox|hemodynamic|สำลัก|ความดัน|ขาดออกซิเจน"),
  A("brief","Team briefing and assignment of roles","team brief|assign.*role|แบ่งหน้าที่|แผนทีม|สื่อสาร.*ทีม"),
  A("plan","Verbalize backup airway rescue/failed attempt plan","backup|rescue airway|แผนสำรอง|failed airway|แผน.*ล้มเหลว",{critical:true}),
  A("suction","Check functioning suction","suction|เครื่องดูดเสมหะ|เครื่องดูด"),
  A("oxygen_supply","Check oxygen source and mask ventilation equipment",["oxygen|ออกซิเจน","bag.mask|bvm|mask|ambu|หน้ากาก"]),
  A("laryngoscope","Check laryngoscope/video equipment","laryngoscope|videolaryngo|เครื่องส่องกล่องเสียง"),
  A("tube","Check correct size tube, cuff and related equipment","tube size|cuff|ขนาดท่อ|ลูกโป่ง"),
  A("rescue","Available supraglottic rescue device and expert escalation","supraglottic|laryngeal mask|lma|อุปกรณ์เหนือกล่องเสียง"),
  A("monitoring","Monitoring with SpO₂, BP and ECG","spo2|pulse oxim|วัดความดัน|ecg|monitor"),
  A("capno_ready","Check functioning waveform capnography before attempt",["capnograph|capnogram|etco2|แคปโน","check|ready|ก่อน|พร้อม|ตรวจ"],{critical:true}),
  A("position","Optimize positioning for oxygenation and visualization","position|head up|ramp|จัดท่า|หนุนศีรษะ"),
  A("preoxygenate","Preoxygenate with goal of adequate oxygen reserve","preoxygenat|pre.oxygenat|ให้ออกซิเจน.*ก่อน|เพิ่ม.*ออกซิเจน.*ก่อน",{critical:true,weight:2}),
  A("attempt_limit","Limit attempts and avoid persistent desaturation","limit.*attempt|avoid.*repeated|หยุด.*ถ้า|จำกัด.*ครั้ง|ไม่.*หลายครั้ง",{critical:true,allowNeg:true}),
  A("view","Verbalize direct visualization of the tube entering trachea under supervision","vocal cords|visuali[sz]|under vision|สายเสียง|เห็น.*ท่อ"),
  E("simulated_attempt","Request the instructor's simulated intubation attempt","จำลอง.*ใส่ท่อ|simulate.*intubation attempt|simulate.*tube placement",{requireFacts:["airwayAttempt"]}),
  T("waveform","Request post-attempt waveform capnography","capnograph|capnogram|etco2|end.tidal|แคปโน",{critical:true,weight:2,requireFacts:["t0"]}),
  A("interpret_absence","Recognize absent sustained exhaled CO₂ as potential esophageal/misplaced tube",["no.*(?:waveform|co2)|absent.*(?:waveform|co2)|ไม่มี.*(?:waveform|co2)|ไม่.*มี.*คลื่น","esophag|misplac|ผิดตำแหน่ง|หลอดอาหาร"],{critical:true,weight:2,allowNeg:true}),
  A("not_chest_only","Explicitly reject chest rise alone as confirmation","chest rise.*(?:not|insufficient|alone)|not.*chest rise|ไม่.*เพียง.*(?:หน้าอก|ทรวงอก)|หน้าอก.*(?:ไม่เพียงพอ|อย่างเดียว)",{critical:true,allowNeg:true}),
  A("call_help","Call expert help immediately when unable to confirm tube","call.*help|call.*senior|escalate|รีบ.*เรียก|เรียก.*ช่วย|แจ้ง.*วิสัญญี",{critical:true}),
  A("oxygen_rescue","Prioritize reoxygenation using mask ventilation or rescue airway",["oxygenat|oxygen|ออกซิเจน","bag.mask|mask ventilation|supraglottic|bvm|หน้ากาก|rescue"],{critical:true,weight:2}),
  A("remove","Promptly remove unconfirmed tube under expert protocol unless removal itself risks serious harm","remove.*tube|withdraw.*tube|เอาท่อออก|ถอนท่อ|ถอดท่อ",{critical:true,weight:2}),
  A("reassess","Reassess ventilation, oxygenation and correct placement before further attempt","reassess|re.evaluate|ประเมินซ้ำ|ติดตาม.*ออกซิเจน"),
  A("depth","After successful subsequent placement, assess depth and bilateral ventilation","tube depth|bilateral.*ventilat|ตำแหน่ง.*ความลึก|ฟังปอด.*สองข้าง"),
  A("continuous","Maintain continuous waveform capnography if an advanced airway is confirmed","continuous.*capnograph|waveform.*continuous|ติดตาม.*capno|แคปโน.*ต่อเนื่อง"),
  A("document","Document difficulty, findings and handover","document|handover|บันทึก|ส่งต่อข้อมูล")
 ],{common:false,notes:"Instructor-led manikin task. All points assess verbal plan, requested simulation findings and reasoning only. Neither successful simulation nor marks certify actual manual skill; the patient must be managed by appropriately trained clinicians."});
 // Phase 6: staged tests and clinical decision marks. A requested fact must have
 // actually been returned, and interpretation criteria can require prior returned facts.
 set("o25",allH("o25"),[
  P("privacy","Establish privacy and explain confidential consultation","private|privacy|confidential|ส่วนตัว|ความลับ|ห้องปิด"),
  P("permission_sensitive","Ask permission before sensitive sexual history","ขออนุญาต.*(?:เพศ|คำถามส่วนตัว)|permission.*(?:sexual|personal)|may i ask.*(?:sex|personal)"),
  A("screen","Request and review initial screening assay","screen|a1|hiv.*(?:test|result)|ผลเลือด|ผลตรวจ|คัดกรอง",{mode:"test",critical:true,requireFacts:["t0"]}),
  A("screen_uncertain","Explain screening reactivity alone does not establish infection",["reactive|screen|คัดกรอง|ผลบวก","not.*(?:diagnos|confirm)|cannot.*confirm|ยังไม่ยืนยัน|ยังสรุปไม่ได้|ยังบอกไม่ได้"],{allowNeg:true,critical:true,afterFacts:["t0"]}),
  T("confirm","Request completed A2/A3 or supplemental laboratory report","confirm|supplement|a2|a3|ยืนยัน|ชุดตรวจ",{requireFacts:["t1"],critical:true}),
  A("serial","Interpret three concordant reactive assays in Thai algorithm",["a1|สามชุด|three","a2|สามชุด|three","a3|สามชุด|three","reactive|positive|บวก"],{afterFacts:["t1"],weight:2}),
  T("identity_sample","Arrange independent second specimen to verify identity","second (?:sample|specimen)|new sample|identity verification|ตัวอย่างที่สอง|ตัวอย่างใหม่|เจาะเลือด.*อีก|ยืนยันตัวบุคคล",{requireFacts:["t2"]}),
  A("dx_hiv","Disclose confirmed HIV infection clearly","คุณ(?:มี|ติด|เป็น).*?(?:เอชไอวี|hiv)|ผล(?:ตรวจ|เลือด).*?(?:ยืนยัน|พบการติดเชื้อ)|you have hiv|confirmed hiv (?:infection|positive)|diagnosis is hiv",{afterFacts:["t1"],critical:true,weight:2}),
  P("empathy","Acknowledge emotion and allow time","เข้าใจ.*ความรู้สึก|ขอเวลา|take your time|sorry|must be difficult|empath|feel.*overwhelmed"),
  A("treatable","Explain HIV is treatable and is not synonymous with AIDS","รักษาได้|ยาต้าน.*ควบคุม|effective treatment|treatable|not.*aids|ไม่ใช่.*เอดส์",{allowNeg:true,critical:true}),
  A("link","Arrange prompt HIV clinic / ART linkage",["art|ยาต้าน|antiretroviral","เริ่ม|ส่งต่อ|นัด|start|link|refer|rapid|prompt"],{critical:true,weight:2}),
  A("baseline","Assess baseline CD4 and viral load",["cd4","viral load|hiv rna|ปริมาณไวรัส"]),
  A("coinfection","Screen other infections, renal/liver status","hbv|hcv|syphilis|sti|tb|renal|liver|ไวรัสตับ|ซิฟิลิส|วัณโรค"),
  A("prevent","Discuss condoms or prevention until viral suppression","condom|ถุงยาง|ป้องกันการแพร่"),
  A("uu","Explain sustained undetectable viral load prevents sexual transmission",["undetect|viral suppress|ตรวจไม่พบไวรัส|กดไวรัส","transmission|u=u|u = u|แพร่เชื้อ|ส่งต่อเชื้อ"]),
  A("partner","Offer consensual partner testing without unauthorized disclosure","partner.*test|test.*partner|คู่.*ตรวจ|ตรวจ.*คู่"),
  A("confidential","Respect confidentiality and discuss consent for disclosure","confidential|ความลับ|ไม่.*บอก.*คนอื่น|ไม่เปิดเผย",{allowNeg:true,critical:true}),
  P("support","Explore emotional safety and support","เพื่อน.*ไว้ใจ|ช่วยเหลือ|support|คน.*ปรึกษา|safety|ทำร้ายตัวเอง|suicid"),
  follow,teach,invite
 ],{notes:"Local educational rubric. No patient disclosure is scored before the completed diagnostic assay report. The second specimen is requested to verify patient identity. Review exact wording and consent manually."});
 set("o26",allH("o26"),[
  E("vital","Request vital signs and recognize instability","vital signs|สัญญาณชีพ|วัดความดัน|ชีพจร|bp",{requireFacts:["e0"],critical:true}),
  E("general","Assess consciousness and appearance","general appearance|ลักษณะทั่วไป|consciousness|mental status|รู้สึกตัว",{requireFacts:["e1"]}),
  E("perfusion","Request assessment of perfusion","perfusion|capillary refill|ปลายมือ|crt|ผิวหนัง",{requireFacts:["e2"],critical:true}),
  E("abdomen","Examine abdomen for tenderness/peritonism","abdominal exam|ตรวจท้อง|คลำท้อง|ตรวจหน้าท้อง|abdomen",{requireFacts:["e3"]}),
  E("pallor","Check pallor","conjunctiva|ซีด|pallor",{requireFacts:["e4"]}),
  P("rectal_consent","Explain and obtain consent/chaperone if performing intimate examination","chaperone|ผู้ช่วย.*ตรวจ|อธิบาย.*ทวาร|ขออนุญาต.*ทวาร"),
  T("cbc","Request CBC/Hb","cbc|hemoglobin|haemoglobin|\\bhb\\b|ความเข้มข้นเลือด",{requireFacts:["t0"]}),
  T("renal","Request urea/creatinine","bun|urea|creatinine|renal|ไต",{requireFacts:["t1"]}),
  T("coag","Request coagulation profile","coag|inr|ptt|การแข็งตัว",{requireFacts:["t2"]}),
  T("blood","Arrange blood group/crossmatch","crossmatch|type and screen|group and save|หมู่เลือด|จองเลือด",{requireFacts:["t3"],critical:true}),
  A("dx_ugib","Identify significant upper GI bleeding","upper gi bleed|ugib|เลือดออก.*ทางเดินอาหาร.*ส่วนบน|เลือดออก.*ส่วนต้น",{critical:true,weight:2}),
  A("unstable","Recognize hemorrhagic instability / hypoperfusion","shock|unstable|hypotens|hypoperfusion|ช็อก|ความดันต่ำ|ไหลเวียน.*ไม่ดี",{afterFacts:["e0"],critical:true,weight:2}),
  A("ulcer","Likely NSAID-related peptic ulcer; cause not yet confirmed","peptic ulcer|gastric ulcer|duodenal ulcer|แผล.*กระเพาะ|แผล.*ลำไส้เล็ก"),
  A("abcde","Initial ABCDE and monitoring","abcde|airway|ประเมิน.*ทางเดินหายใจ|monitor|ติดตาม.*สัญญาณชีพ",{critical:true}),
  A("iv","Obtain two adequate IV lines if feasible","two.*iv|2.*iv|large.bore|เส้นใหญ่|เปิดเส้น.*สอง|เปิด.*iv.*2",{critical:true}),
  A("fluid","Judicious isotonic crystalloid with reassessment","crystalloid|normal saline|balanced.*fluid|สารน้ำ|ringer"),
  A("transfusion","Recognize transfusion depends on bleeding and clinical status, not a rigid Hb cutoff",["transfus|packed red|prbc|ให้เลือด","shock|ongoing|unstable|hemodynam|เสียเลือด|ช็อก|ไม่คงที่|เลือดออก"],{critical:true,weight:2}),
  A("npo","Keep NPO","npo|nil by mouth|งดน้ำ.*อาหาร|งดอาหาร"),
  A("gi","Urgently consult senior/GI team","consult.*(?:gi|gastro|senior)|แจ้ง.*(?:แพทย์|อายุร)|ปรึกษา.*(?:gi|ทางเดินอาหาร)|เรียก.*ช่วย",{critical:true}),
  A("endoscopy","Plan upper endoscopy after initial resuscitation",["endoscop|egd|ส่องกล้อง","resuscitat|stabili[sz]|หลัง.*(?:กู้ชีพ|คงที่|ให้สารน้ำ)|24\\s*(?:h|ชั่วโมง)"],{critical:true}),
  A("ppi","Consider PPI per local pathway without delaying endoscopy","ppi|proton pump|omeprazol|pantoprazol|ยาลดกรด"),
  A("stop_nsaid","Stop avoidable NSAIDs","stop.*nsaid|hold.*nsaid|avoid.*nsaid|หยุด.*(?:nsaid|ยาแก้ปวด|ไดโคล)|งด.*ยาแก้ปวด",{allowNeg:true}),
  A("reassess","Reassess bleeding, perfusion and serial Hb","reassess|repeat.*hb|ติดตาม.*เลือด|ประเมินซ้ำ|urine output"),
  A("admit","Explain need for admission/monitoring","admit|hospitali[sz]|นอนโรงพยาบาล|รับไว้รักษา",{critical:true}),
  A("hp","Plan ulcer treatment / H. pylori testing if confirmed","h.?\\s*pylori|เฮลิโคแบคเตอร์"),
  teach,invite
 ],{notes:"A provisional cause is acceptable; no confirmed ulcer report is supplied. Safety-critical actions and actual requested findings are independently reviewed."});
 set("o27","",[
  A("safety","Check scene safety","scene safe|safety|ปลอดภัย"),
  E("response","Assess unresponsiveness","responsive|conscious|ตอบสนอง|รู้สึกตัว|ปลุก",{requireFacts:["responsiveness"]}),
  E("breathing","Assess abnormal/absent normal breathing","breath|gasp|หายใจ",{requireFacts:["breathing"],critical:true}),
  E("pulse","Assess central pulse within 10 seconds","pulse|carotid|femoral|ชีพจร",{requireFacts:["pulse0"],critical:true}),
  A("recognize","Recognize arrest from absent pulse and abnormal breathing","cardiac arrest|pulseless|หัวใจหยุดเต้น|ไม่.*ชีพจร|คลำ.*ชีพจร.*ไม่ได้",{afterFacts:["pulse0"],allowNeg:true,critical:true}),
  A("activate","Activate resuscitation team and monitor/defibrillator","code blue|resuscitation team|call.*(?:help|team)|เรียก.*(?:ทีม|ช่วย)|ประกาศ.*code",{critical:true,weight:2}),
  A("compress","Start chest compressions immediately","start.*(?:cpr|compress)|begin.*(?:cpr|compress)|เริ่ม.*(?:cpr|กดหน้าอก)|กดหน้าอก.*ทันที",{critical:true,weight:2}),
  A("rate","Adult compression rate 100–120/min","100\\s*[-–toถึง]+\\s*120|100.*120.*(?:min|นาที)"),
  A("depth","Compression depth 5–6 cm (at least 5, avoid excessive depth)","5\\s*[-–toถึง]+\\s*6\\s*(?:cm|ซม)|at least 5\\s*cm|อย่างน้อย 5\\s*ซม"),
  A("recoil","Allow full recoil and minimize compression interruptions","recoil|คืนตัว|ไม่.*หยุด.*กด|minimi[sz].*interrupt",{allowNeg:true}),
  A("switch","Change compressor every 2 minutes","switch.*2|change.*2|สลับ.*2\\s*นาที"),
  A("vent","Provide bag-mask ventilation with oxygen","bag.mask|bvm|ambu|บีบ.*ถุง|หน้ากาก.*ออกซิเจน",{critical:true}),
  A("ratio","30:2 before advanced airway","30\\s*[:/]\\s*2|30 ต่อ 2"),
  A("access","Obtain IV/IO access","iv access|io access|iv/io|เปิดเส้น|intraosseous"),
  T("initial_rhythm","Request initial rhythm strip","ecg|ekg|rhythm|monitor|คลื่นหัวใจ|คลื่นไฟฟ้า",{requireFacts:["rhythm0"],critical:true}),
  A("dx_pea","Identify organized pulseless electrical activity","\\bpea\\b|pulseless electrical activity",{afterFacts:["pulse0","rhythm0"],critical:true,weight:2}),
  A("no_shock","Explicitly identify PEA as nonshockable",["pea|nonshockable|non.shockable|ไม่.*ช็อก","not.*shock|no.*shock|nonshock|non.shock|ไม่.*ช็อก"],{afterFacts:["pulse0","rhythm0"],allowNeg:true,critical:true,weight:2}),
  A("epi","Early adult IV/IO epinephrine 1 mg",["epinephrine|adrenaline|อะดรีนาลีน","(?:^|[^.0-9])1\\s*(?:mg|มก)(?!\\s*/\\s*kg)","\\biv\\b|\\bio\\b|intravenous|intraosseous|หลอดเลือดดำ|ทางกระดูก","asap|early|immediate|ทันที|เร็วที่สุด"],{afterFacts:["pulse0","rhythm0"],critical:true,weight:2,rejectPatterns:["\\bim\\b|intramuscular|เข้ากล้าม|subcutaneous|ใต้ผิวหนัง","1\\s*(?:mg|มก)\\s*/\\s*(?:kg|กก)"]}),
  A("epi_repeat","Epinephrine repeat interval 3–5 minutes","3\\s*[-–toถึง]+\\s*5\\s*(?:min|นาที)|ทุก.*3.*5"),
  A("reversible","Assess reversible causes (Hs/Ts)","reversible causes|hs.*ts|5h.*5t|4h.*4t|สาเหตุ.*แก้ไข"),
  E("chart","Request ward history / relevant medical record","history|record|chart|ประวัติ|เวชระเบียน|โรคประจำตัว",{requireFacts:["chart"]}),
  E("cycle1","Request first 2-minute simulated cycle","simulate|จำลอง",{requireFacts:["cprCycle1"]}),
  T("recheck1","Request rhythm at first reassessment","ecg|ekg|rhythm|monitor|คลื่นหัวใจ",{requireFacts:["rhythm1"],critical:true}),
  E("pulse1","Reassess pulse at first organized rhythm","pulse|ชีพจร|carotid",{requireFacts:["pulse1"],critical:true}),
  A("continue_pea","Resume CPR for persistent pulselessness","resume.*(?:cpr|compress)|continue.*(?:cpr|compress)|กดหน้าอก.*ต่อ|ทำ cpr ต่อ",{afterFacts:["pulse1","rhythm1"],critical:true}),
  T("potassium","Request relevant POC potassium / blood gas during arrest","potassium|\\bk\\b|blood gas|electrolyte|โพแทสเซียม|เกลือแร่",{requireFacts:["potassium"]}),
  A("hyperkalemia","Recognize severe hyperkalemia as plausible reversible cause","hyperkalemia|hyperkalaemia|โพแทสเซียมสูง|k.*สูง",{afterFacts:["potassium"],critical:true}),
  A("treat_cause","Escalate cause-specific hyperkalemia treatment with team/local protocol","hyperkal.*(?:treat|protocol)|calcium|insulin.*glucose|แคลเซียม|รักษา.*โพแทสเซียม",{afterFacts:["potassium"]}),
  E("cycle2","Request second 2-minute simulated cycle","simulate|จำลอง",{requireFacts:["cprCycle2"]}),
  T("rhythm2","Request rhythm at second reassessment","ecg|ekg|rhythm|monitor|คลื่นหัวใจ",{requireFacts:["rhythm2"]}),
  E("pulse2","Confirm central pulse before recognizing ROSC","pulse|ชีพจร|carotid",{requireFacts:["pulse2"],critical:true}),
  A("rosc","Recognize return of spontaneous circulation only with pulse","rosc|return of spontaneous circulation|ชีพจรกลับมา",{afterFacts:["pulse2","rhythm2"],critical:true,weight:2}),
  E("bp2","Request post-ROSC blood pressure","bp|blood pressure|วัดความดัน|ความดัน",{requireFacts:["bp2"]}),
  A("post_resp","Manage post-arrest oxygenation/ventilation; titrate to measured targets","titrate.*oxygen|oxygenation|ventilation|ปรับ.*ออกซิเจน|ควบคุม.*หายใจ",{afterFacts:["pulse2"]}),
  A("post_care","Monitor perfusion, obtain ECG and cause-directed ICU care","icu|post.arrest|post.rosc|ส่ง.*icu|ดูแล.*หลังกู้ชีพ",{afterFacts:["pulse2"]}),
  A("handover","Document and hand over arrest care","document|handover|บันทึก|ส่งต่อข้อมูล")
 ],{common:false,notes:"Fixed instructor-led adult ALS sequence. CPR timing, pulse and ROSC are fictional findings. This scores explicit assessment and reasoning, never real compression quality or manual ability."});
 // Phase 7: targeted chronic disease review, AUB assessment, and neonatal
 // staged decisions. Obtained findings must precede interpretation/decisions.
 set("o28",allH("o28"),[
  E("bp","Request blood pressure and repeat measurement","vital signs|สัญญาณชีพ|วัดความดัน|blood pressure|bp",{requireFacts:["e0"]}),
  E("anthro","Assess weight, BMI or waist","weight|bmi|waist|น้ำหนัก|ส่วนสูง|รอบเอว",{requireFacts:["e1"]}),
  E("foot_exam","Request diabetic foot neurovascular examination","foot|feet|monofilament|เท้า|ตรวจปลายเท้า",{requireFacts:["e2"]}),
  T("a1c","Request HbA1c/glucose","hba1c|a1c|น้ำตาลสะสม|fasting glucose|fpg|น้ำตาล",{requireFacts:["t0"],critical:true}),
  T("lipid","Request lipid panel","lipid|ldl|hdl|triglyceride|ไขมัน",{requireFacts:["t1"],critical:true}),
  T("renal","Request renal function and potassium","creatinine|egfr|renal|ไต|potassium|electrolyte",{requireFacts:["t2"]}),
  T("uacr","Request urine albumin-creatinine ratio","uacr|acr|albuminuria|microalbumin|albumin.*urine|โปรตีน.*ปัสสาวะ|อัลบูมิน",{requireFacts:["t3"],critical:true}),
  T("retina","Review retinal screening","retina|fundus|จอประสาท|ตรวจตา",{requireFacts:["t5"]}),
  A("poor_control","Interpret HbA1c above individualized target",["a1c|น้ำตาลสะสม|เบาหวาน","above.*target|poor.*control|uncontrolled|สูงกว่า|ควบคุม.*ไม่ดี|ไม่ได้เป้า"],{afterFacts:["t0"],critical:true}),
  A("glycemic_goal","Discuss individualized glycemic goal, often HbA1c around 7%",["target|goal|เป้าหมาย","7\\s*%|7 เปอร์เซ็นต์|individuali[sz]|รายบุคคล"],{afterFacts:["t0"]}),
  A("ldl_high","Recognize high LDL and multiple cardiovascular risk factors",["ldl|ไขมัน","risk|ความเสี่ยง|สูง"],{afterFacts:["t1"]}),
  A("ldlgoal","Thai higher-risk T2D target LDL <70 mg/dL and ≥50% reduction",["ldl|ไขมัน","(?:<|below|under|ต่ำกว่า|น้อยกว่า)\\s*70","50\\s*%|50 เปอร์เซ็นต์"],{afterFacts:["t1"],weight:2}),
  A("albumin_ckd","Recognize persistent albuminuria/CKD G2 A2 despite preserved eGFR",["ckd|ไตเรื้อรัง|โรคไต","albuminuria|uacr|โปรตีน.*ปัสสาวะ|g2.*a2"],{afterFacts:["t2","t3"],critical:true,weight:2}),
  A("adherence_plan","Agree on a practical medication schedule/access plan","reminder|routine|schedule|simplif|ตั้งเตือน|ปรับเวลา|กินยา.*กะ|สิทธิ์|ค่าใช้จ่าย"),
  A("metformin_review","Review tolerability/adherence and optimize metformin dose if appropriate",["metformin|เมตฟอร์มิน","ปรับ|เพิ่ม|ทน|สม่ำเสมอ|titrate|adher|toler|optimiz|dose"],{afterFacts:["t2"]}),
  A("sglt2","Discuss SGLT2 inhibitor for kidney/cardiorenal protection if appropriate/accessible","sglt2|dapagliflozin|empagliflozin",{afterFacts:["t2","t3"],critical:true,weight:2}),
  A("sglt2_safety","Counsel on SGLT2 adverse effects and sick-day guidance","genital.*infection|dehydration|sick.day|หยุด.*ป่วย|ขาดน้ำ|ติดเชื้อ.*อวัยวะ"),
  A("statin","Offer high-intensity/maximally tolerated statin for ASCVD risk","high.intensity statin|maximally tolerated statin|atorvastatin|rosuvastatin|สแตติน.*ความแรงสูง",{afterFacts:["t1"],critical:true,weight:2}),
  A("raas","Discuss ACE inhibitor or ARB for hypertension with albuminuria","ace inhibitor|acei|\\barb\\b|losartan|enalapril|ramipril",{afterFacts:["t2","t3"],critical:true}),
  A("raas_monitor","Check creatinine/eGFR and potassium after RAS inhibitor initiation/titration",["creatinine|egfr|การทำงาน.*ไต","potassium|โพแทสเซียม|เกลือแร่","2.*4|สอง.*สี่|หลัง.*(?:เริ่ม|ปรับ)|after"]),
  A("diet","Agree on realistic meal and beverage changes","หวาน|น้ำอัดลม|balanced.*meal|sugary|อาหาร.*เหมาะสม|อาหาร.*ครบ"),
  A("activity","Discuss feasible activity plan","ออกกำลังกาย|เดิน.*(?:พัก|นาที)|physical activity|exercise"),
  A("smoking_plan","Offer smoking cessation support","เลิกบุหรี่|หยุดสูบ|smoking cessation|quit smoking|nicotine"),
  A("hypo_safety","Explain low hypoglycemia risk of metformin/SGLT2 alone; review symptoms/driving safety",["hypoglyc|น้ำตาลต่ำ","metformin|sglt2|เมตฟอร์มิน","low risk|less likely|ความเสี่ยงต่ำ|ไม่ค่อย|โอกาสต่ำ"],{allowNeg:true,critical:true}),
  A("driving_plan","Review symptoms/monitoring and driving safety if hypoglycemia occurs",["ขับรถ|driv","hypoglyc|น้ำตาลต่ำ|อาการ|ตรวจน้ำตาล"]),
  A("eye_foot_plan","Plan ongoing retinal and foot screening",["retina|eye exam|จอประสาทตา","foot|เท้า"]),
  A("repeat_a1c","Plan HbA1c review in approximately 3 months","a1c.*(?:3|สาม).*เดือน|a1c.*(?:3|three).*month|น้ำตาลสะสม.*(?:3|สาม).*เดือน"),
  A("repeat_lipid","Plan repeat lipid assessment after statin start/titration",["lipid|ldl|ไขมัน","4.*12|สัปดาห์|weeks|หลัง.*(?:เริ่ม|ปรับ)|repeat|ติดตาม"]),
  follow,teach,invite
 ],{notes:"Guideline-informed local practice criteria. Risk targets and medication options require individualized review, monitoring and actual access; avoid awarding marks for a medication name alone without clinical context."});
 set("o29",allH("o29"),[
  E("vital","Assess hemodynamic stability","vital signs|สัญญาณชีพ|วัดความดัน|blood pressure|bp",{requireFacts:["e0"],critical:true}),
  E("pallor","Assess general appearance/pallor","general appearance|ลักษณะทั่วไป|pallor|conjunctiva|ซีด",{requireFacts:["e1"]}),
  E("abdomen","Request abdominal examination","abdominal|abdomen|ตรวจท้อง|คลำท้อง",{requireFacts:["e3"]}),
  P("pelvic_consent","Explain indication, request permission and chaperone for intimate examination","ขออนุญาต.*(?:ตรวจภายใน|ตรวจช่องคลอด|ตรวจปากมดลูก)|consent.*(?:pelvic|speculum|intimate)|chaperone|ผู้ช่วย.*ตรวจ",{critical:true}),
  E("speculum","Request speculum assessment","speculum|ตรวจปากมดลูก|ตรวจ.*ช่องคลอด",{requireFacts:["e4"]}),
  E("bimanual","Request bimanual pelvic examination","bimanual|pelvic exam|ตรวจภายใน|คลำมดลูก",{requireFacts:["e5"]}),
  T("preg_test","Request pregnancy test","pregnancy test|hcg|ตั้งครรภ์|upt|ตรวจครรภ์",{requireFacts:["t0"],critical:true}),
  T("cbc","Request CBC","cbc|hemoglobin|hb|ความเข้มข้นเลือด",{requireFacts:["t1"],critical:true}),
  T("ferritin","Request ferritin / iron studies","ferritin|iron studies|ธาตุเหล็ก",{requireFacts:["t2"]}),
  T("tvs","Request appropriate pelvic imaging","ultrasound|tvs|transvaginal|อัลตราซาวด์",{requireFacts:["t3"],critical:true}),
  A("preg_excluded","Interpret negative pregnancy test","negative.*(?:hcg|pregnan)|(?:hcg|pregnan).*negative|ไม่พบ.*ตั้งครรภ์|ผล.*ตั้งครรภ์.*ลบ",{afterFacts:["t0"],allowNeg:true}),
  A("dx_fibroid","Recognize plausible submucosal fibroid/AUB-L, not established sole cause","submucosal.*fibroid|aub.l|เนื้องอก.*ใต้เยื่อบุ|เนื้องอก.*โพรงมดลูก",{afterFacts:["t3"],critical:true,weight:2}),
  A("palmcoein","Use PALM–COEIN or name structural and nonstructural alternatives","palm.coein|palm coein|ovulatory dysfunction|endometrial.*(?:hyperplasia|polyp)|ตกไข่.*ผิดปกติ"),
  A("dx_ida","Recognize iron-deficiency anemia","iron deficiency|iron.deficien|ขาดธาตุเหล็ก|โลหิตจาง.*ขาดเหล็ก",{afterFacts:["t1","t2"],weight:2}),
  A("endometrial_risk","Explain age and persistent irregular/intermenstrual bleeding warrant endometrial assessment",["45|47|อายุ|age","เยื่อบุโพรงมดลูก|endometrial","ตรวจ|sampling|biopsy|assessment|ประเมิน"],{critical:true,weight:2}),
  A("malignancy_uncertain","Explain that fibroid does not exclude endometrial hyperplasia/malignancy",["fibroid|ก้อน|เนื้องอก","exclude|ไม่ได้ตัด|ยัง.*ไม่ทราบ|ยังต้อง|ไม่สามารถ|ไม่ยืนยัน","malignan|cancer|hyperplasia|มะเร็ง"],{afterFacts:["t3"],allowNeg:true,critical:true}),
  A("hysteroscopy","Arrange hysteroscopy with appropriate endometrial sampling","hysteroscopy|ส่องกล้อง.*โพรงมดลูก|ส่องกล้อง.*มดลูก",{critical:true}),
  A("sample","Arrange endometrial biopsy/sampling to exclude pathology","endometrial.*(?:biopsy|sampling)|ตรวจชิ้นเนื้อ.*เยื่อบุ|ตัดชิ้นเนื้อ.*มดลูก|เก็บ.*เยื่อบุโพรงมดลูก",{critical:true}),
  A("iron","Treat iron deficiency and monitor response","oral iron|ferrous|เสริม.*ธาตุเหล็ก|ยา.*ธาตุเหล็ก",{afterFacts:["t1","t2"]}),
  A("bleeding_tx","Discuss tranexamic acid or appropriate hormone/progestogen for stable HMB","tranexamic|txa|progestin|progestogen|ยาลดเลือด|ฮอร์โมน",{afterFacts:["t0"]}),
  A("contraindications","Review contraindications/thrombotic risk and patient preference","contraindicat|thrombo|ลิ่มเลือด|ข้อห้าม|ความเสี่ยง"),
  A("myomectomy","Discuss hysteroscopic myomectomy or suitable uterus-preserving choice","myomectomy|ตัด.*ก้อน|รักษา.*เก็บมดลูก|uterus.preserving"),
  A("shared","Respect preference and explain hysterectomy is not obligatory","ไม่จำเป็น.*ตัดมดลูก|ไม่ต้อง.*ตัดมดลูก|not.*hysterectomy|shared decision|ร่วมตัดสินใจ",{allowNeg:true}),
  A("warn","Provide urgent return advice for heavy bleeding with faintness, syncope or worsening condition",["return|emergency|urgent|รีบ.*(?:มา|พบ)|ฉุกเฉิน","heavy bleed|faint|syncope|เลือดออกมาก|หน้ามืด|เป็นลม"],{critical:true}),
  follow,teach,invite
 ],{notes:"Source-linked AUB investigation and shared management. Fibroid is plausible but not the confirmed sole cause; no endometrial pathology result has been provided."});
 const nrpObserve=(id,label,pattern,fact,opts={})=>I(id,label,pattern,{category:"Simulated assessment",requireFacts:[fact],...opts});
 const nrpStep=(id,label,fact)=>E(id,label,"simulate|จำลอง",{requireFacts:[fact]});
 set("o31",allH("o31"),[
  E("vitals","Assess vital signs and instability","vital|สัญญาณชีพ|ชีพจร|ความดัน",{critical:true,requireFacts:["e0"]}),
  E("volume","Assess dehydration/perfusion","hydration|dehydrat|perfusion|crt|ขาดน้ำ|capillary",{requireFacts:["e1"]}),
  E("abdomen","Examine abdomen for obstruction and peritonism","abdom|ตรวจท้อง|หน้าท้อง|periton|guard|rebound",{critical:true,requireFacts:["e2"]}),
  E("hernia","Examine hernia sites","hernia|groin|ไส้เลื่อน|ขาหนีบ",{requireFacts:["e3"]}),
  T("labs","Check CBC, renal function, electrolytes and lactate",["cbc|blood count|เจาะเลือด","electrolyte|renal|creatinine|เกลือแร่","lactate|แลคเตท"],{requireFacts:["t0"]}),
  T("ct","Request CT with contrast if stable","ct|computed|เอกซเรย์คอมพิวเตอร์",{critical:true,requireFacts:["t1"]}),
  A("dx","Probable adhesive mechanical SBO",["adhes|พังผืด","small bowel obstruction|sbo|ลำไส้เล็ก.*อุดตัน"],{critical:true,afterFacts:["t1"],weight:2,rejectPatterns:["not.*(?:adhes|sbo|obstruction)|no.*(?:adhes|sbo|obstruction)|ไม่ใช่"]}),
  A("npo","Keep NPO","npo|nil by mouth|งดน้ำ.*อาหาร|งดอาหาร",{critical:true,weight:2}),
  A("iv","IV isotonic fluid with reassessment","iv.*(?:fluid|crystalloid|saline|ringer)|สารน้ำ.*หลอดเลือด",{critical:true}),
  A("electrolytes","Correct electrolyte abnormalities with monitoring","(?:correct|replace|replete).*potassium|potassium.*replacement|แก้.*โพแทสเซียม|ให้.*kcl"),
  A("ng","Nasogastric decompression","ng tube|nasogastric|สาย.*กระเพาะ|ng.*decompress",{critical:true}),
  A("symptoms","Analgesia and antiemetics","analgesi|antiemetic|ยาแก้ปวด|ยาแก้อาเจียน"),
  A("consult","Early surgical consultation/admission","consult.*surg|surg.*consult|ปรึกษา.*ศัลย|admit.*surg",{critical:true,weight:2}),
  A("serial","Serial abdominal and perfusion reassessment","serial.*(?:abdom|exam|lactate)|reassess.*(?:abdomen|perfusion)|ประเมิน.*ซ้ำ"),
  A("operate","Urgent surgery if ischemia, strangulation, peritonitis or deterioration",["urgent.*(?:surg|operat)|emergency.*(?:surg|operat)|ผ่าตัด.*ฉุกเฉิน","ischemi|strangulat|periton|deterior|ขาดเลือด|เยื่อบุช่องท้อง"],{critical:true,weight:2}),
  A("trial","Conditional monitored nonoperative trial, not delay if danger","conservative|nonoperative|non-operative|รักษา.*ไม่ผ่าตัด",{afterFacts:["t1"]}),
  P("explain","Explain uncertainty and possible surgery","อาจ.*ผ่าตัด|possible.*surgery|may need.*surgery|might.*operat")
 ]);
 set("o32",allH("o32"),[
  E("vitals","Assess SpO₂ and vital signs","vital|สัญญาณชีพ|spo2|oxygen saturation|ความดัน",{critical:true,requireFacts:["e0"]}),
  E("effort","Assess speech, mental status and work of breathing","speech|mental|general|work of breathing|accessory|พูด|รู้สึก|การหายใจ",{critical:true,requireFacts:["e1"]}),
  E("lung","Auscultate lungs for air entry and asymmetry","lung|auscultation|chest|ฟังปอด",{critical:true,requireFacts:["e2"]}),
  T("pef","Assess PEF if feasible without delay","pef|peak flow|peak expiratory",{requireFacts:["t0"]}),
  A("severity","Recognize severe acute asthma",["severe|รุนแรง","asthma|หอบหืด"],{critical:true,weight:2,rejectPatterns:["not.*severe|no.*severe|mild.*asthma|ไม่รุนแรง|ไม่ใช่"]}),
  A("escalate","Call senior/emergency team with monitored ABCDE","call.*(?:senior|resus|team)|abcde|เรียก.*(?:แพทย์|ทีม)|monitor",{critical:true}),
  A("oxygen","Controlled oxygen to 92–95% per GINA 2026",["oxygen|ออกซิเจน|o2","92\\s*(?:[-–—]|to|ถึง)\\s*95"],{critical:true,weight:2}),
  A("saba","Repeated inhaled SABA promptly","salbutamol|albuterol|saba|ยาขยายหลอดลม",{critical:true,weight:2}),
  A("sama","Add inhaled ipratropium in severe exacerbation","ipratropium|sama|atrovent",{critical:true}),
  A("steroid","Early systemic corticosteroid","prednisolone|prednisone|hydrocortisone|methylpred|systemic.*(?:steroid|corticosteroid)",{critical:true,weight:2}),
  A("mag","Consider IV magnesium for inadequate response",["magnesium|mgso4|แมกนีเซียม","poor response|inadequate|not respond|refractory|ไม่ตอบสนอง|ไม่ดีขึ้น"]),
  A("reassess","Serial reassessment of oxygenation, work/air entry and mental state","reassess|ประเมิน.*ซ้ำ|repeat.*(?:spo2|pef|exam)",{critical:true}),
  A("icu","Escalate if respiratory failure, silent chest or exhaustion",["icu|intubat|anesthe|ventilat|ใส่ท่อ","silent chest|exhaust|confus|respiratory failure|hypercap|ซึม|หมดแรง|หายใจล้มเหลว"],{critical:true,weight:2}),
  A("controller","ICS-containing therapy after recovery","ics|inhaled corticosteroid|budesonide|ยาควบคุม"),
  A("follow","Follow-up, inhaler technique and written action plan","action plan|inhaler technique|follow.up|แผน.*หอบ|เทคนิค.*พ่นยา")
 ]);
 set("o33","",[
  P("identity","Verify patient and indication","confirm.*(?:identity|name)|verify.*patient|ยืนยัน.*(?:ตัว|ชื่อ)|ตรวจสอบ.*(?:ชื่อ|ผู้ป่วย)"),
  P("consent","Explain purpose and obtain informed consent","consent|ยินยอม|ขออนุญาต.*เจาะ",{critical:true}),
  P("risks","Explain relevant LP risks","headache|ปวดศีรษะ|bleeding|เลือดออก|infection|ติดเชื้อ|herniat"),
  E("stability","Confirm physiological stability", "vital|stability|abcde|สัญญาณชีพ|ความดัน",{requireFacts:["lp_stability"],critical:true}),
  E("neuro","Check consciousness and neurological contraindications","neuro|gcs|mental|focal|ประสาท|รู้สึกตัว",{requireFacts:["lp_neuro"],critical:true,weight:2}),
  E("site","Inspect puncture site for infection","site|skin|lumbar spine|ผิวหนัง|หลัง",{requireFacts:["lp_site"],critical:true}),
  E("bleeding","Review bleeding history/antithrombotic exposure","history|chart|bleed|anticoag|antiplatelet|ประวัติ|เลือดออก|ยาต้าน",{requireFacts:["lp_bleeding"],critical:true}),
  T("coag","Review platelets and coagulation","platelet|coag|inr|cbc|เกล็ดเลือด",{requireFacts:["lp_coag"],critical:true}),
  T("glucose","Request paired serum glucose before LP","serum glucose|blood glucose|paired glucose|น้ำตาล.*เลือด",{requireFacts:["lp_glucose"]}),
  A("defer","Defer LP for unsafe physiology, raised ICP concern or bleeding risk",["defer|contraindicat|delay.*lp|งด.*เจาะ|ข้อห้าม","raised icp|focal|coagul|unstable|ความดัน.*กะโหลก|เลือดออก"],{critical:true}),
  A("no_delay","Do not delay antibiotics for LP or imaging","(?:do not|don't|never|not).*delay.*antibiotic|antibiotic.*(?:without waiting|before lp)|ไม่.*รอ.*(?:lp|เจาะ|ct).*ยา|ไม่.*ชะลอ.*ยา",{critical:true,allowNeg:true,weight:2}),
  A("sterile","Use aseptic technique","aseptic|sterile|ปลอดเชื้อ|sterility",{critical:true}),
  A("position","Lateral decubitus positioning for opening pressure","lateral decubitus|ตะแคง"),
  A("level","Choose lumbar interspace L3–4 or L4–5","l3\\s*[-–/]\\s*4|l4\\s*[-–/]\\s*5|l3l4|l4l5",{critical:true}),
  A("local","Local anesthesia and trained supervision","local anesthe|lidocaine|ยาชา"),
  A("needle","Atraumatic spinal needle with stylet","atraumatic|stylet|เข็ม.*สไตเล็ต"),
  E("simulation","Explicitly request fixed supervised LP simulation after checks","simulate.*(?:lumbar puncture|\\blp\\b|spinal tap)|จำลอง.*(?:เจาะน้ำไขสันหลัง|lp)",{requireFacts:["lpDone"],critical:true}),
  E("pressure","Measure/request opening pressure in lateral decubitus","opening pressure|แรงดันเปิด|ความดันเปิด",{requireFacts:["lp_pressure"],mode:"any"}),
  T("csf","Request CSF analysis","csf|cerebrospinal|น้ำไขสันหลัง|gram stain|culture|cell count",{requireFacts:["lp_csf"],critical:true}),
  A("specimens","Send CSF cell count, glucose/protein, Gram stain/culture and appropriate PCR",["cell count|wbc|เม็ดเลือด","glucose|น้ำตาล","protein|โปรตีน","culture|gram stain|เพาะเชื้อ"],{weight:2}),
  A("interpret","Interpret neutrophilic low-glucose high-protein pattern as bacterial meningitis","bacterial meningitis|เยื่อหุ้มสมองอักเสบ.*แบคทีเรีย",{afterFacts:["lp_csf"],critical:true,weight:2,rejectPatterns:["not.*bacterial|no.*bacterial|rule out bacterial|unlikely bacterial|ไม่ใช่"]}),
  A("antibiotics","Continue urgent appropriate empiric IV antibiotics and tailor to results","continue.*antibiotic|empiric.*antibiotic|ceftriaxone|ยาปฏิชีวนะ",{critical:true,rejectPatterns:["stop.*antibiotic|หยุด.*ยาปฏิชีวนะ"]}),
  A("label","Label sterile CSF tubes per laboratory protocol","label.*(?:tube|specimen)|ติดฉลาก|ระบุ.*หลอด"),
  A("aftercare","Document, monitor and counsel after procedure","document|observe|monitor|บันทึก|เฝ้าระวัง|สังเกตอาการ")
 ],{common:false,notes:"Verbal safety and staged decision station only. Candidate-requested findings are required before procedural and interpretation credit; no motor technique is assessed."});
 set("o30","",[
  A("team","Summon/coordinate neonatal-trained team","neonatal.*team|call.*help|เรียก.*(?:ทีม|ช่วย)|ทีม.*ทารก",{critical:true}),
  A("warm","Prepare warmth/radiant warmer and prevent heat loss","warm|radiant warmer|keep warm|ให้ความอบอุ่น|เครื่องให้ความอบอุ่น"),
  A("equipment","Check neonatal equipment, mask ventilation and oxygen/air source","equipment|อุปกรณ์|bag.mask|mask|blender|ออกซิเจน"),
  A("initial_care","Dry, stimulate and position airway as initial steps",["dry|เช็ด","stimulat|กระตุ้น","position|จัดท่า"],{critical:true}),
  A("suction_only","Suction only if obstruction, not routinely","suction.*(?:only|obstruct)|no routine suction|ไม่.*ดูด.*routine|ดูด.*เมื่อ.*อุดกั้น",{allowNeg:true}),
  nrpStep("initial_step","Request simulated initial steps","nrpStep1"),
  nrpObserve("hr1","Assess HR after initial steps","heart rate|hr|ชีพจร|หัวใจ","hr1",{critical:true}),
  nrpObserve("breathing1","Assess persistent apnea after initial steps","breathing|respirat|apnea|หายใจ|ร้อง","breathing1",{critical:true}),
  A("start_ppv","Initiate PPV for persistent apnea/HR <100 after initial steps","start.*(?:ppv|ventilat)|begin.*(?:ppv|ventilat)|เริ่ม.*(?:ppv|ช่วยหายใจ)|ให้.*positive pressure",{afterFacts:["hr1","breathing1"],critical:true,weight:2}),
  A("air21","Term infant initial ventilation with room air 21%","room air|21\\s*%|อากาศห้อง|อากาศธรรมดา",{rejectPatterns:["not.*(?:room air|21%)|ไม่.*(?:อากาศห้อง|21%)"]}),
  A("ppv_rate","Neonatal ventilation 30–60/min (40–60 within range)","(?:30|40)\\s*[-–ถึง]+\\s*60|(?:30|40)\\s*to\\s*60"),
  A("preductal","Request right-hand/wrist preductal oximetry","preductal|right hand|right wrist|มือขวา|ข้อมือขวา"),
  nrpStep("initial_ppv","Request first 30-second ventilation interval","nrpStep2"),
  nrpObserve("hr2","Assess HR after first PPV","heart rate|hr|ชีพจร|หัวใจ","hr2",{critical:true}),
  nrpObserve("chest2","Check chest movement after first PPV","chest|ทรวงอก|หน้าอก|lung inflation","chest2",{critical:true}),
  A("ineffective","Identify absent chest rise as inadequate ventilation",["no.*chest|absent.*chest|ทรวงอก.*ไม่ขยับ|หน้าอก.*ไม่ขยับ|ไม่เห็น.*(?:ทรวงอก|หน้าอก)","ineffective|inadequate|ไม่พอ|ไม่ได้ผล|ไม่มีประสิทธิภาพ"],{afterFacts:["hr2","chest2"],allowNeg:true,critical:true,weight:2}),
  A("defer_compressions","Do not start compressions yet; make ventilation effective first",["do not.*compress|not.*compress|no.*compress|ยังไม่.*กดหน้าอก|ไม่.*กดหน้าอก","ventilat|ppv|ช่วยหายใจ"],{afterFacts:["hr2","chest2"],allowNeg:true,critical:true,weight:2}),
  A("correct","Correct mask seal, head position, obstruction or pressure",["correct|adjust|ปรับ|แก้ไข","mask|seal|position|airway|pressure|หน้ากาก|จัดท่า|อุดกั้น|แรงดัน"],{afterFacts:["hr2","chest2"],critical:true}),
  A("alternative_airway","Obtain trained help/alternative airway for persistently ineffective ventilation","alternative airway|laryngeal mask|ลาริงเจียล|endotracheal|ett|ใส่ท่อ|อุปกรณ์ทางเดินหายใจ",{afterFacts:["hr2","chest2"]}),
  nrpStep("corrected_ppv","Request corrected effective ventilation interval","nrpStep3"),
  nrpObserve("hr3","Reassess HR after effective ventilation","heart rate|hr|ชีพจร|หัวใจ","hr3",{critical:true}),
  nrpObserve("chest3","Confirm chest movement during effective ventilation","chest|ทรวงอก|หน้าอก|lung inflation","chest3",{critical:true}),
  A("compress_indicated","Initiate coordinated compressions for HR <60 despite effective ventilation",["start.*compress|begin.*compress|เริ่ม.*กดหน้าอก|เริ่ม.*นวดหัวใจ","(?:<|below|less than|ต่ำกว่า|น้อยกว่า)\\s*60|\\b52\\b","\\beffective\\b|\\badequate\\b|lung.inflating|chest movement|ช่วยหายใจ.*(?:มีประสิทธิภาพ|ทรวงอกขยับ)"],{afterFacts:["hr3","chest3"],critical:true,weight:2,rejectPatterns:["ineffective|inadequate|not effective|ไม่.*มีประสิทธิภาพ"]}),
  A("ratio","Neonatal 3:1 ratio (not adult CPR)","3\\s*[:/]\\s*1|3 ต่อ 1",{afterFacts:["hr3","chest3"],critical:true,weight:2,rejectPatterns:["not\\s*3|ไม่.*3\\s*[:/]"]}),
  A("thumbs","Two-thumb encircling hands technique","two.thumb|2.thumb|สองนิ้วโป้ง|นิ้วหัวแม่มือสอง|สองหัวแม่มือ"),
  A("sternum","Compress lower third of sternum","lower third.*sternum|กระดูกอก.*ส่วนล่าง"),
  A("depth","Compress approximately one-third chest AP depth","one.third.*(?:depth|chest)|1/3.*(?:chest|ทรวงอก)|หนึ่งในสาม"),
  A("oxygen100","Use 100% oxygen during neonatal compressions and reassess","100\\s*%.*(?:oxygen|ออกซิเจน)|(?:oxygen|ออกซิเจน).*100\\s*%",{afterFacts:["hr3","chest3"]}),
  A("compress_rate","Coordinated 90 compressions plus 30 inflations/min","90.*30|90.*กด.*30"),
  nrpStep("compress_interval","Request 60 seconds of coordinated compressions and ventilation","nrpStep4"),
  nrpObserve("hr4","Assess HR after coordinated support","heart rate|hr|ชีพจร|หัวใจ","hr4",{critical:true}),
  nrpObserve("breathing4","Evaluate breathing after coordinated support","breathing|respirat|apnea|หายใจ|ร้อง","breathing4",{critical:true}),
  A("stop_compress","Stop compression when HR ≥60; continue PPV while apneic or HR <100",["stop.*compress|discontinue.*compress|หยุด.*กดหน้าอก|หยุด.*นวดหัวใจ","continue.*(?:ppv|ventilat)|ช่วยหายใจ.*ต่อ|ppv.*ต่อ"],{allowNeg:true,rejectPatterns:["(?:do not|don.t|no need to|not).*stop.*compress|ไม่(?:ต้อง|ควร).*หยุด.*กดหน้าอก|(?:do not|don.t|no need to|not).*continue.*(?:ppv|ventilat)|ไม่(?:ต้อง|ควร).*ช่วยหายใจ.*ต่อ"],afterFacts:["hr4","breathing4"],critical:true,weight:2}),
  A("epi_not_indicated","Explain no epinephrine now because HR recovered ≥60; only if persistent <60 after support",["epinephrine|adrenaline|อะดรีนาลีน","not.*indicat|no.*need|do not.*give|ไม่ต้องให้|ยังไม่ให้|ไม่ให้.*เพราะ|ไม่.*ข้อบ่งชี้"],{afterFacts:["hr4"],allowNeg:true,critical:true}),
  A("epi_conditional","If HR remains <60 after 60s adequate coordinated support, neonatal epinephrine 0.01–0.03 mg/kg IV/UVC",["epinephrine|adrenaline|อะดรีนาลีน","0.01.*0.03\\s*(?:mg|มก)\\s*/\\s*(?:kg|กก)","\\biv\\b|\\buvc\\b|\\bio\\b|intravascular|เส้นเลือด|หลอดเลือด","(?:if|only if|หาก|ถ้า).*(?:<|below|less than|ต่ำกว่า|น้อยกว่า)\\s*60","60\\s*(?:s|sec|วินาที)|1\\s*(?:min|นาที)","ventilat|ช่วยหายใจ","compression|กดหน้าอก"],{afterFacts:["hr4"],allowNeg:true,rejectPatterns:["\\bim\\b|intramuscular|เข้ากล้าม"]}),
  nrpStep("continued_ppv","Request continued ventilation interval after compression stopped","nrpStep5"),
  nrpObserve("hr5","Reassess final heart rate","heart rate|hr|ชีพจร|หัวใจ","hr5",{critical:true}),
  nrpObserve("breathing5","Reassess spontaneous breathing","breathing|respirat|หายใจ|ร้อง","breathing5",{critical:true}),
  A("recovery","Recognize improved HR/breathing and wean PPV with monitoring","wean.*ventilat|stop.*ppv|ลด.*ช่วยหายใจ|หยุด.*ppv|หยุด.*ช่วยหายใจ",{allowNeg:true,rejectPatterns:["(?:do not|don.t|no need to|not).*(?:wean|stop).*(?:ppv|ventilat)|ไม่(?:ต้อง|ควร).*(?:ลด|หยุด).*ช่วยหายใจ"],afterFacts:["hr5","breathing5"],critical:true}),
  A("titrate_oxygen","Titrate oxygen to preductal transitional saturation targets","titrate.*oxygen|oxygen.*target|ปรับ.*ออกซิเจน|เป้าหมาย.*spo2"),
  A("post_care","Plan neonatal monitored admission and temperature/glucose/perfusion reassessment",["nicu|neonatal unit|หออภิบาล|รับไว้|ส่งต่อ","temperature|glucose|perfusion|อุณหภูมิ|น้ำตาล|ไหลเวียน"],{afterFacts:["hr5"]}),
  A("encephalopathy","Evaluate neonatal encephalopathy/cooling eligibility if indicated","encephalopathy|hie|hypothermia|cooling|สมอง.*ขาดออกซิเจน"),
  A("family","Communicate with family and document","family|parents|ครอบครัว|บิดามารดา|ผู้ปกครอง|บันทึก|document")
 ],{common:false,notes:"Fixed instructor-led newborn resuscitation sequence; stage findings/decisions only. Simulation transitions do not certify actual technique. Epinephrine is not indicated for the supplied HR recovery; conditional escalation knowledge is separately reviewed."});
 function statement(t){return !(/^(?:คุณ|คนไข้|น้อง|ผู้ป่วยมี|มี|เคย|ถาม|ขอถาม|ถามว่า|do you|does|have you|has|did you|what|when|how|is it|is this|could this be|could it be|are you)/i.test(t.trim())&&/[?]|ไหม|หรือเปล่า|หรือไม่/.test(t));}
 // Match polarity around the exact concept. A distant negative in another
 // finding is not evidence that this concept was rejected. This remains a
 // conservative bilingual heuristic, not a clinical-language model.
 const negation=/(?:\b(?:not|never|no|no need|no indication|no evidence of|negative for|without|unlikely|rule out|ruled out|excluded|skip|avoid|defer|withhold|stop|decline|refuse|don['’]?t|do not|cannot|can['’]?t)\b|ไม่(?:น่า(?:จะ)?ใช่|เหมือน|ค่อย|ต้อง|ควร|จำเป็น|ให้|ทำ|ตรวจ|ขอ|ส่ง|ใช้|รีบ|ฉุกเฉิน|ใช่|คิดว่า|ได้|พบ|มี|สามารถ|เอา|ตะแคง|สั่ง|แนะนำ|รักษา|เลือก|รับ|ทราบ|ตรวจพบ|น่าเป็น|น่าจะเป็น)|งด|ห้าม|หยุด|รอไปก่อน)/i;
 const clauses=t=>t.split(/\s*[,;!?\n]\s*|(?<!\d)\.\s+|\s+\b(?:but|however|instead|and then)\b\s+|แต่|อย่างไรก็ตาม/).map(x=>x.trim()).filter(Boolean);
 const rejection=(it,t)=>it.rejectPatterns?.some(p=>ClinicalEngine.any(t,p));
 const dia=/^(?:dx(?:_|$)|stroke$|migraine$|acs$|pe$|dissection$|cts$|bppv$|ida$|uti$|localization$|radiculopathy$|et$|why$)/;
 const differential=item=>/^differential:|^consider\b/i.test(item.label);
 // These modifiers must be immediately attached to the matched term, with only
 // a short list of action verbs/qualifiers allowed in between.
 const beforeNegative=/(?:\b(?:not|never|no|unlikely|negative for|no evidence of|no indication for|no need (?:to|for)|does not|do not|don['’]?t|will not|won['’]?t|skip|avoid|defer|withhold|stop|decline|refuse|cannot|can['’]?t|exclude|excluded|ruled out|disproved|rejected)(?:\s+(?:to|for|be|have|order|request|obtain|check|perform|assess|do|give|start|administer|send|arrange|need|require|suspect|consider|think|diagnose|prioritize|an?|the|any|further|urgent|immediate|likely|possible|routine|now)){0,6}\s*$|(?:ไม่(?:น่า(?:จะ)?ใช่|น่าจะเป็น|เหมือน|คิดว่า(?:เป็น)?|ใช่|พบ|มี|ได้(?:เป็น|ให้|ทำ|ตรวจ)?|ต้อง(?:การ)?|ควร|จำเป็น(?:ต้อง)?|ขอ|ให้|ทำ|ตรวจ|ส่ง|รีบ|สามารถ|สั่ง|แนะนำ|รักษา|เลือก|รับ|ทราบ|ตะแคง)|งด|ห้าม|หยุด)(?:\s*(?:ขอ|ทำ|ตรวจ|ส่ง|ให้|ไป|สั่ง|ประเมิน|เริ่ม|รีบ|กิน|ใช้|รักษา|เป็น|ต้อง|การ|ยา|ทันที|อีก)){0,5}\s*$)/i;
 const afterNegative=/^\s*(?:(?:is|are|was|were|has been|have been|can be|should be)\s+)?(?:ruled out|excluded|unlikely|negative|not\s+(?:needed|indicated|required|necessary|present|suspected|likely|urgent|appropriate|recommended|the diagnosis|a diagnosis|the cause|the problem)|absent|disproved|rejected|no longer\s+(?:suspected|indicated|needed))\b|^\s*(?:ถูกตัดออก|ตัดออกแล้ว|ไม่น่าใช่|ไม่จำเป็น(?:ต้อง)?|ไม่ต้อง(?:ทำ|ตรวจ|ให้|ส่ง|รักษา)|ไม่ควร(?:ทำ|ตรวจ|ให้|ส่ง|รักษา)|ไม่ได้เป็น|ไม่พบโรค)/i;
 const ruleOutBefore=/(?:\b(?:rule out|r\/o|exclude|cannot exclude|can['’]?t exclude|cannot rule out)(?:\s+(?:an?|the|possible)){0,2}\s*|(?:แยกโรค|ต้องแยก|ต้องนึกถึง|ยังตัดไม่ได้|ไม่สามารถตัด)(?:\s*โรค)?\s*)$/i;
 const unresolvedAfter=/^\s*(?:(?:is|was|has been|can be)\s+)?(?:not (?:ruled out|excluded)|cannot be excluded|cannot be ruled out|to be ruled out)\b|^\s*(?:ยังตัดออกไม่ได้|ยังแยกไม่ได้)/i;
 const tentative=/\b(?:maybe|perhaps|possibly|cannot exclude)\b|อาจจะ|ไม่แน่ใจ|สงสัยว่า/;
 function polarity(item,clause,span){
   const before=clause.slice(0,span.start),matched=clause.slice(span.start,span.end),after=clause.slice(span.end);
   if(/\b(?:no need to|do not|don['’]?t|never|should not|not necessary to|won['’]?t)\s+(?:rule out|exclude)\s+(?:(?:an?|the|possible)\s+)?$|ไม่(?:ต้อง|ควร|จำเป็นต้อง)\s*(?:แยกโรค|แยก|นึกถึง|ตรวจหา)\s*$/.test(before))return "contradicted";
   if(ruleOutBefore.test(before)||unresolvedAfter.test(after)){
     // A plan to rule out a disease is valid evidence for a differential,
     // but is not proof that a diagnosis is established.
     return differential(item)?"recognized":"needs-review";
   }
   if(beforeNegative.test(before)||afterNegative.test(after))return "contradicted";
   // Negation caught inside a broad regex span is ambiguous unless an authored
   // explicit reject rule establishes the opposite clinical action.
   const inner=item.id==="dx_nstemi"?matched.replace(/(?:ไม่มี|ไม่).*?st\s*elevation/g,"non-st elevation"):item.id==="migraine"?matched.replace(/without aura|ไม่มีออร่า/g,"non-aura"):matched;
   if(negation.test(inner))return "needs-review";
   // Do not precheck an unclear list of excluded targets (e.g. no X or Y).
   // A new positive request/assertion after the negative starts a new intent.
   if(negation.test(before)&&!/(?:\b(?:suspect|likely|consider|diagnose|order|request|obtain|perform|give|start|check|ddx|differential|consistent with|therefore|thus)\s+(?:an?\s+|the\s+)?|(?:สงสัย|นึกถึง|วินิจฉัย|คิดว่า|ขอ|ตรวจ|ส่ง|เริ่ม|ให้|ควร)\s*)$/i.test(before))
     return "needs-review";
   return "recognized";
 }
 function evidencePolarity(item,t){
   const segments=clauses(t);
   const all=segments.flatMap((c,i)=>item.patterns.flatMap(p=>ClinicalEngine.matchSpans(c,p).map(span=>({c,i,span,p}))));
   const statuses=[];
   for(const p of item.patterns){
     let matches=all.filter(m=>m.p===p);
     if(!matches.length)matches=ClinicalEngine.matchSpans(t,p).map(span=>({c:t,i:0,span,p}));
     const results=matches.map(m=>{
       let status=polarity(item,m.c,m.span);
       // A comma-separated list can inherit a preceding negation. Leave later
       // bare list members for review unless a fresh positive action is clear.
       if(status==="recognized"&&m.i>0&&m.span.start===0&&negation.test(segments[m.i-1])&&!/\b(?:but|however|instead)\b|แต่/.test(t))status="needs-review";
       return status;
     });
     if(results.includes("contradicted")&&results.includes("recognized"))statuses.push("needs-review");
     else if(results.includes("contradicted"))statuses.push("contradicted");
     else if(results.includes("needs-review")||!results.length)statuses.push("needs-review");
     else statuses.push("recognized");
   }
   if(statuses.includes("contradicted"))return "contradicted";
   if(statuses.includes("needs-review"))return "needs-review";
   return "recognized";
 }
 function candidateEvidence(item,msgs){
   let positive=null,negative=null,uncertain=null;
   const found=(i,m,status,kind="explicit",reason="")=>({index:i,text:m.text,kind,status,reason,suggested:status!=="recognized"||!!item.critical});
   for(let i=0;i<msgs.length;i++){
     const m=msgs[i];if(m.role!=="candidate")continue;
     if(item.fact){
       if(m.mode==="patient"&&m.facts?.includes(item.fact)){
         const ambiguous=/semantic|fuzzy/.test(m.method||"")||["medium","review"].includes(m.confidence);
         const e=found(i,m,ambiguous?"needs-review":"recognized",m.method||"direct",ambiguous?"Language match requires verification.":"");
         if(ambiguous)uncertain=e;else positive=e;
       }
       continue;
     }
     const t=ClinicalEngine.norm(m.text);
     if(item.mode==="exam"&&m.mode!=="exam")continue;
     if(item.mode==="test"&&m.mode!=="test")continue;
     if(item.mode==="investigation"&&m.mode!=="test"&&!(m.mode==="report"&&statement(t)&&/ขอ|ส่ง|ตรวจ|order|request|obtain|perform|arrange|check|measure|urgent|immediate|ไม่ต้อง|ไม่ควร|no need|do not/.test(t)))continue;
     if(item.mode==="statement"&&(!statement(t)||/^(?:should i|should we|shall i|can i give|could i give|would i|do i need to|is it appropriate to|is this|could this be|is it possible that|ควร.*ไหม|ควร.*หรือไม่|ต้อง.*ไหม|ให้.*ดีไหม|ใช่.*ไหม$)/.test(t)))continue;
     if(item.mode==="statement"&&m.mode==="test")continue;
     const matches=item.patterns.every(p=>ClinicalEngine.any(t,p));
     const rejects=clauses(t).flatMap(c=>item.rejectPatterns.flatMap(p=>ClinicalEngine.matchSpans(c,p).map(span=>({c,span}))));
     // For explicit opposite-action patterns (diet), "do not increase milk"
     // is not the same advice as "increase milk". If this is the only evidence,
     // flag it for review instead of awarding an incomplete plan automatically.
     const rejected=(matches||item.rejectStandalone)&&rejects.some(m=>!item.rejectStandalone||polarity(item,m.c,m.span)==="recognized");
     const reversalReview=item.rejectStandalone&&rejects.length>0&&!rejected&&!matches;
     if(!matches&&!rejected&&!reversalReview)continue;
     const scoped=reversalReview?"needs-review":item.allowNeg?"recognized":evidencePolarity(item,t);
     // Explicit authored contraindications and direct negations never preselect.
     // Diagnosis-specific broad reject patterns may capture unrelated findings:
     // if the exact term is not negated, route to human review rather than label
     // the entire answer contradicted.
     const status=rejected?(dia.test(item.id)&&scoped!=="contradicted"&&!item.rejectStandalone?"needs-review":"contradicted"):scoped;
     if(status==="contradicted"){negative=found(i,m,"contradicted","explicit","The matched concept is directly rejected or conflicts with the criterion.");continue;}
     if(item.requireFacts?.length&&!item.requireFacts.every(f=>m.facts?.includes(f)))continue;
     if(item.afterFacts?.length&&!item.afterFacts.every(f=>msgs.slice(0,i).some(prior=>prior.role==="candidate"&&prior.facts?.includes(f))))continue;
     const doubtful=status==="needs-review"||(!item.allowNeg&&dia.test(item.id)&&tentative.test(t)&&!differential(item)&&!/^ddx\b|differential/.test(t));
     const e=found(i,m,doubtful?"needs-review":"recognized","explicit",doubtful?"Scope, uncertainty or combined clinical concepts need verification.":"");
     if(doubtful)uncertain=e;else positive=e;
   }
   if(negative&&positive)return {...negative,status:"needs-review",suggested:true,reason:"Conflicting candidate statements — verify the full transcript.",otherText:positive.text};
   return negative||positive||uncertain;
 }
 Batch5OSCE.installRubrics({set,allH,A,E,T,P});
 function station(id,edition=PaperEditions.CURRENT){return id==="o11"&&edition===1?PaperEditions.oldO11Rubric:R[id]||null}
 function prepare(record){
   const ru=station(record.id,record.rubricVersion===undefined&&record.contentEdition===undefined?PaperEditions.CURRENT:PaperEditions.edition(record));if(!ru)return null;
   return ru.items.map(item=>({...item,evidence:candidateEvidence(item,record.transcript||[])||(typeof MarkingAssist!=="undefined"?MarkingAssist.osce(item,record):null)}));
 }
 function init(record){
   if(record.rubricVersion!==2||record.kind!=="OSCE")return;
   if(record.strictInitialized)return;
   record.checked??={};for(let item of prepare(record)||[]){if(item.evidence?.status==="recognized"&&!item.evidence.suggested&&!item.critical)record.checked["strict:"+item.id]=true;}
   record.strictInitialized=true;record.markingPolicy=4;
 }
 function measure(record){const list=prepare(record)||[];let total=list.reduce((n,x)=>n+x.weight,0),earned=list.reduce((n,x)=>n+(record.checked?.["strict:"+x.id]?x.weight:0),0);return {total,earned,percent:total?100*earned/total:0,list};}
 // MEQ pilot: independently assess explicit components; each allocation adds up exactly
 // to that question's existing practice marks. Other cases retain their authored key answers
 // with separate confirmable checklist entries, and are not falsely labelled automated marking.
 const MEQ_PILOT={
 "m21":{
  "0-0":["Acute coronary syndrome","Aortic dissection","Pulmonary embolism","Pneumothorax or other appropriate differential"],
  "0-1":["Onset","Site and character","Radiation","Duration","Severity","Exertional association","Relieving/aggravating factors","Sweating","Dyspnoea","Nausea","Syncope","Tearing/back pain","Neurological symptoms","Pleuritic pain","DVT risks","Cardiac risk factors/PMH","Prior episodes","Medications including anticoagulants","Allergies and contraindications"],
  "1-0":["ABCDE","Vital signs","Oxygenation","Shock/perfusion","Cardiac auscultation","JVP","Peripheral pulses","Lung examination","Respiratory distress","Compare BP/pulses if dissection suspected","Examine legs for DVT signs"],
  "1-1":["Immediate 12-lead ECG within 10 minutes","Serial ECG if needed","High-sensitivity troponin","Relevant additional labs","CXR or targeted imaging if alternative diagnosis suspected","Continuous monitoring","Do not delay reperfusion in clear STEMI"],
  "2-0":["ACS","Aortic dissection","Pulmonary embolism","Pneumothorax","Immediate 12-lead ECG within 10 minutes","Repeat ECG if initially nondiagnostic","High-sensitivity troponin","Basic labs","Do not delay reperfusion in clear STEMI"],
  "3-0":["Inferior STEMI","Right-sided leads to assess RV involvement","Assess haemodynamic instability","Urgent reperfusion pathway","Primary PCI preferred when timely","Aspirin if no contraindication","Other antithrombotics according to ACS protocol","Continuous monitoring","Manage complications"],
  "4-0":["Right ventricular infarction","Avoid nitrates if hypotensive or RV infarct suspected","Careful haemodynamic support","Urgent cardiology/PCI","Monitor arrhythmias","Monitor for shock"]
 },
 "m11":{
  "0-0":["Febrile seizure","CNS infection","Metabolic provoked seizure","Epilepsy or seizure mimic"],
  "0-1":["Seizure description","Duration","Focality","Recurrence","Postictal recovery","Current mental state","Fever duration","Localising symptoms","Prior seizures","Family history","Vaccinations","Developmental history","Medications"],
  "1-0":["ABC","Vital signs","Perfusion","Consciousness","Neurological examination","Signs of CNS infection in age-appropriate examination","ENT examination","Respiratory examination","Skin examination","Hydration","Other serious-illness red flags"],
  "1-1":["Investigations directed at fever source","Bedside glucose when atypical/ongoing symptoms","No routine EEG in simple febrile seizure","No routine neuroimaging in simple febrile seizure","LP/sepsis investigations only if concerning clinical features"],
  "2-0":["Simple febrile seizure","Generalised","Duration <15 minutes","No recurrence within 24 hours","Full recovery","Complex criterion: focal","Complex criterion: prolonged","Complex criterion: recurrent","Concerning feature: persistent neurological alteration"],
  "3-0":["Assess source of fever","Full clinical examination","No routine EEG in well child with simple febrile seizure","No routine neuroimaging in well child with simple febrile seizure","No routine LP in well child without concerning findings","Treat underlying febrile illness","If ongoing convulsion ≥5 min, acute seizure protocol","Benzodiazepine as indicated for ongoing seizure"],
  "4-0":["Place child on side","Protect from injury","Nothing in mouth","Time the seizure","Emergency help if seizure ≥5 min","Emergency help for breathing difficulty","Emergency help for focal or repeated seizure","Antipyretics for comfort, not reliable seizure prevention","Recurrence possible","Routine long-term antiepileptic therapy not indicated"]
 },
  "m01":{
   "0-0":["Acute asthma exacerbation","Pneumonia/respiratory infection","Pneumothorax","Anaphylaxis or pulmonary embolism (one alternative)"],
   "0-1":["Onset","Progression/duration","Prior similar episodes","Nocturnal respiratory symptoms","Cough","Sputum","Fever","Wheeze","Chest pain","Trigger or allergen exposure","Recent viral illness","Relevant drug exposure","Previous ICU/intubation","Previous hospital/ED attendance","Baseline asthma control","Inhaler use","Adherence","Allergies","Smoking"],
   "1-0":["General appearance","Speech ability","Mental status","Vital signs","SpO₂","Work of breathing","Wheeze and air entry","Asymmetry","Chest movement","Accessory muscle use","Exhaustion","Alternative causes/cardiac signs"],
   "1-1":["Pulse oximetry","PEF if able without delaying care","ABG if severe/life-threatening or deteriorating","CXR only if alternative diagnosis/complication suspected","ECG or targeted labs if indicated"],
   "2-0":["Acute asthma exacerbation","Classify as severe","Speaks only in words","Tachypnoea / tachycardia","Hypoxaemia"],
   "3-0":["ABCDE assessment","Monitoring and escalation/call senior","Controlled oxygen to SpO₂ 92–95% (GINA 2026 adult/adolescent)","Repeated inhaled SABA","Add ipratropium in severe episode","Early systemic corticosteroid","Consider IV magnesium only if severe and inadequate response","Reassess for ventilatory support"],
   "4-0":["Review precipitating triggers","Review previous exacerbations","Check inhaler technique","Optimise ICS-containing controller","Avoid SABA-only treatment","Written asthma action plan","Discuss adherence","Return precautions","Arrange early follow-up"]
  }
 };
 function meqPoints(id,key,q){
 const original=FullRealismMEQ.modernIds.includes(id)?FullRealismMEQ.versions[id].original:id;
 const pilot=MEQ_PILOT[original]?.[key],base=pilot||q.points||[];
 if(!base.length)return [];
 return base.map((label,i)=>({id:key+":"+i,label,weight:q.weights?.[i]??q.marks/base.length}));
 }
 function meqEarned(record,x,id=record.id||record.queue?.[record.unit]){
   return typeof MarkingAssist!=="undefined"?MarkingAssist.earned(record,x,id):record.checked?.["meq2:"+x.id]?x.weight:0;
 }
 function meqMeasure(record){let total=0,earned=0;for(let [pi,p] of PaperEditions.pages(record.id,record).entries())for(let [qi,q] of p.questions.entries()){let points=meqPoints(record.id,pi+"-"+qi,q);for(let x of points){total+=x.weight;earned+=meqEarned(record,x);}}return {total,earned,percent:total?earned/total*100:0};}
 return {station,prepare,init,measure,meqPoints,meqEarned,meqMeasure,meqPilot:id=>!!MEQ_PILOT[id]||!!PilotMEQ[id]};
})();

