/* Original simulations, written for study rather than reproducing recall questions. */
(()=>{
 REF.pepCDC=["CDC 2025 nonoccupational HIV PEP guidelines","https://www.cdc.gov/mmwr/volumes/74/rr/rr7401a1.htm"];
 REF.thaiHIV=["Thailand National Guidelines on HIV/AIDS Treatment and Prevention 2021/2022","https://hivhub.ddc.moph.go.th/Download/Guideline/Thai-HIV-AIDS-Guidelines-2021_2022.pdf"];
 REF.pdNICE=["NICE NG71 — Parkinson's disease in adults","https://www.nice.org.uk/guidance/ng71"];
 REF.biliAAP=["AAP 2022 hyperbilirubinemia guideline (infants ≥35 weeks)","https://doi.org/10.1542/peds.2022-058859"];
 REF.biliThai2025=["Thai neonatal jaundice 2568 clinical algorithm (hospital-hosted figure)","https://fakthahospital.moph.go.th/images/PDF/PCT/Thai%20CPG_jaundice_figure_Vers2_250815_074857.pdf"];
 REF.biliTable=["AAP 2022 phototherapy supplemental values reproduced by NICU Hearts","https://nicuhearts.org/bilirubin-tables"];
 REF.oaNICE=["NICE NG226 — Osteoarthritis","https://www.nice.org.uk/guidance/ng226"];
 const f=(id,g,label,answer,pattern,critical=false)=>({id,g,label,answer,pattern,score:true,critical,topic:id,examples:"",ask:label});
 function station(id,title,system,stem,task,check,pearls,pitfall,refs,profile,opening,exam,tests,concern,model){
  OSCE.push(O(id,title,system,"Core",stem,task,check,pearls,pitfall,refs));
  ClinicalProfiles.cases[id]={id,...profile,associated:[]};
  A(id,profile.person,opening,profile.facts.map(x=>H(x.pattern,x.answer)),exam,tests,concern);
  PilotOSCE[id]=model;
 }
 station("o18","HIV exposure and PEP counselling","Infectious diseases","ชายไทยอายุ 27 ปี มาปรึกษาหลังมีเพศสัมพันธ์ที่ไม่ได้ป้องกันเมื่อวาน","ประเมินการสัมผัส ให้คำปรึกษาการตรวจ HIV การป้องกันหลังสัมผัส และวางแผนติดตาม",
 ["Privacy, consent, nonjudgmental exposure assessment","Timing and nature of exposure, source status, prior PrEP/PEP","Explain baseline testing, urgent PEP assessment and 28 days of therapy if indicated","Discuss other STI/HBV assessment, prevention and repeated testing"],
 ["PEP is time-sensitive; initiate as soon as indicated within 72 hours.","A negative baseline HIV test cannot exclude infection from yesterday's exposure.","Use current Thai/local protocol and individual assessment."],"Do not delay appropriate PEP while waiting for source testing.",["pepCDC","thaiHIV"],
 {age:"27 ปี",gender:"m",person:"คุณนที",parent:false,facts:[
 f("exposure_time",0,"Time since exposure","ประมาณ 30 ชั่วโมงก่อนครับ","กี่ชั่วโมง|เมื่อไหร่|เมื่อไร|เมื่อวาน|how long ago|time since",true),
 f("exposure_type",0,"Nature of exposure","มีเพศสัมพันธ์ทางทวารหนักแบบเป็นฝ่ายรับครับ","ลักษณะ.*เพศ|ทางทวาร|ฝ่ายรับ|แบบไหน|anal|receptive|type of sex",true),
 f("barrier",0,"Barrier protection","ไม่ได้ใช้ถุงยางครับ","ถุงยาง|condom|barrier",true),
 f("source",0,"Source HIV status and known treatment","ไม่ทราบสถานะ HIV ของคู่นอนครับ","คู่นอน.*(?:hiv|เอชไอวี|ผลตรวจ|สถานะ)|source status|partner.*(?:hiv|status|treatment)",true),
 f("earlier",1,"Other recent exposures","ไม่เคยมีความเสี่ยงอื่นในเดือนนี้ครับ","ความเสี่ยงอื่น|ครั้งอื่น|other exposure"),
 f("test_history",1,"Prior HIV testing","ตรวจครั้งล่าสุดเมื่อหกเดือนก่อน ผลลบครับ","เคยตรวจ.*(?:hiv|เอชไอวี)|ตรวจ.*ครั้งล่าสุด|previous hiv test|last hiv test"),
 f("prophylaxis",1,"Previous PrEP or PEP","ไม่เคยใช้ PrEP หรือ PEP ครับ","prep|pep|ยาป้องกัน"),
 f("symptoms",1,"Current symptoms / STI symptoms","ไม่มีไข้ ผื่น แผลหรือสารคัดหลั่งครับ","อาการ|ไข้|แผล|สารคัดหลั่ง|symptoms|discharge"),
 f("hbv",2,"Hepatitis B vaccination","จำไม่ได้ว่าเคยฉีดครบหรือไม่ครับ","ตับอักเสบบี|hepatitis b|hbv|วัคซีน"),
 f("pmh",2,"Renal/liver or other illness","ไม่มีโรคประจำตัวหรือโรคไตครับ","โรคประจำตัว|โรคไต|โรคตับ|medical history|kidney|liver"),
 f("meds",2,"Medication and allergy","ไม่มียาประจำและไม่แพ้ยาครับ","ยา.*ประจำ|ยาอะไร|แพ้ยา|medication|allerg"),
 f("concern",3,"Patient's concerns / confidentiality","กลัวว่าจะติดเชื้อและไม่อยากให้คนที่บ้านทราบครับ","กังวล|ห่วง|กลัว|concern|worried")
 ]},"เมื่อคืนก่อนผมมีความเสี่ยงครับ ไม่รู้ว่าตอนนี้สายไปหรือยัง",[],[
 H("hiv|เอชไอวี","Baseline fourth-generation HIV Ag/Ab test: nonreactive. This does not rule out infection from the recent exposure."),
 H("creatinine|egfr|ไต|renal","Creatinine 0.8 mg/dL; eGFR normal."),
 H("hepatitis|hbv|hcv|ตับอักเสบ","HBV and HCV baseline testing: pending."),
 H("syphilis|ซิฟิลิส|gonorr|chlamydia|sti","Baseline STI testing offered; results pending.")],"ผลตรวจวันนี้เป็นลบ แปลว่าไม่ติดแล้วใช่ไหมครับ?",
 {type:"Risk assessment and counselling",answer:"Ensure privacy and nonjudgmental consent. Clarify timing, exposure route, condom use, source HIV status and prior testing/PrEP, other exposures, symptoms, HBV vaccination, medications and renal/liver history. This is a potentially substantial exposure within 72 hours; assess and start appropriate PEP urgently under current Thai/local protocol, without waiting for source or pending laboratory results. Explain baseline HIV Ag/Ab and its window period, baseline renal/liver tests, STI and HBV/HCV evaluation, HBV vaccination or prophylaxis as indicated, 28-day course, adherence and side effects. Plan repeat HIV testing per the current protocol, prevention/condoms and PrEP discussion, confidentiality and follow-up.",explanation:"PEP is most effective when started promptly and should not be delayed for pending tests when indicated. CDC 2025 recommends a 28-day course with follow-up at 4–6 and 12 weeks after exposure; Thai protocols may use different schedules and regimens. Baseline negative status does not resolve the recent exposure.",pitfalls:["Avoid stigmatizing assumptions and false reassurance from a baseline negative test.","Do not prescribe a personalized regimen without checking current local protocol, interactions and renal function.","PEP and PrEP have different purposes."]});
 station("o19","Parkinsonism focused examination","Neurology","ชายไทยอายุ 67 ปี เดินช้าลงและมือขวาสั่นมา 18 เดือน","ซักประวัติสั้น ๆ และตรวจการเคลื่อนไหวเพื่อประเมิน parkinsonism พร้อมสรุปผลและแนวทางต่อไป",
 ["Assess rest and action tremor, bradykinesia and rigidity","Gait, posture, balance and safety","Functional impact and medication history","Identify asymmetric parkinsonism and refer"],
 ["Bradykinesia is slowness with decrement on repetitive movements.","Examine rigidity with passive movement; assess gait safely."],"Do not diagnose Parkinson disease from tremor alone.",["pdNICE"],
 {age:"67 ปี",gender:"m",person:"คุณวิชัย",parent:false,facts:[
 f("onset",0,"Onset and progression","เริ่มประมาณปีครึ่ง ค่อย ๆ เป็นมากขึ้นครับ","เริ่ม|นาน|onset|progress|duration"),
 f("rest",0,"Rest tremor","มือขวาสั่นเวลาวางบนตักครับ","พัก|วางมือ|วางบนตัก|rest tremor"),
 f("action",0,"Action tremor","เวลาหยิบของกลับสั่นน้อยลงครับ","หยิบ|เขียน|จับ|action|movement"),
 f("slowness",0,"Slowness / fine movements","ติดกระดุมและใช้ตะเกียบช้าลงครับ","ช้า|กระดุม|ตะเกียบ|bradykinesia|fine motor"),
 f("stiffness",0,"Stiffness","แขนขวาแข็ง ๆ ครับ","แข็ง|เกร็ง|stiff|rigid"),
 f("gait",1,"Gait and freezing","เดินก้าวสั้นลงครับ ยังไม่เคยเดินติดอยู่กับที่","เดิน|ก้าว|freezing|gait"),
 f("falls",1,"Falls / balance","ยังไม่เคยล้มครับ","ล้ม|ทรงตัว|fall|balance",true),
 f("nonmotor",1,"Nonmotor features","ท้องผูกและรู้สึกว่าดมกลิ่นได้น้อยลงครับ","ท้องผูก|กลิ่น|constipation|smell|nonmotor"),
 f("meds",2,"Medication / dopamine blockers","กินยาความดัน ไม่เคยใช้ยาแก้คลื่นไส้หรือยาจิตเวชประจำครับ","ยา|medication|antipsychotic|metoclopramide"),
 f("function",2,"Functional effect","แต่งตัวช้าลง แต่ยังช่วยเหลือตัวเองได้ครับ","ชีวิตประจำวัน|กิจวัตร|ช่วยเหลือ|function|daily"),
 f("family",2,"Family history","ไม่มีคนในบ้านเป็นแบบนี้ครับ","ครอบครัว|ญาติ|family")
 ]},"ช่วงนี้ผมทำอะไรช้าลงครับ มือขวาก็สั่นตอนนั่งเฉย ๆ",[
 H("general|appearance|face|สีหน้า|ลักษณะทั่วไป","Reduced facial expression and blink frequency."),
 H("rest|พัก|วางมือ","Asymmetric right-hand resting tremor."),
 H("postur|action|outstretch|เหยียดแขน|ยื่นมือ|finger.to.nose","No prominent postural/kinetic tremor or dysmetria."),
 H("finger tap|hand opening|rapid alternating|แตะนิ้ว|เปิดปิดมือ|กระดก","Right finger tapping shows reduced speed and progressive decrement in amplitude."),
 H("tone|rigid|cogwheel|ขยับ.*ข้อ|แรงต้าน|ความตึงตัว","Cogwheel rigidity at right wrist, more apparent with activation."),
 H("gait|walking|เดิน|turn|กลับตัว","Short steps, reduced right arm swing, turns in several steps."),
 H("posture|ท่าทาง|pull test|ดึงไหล่|balance|ทรงตัว","Mild stoop; recovers unaided on supervised pull test."),
 H("power|strength|กำลัง|แรงกล้ามเนื้อ","Power 5/5 throughout."),
 H("eye movement|ocular|กลอกตา","Full eye movements, including vertical gaze."),
 H("speech|voice|เสียงพูด","Mild hypophonia.")
 ],[],"นี่ใช่โรคพาร์กินสันหรือเปล่าครับ?",
 {type:"Focused neurological examination",answer:"Introduce yourself and ask consent. Briefly establish gradual asymmetric onset, rest versus action tremor, slowness, stiffness, gait, falls, nonmotor features and medications. Observe facial expression and speech, hands at rest and outstretched, repetitive finger tapping and hand opening for decrement, passive tone, power, coordination and gaze. Observe gait, arm swing, stride and turning with guarding. Summarize asymmetric bradykinesia, resting tremor and rigidity consistent with parkinsonism; suspect Parkinson disease, consider mimics and refer for specialist assessment. Discuss function and fall safety.",explanation:"The syndrome requires bradykinesia plus rest tremor or rigidity. In this fictional case the gradual asymmetry supports Parkinson disease, but the final clinical diagnosis and treatment require specialist evaluation.",pitfalls:["Slowness without decrement can have other causes.","Do not perform a pull test without guarding.","Review drug-induced parkinsonism and atypical features."]});
 station("o20","Neonatal jaundice assessment","Paediatrics","ทารกหญิงอายุ 4 วัน เกิดครบกำหนด มารดาสังเกตว่าตัวเหลืองมากขึ้น","ประเมินประวัติและตรวจทารก อธิบายการตรวจ bilirubin และแผนดูแลอย่างปลอดภัย",
 ["Determine exact age in hours, gestation and jaundice onset","Assess feeding, stool/urine and weight trajectory","Screen hemolysis and illness risk","Interpret total bilirubin against age-specific threshold and neurotoxicity risks"],
 ["Visual assessment cannot reliably quantify bilirubin.","Use gestational age, age in hours and neurotoxicity risks with the applicable local chart."],"Do not recommend sunlight as treatment or use a single fixed bilirubin threshold.",["biliAAP","biliThai2025","biliTable"],
 {age:"4 วัน",gender:"f",person:"คุณแม่ของน้องฟ้า",parent:true,facts:[
 f("birthage",0,"Exact age in hours","เกิดมาได้ 94 ชั่วโมงค่ะ","กี่ชั่วโมง|อายุ.*ชั่วโมง|exact age|age in hours",true),
 f("gestation",0,"Gestational age and delivery","คลอดธรรมชาติ 39 สัปดาห์ค่ะ","อายุครรภ์|ครบกำหนด|คลอด(?:แบบ|ธรรมชาติ|ผ่า|ตอนกี่สัปดาห์)|gestation"),
 f("onset",0,"Jaundice onset","เริ่มเหลืองวันที่สองหลังคลอดค่ะ","เริ่มเหลือง|เริ่ม.*เมื่อ|onset|when.*yellow",true),
 f("feeding",1,"Feeding frequency and latch","กินนมแม่หกครั้งต่อวัน ดูดแล้วหลุดบ่อยค่ะ","กินนม|ดูดนม|เข้าเต้า|feed|latch",true),
 f("urine",1,"Wet diapers","ฉี่สามครั้งใน 24 ชั่วโมงค่ะ","ฉี่|ปัสสาวะ|urine|wet diaper"),
 f("stool",1,"Stool color","ถ่ายเขียวปนเหลือง ไม่ได้ซีดค่ะ","อุจจาระ|ถ่าย|stool|pale"),
 f("activity",1,"Activity and illness","ปลุกตื่นได้ ไม่มีไข้หรือซึมค่ะ","ซึม|ตื่น|ไข้|letharg|fever|activity",true),
 f("maternal",2,"Maternal blood group and antibody screen","แม่กรุ๊ป O Rh positive ผลคัดกรองแอนติบอดีลบค่ะ","กรุ๊ปเลือดแม่|หมู่เลือดแม่|maternal blood|antibody"),
 f("sibling",2,"Sibling jaundice / family hemolysis","ไม่มีพี่น้อง และไม่ทราบโรคเลือดในครอบครัวค่ะ","พี่น้อง|ส่องไฟ|โรคเลือด|g6pd|family|sibling"),
 f("birthweight",2,"Birth weight / weight loss","ตอนคลอดหนัก 3.2 กิโลกรัมค่ะ","น้ำหนักแรกเกิด|น้ำหนักตอนคลอด|birth weight"),
 f("trauma",2,"Birth bruising","ไม่มีรอยช้ำหรือก้อนที่ศีรษะค่ะ","ช้ำ|ก้อน.*หัว|cephalhematoma|bruis")
 ]},"น้องเริ่มตัวเหลืองจากหน้า ตอนนี้เหลืองลงมาตรงท้องแล้วค่ะ",[
 H("vital|ชีพจร|อุณหภูมิ|สัญญาณชีพ","T 36.8°C, HR 138/min, RR 42/min; stable."),
 H("weight|น้ำหนัก|ชั่ง","Current weight 2.94 kg versus birth weight 3.20 kg (8.1% loss)."),
 H("jaundice|เหลือง|sclera|skin|ตัว","Scleral and visible truncal jaundice; distribution is not a reliable bilirubin measurement."),
 H("hydration|dehydrat|mouth|mucosa|fontanel|กระหม่อม|ปาก","Oral mucosa mildly dry; fontanelle flat; normal CRT."),
 H("neuro|tone|suck|cry|reflex|ดูด|เกร็ง|ระบบประสาท","Alert, normal tone, coordinated suck on examination, no abnormal cry."),
 H("abdomen|ท้อง|ตับ|ม้าม|liver|spleen","Abdomen soft, no hepatosplenomegaly."),
 H("bruise|scalp|chignon|ช้ำ|ศีรษะ","No significant bruising or cephalohematoma."),
 H("feeding|latch|เข้าเต้า|สังเกต.*ดูด","Observed feed shows shallow latch and inadequate milk transfer.")
 ],[
 H("bilirubin|บิลิรูบิน|tsb|tcb","Total serum bilirubin 17.0 mg/dL at 94 hours; direct 0.4 mg/dL. Interpret using correct gestation/age/risk chart."),
 H("blood group|กรุ๊ปเลือด|dat|coombs","Infant A Rh positive, DAT negative."),
 H("cbc|reticulocyte|hemoglobin|hb","Hb 17 g/dL; reticulocyte count 3%."),
 H("g6pd","G6PD testing is pending."),
 H("phototherapy.*(?:chart|threshold)|nomogram|treatment chart|กราฟ|เกณฑ์.*ส่องไฟ","Examiner provides an AAP 2022 reference for this specific case: at GA 39 weeks and 94 h, phototherapy threshold is 21.3 mg/dL if no additional bilirubin neurotoxicity risk factors. Use the lower risk-adjusted chart if hemolytic disease, sepsis, albumin <3 g/dL or recent clinical instability is identified; use locally adopted Thai chart in practice.")
 ],"ต้องพาน้องไปตากแดดหรือหยุดนมแม่ไหมคะ?",
 {type:"Newborn assessment and parent counselling",answer:"Establish exact postnatal age, gestational age, onset and progression (especially within first 24 h), feeding and output, birth/current weight, illness, maternal/infant blood group, family hemolysis and birth bruising. Check vital signs, hydration, jaundice, alertness/tone, hepatosplenomegaly and observed feeding. Request serum total/direct bilirubin and targeted hemolysis workup. Plot total (not indirect) bilirubin using gestation, hours and bilirubin neurotoxicity risks. The case AAP reference gives 21.3 mg/dL for GA 39 weeks, 94 h and no additional risk factors; TSB 17 is 4.3 mg/dL below that threshold. DAT negative and stable appearance do not prove all hemolysis excluded; pending G6PD and suboptimal intake/8.1% weight loss justify close review. Assess feeding now; support effective feeds 8–12 times/day and lactation, consider expressed breast milk or appropriate supplementation with clinician if intake inadequate. Arrange monitored feeding/weight/urine review and repeat bilirubin within 24 h (earlier if risk, worsening or close to lower threshold). Phototherapy if the appropriate risk-adjusted chart threshold is reached, or selected supervised circumstances warrant; not automatic for TSB 17. If unreliable follow-up, inability to feed, or signs of acute bilirubin encephalopathy, arrange urgent higher-level assessment. Warn about lethargy, poor feeding, fever, abnormal cry or worsening jaundice.",explanation:"This well-appearing 39-week infant has feeding difficulties and weight loss; suboptimal intake may contribute to unconjugated hyperbilirubinemia. The case uses a disclosed exam reference rather than expecting a memorized numerical cutoff. Suboptimal intake increases risk of rising bilirubin but is not itself an AAP neurotoxicity risk factor; judge additional risks and use local Thai guidance. The reference TSB is below the no-additional-risk threshold; arrange prompt follow-up instead of false reassurance or reflex phototherapy.",pitfalls:["Do not rely on visible jaundice alone.","Do not automatically discontinue breast milk or recommend sunlight.","Neurological changes and jaundice in the first 24 hours require urgent evaluation."]});
 station("o21","Knee osteoarthritis assessment","Musculoskeletal","หญิงไทยอายุ 61 ปี ปวดเข่าขวาเรื้อรังเวลาเดินขึ้นลงบันได","ซักประวัติ ตรวจข้อเข่า สรุปการวินิจฉัย และให้คำแนะนำการรักษาเบื้องต้น",
 ["Mechanical pain, stiffness, function, red flags","Inspection, palpation, range of movement and gait","Explain clinical OA diagnosis and exceptions needing tests","Exercise, weight management if appropriate and shared analgesia plan"],
 ["Typical OA is a clinical diagnosis in adults ≥45 years with activity-related pain and no or short morning stiffness.","Therapeutic exercise is a core treatment."],"Acute hot swollen joint or systemic illness requires an alternative diagnosis.",["oaNICE"],
 {age:"61 ปี",gender:"f",person:"คุณสมพร",parent:false,facts:[
 f("onset",0,"Duration and progression","ปวดประมาณหนึ่งปี ค่อย ๆ เป็นมากขึ้นค่ะ","เริ่ม|ปวดมากี่|เป็นมานาน|onset|how long.*pain|symptom duration"),
 f("site",0,"Pain site","ปวดด้านในของเข่าขวาค่ะ","ตรงไหน|ตำแหน่ง|ด้านไหน|site|where"),
 f("aggravation",0,"Activity-related pain","ปวดตอนขึ้นลงบันไดและเดินไกลค่ะ","มากขึ้น|บันได|เดินไกล|aggrav|activity"),
 f("relief",0,"Relief with rest","นั่งพักแล้วทุเลาค่ะ","ดีขึ้น|ทุเลา|พัก|relief"),
 f("stiffness",0,"Morning stiffness duration","ตอนตื่นข้อฝืดประมาณสิบนาทีค่ะ","ข้อฝืด|ฝืด|ตึง.*เช้า|morning stiffness"),
 f("swelling",1,"Swelling and acute inflammation","บวมเล็กน้อยบางวัน ไม่แดงหรือร้อนค่ะ","บวม|แดง|ร้อน|swelling|warm",true),
 f("fever",1,"Fever / systemic symptoms","ไม่มีไข้หรือน้ำหนักลดค่ะ","ไข้|น้ำหนักลด|fever|weight loss",true),
 f("trauma",1,"Injury and locking","ไม่ได้ล้ม ไม่มีข้อเข่าล็อกค่ะ","อุบัติเหตุ|บาดเจ็บ|ล้ม|ล็อก|trauma|locking"),
 f("function",1,"Limitations and aims","อยากเดินตลาดได้เหมือนเดิมค่ะ","กิจวัตร|ชีวิตประจำวัน|อยาก|function|daily"),
 f("pmh",2,"Comorbidity relevant to analgesics","มีความดันโลหิตสูง ไม่มีโรคไตที่ทราบค่ะ","โรคประจำตัว|ความดัน|โรคไต|medical history"),
 f("meds",2,"Medication and allergy","กินยาความดัน ไม่มีประวัติแพ้ยาค่ะ","ยา|แพ้|medication|allerg")
 ]},"เดินตลาดนาน ๆ แล้วปวดเข่ามากค่ะ ขึ้นบันไดก็ลำบาก",[
 H("gait|walking|เดิน","Mild antalgic gait, ambulates independently."),
 H("inspect|look|alignment|ดูข้อ|ลักษณะ|varus","Mild right varus alignment and bony enlargement; skin intact."),
 H("palpat|tender|คลำ|กดเจ็บ|joint line","Medial joint-line tenderness, no marked warmth."),
 H("effusion|bulge|patellar tap|น้ำในข้อ|บวม","Small effusion, no tense swelling."),
 H("range|rom|flexion|extension|งอเข่า|เหยียดเข่า","Flexion 0–110°, mild pain at end range and palpable crepitus."),
 H("stability|ligament|drawer|valgus|varus stress|เอ็น","No gross ligamentous instability."),
 H("hip|สะโพก","Hip movements painless and preserved."),
 H("neurovascular|pulse|sensation|ชีพจร|ความรู้สึก","Distal pulses and sensation intact.")
 ],[H("x.ray|radiograph|เอกซเรย์|เอ็กซเรย์","Weight-bearing knee radiograph, if indicated: medial joint-space narrowing and marginal osteophytes.")],"จำเป็นต้องผ่าตัดเลยไหมคะ?",
 {type:"Focused musculoskeletal assessment and counselling",answer:"Assess activity-related pain, brief stiffness, swelling, systemic symptoms, trauma, locking and daily function. Observe gait and alignment, inspect, palpate joint lines and warmth, assess effusion, range of movement and crepitus, stability and adjacent hip as appropriate. Summarize typical knee OA; imaging is not routinely required for typical presentation, investigate atypical findings. Discuss individualized therapeutic exercise including strengthening, activity modification, suitable weight management where relevant, and shared analgesia (topical NSAID if appropriate; assess contraindications and risks before oral NSAID). Consider physiotherapy, walking aid and follow-up; discuss referral if significant persistent disability despite nonsurgical care. Safety-net acute hot swollen knee or fever.",explanation:"Clinical OA is supported by age, mechanical pain and brief morning stiffness. Treatment prioritizes function and symptoms; imaging severity alone should not determine surgery.",pitfalls:["Do not miss septic arthritis or other atypical causes.","Do not recommend prolonged rest or automatic surgery.","Consider medication risks and patient preferences."]});
})();
