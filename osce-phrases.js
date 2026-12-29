/* One plain Thai question for each key history step, shown only after a station ends.
   upgrade.test.cjs checks that the patient engine credits every phrase for its own step. */
const OSCE_PHRASES={
 o01:{"Pleuritic pain":"หายใจเข้าลึก ๆ แล้วเจ็บมากขึ้นไหม","Syncope or presyncope":"มีหน้ามืดหรือหมดสติไหม","Tearing pain / radiation to back":"เจ็บแบบฉีกร้าวไปหลังไหม","Unilateral leg swelling or calf pain":"มีขาบวมข้างเดียวหรือปวดน่องไหม","Travel or immobilisation risk":"ช่วงนี้เดินทางไกลหรือนอนติดเตียงนาน ๆ ไหม","Haemoptysis":"มีไอเป็นเลือดไหม"},
 o03:{"Time last known well / acute onset":"อาการเริ่มขึ้นตอนไหน","Severe headache":"มีปวดศีรษะรุนแรงไหม","Loss of consciousness":"มีหมดสติไหม"},
 o04:{"Thunderclap or worst headache":"ปวดขึ้นมาทันทีและปวดที่สุดในชีวิตไหม","Fever / meningism":"มีไข้หรือคอแข็งไหม","Focal weakness":"มีแขนขาอ่อนแรงไหม","Seizure / loss of consciousness":"มีชักหรือหมดสติไหม","Recent trauma":"ก่อนหน้านี้มีอุบัติเหตุหรือศีรษะกระแทกไหม","Pregnancy possibility":"มีโอกาสตั้งครรภ์ไหม"},
 o05:{"Focal weakness":"มีแขนขาอ่อนแรงไหม","Sensory symptoms":"มีชาตามแขนขาหรือใบหน้าไหม","Diplopia":"มีเห็นภาพซ้อนไหม","Speech symptoms":"มีพูดไม่ชัดไหม","Gait between episodes":"ช่วงที่ไม่เวียนหัว เดินเซไหม","New headache":"มีปวดศีรษะร่วมด้วยไหม","Neck surgery / trauma":"เคยผ่าตัดหรือมีอุบัติเหตุที่คอไหม"},
 o07:{"Motor weakness":"มีขาอ่อนแรงไหม","Urinary dysfunction":"กลั้นปัสสาวะได้ปกติไหม","Bowel dysfunction":"กลั้นอุจจาระได้ปกติไหม","Saddle sensory change":"มีชาบริเวณก้นหรืออวัยวะเพศไหม","Fever":"มีไข้ไหม","Weight loss":"มีน้ำหนักลดไหม","Malignancy history":"เคยเป็นมะเร็งไหม","Steroid / immune risk":"เคยใช้สเตียรอยด์หรือยากดภูมิไหม"},
 o09:{"Vaginal bleeding":"มีเลือดออกทางช่องคลอดไหม","Abdominal pain":"มีปวดท้องไหม"},
 o10:{"Presyncope or syncope":"มีหน้ามืดหรือเป็นลมไหม"},
 o13:{"Respiratory distress":"น้องมีหอบเหนื่อยไหม","Activity / lethargy":"น้องซึมลงไหม","Seizures":"น้องมีชักไหม","Rash":"น้องมีผื่นไหม","Meningism":"น้องมีคอแข็งไหม"},
 o17:{"Blood in stool":"มีเลือดปนในอุจจาระไหม","Fluid intake / thirst":"น้องดื่มน้ำได้ไหม","Urine output":"น้องปัสสาวะครั้งสุดท้ายเมื่อไร","Alertness and activity":"น้องซึมลงไหม"},
 o18:{"Time since exposure":"มีความเสี่ยงมากี่ชั่วโมงแล้ว","Nature of exposure":"เป็นการมีเพศสัมพันธ์แบบไหน","Barrier protection":"ใช้ถุงยางไหม","Source HIV status and known treatment":"คู่นอนเป็น HIV หรือกินยาต้านอยู่ไหม"},
 o19:{"Falls / balance":"เคยล้มไหม"},
 o20:{"Exact age in hours":"น้องคลอดมากี่ชั่วโมงแล้ว","Jaundice onset":"น้องเริ่มตัวเหลืองตั้งแต่เมื่อไร","Feeding frequency and latch":"น้องดูดนมบ่อยแค่ไหน","Activity and illness":"น้องซึมหรือมีไข้ไหม"},
 o21:{"Swelling and acute inflammation":"เข่าบวมแดงหรือร้อนไหม","Fever / systemic symptoms":"มีไข้ไหม"},
 o22:{"Time of onset":"อาการเริ่มขึ้นตอนไหน","Pain quality and location":"เจ็บตรงไหน เจ็บแบบไหน","Syncope / presyncope":"มีหน้ามืดหรือหมดสติไหม","Aortic or alternative pain features":"เจ็บแบบฉีกร้าวไปหลังไหม","Medication and antithrombotic history":"กินยาอะไรประจำ มียาละลายลิ่มเลือดไหม","Allergy and bleeding risk":"แพ้ยาอะไรไหม"},
 o23:{"Onset and last known well":"อาการเริ่มขึ้นตอนไหน","Distribution of weakness":"อ่อนแรงตรงไหนบ้าง ขาทั้งสองข้างไหม","Sensory symptoms":"มีชาไหม","Bulbar and breathing symptoms":"กลืนลำบากหรือหายใจเหนื่อยไหม","Back pain / bladder or bowel symptoms":"มีปวดหลังหรือกลั้นปัสสาวะไม่ได้ไหม","Thyrotoxic symptoms":"มีใจสั่น ขี้ร้อน น้ำหนักลดไหม"},
 o25:{"Timing of latest possible exposure":"มีความเสี่ยงครั้งล่าสุดกี่สัปดาห์แล้ว"},
 o26:{"Time/course of dark stool":"ถ่ายดำมาตั้งแต่เมื่อไร","Melena character":"อุจจาระสีดำเหนียวเหมือนยางมะตอยไหม","Hematemesis or coffee-ground emesis":"มีอาเจียนเป็นเลือดไหม","Presyncope/syncope":"มีหน้ามืดหรือเป็นลมไหม","NSAID exposure and prescribed drugs":"กินยาแก้ปวดหรือยาอะไรประจำไหม","Anticoagulants and antiplatelets":"กินแอสไพรินไหม","Cirrhosis/portal HTN clues":"เคยเป็นโรคตับ ตัวเหลือง หรือท้องมานไหม"},
 o28:{"Current medications and doses":"ตอนนี้กินยาอะไรบ้าง ขนาดเท่าไร","Adherence and missed doses":"ลืมกินยาบ่อยไหม","Hypoglycemia symptoms and safety":"เคยมีอาการน้ำตาลต่ำ เช่น มือสั่น เหงื่อออกไหม"},
 o29:{"Volume / clots / pad changes":"ใช้ผ้าอนามัยวันละกี่แผ่น มีลิ่มเลือดไหม","Intermenstrual and postcoital bleeding":"มีเลือดออกระหว่างรอบหรือหลังมีเพศสัมพันธ์ไหม","Anemia symptoms":"มีเหนื่อยง่ายหรือหน้ามืดไหม","Pregnancy possibility and contraception":"มีโอกาสตั้งครรภ์ไหม"},
 o31:{"Vomiting frequency and content":"อาเจียนกี่ครั้ง ออกมาเป็นอะไร","Last stool and flatus":"ถ่ายหรือผายลมครั้งสุดท้ายเมื่อไร","Previous abdominal surgery and obstruction":"เคยผ่าตัดช่องท้องไหม","Constant pain, fever, blood, syncope":"ปวดตลอดเวลาหรือมีไข้ไหม"},
 o32:{"Reliever use and response":"ใช้ยาพ่นฉุกเฉินบ่อยไหม แล้วดีขึ้นไหม","Controller use and baseline control":"ใช้ยาควบคุมอาการทุกวันไหม","Previous severe attacks, ICU/intubation":"เคยนอน ICU หรือใส่ท่อช่วยหายใจไหม","Chest pain, anaphylaxis or alternative symptoms":"มีเจ็บหน้าอก ผื่น หรือปากบวมไหม"}
};

for(const id of Object.keys(Batch5OSCE.cases))OSCE_PHRASES[id]=Object.fromEntries(ClinicalProfiles.cases[id].facts.map(f=>[f.label,f.sample]));
