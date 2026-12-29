/* Independently written, source-informed practice. Original case IDs and saved keys
   remain available for review. Results are fictional; these are not official papers. */
const FullRealismMEQ=(()=>{
 const revised={m13:"m42",m19:"m43",m21:"m41",m25:"m44"};
 // Each older paper becomes five sequential, decision-oriented pages. Each entry
 // contains the new candidate task and an optional scene/result reveal.
 const legacy={
 m01:[
 ["ระบุ 4 สาเหตุของอาการหอบเฉียบพลันและประวัติเฉพาะที่ช่วยแยกสาเหตุและบอกความเสี่ยงต่อการกำเริบรุนแรง","หญิงไทย 24 ปี เดินเข้าห้องฉุกเฉินเพราะเหนื่อยและแน่นหน้าอกมากขึ้นตั้งแต่เมื่อคืน พยาบาลกำลังประเมินสัญญาณชีพ"],
 ["ระบุสิ่งที่ต้องตรวจเพื่อประเมินความรุนแรง และการตรวจเพิ่มเติมที่จำเป็นโดยไม่ทำให้การรักษาช้า"],
 ["บันทึก working diagnosis และระดับความรุนแรง พร้อมข้อมูลสนับสนุน"],
 ["เขียน emergency treatment orders ที่ต้องเริ่มทันที รวมเป้าหมาย SpO₂ การให้ยาและเกณฑ์ escalation","ผู้ป่วยยังพูดเป็นคำ ๆ หอบและใช้กล้ามเนื้อช่วยหายใจ ทีม ER พร้อมช่วยรักษา"],
 ["จัด discharge plan เพื่อป้องกันการกำเริบครั้งถัดไป โดยระบุ controller, inhaler teaching, action plan และการติดตาม","หลังรักษาใน ER อาการหอบลดลง พูดเป็นประโยคได้ ไม่เหนื่อยขณะพัก ทีมประเมินซ้ำก่อนอนุญาตให้กลับบ้าน"]],
 m02:[
 ["ระบุ 4 สาเหตุที่ทำให้เหนื่อยมากขึ้นและประวัติที่ช่วยแยกสาเหตุ รวม baseline function และลักษณะเสมหะ","ชายไทย 68 ปี มาห้องฉุกเฉินด้วยเหนื่อยมากขึ้น 3 วัน ลูกสาวบอกว่าปกติเดินได้รอบบ้านแต่วันนี้เดินไปห้องน้ำเหนื่อยมาก"],
 ["ระบุการตรวจเพื่อประเมินการหายใจและ circulatory status และเลือก investigations หาสาเหตุ/ภาวะหายใจล้มเหลว"],
 ["สรุป working diagnosis และภาวะอันตรายที่ต้องแยก"],
 ["แปล ABG และเขียนแผนรักษาเร่งด่วน ระบุการตรวจประกอบ เป้าหมายออกซิเจน ยา และข้อบ่งชี้ ventilatory support","เริ่ม controlled oxygen และติดตามใกล้ชิด ผู้ป่วยยังหอบมากแต่รู้สึกตัว ผล arterial blood gas ตามตาราง",[["pH","7.28","7.35–7.45"],["PaCO₂","68 mmHg","35–45 mmHg"]]],
 ["จัดแผนลดการกำเริบครั้งหน้า: inhaler, ปัจจัยเสี่ยง การฟื้นฟู การป้องกันและการติดตาม","อาการคงที่หลังรับรักษา แพทย์เตรียมประเมินก่อนกลับบ้าน"]],
 m03:[
 ["ระบุ 4 สาเหตุที่อธิบายไข้ร่วมระดับความรู้ตัวเปลี่ยนและข้อมูลจากญาติที่ช่วยแยก CNS infection จากภาวะฉุกเฉินอื่น","ชาย 34 ปี ญาติพามา ER ด้วยไข้และปวดหัว 2 วัน วันนี้ตอบคำถามช้ากว่าปกติ"],
 ["ระบุ bedside assessment และการตรวจที่ต้องขอขณะทีมประเมิน sepsis และความปลอดภัยทางเดินหายใจ"],
 ["รายงาน presumptive diagnosis ต่อแพทย์อาวุโสและโรคอันตรายที่ยังต้องพิจารณา"],
 ["ระบุการเก็บเลือด/CSF ที่จำเป็น ประเมินว่าจะทำ LP ได้หรือไม่ เมื่อใดต้อง CT หรือเลื่อน LP โดยไม่ชะลอยาปฏิชีวนะ"],
 ["แปลผล CSF และเขียนแผนรักษาและ monitoring ที่เหมาะสม","ทีมได้ CSF หลังประเมินข้อห้าม ผลตรวจตามตาราง",[["CSF WBC","1,600/µL; predominantly neutrophils",""],["CSF protein","Elevated",""],["CSF glucose","25 mg/dL",""],["Paired serum glucose","110 mg/dL",""]]]],
 m04:[
 ["ระบุ 4 ภาวะที่ควรนึกถึงและประวัติที่ซักสั้น ๆ ระหว่างประเมิน ABC โดยไม่ชะลอการรักษา","ชาย 29 ปี มา ER เพราะหน้ามืดและหายใจไม่สะดวกหลังรับประทานอาหาร พยาบาลเรียกทีมฉุกเฉิน"],
 ["ระบุ bedside examination/monitoring ที่ต้องรู้ทันที การตรวจที่มีประโยชน์และสิ่งที่ไม่ควรทำให้การรักษาช้า"],
 ["ให้ working diagnosis และเหตุผลจากอาการหลายระบบและสัญญาณชีพ"],
 ["เขียนลำดับการรักษาในนาทีแรก: ท่าผู้ป่วย ยาหลักระบุ route/concentration/dose การให้ซ้ำ สารน้ำ ออกซิเจนและ escalation","ขณะประเมิน ผู้ป่วยเสียงแหบ หอบ ความดันต่ำและมีผื่นทั่วตัว ทีม ER พร้อมให้ยาทันที"],
 ["วางแผน observation ตามความรุนแรง การป้องกันการเกิดซ้ำ ยาฉุกเฉินและการส่งต่อ","หลังได้รับการรักษา สัญญาณชีพและอาการหายใจดีขึ้น ผู้ป่วยถามว่ากลับบ้านได้เลยไหม"]],
 m05:[
 ["ระบุ 4 differential diagnoses และประวัติที่แยก metabolic emergency, infection และ surgical abdomen","หญิงไทย 20 ปี มาด้วยอาเจียน ปวดท้องและอ่อนเพลีย 1 วัน พยาบาลกำลังเตรียมตรวจน้ำตาล"],
 ["ระบุ focused exam และตรวจเลือดเพื่อยืนยัน metabolic abnormality และค้นหาปัจจัยกระตุ้น"],
 ["ให้ diagnosis และหลักฐานจากผลเลือดที่เข้าเกณฑ์"],
 ["เขียน initial fluid/electrolyte/insulin orders เป็นลำดับ บอกว่าเริ่ม insulin เมื่อใด ปรับเมื่อ glucose ลดอย่างไรและ monitoring","ผล chemistry เพิ่มเติม K 3.1 mmol/L, creatinine สูงเล็กน้อย มี infusion pump และตรวจซ้ำได้"],
 ["ระบุว่าควรหยุด infusion หรือไม่ เกณฑ์ resolution การ transition ไป subcutaneous insulin และป้องกันการกลับเป็นซ้ำ","หลังได้รับสารน้ำและแก้ potassium จึงเริ่ม insulin infusion ขณะนี้ glucose 180 mg/dL แต่ blood ketone ยังสูง"]],
 m06:[
 ["ระบุ 4 สาเหตุและประวัติสูตินรีเวช/อาการบ่งชี้เลือดออกภายใน"],
 ["ระบุการตรวจด้วย consent/chaperone ตามความเหมาะสม และ investigations ประเมิน pregnancy location และ haemodynamic status"],
 ["จัดลำดับ differential ในหญิงตั้งครรภ์ที่ยังไม่ทราบตำแหน่งการตั้งครรภ์ ระบุภาวะที่ต้องไม่พลาด"],
 ["แปลภาพ ultrasound วางแผนตรวจเพิ่มเติมและส่งต่อสูตินรีแพทย์ พร้อมระบุสิ่งที่ต้องประเมินซ้ำ"],
 ["ระบุภาวะแทรกซ้อนและแผนกู้ชีพ/ผ่าตัดที่ต้องเริ่มโดยไม่รอการตรวจที่ไม่เปลี่ยนการรักษา","ระหว่างรอทีมสูติกรรม ผู้ป่วยปวดท้องมากขึ้นทันที เป็นลม BP 78/48 mmHg"]],
 m07:[
 ["ระบุ 4 สาเหตุและประวัติที่ช่วยประเมินภาวะแทรกซ้อนของมารดา/ทารก"],
 ["ระบุ focused exam และ investigations ที่ประเมินมารดาและทารกในครรภ์"],
 ["ให้ diagnosis และหลักฐานว่ามี severe features"],
 ["เขียนสิ่งที่ต้องติดตามและประเมินซ้ำในห้องคลอด รวม maternal organ involvement, fluid balance และ fetal wellbeing","ทีมสูติกรรมกำลังเริ่มประเมินและรักษาความดันสูงรุนแรง ระหว่างรอผลเลือด"],
 ["เขียนแผน stabilization และการคลอด: ลดความดัน ป้องกันชัก เฝ้าระวังพิษของยาและปรึกษาสูติแพทย์","ผล CBC และ LFT ตามตาราง ยังปวดศีรษะและตาพร่ามัว",[["Platelets","83,000/µL",""],["AST","180 U/L",""]]]],
 m08:[
 ["ระบุ 4 กลุ่มสาเหตุเลือดออกหลังคลอดและข้อมูลที่ถามจากทีมคลอดระหว่างเปิด haemorrhage response"],
 ["ระบุ bedside assessment และเลือดที่ต้องส่งขณะ resuscitation"],
 ["ให้ diagnosis สาเหตุที่เป็นไปได้และกรอบ 4 Ts ที่ต้องประเมินพร้อมกัน"],
 ["เขียน treatment orders ทันที รวม uterotonics และข้อห้าม TXA การกู้ชีพ การตรวจหาสาเหตุอื่นและ monitoring","มดลูกนิ่มและเลือดยังออกต่อเนื่อง ทีมสูติกรรมและ blood bank พร้อม"],
 ["ระบุการประเมินซ้ำ massive transfusion/coagulopathy และ escalation เพื่อหยุดเลือด","แม้เริ่มนวดมดลูกและให้ยาตามขั้นตอนแล้ว เลือดยังออกมากและต้องให้เลือดต่อเนื่อง"]],
 m09:[
 ["ระบุ 4 differential และประวัติที่ต้องถามเป็นส่วนตัวเพื่อแยก pregnancy-related, surgical และ infectious causes"],
 ["ระบุ exam ด้วย consent/chaperone และการตรวจที่ช่วยแยก PID จากภาวะฉุกเฉิน"],
 ["ให้ working diagnosis และสาเหตุสำคัญที่ยังต้องตัดออก"],
 ["เขียนแผน sampling และ empiric treatment สำหรับผู้ป่วยที่เหมาะกับ outpatient care พร้อมข้อบ่งชี้ admit"],
 ["ให้คำแนะนำเรื่องคู่นอน การมีเพศสัมพันธ์ นัดประเมินซ้ำและผลระยะยาว","ผู้ป่วยรับยาได้และเตรียมกลับบ้าน กังวลว่าต้องบอกคู่นอนหรือไม่"]],
 m10:[
 ["ระบุ 4 สาเหตุของร้องกวนและอาเจียนในวัยนี้ ประวัติแยก obstruction จากโรคติดเชื้อ"],
 ["ระบุการตรวจขณะมีอาการและช่วงสงบ รวม investigations ที่ควรเลือกก่อนโดยไม่ชะลอ consultation"],
 ["ให้ diagnosis ที่เป็นไปได้มากที่สุดและข้อมูลสนับสนุน แม้ยังไม่มีอุจจาระเป็นเลือด"],
 ["ออกคำสั่งดูแลเบื้องต้น ตรวจยืนยัน และ consult พร้อมประเมินภาวะแทรกซ้อน","เด็กเริ่มซึมเล็กน้อย กินนมไม่ได้ ทีม ER ประเมิน perfusion อยู่"],
 ["เลือก definitive treatment และระบุเมื่อใดต้องผ่าตัดแทน รวมเฝ้าระวังหลังรักษา","Ultrasound รายงาน bowel-within-bowel configuration; haemodynamically stable ไม่มี peritonitis"]],
 m11:[
 ["ระบุ 4 สาเหตุของชักร่วมไข้และประวัติจากผู้เห็นเหตุการณ์ที่จำเป็น"],
 ["ระบุ bedside assessment, focused exam และ investigations ที่มีข้อบ่งชี้เพื่อแยก CNS infection หรือ metabolic cause"],
 ["จำแนกชนิด febrile seizure พร้อมเกณฑ์สนับสนุนและข้อมูลที่จะเปลี่ยนเป็น complex"],
 ["วางแผนตรวจและรักษาต้นเหตุ บอกสิ่งที่ไม่ต้องทำ routine และแผนหากเกิด prolonged convulsion"],
 ["อธิบาย first aid แบบทำได้จริง เกณฑ์ขอความช่วยเหลือฉุกเฉิน บทบาทยาลดไข้และการป้องกันระยะยาว","เด็กกลับมาร่าเริง มารดากลัวว่าลูกจะชักอีกเมื่อมีไข้และถามว่าต้องกินยากันชักหรือไม่"]],
 m12:[
 ["ระบุ 4 สาเหตุ upper airway noise และประวัติแยก viral illness, foreign body และ airway emergency"],
 ["ระบุวิธีตรวจโดยไม่ทำให้เด็กร้องมากขึ้น และการตรวจที่เหมาะสม/ไม่ควรทำ routine"],
 ["ให้ diagnosis ระดับความรุนแรง และสัญญาณที่ต้องประเมินซ้ำเพื่อไม่พลาด airway compromise"],
 ["เขียน initial management ตามความรุนแรง รวมยา ออกซิเจนและเกณฑ์ escalation","เด็กยังมี stridor ขณะพักเมื่อสงบ ทีมกุมารแพทย์พร้อม"],
 ["ระบุ discharge criteria หลัง observation และ return precautions","หลังรักษา เด็กเริ่มสงบ มารดาถามว่ากลับบ้านได้หรือยัง"]],
 m14:[
 ["ระบุ 4 กลุ่มสาเหตุและประวัติที่แยก haemolysis จากเลือดออก/โรคตับหรือไต รวม trigger และประวัติครอบครัว"],
 ["ระบุ focused exam และชุดตรวจยืนยัน haemolysis แยกสาเหตุและประเมินไต"],
 ["ให้ syndromic diagnosis และหลักฐานจาก CBC/haemolysis profile จัดลำดับสาเหตุที่ควรนึกถึง"],
 ["วางแผนยืนยันสาเหตุ แยก immune/nonimmune haemolysis และบอกว่าตรวจ G6PD ซ้ำเมื่อใดหากผลแรกปกติ"],
 ["เขียนแผนรักษาและ monitoring ตามความรุนแรง พร้อมคำแนะนำเลี่ยง trigger และตรวจยืนยันระยะต่อไป"]],
 m15:[
 ["ระบุ 4 สาเหตุของ ascites/oedema และประวัติหาโรคต้นเหตุและภาวะแทรกซ้อน"],
 ["ระบุ exam แยก portal hypertension, cardiac และ renal cause และการตรวจรวมข้อบ่งชี้เจาะน้ำในท้อง"],
 ["ให้ working diagnosis และภาวะแทรกซ้อนที่ต้องคัดกรอง"],
 ["เขียน order สำหรับ liver work-up และ diagnostic paracentesis ระบุสิ่งที่ส่งตรวจ วิธีประเมิน SAAG/SBP","รับไว้รักษาเพื่อประเมิน ascites ครั้งใหม่ ยังไม่มีผล ascitic fluid"],
 ["แปลผล SAAG/PMN ประกอบแผนรักษา ascites: เกลือ ยาขับปัสสาวะ/large-volume paracentesis เมื่อมีข้อบ่งชี้ ติดตามและดูแลสาเหตุ","ผลเจาะ ascites ตามตาราง ไม่มีไข้ใหม่ ความดันและ renal function stable",[["Serum albumin","2.6 g/dL",""],["Ascitic albumin","0.9 g/dL",""],["Ascitic PMN","80 cells/µL",""],["Ascitic culture","No growth",""]]]],
 m16:[
 ["ระบุ 4 กลุ่มสาเหตุ AKI และประวัติประเมิน volume loss, nephrotoxin และ obstruction"],
 ["ระบุ focused exam และ investigations ประเมิน volume, renal function, potassium และการอุดกั้น"],
 ["ให้ diagnosis จาก creatinine และ potassium พร้อม probable cause และภาวะที่ต้องแยก"],
 ["เขียน treatment orders เร่งด่วนป้องกัน arrhythmia และลด potassium ระบุ monitoring และข้อบ่งชี้ปรึกษาไต/ฟอกไต"],
 ["เขียนแผน volume management, medication review, renal work-up และติดตามผล","หลังรักษาฉุกเฉิน ECG ดีขึ้นและยังต้องติดตามปริมาณปัสสาวะ ทีมกำลังค้นหาสาเหตุ AKI"]],
 m17:[
 ["ระบุ 4 สาเหตุและประวัติแยก biliary, pancreatic, perforation และ cardiac causes"],
 ["ระบุ focused exam และ investigations ยืนยันสาเหตุโดยไม่ส่ง CT routine"],
 ["ให้ diagnosis และ diagnostic criteria ที่เข้าเกณฑ์"],
 ["วางแผนประเมิน biliary/สาเหตุอื่นและ organ dysfunction ที่บ่ง severity","ทีมให้ analgesia และเริ่มประเมิน perfusion แล้ว ยังไม่ทราบสาเหตุที่ยืนยัน"],
 ["เขียนแผนรักษาและ nutrition ตัดสินใจเรื่อง antibiotics, ERCP และ definitive gallbladder management"]],
 m18:[
 ["ระบุ 4 ภาวะที่ทำให้ shock ในผู้บาดเจ็บทรวงอก และ AMPLE/mechanism ที่ถามได้ระหว่างกู้ชีพ"],
 ["รายงาน primary survey และ bedside investigations ที่เหมาะกับผู้ป่วยไม่คงที่ พร้อมสิ่งที่ต้องรักษาก่อน imaging"],
 ["ระบุ life threat จาก breathing assessment และการช่วยเหลือทันทีโดยไม่รอภาพถ่าย"],
 ["ดำเนิน primary survey ต่อ เขียน haemorrhage resuscitation พร้อม reassessment","หลัง decompression และ chest drainage การหายใจดีขึ้นแต่ความดันยังต่ำ eFAST พบ free intraperitoneal fluid"],
 ["ระบุปลายทางและ definitive haemorrhage control พร้อมเหตุผลว่า CT จะทำให้ล่าช้าหรือไม่","ผู้ป่วยยัง hypotensive แม้เริ่มให้เลือด ทีมศัลยกรรมพร้อมรับปรึกษา"]],
 m20:[
 ["ระบุ 4 สาเหตุและประวัติ infectious exposure, malignancy, immunosuppression และความเสี่ยงแพร่เชื้อ"],
 ["ระบุ exam และ investigations ที่เหมาะสมพร้อม infection control ขณะประเมิน"],
 ["แปลภาพ CXR ร่วมประวัติ ให้ working diagnosis และ alternatives"],
 ["เขียนแผนตรวจยืนยันและ drug susceptibility รวม infection control, HIV consent และประเมินผู้สัมผัส","ยังไม่มีผลยืนยันเชื้อ ผู้ป่วยถามว่าต้องเก็บเสมหะอย่างไรและคนที่บ้านควรทำอะไร"],
 ["วางแผนรักษาตามโครงการวัณโรคไทย ติดตามผลข้างเคียง การกินยาต่อเนื่องและ public-health follow-up"]],
 m22:[
 ["ระบุ 4 differential และประวัติประเมินการสูญเสียน้ำ ภาวะติดเชื้อและ surgical red flags"],
 ["ระบุการตรวจ hydration/perfusion และ investigations เฉพาะที่มีข้อบ่งชี้"],
 ["ประเมิน hydration และระบุข้อมูลที่ต้องตรวจเพิ่มก่อนจำแนกความรุนแรง"],
 ["เขียน oral rehydration plan ระบุปริมาณต่อ kg เวลา ongoing losses การประเมินซ้ำและเกณฑ์เปลี่ยน NG/IV","เด็กยังรู้สึกตัวดี ดื่มได้ ไม่มีหลักฐาน shock ทีมสามารถสังเกตอาการและให้ ORS ที่ OPD"],
 ["ระบุว่าข้อมูลใหม่เปลี่ยนการประเมินอย่างไร ควรตรวจอะไร และข้อพิจารณา antibiotics","ต่อมาไข้ขึ้นและเริ่มมีเลือดปนในอุจจาระ"]]
 };
 // Existing eight-stage papers retain their validated clinical keys and findings.
 // Tasks now ask for a specific clinical decision or deliverable at each stage.
 const modern={
 m23:["จัดลำดับ 5 ภาวะที่ต้องแยกใน acute chest pain ให้ความสำคัญโรคคุกคามชีวิต","ซักประวัติที่เปลี่ยน decision เรื่อง ACS/reperfusion และข้อห้าม antithrombotics","ระบุ bedside exam ประเมิน shock, RV involvement และแยกสาเหตุอื่น พร้อมเหตุผล","เขียน order สำหรับการตรวจทันทีและประกอบ ระบุสิ่งไม่ควรทำให้ reperfusion ช้า","แปล ECG มาตรฐานและ right-sided leads พร้อมเลือดที่มีผลต่อการรักษา","รายงาน diagnosis รวมตำแหน่ง infarction, haemodynamic complication และความเร่งด่วน","เขียน emergency orders และสื่อสารกับ PCI team โดยคำนึงถึงความดันและ RV involvement","จัด discharge plan หลัง PCI: secondary prevention, ยาและ follow-up"],
 m24:["ระบุ 5 สาเหตุเด็กไข้ 5 วันร่วมผื่น","ถามผู้ปกครองเกี่ยวกับลำดับไข้ อาการหลายระบบและ exposure","ระบุ exam หาโรคอักเสบและภาวะแทรกซ้อนอันตราย","เขียนใบตรวจเลือด/ปัสสาวะ/หัวใจ พร้อมจุดประสงค์","แปล inflammatory markers และ echo ช่วงต้นโรค ระบุข้อจำกัดของผลปกติ","ให้ diagnosis โดยใช้ clinical criteria และอาการที่มีจริง","เขียนแผนรักษาใน ward รวมยา เฝ้าระวังการตอบสนองและผลข้างเคียง","จัด follow-up coronary status และคำแนะนำเรื่องยา/วัคซีน"],
 m26:["ระบุ 5 สาเหตุไข้เฉียบพลันร่วมปวดท้องในบริบทไทย","ถาม warning symptoms, bleeding, fluid intake/output และปัจจัยเสี่ยง","ระบุ bedside exam ประเมิน perfusion, plasma leakage และ bleeding","เขียนชุดตรวจที่มีประโยชน์และค่าที่ต้องติดตาม serial","แปลแนวโน้ม Hct เทียบครั้งก่อน ร่วม platelet/NS1/US และระบุช่วงโรค","จำแนก severity จาก perfusion ปัจจุบันและให้ diagnosis","เขียน fluid resuscitation แบบประเมินซ้ำ รวม monitoring และเกณฑ์เปลี่ยนแผน","ระบุ discharge readiness คำแนะนำเรื่องยาและอาการที่ต้องกลับทันที"],
 m27:["ระบุ 5 สาเหตุไข้ร่วม flank pain ใน ER","ซักประวัติ obstruction, UTI, ปัจจัยเสี่ยงและยาที่มีผลต่อการรักษา","ระบุ exam ประเมิน sepsis/perfusion และแยก surgical/obstetric cause","เขียน order ตรวจ sepsis และ imaging หา obstruction โดยไม่ชะลอ initial care","แปล urinalysis, renal function, lactate และ imaging ระบุปัญหาต้อง source control","รายงาน diagnosis และ organ dysfunction/perfusion","เขียน resuscitation, empiric antibiotics และแผนระบายทางเดินปัสสาวะเป็นลำดับ","วางแผน culture-directed treatment, definitive stone care และติดตามไต"],
 m28:["ระบุ 5 สาเหตุเลือดออกทางเดินอาหารส่วนต้น","ซัก blood loss, ยา, โรคตับ และความเสี่ยงเลือดออกซ้ำ","ระบุการประเมิน shock และ exam แยก portal hypertensive bleeding","เขียน order เลือดพร้อม resuscitation และเตรียม transfusion","แปล Hb/coagulation/renal markers/lactate ในบริบท ongoing bleeding","ให้ syndromic diagnosis ความรุนแรงและ probable source","ส่งมอบแผน resuscitation, pharmacotherapy และเวลา endoscopy ให้ทีม GI","เขียน post-endoscopy orders กำจัด H. pylori/ปัจจัยเสี่ยง และติดตาม"],
 m29:["ระบุ 5 differential ของ recurrent epigastric discomfort ใน OPD","ซัก symptom pattern, alarm features, ยาและประวัติที่จะเปลี่ยนข้อบ่งชี้ endoscopy","ระบุ targeted exam หา structural disease หรือ alarm findings","ออกแผนตรวจ/ทดลองรักษาตามความเสี่ยงและทรัพยากรคลินิก","แปล stool antigen และผลเลือด พร้อมทางเลือกหลังผลลบ","หลัง PPI trial และ EGD ให้ diagnosis จากผลใหม่พร้อมเหตุผล","จัด shared treatment plan และอธิบายผลส่องกล้องให้ผู้ป่วยที่กลัวมะเร็ง","กำหนด follow-up, reassessment และ alarm symptoms ที่เปลี่ยนแผน"],
 m30:["ระบุ 5 differential ไข้ ไอมีเสมหะ และ pleuritic pain","ซักความรุนแรง risk factors และ antibiotic/healthcare exposure ที่เปลี่ยนแผน","ระบุ exam ประเมิน oxygenation/sepsis และหา consolidation/effusion","เขียน order ตรวจ ประเมิน severity และให้การดูแลก่อนผลกลับ","แปล CXR/US และค่าความรุนแรงเพื่อเลือก disposition","แปล pleural fluid ระบุภาวะแทรกซ้อนและเหตุผลเปลี่ยนการรักษา","จัด antimicrobial therapy, pleural drainage, reassessment และ escalation","เขียน discharge criteria และติดตามผลเพาะเชื้อ/ภาพตามข้อบ่งชี้"],
 m31:["บอกทีมว่าจะยืนยัน cardiac arrest อย่างไรและเริ่มช่วยอะไรโดยไม่เสียเวลา","สั่งการผู้กดหน้าอก/ช่วยหายใจ ระบุ high-quality adult CPR","ระบุ rhythm จาก monitor และคำสั่ง shock/restart CPR","บอกชนิดยา ขนาด route และรอบเวลาตาม ALS หลัง shock ครั้งที่ 2","กำหนดยา/มาตรการ refractory VF และ reversible causes","รายงานสถานะ แปล ECG และ perfusion","ส่งมอบ post-ROSC care plan ให้ ICU/cardiology","ดูแลผู้ป่วยไม่รู้สึกตัวและสื่อสาร prognosis โดยไม่สรุปก่อนเวลา"],
 m32:["ระบุ 5 differential ของ secondary amenorrhoea/irregular cycles","ซัก pregnancy possibility, endocrine symptoms, tempo androgen excess และ fertility goals","ระบุ exam metabolic/endocrine และ virilization","เขียนชุดตรวจแยกสาเหตุและ cardiometabolic risk","สรุป diagnosis จาก criteria และ exclusion work-up ระบุว่าต้อง US/AMH เพิ่มหรือไม่","เลือก cycle control/endometrial protection ตามความต้องการและ contraindications","แปล metabolic risk ในแผนระยะยาว รวม lifestyle, medication และ monitoring","จัด fertility evaluation และ preconception/ovulation induction อย่างปลอดภัย"],
 m33:["รายงาน primary survey และ immediate burn/airway priorities","ซักเหตุการณ์ไฟไหม้และประเมิน toxic inhalation, airway progression และบาดเจ็บร่วม","คำนวณ %TBSA จากขอบเขตแผล บอก depth และ life threats","สั่งตรวจ smoke inhalation และสิ่งที่ airway team ต้องทำก่อนผลกลับ","แปล COHb และ lab หลัง oxygen วางแผน toxicology/airway reassessment","แสดงคำนวณ fluid 24 ชั่วโมงและอัตราที่เหลือ รวม endpoint ปรับ rate","เขียน monitored transfer orders, wound care และ limb surveillance","อธิบาย recovery, rehabilitation และ delayed complications แก่ครอบครัว"],
 m34:["เตรียมทีม/อุปกรณ์ก่อน delivery ระบุ intrapartum risk","สั่ง initial steps และเกณฑ์เริ่ม PPV ภายในระยะเหมาะสม","ระบุ initial PPV, oxygen และการประเมินประสิทธิภาพ","ประเมิน chest rise ไม่ดีและ HR ต่ำ ต้องแก้อะไรก่อน compressions","กำหนดข้อบ่งชี้ วิธีและ ratio compressions หลัง effective ventilation","ระบุ epinephrine ขนาด/route และ reversible causes เมื่อ HR ยังต่ำ","แปล cord gas และ neurological signs ในแผน NICU/post-resuscitation","สื่อสารกับบิดามารดาอย่างเข้าใจง่ายและวางแผน follow-up"],
 m35:["รายงาน primary survey และ lifesaving resuscitation ใน trauma bay","แจกแจงสาเหตุ shock และ bedside assessment หาตำแหน่งเลือดออก","สั่ง pelvic stabilization และข้อควรระวังตรวจ/เคลื่อนย้าย","เลือก imaging/เลือดขณะ resuscitation ระบุเหตุผลไม่ส่ง CT","แปล eFAST, pelvic film, lactate และ coagulation ระบุ probable source","เขียน damage-control resuscitation orders รวม monitoring และยาเมื่อมีข้อบ่งชี้","จัดลำดับ haemorrhage control กับประเมิน urethral injury","เขียน ICU plan และ complications ก่อน definitive fixation"],
 m36:["ระบุ 5 differential ไข้ ปวดท้อง เลือดออกในครรภ์ระยะแรกและภาวะช็อก","ซักการตั้งครรภ์ การแท้ง การติดเชื้อและเลือดออกโดยไม่ตัดสิน","ระบุ maternal shock exam และ pelvic examination","สั่ง investigations และ resuscitation/antibiotics พร้อมกัน","แปล organ dysfunction, perfusion, coagulation และ ultrasound ให้ diagnosis","เขียน shock/antibiotic orders สำหรับช่วงเตรียม source control","จัดลำดับ uterine source control และ peri-procedural resuscitation","สื่อสาร pregnancy loss, follow-up, fertility และ safety net อย่างเห็นอกเห็นใจ"],
 m37:["ระบุ 5 differential acute focal deficit รวม stroke mimics","ถาม last known well, baseline disability, contraindications และยาจากสามี","ระบุ focused stroke exam และ localization ก่อน imaging","เขียน time-critical stroke orders รวมการตรวจและสิ่งไม่ควรรอ","แปล NCCT/CTA/labs และรายงาน reperfusion eligibility","คำนวณ IV thrombolytic regimen สำหรับ 60 kg หนึ่งแบบ พร้อม safety measures","เขียน 24-hour stroke unit orders หลัง reperfusion","จัด secondary prevention หลัง imaging และประเมิน etiology/rehab"],
 m38:["จัด differential palpitations/weight loss และประวัติแยก endocrine/cardiac cause","ระบุ focused exam รวม eye/thyroid signs และ red flags","เขียน laboratory/ECG work-up และ baseline safety tests","แปล thyroid profile/antibodies และให้ diagnosis พร้อมเหตุผล","วางแผนการรักษาที่ผู้ป่วยเลือก symptom control และ definitive options","สอน adverse-event precautions และอาการที่ต้องหยุดยา/ตรวจด่วน","ตัดสินใจปรับยาโดยใช้ thyroid profile ระยะแรกและกำหนดตรวจซ้ำ","ให้ preconception advice, eye surveillance และแผนระยะยาว"],
 m39:["จัด differential acute breathlessness/orthopnoea และประวัติ precipitants","ระบุ haemodynamic/respiratory assessment และสิ่งแยก shock","เขียน treatment orders hypoxaemia/congestion และ investigations ด่วน","แปล ECG/CXR/echo/labs ให้ diagnosis และ precipitants","วางแผน rate/rhythm control ในผู้ป่วยคงที่ และเกณฑ์ emergency cardioversion","คำนวณ stroke risk เลือก anticoagulation และข้อควรประเมิน","จัด long-term HFrEF treatment และ monitoring ก่อนจำหน่าย","ให้ self-management advice: weight, medication, follow-up และ emergency symptoms"],
 m40:["ระบุ differential painful red eye และประวัติ contact lens, trauma, visual symptoms","ระบุขั้นตอน eye exam และสิ่งไม่ควรทำหากสงสัย globe injury","แปล VA/fluorescein ให้ diagnosis และ initial treatment/follow-up","ระบุ repeat assessment และ sight-threatening differential เมื่อแย่ลง","แปล slit lamp/VA ระบุ microbial work-up และ referral","วางแผน interim treatment กับ ophthalmology และข้อห้าม steroid เอง","แปล culture/visual response วางแผนติดตามและ escalation","สอน contact-lens hygiene, เกณฑ์กลับมาใช้เลนส์และ red flags"]
 };
 const neutral={m38:{3:"ผล thyroid profile และ investigations ที่ส่งจากคลินิกก่อนเริ่มยา ตามตาราง"},m24:{5:"ทีมกุมารเวชกำลังสรุปข้อมูลในวันที่ 5 ของไข้เพื่อเลือกการรักษา"},m23:{4:"ทีม ER ได้รับผล ECG และเลือดชุดแรกดังตาราง"},m27:{4:"ผลตรวจระหว่างประเมินและเริ่มกู้ชีพใน ER"},m28:{4:"ผลเลือดชุดแรกระหว่างกู้ชีพ"}};
 // Marking points that must fit the revised question: results already on the page are
 // interpreted, not ordered again. Same position as the point they replace, so ticks
 // already saved keep their meaning; "add" puts a new point at the end.
 const fit={
  m02:{3:{0:"CXR, ECG, CBC/chemistry as indicated; repeat ABG after treatment to follow pH and PaCO₂"}},
  m03:{3:{2:"No CT-first feature here (GCS 13 and stable, no focal deficit, papilloedema, new seizure or severe immunocompromise), so LP can go ahead; CT first or defer LP if any appears, GCS <10 or the patient becomes unstable"}},
  m06:{3:{
   0:"Read the scan: empty uterus, adnexal mass separate from the ovary and free fluid = tubal ectopic pregnancy until proven otherwise",
   1:"Further tests: quantitative β-hCG, CBC, blood group/Rh and crossmatch",
   2:"Reassess repeatedly: vital signs, pain, peritonism and free fluid; any sign of rupture means surgery",
   3:"Urgent OB-GYN review and admission, with IV access and NPO while waiting"}},
  m09:{3:{0:"NAAT for gonorrhoea/chlamydia, and HIV/syphilis testing with consent (pregnancy test and ultrasound are already done)",3:"Admit if severe illness, pregnancy, tubo-ovarian abscess, cannot take oral treatment, no response in 72 h or surgical emergency not excluded"}},
  m11:{3:{0:"Acute otitis media explains the fever; alert child with no meningeal signs on full examination",2:"Treat the otitis media: analgesia and an antibiotic (under 2 years with fever ≥39°C), checking allergy and local guideline"}},
  m14:{3:{
   0:"Bite cells and polychromasia point to oxidative haemolysis; G6PD deficiency most likely",
   1:"Look for the trigger: infection, new drugs, fava beans, mothballs",
   2:"Direct antiglobulin test: positive supports immune haemolysis, negative supports a nonimmune cause",
   3:"G6PD activity now; if normal during the attack, repeat after recovery (about 2–3 months) because young red cells can hide the deficiency",
   4:"Renal function and urinalysis for haemoglobinuria"}},
  m18:{3:{0:"Repeat the primary survey: airway with cervical spine protection",2:"Free abdominal fluid with persisting hypotension = intra-abdominal haemorrhage; large-bore access and blood products per major haemorrhage protocol",add:"Tranexamic acid 1 g IV over 10 min within 3 h of injury, then 1 g over 8 h"},
   4:{0:"Operating theatre: urgent surgical review for laparotomy and haemorrhage control",1:"No CT while unstable: it delays control of bleeding and does not change the decision"}},
  m20:{3:{0:"Mask, good ventilation and airborne precautions until infectiousness is assessed",1:"At least two good sputum samples, one from early morning, for a molecular test and AFB smear/culture"},
   4:{0:"Drug-sensitive TB: 2HRZE/4HR with weight-based doses, per the current Thai TB guideline"}}
 };
 // The third column gives normal ranges only; reading the result is the candidate's job.
 const ranges={
  m03:{4:["0–5/µL","15–45 mg/dL","40–70 mg/dL","70–140 mg/dL"]},
  m07:{4:["150,000–400,000/µL","<40 U/L"]},
  m15:{4:["3.5–5.0 g/dL","","",""]},
  m23:{4:["","","<34 ng/L",null,null]},
  m26:{4:["36–46%",null,null,null,null,null,""]},
  m27:{4:[null,null,"0.5–1.0 mg/dL",null,null,""]},
  m29:{4:["12.0–15.5 g/dL / 80–100 fL",null,"Negative","<40 / <40 U/L"],5:["",""]},
  m30:{4:["WBC 4,000–10,000; Hb 13–17","2.5–7.1 mmol/L / 0.7–1.3 mg/dL","0.5–2.0 mmol/L","","",""],5:["","7.60–7.64","≥60 mg/dL","<200 U/L","No organisms"]},
  m31:{2:[""],5:["","60–100/min","",""]},
  m32:{4:["","0.4–4.0 / 5–25","<200 ng/dL (morning, follicular)","3–10 IU/L / 30–100 pg/mL (early follicular)","10–55 ng/dL (female, LC-MS/MS)","Fasting <100, 2-hour <140 mg/dL","LDL <130, HDL >50, TG <150 mg/dL"]},
  m33:{4:["<3% (non-smoker)","7.35–7.45 / 0.5–2.0","0.7–1.3 / 3.5–5.0",""]},
  m34:{6:["pH 7.18–7.38; base deficit <8","≥45 mg/dL","7–10",""]},
  m35:{4:["","","13–17 / 150,000–400,000","0.8–1.2 / 2.0–4.0 g/L","0.5–2.0 / −2 to +2 mmol/L","1.15–1.30 mmol/L / 36.5–37.5°C"]},
  m36:{4:["WBC 4,000–10,000; Hb 12–16; platelets 150,000–400,000","0.5–1.0 mg/dL","0.5–2.0 mmol/L","0.8–1.2 / 2.0–4.0 g/L","",""]},
  m37:{4:["","","150,000–400,000 / 0.8–1.2","0.5–1.0 / 70–140 mg/dL",""]},
  m38:{3:[null,null,null,"≤1.75 IU/L","","1.5–8.0 / <40",null]},
  m39:{3:["","","<300 pg/mL","0.7–1.3 / 3.5–5.0 / 1.7–2.4","<19 ng/L",""]},
  m40:{6:["","6/6"]}
 };
 const values={m03:{4:{1:"182 mg/dL"}}};
 // Pulse pressure 18 mmHg, so "narrow" is true on this page as the marks say.
 const stem={m26:{3:s=>s.replace("BP 104/83","BP 102/84")}};
 const extra={m02:{3:"Acute hypercapnic respiratory acidosis (pH 7.28, PaCO₂ 68 mmHg)"},m15:{4:"SAAG 1.7 g/dL supports portal hypertensive ascites; PMN 80/µL is below the SBP diagnostic threshold of 250/µL"}};
 const clone=x=>JSON.parse(JSON.stringify(x));
 const numbered=(s,i)=>(i+1)+". "+s.replace(/^\d+\.\s*/,"");
 const versions={},modernIds=[];let n=45;
 for(const original of [...Object.keys(legacy),...Object.keys(modern)]){
  const id="m"+n++;revised[original]=id;
  const old=MEQ.find(x=>x.id===original);if(!old)throw Error("Unknown original "+original);
  const pages=clone(MEQ_EXAM[original]);
  if(legacy[original]){
   if(pages.length!==legacy[original].length)throw Error("Stage mismatch "+original);
   for(const [i,p] of pages.entries()){
    const [ask,scenario,results]=legacy[original][i];
    const points=p.questions.flatMap(q=>q.points),marks=p.questions.reduce((n,q)=>n+q.marks,0);
    let weights=p.questions.flatMap(q=>q.weights||q.points.map(()=>q.marks/q.points.length));
    const {add,...swap}=fit[original]?.[i]||{};for(const [k,text] of Object.entries(swap)){if(points[k]===undefined)throw Error("No point to replace "+original);points[k]=text;}
    if(add){points.push(add);weights=points.map(()=>marks/points.length);}
    if(extra[original]?.[i]){points.unshift(extra[original][i]);weights=points.map(()=>marks/points.length);}
    const why=p.questions.map(q=>q.why).filter(Boolean).join(" ");
    Object.assign(p,{minutes:[4,4,4,6,4][i],scenario:scenario||p.scenario,results:results||p.results||[],questions:[{ask:numbered(ask,i),points,weights,marks,answer:points.join("\n"),why:why||"Interpret the information available on this page using the case references and local clinical protocol."}]});
   }
  }else{
   if(pages.length!==modern[original].length)throw Error("Stage mismatch "+original);
   modernIds.push(id);
   for(const [i,p] of pages.entries()){p.questions[0].ask=numbered(modern[original][i],i);p.results??=[];if(neutral[original]?.[i])p.scenario=neutral[original][i];}
  }
  for(const [i,p] of pages.entries()){
   if(stem[original]?.[i])p.scenario=stem[original][i](p.scenario);
   if(p.results)p.results=p.results.map(r=>r[2]==="Synthetic report"?[r[0],r[1],""]:r);
   const col=ranges[original]?.[i];if(!col)continue;if(col.length!==p.results.length)throw Error("Range mismatch "+original+" page "+(i+1));
   p.results=p.results.map((r,k)=>[r[0],values[original]?.[i]?.[k]||r[1],col[k]??r[2]??""]);
  }
  const total=pages.reduce((n,p)=>n+p.questions.reduce((s,q)=>s+q.marks,0),0);
  if(total!==100||pages.some(p=>p.questions.length!==1||!p.questions[0].points.length||Math.abs((p.questions[0].weights||p.questions[0].points.map(()=>p.questions[0].marks/p.questions[0].points.length)).reduce((n,w)=>n+w,0)-p.questions[0].marks)>0.001))throw Error("Invalid revised rubric "+id);
  const c={original,title:old.title,system:old.system,refs:old.refs,pages};versions[id]=c;MEQ_EXAM[id]=pages;PilotMEQ[id]=c;
  const qs=pages.map(p=>({...p.questions[0],detail:p.scenario+(p.results.length?"\n"+p.results.map(r=>r.join(" | ")).join("\n"):"")}));
  MEQ.push(M(id,old.title,old.system,old.priority,pages[0].scenario,qs,old.summary,old.pitfall,old.refs));
 }
 return {revised,versions,ids:Object.values(revised),archived:new Set(Object.keys(revised)),modernIds};
})();
