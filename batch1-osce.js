/* Phase 5 original stations: two bilingual standardized patients and one
   instructor-led manikin task. Findings and chart results are fictional. */
(()=>{
 REF.tppReview=["Thyrotoxic periodic paralysis — emergency assessment (2022)","https://pmc.ncbi.nlm.nih.gov/articles/PMC8883208/"];
 REF.tppMechanism=["Mechanism of thyrotoxic periodic paralysis (2012)","https://pmc.ncbi.nlm.nih.gov/articles/PMC3358768/"];
 REF.das2025=["Difficult Airway Society adult intubation guidance (2025)","https://www.sciencedirect.com/science/article/pii/S0007091225006932"];
 const f=(id,g,label,answer,pattern,critical=false)=>({id,g,label,answer,pattern,score:true,critical,topic:id,examples:"",ask:label});
 function station(id,title,system,stem,task,check,pearls,pitfall,refs,profile,opening,exam,tests,concern,model){
  OSCE.push(O(id,title,system,"Core",stem,task,check,pearls,pitfall,refs));
  ClinicalProfiles.cases[id]={id,...profile,associated:[]};
  A(id,profile.person,opening,profile.facts.map(x=>H(x.pattern,x.answer)),exam,tests,concern);
  PilotOSCE[id]=model;
 }
 station("o22","Suspected ACS · ECG and troponin assessment","Medicine","หญิงไทย 62 ปี มาที่ห้องฉุกเฉินเพราะเจ็บแน่นหน้าอกขณะพัก อาการลดลงแต่ยังไม่หาย","ซักประวัติและประเมินอาการสำคัญ ขอเฉพาะการตรวจที่จำเป็น แปลผล ECG/troponin รายงานการวินิจฉัยเบื้องต้นและแผนดูแลเร่งด่วน พร้อมอธิบายให้ผู้ป่วยเข้าใจ",
 ["Recognize ischemic symptoms, assess red flags and immediate stability","Request prompt ECG and high-sensitivity troponin, interpret serial results","Recognize NSTEMI, initiate monitored ACS pathway and urgent cardiology assessment","Counsel need for admission, explain uncertainty and avoid inappropriate thrombolysis"],
 ["An elevated troponin alone does not establish MI; consider its trend and clinical evidence of ischemia.","NSTEMI requires timely cardiology risk assessment; persistent refractory ischemia or instability requires urgent escalation.","Routine oxygen is not necessary when oxygenation is adequate."],"Do not dismiss ischemia because pain improves or because ECG lacks ST elevation; no fibrinolysis for NSTEMI.",["acsThai","acsAHA"],
 {age:"62 ปี",gender:"f",person:"คุณมาลี",parent:false,associated:[],facts:[
 f("onset",0,"Time of onset","เริ่มประมาณสองชั่วโมงก่อน ตอนนั่งพักอยู่บ้านค่ะ","เริ่ม|เมื่อไหร่|เมื่อไร|กี่ชั่วโมง|onset|when|last well",true),
 f("quality",0,"Pain quality and location","แน่นเหมือนมีของหนักกดตรงกลางอกค่ะ","ลักษณะ|แน่นแบบ|เจ็บตรงไหน|ตำแหน่ง|quality|site|character",true),
 f("radiation",0,"Radiation","ปวดร้าวไปที่แขนซ้ายและกรามค่ะ","ร้าว|ลาม|radiat|jaw|arm"),
 f("duration",0,"Duration / persistence","แน่นอยู่นานเกือบครึ่งชั่วโมง แล้วทุเลาลงแต่ยังแน่นเล็กน้อยค่ะ","นาน|ระยะเวลา|duration|how long|ยังเจ็บ"),
 f("severity",0,"Severity currently","ตอนแรก 8 เต็ม 10 ตอนนี้ประมาณ 3 ค่ะ","คะแนน|เต็มสิบ|รุนแรง|severity|pain score|how bad"),
 f("activity_onset",1,"Relation to activity and rest","คราวนี้เป็นตอนนั่งเฉย ๆ ก่อนหน้านี้สัปดาห์หนึ่งเคยแน่นเวลาเดินเร็วแล้วหายเมื่อพักค่ะ","ออกแรง|เดิน|พัก|exert|activity|rest"),
 f("dyspnoea",1,"Dyspnea","เหนื่อยนิดหน่อยตอนเริ่มเจ็บ ตอนนี้หายใจได้ค่ะ","เหนื่อย|หอบ|หายใจลำบาก|dyspn|shortness of breath"),
 f("sweat",1,"Diaphoresis","ตอนแน่นมากมีเหงื่อเย็นออกค่ะ","เหงื่อ|sweat|diaphoresis"),
 f("nausea",1,"Nausea or vomiting","คลื่นไส้เล็กน้อย ไม่ได้อาเจียนค่ะ","คลื่นไส้|อาเจียน|nausea|vomit"),
 f("syncope",1,"Syncope / presyncope","ไม่ได้เป็นลมหรือวูบค่ะ","วูบ|หน้ามืด|เป็นลม|syncope|faint",true),
 f("tearing",2,"Aortic or alternative pain features","ไม่ปวดแบบฉีกขาด ไม่ร้าวไปหลัง และไม่ได้เจ็บมากขึ้นตอนหายใจเข้าค่ะ","ฉีก|ร้าว.*หลัง|หายใจเข้า|tearing|back pain|pleuritic",true),
 f("vte",2,"Thromboembolism clues","ขาไม่บวม ไม่เคยนอนติดเตียงหรือนั่งเดินทางนาน ๆ ช่วงนี้ค่ะ","ขาบวม|เดินทาง|ติดเตียง|vte|immobil|leg swelling"),
 f("pmh",2,"Risk factors and medical history","มีเบาหวาน ความดันสูง และไขมันสูงค่ะ ยังไม่เคยเป็นกล้ามเนื้อหัวใจตาย","โรคประจำตัว|เบาหวาน|ความดัน|ไขมัน|diabetes|hypertension|dyslipid|medical history"),
 f("smoking",2,"Smoking and family history","ไม่สูบบุหรี่ คุณพ่อเคยเป็นโรคหัวใจตอนอายุประมาณหกสิบค่ะ","สูบ|บุหรี่|ครอบครัว|smoking|family"),
 f("meds",2,"Medication and antithrombotic history","กินยาเบาหวานและยาความดัน ไม่ได้กินยาละลายลิ่มเลือดหรือแอสไพรินประจำค่ะ","ยา.*ประจำ|ยาอะไร|ยาที่กิน|medication|aspirin|anticoag",true),
 f("allergy",2,"Allergy and bleeding risk","ไม่มีประวัติแพ้ยา และไม่เคยมีเลือดออกทางเดินอาหารค่ะ","แพ้ยา|เลือดออก|ถ่ายดำ|allergy|bleeding|melena",true),
 f("concern",3,"Patient priority","กลัวว่าจะเป็นโรคหัวใจแบบคุณพ่อค่ะ ต้องนอนโรงพยาบาลไหมคะ","กังวล|กลัว|ห่วง|worr|concern")
 ]},"แน่นกลางอกค่ะคุณหมอ เป็นตอนนั่งพักอยู่บ้าน ตอนนี้ดีขึ้นนิดหน่อย แต่ยังไม่หาย",[
 H("vital signs|วัดความดัน|ชีพจร|สัญญาณชีพ|spo2|oxygen saturation","BP 132/78 mmHg, HR 96/min, RR 20/min, SpO₂ 97% on room air, T 36.7°C."),
 H("general appearance|ลักษณะทั่วไป|distress|general condition","Alert, mildly uncomfortable, speaking normally, no diaphoresis at present."),
 H("heart sounds|auscultate.*heart|หัวใจ|cardiac exam","Regular rhythm; no new murmur or gallop."),
 H("lung|ปอด|breath sounds","Clear bilaterally, no crackles or respiratory distress."),
 H("pulse|ชีพจรสองข้าง|perfusion|capillary refill","Peripheral pulses equal, warm extremities, CRT under 2 seconds."),
 H("calf|ขาบวม|leg examination","No unilateral leg swelling or tenderness.")
 ],[
 H("ecg|ekg|คลื่นไฟฟ้าหัวใจ","12-lead ECG (synthetic): sinus rhythm 96/min, 1 mm horizontal ST depression in V4–V6; no persistent ST elevation."),
 H("troponin|trop.i|trop.t|โทรโปนิน","High-sensitivity troponin I (synthetic lab; female 99th-percentile reference 16 ng/L): at presentation 38 ng/L, repeat at 1 hour 112 ng/L."),
 H("cbc|hemoglobin|ความสมบูรณ์ของเม็ดเลือด","Hb 12.7 g/dL, platelets 245,000/µL."),
 H("creatinine|renal function|ไต|electrolyte","Creatinine 0.88 mg/dL, potassium 4.2 mmol/L."),
 H("chest x.ray|cxr|เอกซเรย์ปอด","No acute pulmonary edema or pneumothorax on synthetic report.")
 ],"กลัวว่าจะเป็นหัวใจแบบคุณพ่อค่ะ ต้องรีบทำอะไรไหมคะ?",
 {type:"Focused history, investigation interpretation and urgent counselling",answer:"Assess stability and dangerous alternatives with focused history and examination. Obtain prompt 12-lead ECG and high-sensitivity troponin using a validated serial pathway. Ischemic symptoms, ST depression and a rising troponin above the assay threshold support NSTEMI. Arrange monitored acute care, urgent senior/cardiology review and risk-guided invasive assessment; persistent or refractory pain, instability or malignant arrhythmia require immediate escalation. Give aspirin when appropriate after excluding contraindications; other antithrombotic and symptom therapies follow local protocol and specialist assessment. No routine oxygen for SpO₂ 97% and no fibrinolysis for NSTEMI. Explain need for admission, warning symptoms and next steps.",explanation:"This case is an original NSTE-ACS scenario, deliberately different from the prior STEMI written cases. Serial troponin and clinical ischemia support the diagnosis; the ECG alone cannot distinguish unstable angina from NSTEMI.",pitfalls:["Do not send the patient home because symptoms improve.","Do not use a negative STEMI ECG as a rule-out of ACS.","Do not administer fibrinolysis for NSTEMI."]});
 station("o23","Sudden flaccid weakness · periodic paralysis","Neurology / Endocrine","ชายไทย 32 ปี ตื่นนอนแล้วลุกจากเตียงไม่ได้ ขาทั้งสองข้างอ่อนแรง พูดคุยได้ตามปกติ","ซักประวัติ ตรวจระบบประสาทและประเมินภาวะฉุกเฉิน ขอผลตรวจที่จำเป็น รายงานการวินิจฉัยและแผนดูแล/ป้องกันการกลับเป็นซ้ำ",
 ["Localize symmetric acute weakness and screen respiratory, bulbar and spinal red flags","Request potassium, ECG, magnesium and thyroid studies","Interpret hypokalemic paralysis with thyrotoxicosis; consider alternative losses or inherited periodic paralysis","Urgent monitored cautious correction, avoid overreplacement and treat thyroid disease"],
 ["Thyrotoxic periodic paralysis can occur with subtle hyperthyroid symptoms.","Hypokalemia can reflect intracellular redistribution rather than total-body depletion.","Monitor potassium and ECG during correction because rebound hyperkalemia can occur."],"Never assume a fixed large potassium deficit or discharge profound acute weakness without evaluation.",["tppReview","tppMechanism"],
 {age:"32 ปี",gender:"m",person:"คุณภาคิน",parent:false,associated:[],facts:[
 f("onset",0,"Onset and last known well","ก่อนนอนปกติครับ ตื่นมาตีห้าขาไม่มีแรงทันที","เริ่ม|เมื่อไร|เมื่อไหร่|กี่โมง|onset|last well",true),
 f("distribution",0,"Distribution of weakness","ขาทั้งสองข้างอ่อนแรงมากกว่าแขน โดยเฉพาะต้นขา ลุกขึ้นยืนไม่ได้ครับ","ข้างไหน|ขาทั้งสอง|ต้นขา|แขน|proximal|distribution|legs|limb weakness",true),
 f("course",0,"Course and duration","อ่อนแรงเท่าเดิมมาสามชั่วโมงครับ","นาน|กี่ชั่วโมง|ดีขึ้น|แย่ลง|duration|progression"),
 f("trigger",1,"Precipitant","เมื่อคืนเล่นฟุตบอลแล้วกินข้าวกับขนมหวานเยอะ จากนั้นนอนพักครับ","ออกกำลัง|กีฬา|อาหาร|กินอะไร|มื้อ|คาร์โบไฮเดรต|exercise|meal|trigger|carbohydrate"),
 f("previous",1,"Previous attacks","เคยขาอ่อนแรงเล็กน้อยครั้งหนึ่งเมื่อเดือนที่แล้ว หายเองในไม่กี่ชั่วโมงครับ","เคยเป็น|ครั้งก่อน|previous|prior episode"),
 f("numb",1,"Sensory symptoms","ไม่มีชา หรือปวดร้าวครับ รู้สึกสัมผัสได้ปกติ","ชา|ความรู้สึก|sensory|numb|tingling",true),
 f("bulbar",1,"Bulbar and breathing symptoms","กลืนและพูดได้ปกติ ไม่สำลัก ไม่หอบครับ","กลืน|พูด|สำลัก|หอบ|หายใจ|bulbar|swallow|breath",true),
 f("spine",1,"Back pain / bladder or bowel symptoms","ไม่ปวดหลัง ไม่มีปัสสาวะค้างหรือกลั้นไม่ได้ครับ","ปวดหลัง|ปัสสาวะ|อุจจาระ|กลั้น|saddle|back pain|bladder|bowel",true),
 f("loss",2,"GI or renal potassium losses","ไม่มีท้องเสีย อาเจียน ไม่เคยใช้ยาระบายหรือยาขับปัสสาวะครับ","ท้องเสีย|อาเจียน|ยาขับปัสสาวะ|ยาระบาย|diarrhea|vomit|diuretic|laxative"),
 f("thyroid",2,"Thyrotoxic symptoms","สองเดือนนี้ใจสั่น ร้อนง่าย เหงื่อออกมากกว่าเดิม และน้ำหนักลดประมาณสามกิโลทั้งที่กินได้ครับ","ใจสั่น|ร้อนง่าย|เหงื่อ|น้ำหนักลด|ไทรอยด์|thyroid|palpitation|heat intolerance|weight loss",true),
 f("family",2,"Family history","ไม่ทราบว่ามีญาติคนไหนอ่อนแรงแบบนี้ครับ","ครอบครัว|ญาติ|family"),
 f("pmh",2,"Known illness and medicines","ไม่มีโรคประจำตัวที่ทราบ ไม่ได้กินยาประจำหรืออาหารเสริมครับ","โรคประจำตัว|ยาประจำ|ยาอะไร|อาหารเสริม|medication|medical history|supplement"),
 f("concern",3,"Patient concern","กลัวว่าจะเดินไม่ได้ถาวรครับ จะกลับมาเดินได้ไหม","กลัว|กังวล|ห่วง|worr|concern")
 ]},"ตื่นมาแล้วลุกขึ้นไม่ได้ครับ ขาไม่มีแรงทั้งสองข้าง ตกใจมากเลยครับ",[
 H("vital signs|วัดความดัน|สัญญาณชีพ|spo2|ชีพจร","BP 132/74 mmHg, HR 112 regular, RR 18/min, SpO₂ 98%, T 36.9°C."),
 H("general appearance|ตื่น|alert|mental status","Alert, anxious, oriented. No distress at rest."),
 H("power|strength|motor|กำลัง|แรงกล้ามเนื้อ","Symmetric weakness: hip flexion 2/5, knee extension 3/5, ankle movement 4/5; arms 4+/5."),
 H("tone|muscle tone|ความตึงตัว|flaccid","Reduced tone in legs; no spasticity."),
 H("reflex|รีเฟล็กซ์|deep tendon|dtr","Knee and ankle reflexes reduced bilaterally; plantar responses flexor."),
 H("sensation|sensory|ความรู้สึก|ตรวจรับความรู้สึก","Light touch and pinprick preserved, no sensory level."),
 H("cranial|bulbar|กลืน|เส้นประสาทสมอง","Speech and cranial nerve exam unremarkable; no bulbar weakness."),
 H("respiratory|work of breathing|หายใจ|ปอด","No obvious respiratory muscle distress; assess respiratory function and monitor if weakness progresses."),
 H("thyroid|goiter|tremor|ไทรอยด์|คอพอก","Mild diffuse thyroid enlargement; fine postural hand tremor.")
 ],[
 H("potassium|electrolyte|k\\+|โพแทสเซียม|เกลือแร่","Serum potassium 2.4 mmol/L; Na 139, Cl 104, bicarbonate 24 mmol/L."),
 H("ecg|ekg|คลื่นไฟฟ้าหัวใจ","Synthetic ECG: sinus tachycardia, flattened T waves and prominent U waves."),
 H("tsh|tft|free t4|ft4|thyroid function|ตรวจไทรอยด์","TSH below 0.01 mIU/L, free T4 3.1 ng/dL (high)."),
 H("magnesium|phosphate|แมกนีเซียม|ฟอสเฟต","Mg 1.8 mg/dL, phosphate 2.1 mg/dL."),
 H("creatinine|renal function|ไต","Creatinine 0.9 mg/dL."),
 H("urine potassium|urinary potassium|ปัสสาวะ.*โพแทสเซียม","Spot urine potassium low (10 mmol/L; interpret in context and with urine indices).")
 ],"ผมกลัวจะเดินไม่ได้เหมือนเดิมครับ จะต้องรักษาอย่างไร?",
 {type:"Acute weakness assessment and interpretation",answer:"Assess ABC, swallowing and respiratory muscle function; protect from falls and monitor rhythm. Characterize acute symmetric predominantly proximal weakness with reduced reflexes and intact sensation; screen for sensory level, sphincter or bulbar involvement and alternative causes such as spinal pathology or Guillain–Barré syndrome. Hypokalemia, ECG changes and overt thyrotoxicosis suggest thyrotoxic hypokalemic periodic paralysis. Arrange urgent supervised monitored care and cautious potassium replacement guided by serial potassium, ECG and renal function; correct other relevant abnormalities and consider propranolol if appropriate and no contraindication under clinician supervision. Avoid aggressive replacement because the potassium may redistribute back into plasma. Refer for etiologic thyroid assessment and definitive treatment; discuss triggers and emergency return precautions.",explanation:"Thyroid hormone and adrenergic effects can favor potassium movement into skeletal muscle. The low serum value does not necessarily indicate a matching total-body deficit. Treating the thyroid disorder prevents recurrence.",pitfalls:["Never perform a provocative carbohydrate or exercise challenge in this station.","Do not give large or unmonitored potassium doses.","Do not assume thyroid disease excludes other causes of acute weakness."]});
 station("o24","Adult airway safety · simulated tracheal intubation","Emergency medicine / Anesthesia","สถานีหุ่นจำลองสำหรับนักศึกษาแพทย์: ทีมวิสัญญีได้ตัดสินใจว่าจะใส่ท่อช่วยหายใจในผู้ใหญ่และกำกับการฝึก ผู้ป่วยจำลองมีชีพจร ห้ามทำหัตถการจริง","อธิบายข้อบ่งชี้ การเตรียมและแผนสำรองแก่ผู้คุมสถานี ขอข้อมูลการประเมินจาก Examiner; ใช้ Examine พิมพ์ 'จำลองใส่ท่อ' หรือ 'simulate intubation attempt' เพื่อเข้าสู่ผลจำลองหลังการใส่ท่อ แล้วขอผลยืนยันตำแหน่งและรายงานการจัดการอย่างปลอดภัย",
 ["Recognize indication and need for airway-skilled supervisor; assess difficult airway and aspiration risk","Prepare team, equipment, monitoring, oxygenation and backup rescue airway","Describe simulated placement under supervision; confirm tube position with sustained waveform capnography","Manage absent sustained waveform as possible esophageal placement; oxygenate and escalate"],
 ["Oxygenation takes priority over repeated intubation attempts.","A sustained waveform capnogram and visualization are essential; chest rise alone is insufficient.","This station assesses spoken planning and interpretation, not manual skill."],"Never keep ventilating through a potentially misplaced tube or repeat attempts without oxygenation and expert help. No real procedural certification.",["das2025"],
 {age:"ผู้ใหญ่จำลอง",gender:"m",person:"Examiner",parent:false,manikin:true,facts:[]},"Examiner: This is a supervised manikin scenario. A senior airway clinician is present. Assess and verbally prepare; after requesting the simulated attempt, ask for specific confirmation findings.",[
 H("vital signs|สัญญาณชีพ|spo2|blood pressure|monitor","Pre-attempt monitor: HR 98/min, BP 128/76, SpO₂ 98% with oxygen support; a pulse is present."),
 H("airway assessment|mouth opening|mouth|mallampati|neck mobility|dentition|ประเมินทางเดินหายใจ|อ้าปาก|คอ","Simulated airway assessment: mouth opening adequate, no obvious restricted neck movement; assess aspiration, physiological risks and the backup plan with supervisor."),
 H("indication|ข้อบ่งชี้|reason for intubation","Scenario: depressed consciousness with impaired airway protection. The supervising clinician has made the decision to establish a definitive airway."),
 H("equipment|suction|laryngoscope|bag.mask|backup|อุปกรณ์|เครื่องดูด|อุปกรณ์ช่วยหายใจ","The simulation unit has functioning suction, oxygen, mask ventilation equipment, laryngoscopy equipment, endotracheal tubes, a supraglottic rescue device and a capnograph; confirm readiness and escalation with the instructor."),
 H("chest rise|auscultation|breath sounds|ฟังปอด|ทรวงอก|หน้าอกขยับ","After the simulated attempt: some chest movement is observed; breath sound assessment is equivocal. These findings do not establish airway position."),
 H("visualization|visualisation|vocal cords|เห็นสายเสียง|เห็นท่อ","After the simulated attempt: instructor could not verify the tube passing through the vocal cords.")
 ],[
 H("capnography|capnogram|etco2|end.tidal|คาร์บอนไดออกไซด์|แคปโน","After the simulated attempt: no sustained exhaled CO₂ waveform is present despite a perfusing pulse; monitor function was checked before the attempt.")
 ],"Examiner: Explain how you would prioritize oxygenation and respond when the position cannot be confirmed.",
 {type:"Supervised manikin verbal safety and interpretation",answer:"Confirm indication and airway-trained supervisor/team roles. Assess anatomical and physiological risks; prepare oxygen, suction, ventilation, monitoring and a rescue plan, including a supraglottic device and escalation pathway. Preoxygenate and position with supervisor. In the simulated task describe laryngoscopic visualization, tube passage under vision and cuff/tube management under instructor guidance, with minimal attempts and reassessment of oxygenation. Confirm placement using sustained waveform capnography plus visualization where possible, continue monitoring, and assess depth and bilateral ventilation. Here no sustained CO₂ waveform is present and visualization is unconfirmed: assume potentially misplaced tube, call for immediate expert help, re-establish oxygenation with an appropriate rescue strategy and, ordinarily, remove an unconfirmed tube promptly under the difficult-airway safety algorithm. Do not trust chest rise alone; if removal itself poses exceptional danger, senior clinician directs immediate alternative verification. Reassess and document the supervised plan.",explanation:"The supplied findings are fixed manikin data, not feedback on your real motor technique. The station tests preparation, confirmation and recognition of a dangerous failure, including the distinction between a functioning capnograph and an absent post-placement waveform.",pitfalls:["No drug-dose or unsupervised real-patient procedure assessment is provided.","Do not declare successful tracheal placement from chest movement or auscultation alone.","Do not delay oxygenation or persist with unconfirmed ventilation."]});
})();
