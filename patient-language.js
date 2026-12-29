/* Local, bilingual intent resolver. All clinical results come from authored station facts.
   It deliberately never invents unknown patient findings or uses diagnosis as a history clue. */
const ClinicalLanguage = (() => {
 const I={
 time:"ตอนไหน|เมื่อไร|เมื่อไหร่|ตั้งแต่|กี่วัน|กี่เดือน|กี่ปี|กี่ชั่วโมง|กี่นาที|นานเท่า|มานาน|เป็นมานาน|ระยะเวลา|เริ่มเป็น|เริ่มขึ้น|เริ่มมี|นานแค่ไหน|นานหรือยัง|เป็นมานานหรือยัง|เป็นมานานรึยัง|เป็นมาเท่า|onset|how long|when did|since when|when (?:was|did|it)|duration|start(?:ed)?|begin|began|timeline",
 course:"ค่อย.?ๆ|ทันที|ทันใด|เฉียบพลัน|กะทันหัน|เป็นมากขึ้น|แย่ลงเรื่อย|เป็นตลอด|เป็น.?ๆ.?หาย.?ๆ|เป็นพัก|แต่ละครั้ง|ครั้งละ|บ่อยแค่ไหน|ถี่แค่ไหน|กี่ครั้ง|หายเอง|sudden|gradual|progress|constant|intermittent|come and go|how often|frequency|episodic|each episode",
 quality:"แบบไหน|อย่างไร|ยังไง|ลักษณะ|รู้สึกเหมือน|เหมือนอะไร|อธิบายอาการ|ลักษณะอาการ|describe (?:the |your )?(?:pain|symptom)|what does (?:it|the pain) feel|what kind|quality|character",
 site:"ตรงไหน|บริเวณไหน|แถวไหน|จุดไหน|ข้างไหน|เป็นที่ไหน|ตำแหน่ง|ตรงบริเวณ|ข้างเดียว|สองข้าง|where (?:is|does|do|exactly)|location|which side|site|distribution",
 radiation:"ร้าว|ลาม|กระจาย|โยง|ปวดไป|เจ็บไป|วิ่งลง|ร้าวลง|radiat|spread|travel to|go down",
 severity:"หนักแค่ไหน|มากแค่ไหน|รุนแรงแค่ไหน|ระดับความ|คะแนน|เต็มสิบ|เต็ม 10|ให้คะแนน|กี่คะแนน|scale|out of ten|out of 10|how severe|how bad|severity|intensity",
 trigger:"กระตุ้น|ทำให้(?:เป็น|ปวด|สั่น|ชาหรือ|เวียน|มากขึ้น|แย่ลง|หนักขึ้น|อาการ)|แย่ลง|มากขึ้นเมื่อ|เป็นตอน|เป็นเวลาทำ|ดีขึ้น|ทุเลา|บรรเทา|หายเมื่อ|อะไรทำให้|ขึ้นกับ|สัมพันธ์กับ|อะไรที่ทำ|worse|better|reliev|aggravat|provok|trigger|precipitat|bring(?:s)? (?:it|on)|makes? (?:it|the pain)|alleviat",
 assoc:"อาการอื่น|อาการร่วม|ร่วมด้วย|อย่างอื่นร่วม|มีอะไรอีก|มีอะไรผิดปกติอีก|นอกจาก(?:นี้|อาการ)|มีอาการอะไรอีก|anything else|other symptom|associated symptom|accompanying|along with",
 pmh:"โรคประจำตัว|โรคเดิม|โรคอะไรอยู่|มีโรคอะไร|มีโรคอะไรไหม|โรคเรื้อรัง|มีโรคไหม|ประวัติสุขภาพ|เจ็บป่วยเดิม|สุขภาพเดิม|พื้นฐานเดิม|สุขภาพก่อน|เคยป่วย|ประวัติเจ็บป่วย|ประวัติการเจ็บป่วย|โรคที่รักษา|underlying|medical condition|past medical|medical history|medical problems?|chronic disease|comorbid|pmh|pre.?existing",
 drug:"ยาประจำ|กินยาอะไร|ทานยาอะไร|รับยาอะไร|ใช้ยาอะไร|รับประทานยา|ทานยา|กินยา|ยาอะไรบ้าง|ยาที่ใช้|ยาอยู่|ยาเอง|ยาสมุนไพร|ยาเป็นประจำ|ยาที่หมอให้|ซื้อยา|medication|medicine|taking (?:any )?(?:drugs|medicine|medication)|current meds|prescription|drug history|regular medication|on any meds",
 allergy:"แพ้ยา|แพ้อาหาร|แพ้อะไร|แพ้สาร|เคยแพ้|ประวัติแพ้|allerg|adverse reaction",
 previous:"เคยเป็นแบบ|เคยชักมาก่อน|เคยเป็นมาก่อน|เคยมีอาการแบบ|เป็นครั้งแรก|ครั้งแรกหรือ|เคยเกิด|เป็นมาก่อน|ครั้งก่อน|เคยปวดแบบ|เคยมีอาการ|previous episode|ever had (?:this|similar)|have you had (?:this|it|similar symptoms) before|first time|happened before|similar before|prior episode",
 family:"ในครอบครัว|ในบ้านมีใคร|คนที่บ้าน|คนที่บ้านมีใคร|ประวัติครอบครัว|ประวัติทางบ้าน|ญาติพี่น้อง|คนในบ้าน|ทางกรรมพันธุ์|กรรมพันธุ์|พันธุกรรม|family history|runs in (?:the |your )?family|relatives|family member|parents|siblings",
 smoke:"สูบบุหรี่|บุหรี่|สูบยา|smok|tobacco|cigarette|pack.?year",
 alcohol:"ดื่มเหล้า|ดื่มสุรา|ดื่มแอลกอฮอล์|เครื่องดื่มแอลกอฮอล์|ดื่มเบียร์|สุรา|เหล้า|เบียร์|alcohol|drink(?:ing)? alcohol",
 social:"อาชีพ|ทำงานอะไร|งานที่ทำ|ประกอบอาชีพ|อยู่กับใคร|อยู่คนเดียว|คนดูแล|ที่บ้าน|ชีวิตประจำวัน|ทำกิจวัตร|ส่งผลต่อ|กระทบ|ช่วยเหลือตัวเอง|occupation|job|work|social history|live with|daily activit|function|adl|support",
 nausea:"คลื่นไส้|อ้วก|อาเจียน|พะอืดพะอม|nausea|vomit|throw up|feel sick",
 neuro:"อ่อนแรง|แรงตก|ไม่มีแรง|แขนขาอ่อนแรง|ชา|รู้สึกผิดปกติ|weakness|weak|numb|tingl|sensation|paresthes",
 speech:"พูดไม่ชัด|พูดลำบาก|พูดติดขัด|พูดเพี้ยน|กลืนลำบาก|สำลัก|slur|speech|swallow|dysphag",
 balance:"เดินเซ|เดินลำบาก|ทรงตัว|เดินไม่ตรง|โคลงเคลง|ล้ม|gait|unsteady|balance|walk|fall",
 vertigo:"เวียนหัว|เวียนศีรษะ|บ้านหมุน|หมุนรอบ|dizz|vertigo|room spinning",
 fever:"มีไข้|ตัวร้อน|ไข้ขึ้น|หนาวสั่น|อุณหภูมิ|fever|chill|temperature",
 uri:"ไอ|น้ำมูก|หอบ|เหนื่อยหายใจ|เจ็บคอ|หายใจลำบาก|cough|runny nose|breathless|sore throat|shortness of breath",
 gi:"ถ่ายเหลว|ท้องเสีย|ถ่ายผิดปกติ|การขับถ่าย|อึ|อุจจาระ|diarr|bowel|stool",
 urine:"ฉี่|เยี่ยว|ปัสสาวะ|pee|urine|urinary|void|wet diaper|micturition",
 bleeding:"เลือดออก|เลือดปน|ถ่ายดำ|ถ่ายเป็นเลือด|bleed|blood in|melena",
 diet:"ทานอะไร|กินอะไร|กินอาหาร|อาหารที่|รับประทานอาหาร|เบื่ออาหาร|กินน้อย|รับประทานได้|อาหารการกิน|ดื่มนม|กินนม|diet|eating|appetite|feeding|food|milk|breastfeed",
 pregnancy:"ตั้งครรภ์|เคยท้อง|ท้องครั้งที่|ท้องที่เท่าไหร่|ท้องที่เท่าไร|ท้องที่เท่าใด|มีลูก|ลูกกี่คน|เคยคลอด|ประวัติคลอด|แท้ง|pregnan|gravida|parity|obstetric|miscarriage|children|delivery",
 period:"ประจำเดือน|เมนส์|รอบเดือน|ปจด|วันแรกของ|menstru|period|lmp|cycle",
 contracep:"คุมกำเนิด|ป้องกันการตั้งครรภ์|ยาคุม|ถุงยาง|contracep|birth control|condom",
 dev:"พัฒนาการ|ทำอะไรได้บ้าง|คว่ำ|นั่งได้|ลุกนั่ง|เดินได้|พูดได้|เล่นได้|จับของ|หยิบของ|สบตา|ยิ้มตอบ|development|milestone|gross motor|fine motor|language|social smile",
 birth:"แรกเกิด|ประวัติคลอด|คลอดก่อนกำหนด|คลอดครบกำหนด|คลอดแบบไหน|น้ำหนักแรกเกิด|ตอนคลอด|birth|gestation|prematur|delivery",
 vaccine:"วัคซีน|ฉีดวัคซีน|สมุดชมพู|สมุดสุขภาพ|ภูมิคุ้มกัน|vaccin|immuni",
 conf:"กังวล|กลัว|เป็นห่วง|ห่วงเรื่อง|ห่วงอะไร|คิดมาก|concern|worry|worried|afraid|scared|fear",
 contact:"สัมผัส|คนป่วย|ใกล้ชิด|คนที่บ้านป่วย|คนรอบตัว|ติดเชื้อจาก|exposure|sick contact|contact with",
 surgery:"ผ่าตัด|เคยนอนโรงพยาบาล|เคยเข้าโรงพยาบาล|operation|surgery|surgical history|hospitali",
 energy:"เหนื่อยง่าย|อ่อนเพลีย|เล่นน้อย|ไม่มีแรง|activity|fatigue|tired|energy",
 vision:"ตามัว|ตาพร่า|เห็นภาพซ้อน|เห็นแสง|สายตา|vision|blurry|double vision|visual",
 lmp:"ครั้งสุดท้าย|วันแรกของประจำเดือน|ประจำเดือนครั้งล่าสุด|last menstrual|last period|lmp"
 };
 // Indices correspond exactly to the authored history groups in simdata.js.
 const H={
 o01:["time course","site radiation quality severity","trigger","nausea uri assoc","contact","pmh","family smoke alcohol social","drug allergy","previous"],
 o02:["time course","trigger quality social","site","balance neuro","trigger alcohol","family","", "pmh drug allergy"],
 o03:["time course","neuro site","speech","vertigo nausea","vision","pmh drug smoke"],
 o04:["time course","site quality severity","trigger period","nausea assoc","vision","fever neuro pregnancy","drug allergy","family"],
 o05:["time course","trigger quality","", "neuro speech balance vision","nausea assoc","", "pmh drug surgery"],
 o06:["time course","site radiation quality severity","trigger previous","fever","urine gi","nausea assoc","pmh drug allergy surgery"],
 o07:["time course","site radiation quality severity","trigger","neuro","urine gi","fever pmh","social","drug allergy"],
 o08:["site quality","time course","trigger social","neuro","radiation","pmh pregnancy drug allergy"],
 o09:["lmp period time","pregnancy previous","nausea bleeding assoc","pmh drug allergy","family","social smoke alcohol","vaccine"],
 o10:["period lmp time course","severity bleeding","energy assoc","pregnancy contracep","quality","drug family allergy"],
 o11:["birth","diet","urine gi","dev","vaccine","pmh allergy","social","conf"],
 o12:["time course","diet","energy assoc","bleeding gi","fever pmh","family","birth dev"],
 o13:["time course fever","diet urine","uri nausea gi assoc","urine","neuro","pmh vaccine previous","contact drug allergy"],
 o14:["","", "social family","conf","", "", ""],
 o15:["time course quality","fever","family previous","conf","", "drug"],
 o16:["time course uri","fever energy assoc","contact","pmh drug","social conf","smoke alcohol","previous"]
 };
 const extra={
 o01:{0:"เมื่อวาน|วันนี้|กำลังทำอะไรตอน|ทำอะไรอยู่ตอน|ก่อนเกิดอาการ|ตอนเกิดอาการ",2:"เดินขึ้น|ออกกำลัง|นั่งพัก|ขยับตัว|เปลี่ยนท่า|กดเจ็บ",3:"หายใจไม่อิ่ม|หายใจไม่ทัน|เหนื่อยหอบ|เหงื่อแตก|หน้ามืด|วูบ|หายใจติดขัด|short of breath|sweaty|faint",4:"นั่งรถนาน|นั่งเครื่องบิน|เดินทางไกล|น่องบวม|ไอมีเลือด|เลือดออกจากปาก|ฉีกขาด",5:"โรคหัวใจ|ไขมันสูง|เบาหวาน|ความดัน",6:"ที่บ้านมีใครเป็นโรคหัวใจ"},
 o02:{1:"หยิบของ|ถือของ|ถือแก้ว|งานละเอียด|พักมือ|มือวางนิ่ง|วางนิ่ง|มืออยู่นิ่ง|ตอนอยู่นิ่ง|ขณะทำ|กินข้าว|at rest|while using|holding|fine motor",3:"เดินช้าลง|ตัวแข็ง|เคลื่อนไหวช้า|หกล้ม",4:"ตื่นเต้น|ชา กาแฟ|ดื่มชา|เครียด|คาเฟอีน|กาแฟ",6:"เหงื่อออก|ร้อนง่าย|ขี้ร้อน|ผอมลง|น้ำหนักลด|หัวใจเต้นเร็ว"},
 o03:{0:"last known well|ครั้งสุดท้ายที่ปกติ|ตื่นนอน|ทำอะไรอยู่",1:"แรงมือ|แขนขาหนัก|ยกแขน|ยกขา",4:"หัวกระแทก|อุบัติเหตุ|เป็นลม|หมดสติ"},
 o04:{2:"นอนน้อย|รอบเดือน|ปวดตอนมีประจำเดือน|แพ้แสง|แพ้เสียง|อยู่ในที่มืด",5:"ปวดที่สุดในชีวิต|ตั้งแต่เกิด|ปวดแบบระเบิด|ชัก|อุบัติเหตุ|กระแทก|worst headache|thunderclap"},
 o05:{1:"พลิกตัว|นอนตะแคง|นอนลง|ลุกจากเตียง|หันหัว|ขยับหัว|turning over|rolling over",2:"หูอื้อ|ได้ยินลดลง|เสียงวิ้ง|เสียงในหู|หูตึง|ringing|hearing loss",5:"หน้ามืด|วูบ|เป็นลม|หมดสติ|ใจเต้นเร็ว|faint|blackout"},
 o06:{1:"ชายโครง|ใต้ซี่โครง|จุดที่ปวด|ไหล่|สะบัก",2:"อาหารมัน|ของทอด|กินข้าว|หลังมื้อ|fatty|after eating",4:"ตัวเหลือง|ตาเหลือง|ฉี่เข้ม|อึซีด|ปัสสาวะสี|อุจจาระสี|dark urine|pale stool"},
 o07:{0:"ก่อนเป็น|ยกของหนัก|อุบัติเหตุ",4:"กลั้นไม่ได้|กลั้นฉี่|กลั้นอุจจาระ|ขับถ่าย|ก้นชา|อวัยวะเพศชา|urinary retention|incontinence|saddle",5:"น้ำหนักลด|โรคมะเร็ง|ภูมิคุ้มกัน|สเตียรอยด์|cancer|steroid|weight loss"},
 o08:{0:"นิ้วไหน|นิ้วอะไร|ชาที่ไหน|นิ้วก้อย|นิ้วโป้ง|นิ้วชี้|นิ้วกลาง|which fingers",1:"กลางคืน|นอนหลับ|ตื่นมา|สะบัดมือ|เขย่ามือ|night|shake",3:"ของหล่น|หยิบจับ|กำมือ|เปิดขวด|grip|drop things"},
 o09:{0:"อายุครรภ์|กี่สัปดาห์|กำหนดคลอด|due date|gestational age",1:"ฝากครรภ์|ตรวจครรภ์|ท้องแรก",4:"ธาลัส|เลือดจาง|thalassemia|thalassaemia",6:"ฉีดหัดเยอรมัน|หัดเยอรมัน|เคยตรวจเลือด|คัดกรอง"},
 o10:{1:"ผ้าอนามัย|กี่แผ่น|เปลี่ยนผ้า|ลิ่มเลือด|ก้อนเลือด|soak|clots|pads|heavy",2:"หน้ามืด|จะเป็นลม|ซีด|เวียนหัว|เป็นลม",4:"เจ็บตอนมีเพศสัมพันธ์|เจ็บตอนร่วมเพศ|หลังมีเพศสัมพันธ์|ตกขาว|ปวดท้องน้อย",5:"เลือดออกง่าย|จ้ำเลือด|ช้ำง่าย|ประวัติมะเร็ง"},
 o11:{1:"นมแม่|นมผง|อาหารเสริม|เริ่มอาหาร|เลี้ยงลูกด้วยนม",2:"ผ้าอ้อม|ถ่ายวันละ|ฉี่วันละ|เปียก",6:"นอนท่า|นอนยังไง|ที่นอน|ดูแลเด็ก|ใครเลี้ยง|นอนหงาย"},
 o12:{1:"กี่กล่อง|นมวัว|กินเนื้อ|กินผัก|กินดิน|pick[y]|iron intake",2:"กินดิน|กินแปลก|เล่นซน|pica",4:"ตาเหลือง|ตัวเหลือง|ติดเชื้อบ่อย",5:"พ่อแม่เป็นโรคเลือด|ธาลัส|thalassemia"},
 o13:{1:"กินได้ไหม|ดื่มน้ำได้|กินข้าว|กินนม|นมได้|จำนวนผ้าอ้อม|ฉี่น้อย|ปัสสาวะน้อย",3:"ร้องตอนฉี่|ตอนฉี่.*ร้อง|ฉี่แสบ|กลิ่นฉี่|ฉี่เหม็น|กลิ่นปัสสาวะ|dysuria|foul smell",4:"ซึมลง|ปลุกยาก|ไม่เล่น|ชัก|ผื่น|งอแง",6:"คนป่วยที่บ้าน|ไปโรงเรียน|ศูนย์เด็ก|ยาลดไข้|พารา"},
 o14:{0:"รู้อะไรมาบ้าง|เข้าใจว่า|ทราบมาก่อน|คิดว่าผล|ทราบเรื่อง|what do you know|what have you been told|understanding",1:"พร้อมฟัง|อยากฟัง|อยากทราบผล|ต้องการทราบ|อยากให้บอก|ready to hear|how much detail|want to know",2:"พาคนมา|ญาติมาด้วย|คนที่ไว้ใจ|โทรตาม|คนมาด้วย|someone with you|bring someone",3:"ยากที่จะรับ|เข้าใจความรู้สึก|ขอโทษที่ต้องแจ้ง|เสียใจ|ข่าวนี้คง|ไม่เป็นไรที่จะ|take your time|i am sorry|must be difficult",4:"ผลเป็นมะเร็ง|ผลตรวจพบว่า|เป็นเนื้อร้าย|ยืนยันว่า|you have cancer|biopsy shows|malignant|เป็นมะเร็งจริง",5:"ขั้นตอนต่อไป|แผนต่อไป|ทางเลือก|ส่งพบ|นัดต่อ|next step|treatment plan",6:"ทวนให้ฟัง|ช่วยสรุป|เล่าให้ฟังว่าเข้าใจ|มีคำถามไหม|มีอะไรสงสัย|teach.?back|explain back|any questions"},
 o15:{0:"ชักนาน|ชักยังไง|เกร็ง|กระตุก|ตาเหลือก|ปากเขียว|กี่นาที|ครั้งเดียว",4:"ตอนชักทำอะไร|จัดท่า|จับตะแคง|เอาของใส่ปาก|ปฐมพยาบาล|first aid|recovery position",5:"กันชัก|เป็นซ้ำ|ชักซ้ำ|ลดไข้|prevent|recurrence"},
 o16:{1:"เหงื่อกลางคืน|เหงื่อออกตอนกลางคืน|ผอมลง|น้ำหนักลด|ไข้ตอนเย็น|night sweats|weight loss",2:"รู้จักคนเป็นวัณโรค|คนใกล้ชิดเป็นวัณโรค|มีคนเป็นวัณโรค|สัมผัสวัณโรค",4:"นายจ้าง|ที่ทำงาน|รายได้|กลัวตกงาน|โดนไล่ออก|employer|lose (?:my|your) job",6:"ตรวจยังไง|ตรวจอะไร|ผลตรวจ|ติดคนอื่น|แพร่เชื้อ|treatment|contagious"}
 };
 const E={
 o01:["ความดัน|วัดความดัน|vital signs|temperature|respiratory rate|pulse rate|heart rate|oxygen saturation|capillary refill|อุณหภูมิ|อัตราการหายใจ","ลักษณะทั่วไป|general appearance|cyanosis|เหงื่อ|inspection","auscultate heart|ฟังเสียงหัวใจ|heart sounds|murmur|เสียงหัวใจ","auscultate lungs|ฟังเสียงปอด|breath sounds|ตรวจระบบหายใจ","คลำชีพจร|peripheral pulses|วัดความดันสองแขน|ความดันทั้ง 2 ข้าง|ความดันทั้งสองข้าง|ความดันสองข้าง|both arms|ขาบวม|calf|edema"],
 o02:["resting tremor|วางมือบนตัก|มือพัก","ยื่นมือ|กางแขน|postural tremor|outstretched","finger.to.nose|วาดก้นหอย|เขียนชื่อ|จับแก้ว|spiral","finger tapping|ตรวจกล้ามเนื้อแข็ง|cogwheel|rapid alternating|ตรวจ rigidity|bradykinesia","เดินต่อเท้า|เดินตรง|ทรงตัว|romberg","คลำไทรอยด์|thyroid exam|วัดชีพจร"],
 o03:["พูดตาม|อ่านประโยค|speech exam","ตรวจเส้นประสาทสมอง|cranial nerve|eye movements|ดูการกลอกตา|กลอกตา|nystagmus","finger.to.nose|นิ้วแตะจมูก|แตะจมูก|นิ้วชี้จมูก","rapid alternating movements|pronation|supination|คว่ำหงายมือเร็ว|ตบมือสลับ","heel.to.shin|ลากส้นเท้าบนหน้าแข้ง","เดินต่อเท้า|เดินตรง|tandem|romberg|ทรงตัว","ตรวจแรงกล้ามเนื้อ|ตรวจ motor|sensation|deep tendon reflex|tone|ตรวจการรับความรู้สึก","vital signs|ชีพจร|อุณหภูมิ|spo2"],
 o04:["ชีพจร|อุณหภูมิ|vital signs|heart rate","neurological examination|ตรวจเส้นประสาทสมอง|cranial nerve|ตรวจแรงกล้ามเนื้อ","fundoscopy|funduscop|ophthalmoscop|ส่องจอประสาทตา|ตรวจจอประสาทตา|optic disc","คอแข็ง|neck stiffness|meningeal sign"],
 o05:["vital signs|postural blood pressure|ความดันท่านอน|ความดันท่ายืน","neurological examination|cranial nerve|ตรวจเส้นประสาทสมอง|romberg|เดินต่อเท้า","otoscop|ส่องหู|ตรวจการได้ยิน|tympanic","dix.hallpike|ดิกซ์|ฮอลไพค์|dix hallpike"],
 o06:["vital signs|อุณหภูมิ|respiratory rate|heart rate","general appearance|ดูท้อง|ดูตัวเหลือง|inspection","auscultat|ฟังเสียงลำไส้|bowel sounds","คลำท้อง|palpation|tenderness|กดเจ็บ","murphy|เมอร์ฟี|เมอร์ฟี่","percussion|rebound|เคาะท้อง|periton"],
 o07:["inspection|ดูท่าเดิน|ตรวจการเดิน|antalgic","range of motion|lumbar flexion|ก้มตัว|งอตัว","straight leg raise|slr|ยกขาตรง|ลาซีก","motor power|myotome|ตรวจแรงกล้ามเนื้อ","sensation|dermatome|ตรวจความรู้สึก","deep tendon reflex|ankle jerk|knee jerk|รีเฟล็กซ์"],
 o08:["thenar|กล้ามเนื้อนูนฝ่ามือ|ตรวจกล้ามเนื้อลีบ|inspection","ตรวจรับความรู้สึก|median nerve sensation|sensory","motor power|thumb opposition|จับนิ้วโป้ง|แรงนิ้วโป้ง","phalen|เฟเลน|งอข้อมือ","tinel|ทิเนล|เคาะข้อมือ","ตรวจคอ|neck examination|spurling"],
 o09:["vital signs|ชีพจร|measure height|ชั่งน้ำหนัก","general appearance|conjunctiva|ตรวจซีด","fundal height|uterine size|คลำหน้าท้อง"],
 o10:["vital signs|heart rate|อัตราการหายใจ","conjunctival pallor|ดูซีด|ตรวจซีด","คลำหน้าท้อง|abdominal examination","pelvic exam|bimanual|speculum|ตรวจภายใน"],
 o11:["growth chart|measure length|วัดรอบศีรษะ|ชั่งน้ำหนัก","general appearance|ตรวจร่างกาย","developmental assessment|ตรวจพัฒนาการ"],
 o12:["vital signs|heart rate","conjunctiva|ตรวจซีด|ตรวจตา","hepatosplenomegaly|คลำตับ|คลำม้าม|คลำท้อง","growth chart|ชั่งน้ำหนัก"],
 o13:["vital signs|อุณหภูมิ|capillary|heart rate","general appearance|ประเมินขาดน้ำ|ดู hydration","otoscop|ส่องหู|ตรวจคอ|ตรวจคอหอย","auscultate|ฟังเสียงปอด","คลำท้อง|กดท้อง|เคาะไต|cva tenderness","ตรวจผื่น|ตรวจคอแข็ง|meningeal"],
 o14:[],o15:["neurological examination|ตรวจร่างกาย|vital signs|cranial nerve"],o16:["vital signs|อุณหภูมิ|heart rate","general appearance|ชั่งน้ำหนัก","auscultate|ฟังเสียงปอด|breath sounds"]
 };
 const T={
 o01:["ecg|ekg|electrocardiogram|คลื่นไฟฟ้าหัวใจ","troponin|cardiac enzymes|เอนไซม์หัวใจ","chest xray|chest x-ray|chest film|เอ็กซเรย์ปอด|เอกซเรย์ทรวงอก"],
 o02:["thyroid function|tft|tsh|ไทรอยด์"],o03:["ct brain|mri brain|ct head|neuroimaging|เอกซเรย์คอมพิวเตอร์สมอง"],o04:["ct brain|mri brain|neuroimaging|สแกนสมอง"],o05:[],
 o06:["complete blood count|เม็ดเลือดขาว|ตรวจความสมบูรณ์ของเลือด","liver function|liver enzymes|ตรวจการทำงานของตับ","ultrasound abdomen|อัลตราซาวด์|อัลตราซาวนด์|u/s|อัลตราซาว"],
 o07:[],o08:["nerve conduction|electromyography|emg|ncs|ตรวจไฟฟ้าเส้นประสาท"],
 o09:["obstetric ultrasound|อัลตราซาวด์|อัลตราซาวนด์|u/s","antenatal labs|anc labs|hbsag|vdrl|blood group|ตรวจเลือดฝากครรภ์"],
 o10:["pregnancy test|beta hcg|urine pregnancy|ตรวจการตั้งครรภ์","complete blood count|haemoglobin|hemoglobin|ตรวจความสมบูรณ์ของเลือด","transvaginal ultrasound|tvus|อัลตราซาวด์|อัลตราซาวนด์|u/s"],
 o11:[],o12:["complete blood count|hemoglobin|haemoglobin|complete blood picture","iron studies|serum ferritin|เฟอร์ริติน","peripheral blood smear|peripheral smear|สเมียร์เลือด"],
 o13:["urinalysis|urine culture|ua|ตรวจปัสสาวะ|เพาะเชื้อปัสสาวะ","complete blood count|inflammatory markers|blood count|ตรวจเลือด"],
 o14:["histopathology|pathology report|biopsy result|ผลชิ้นเนื้อ"],o15:[],o16:["chest xray|chest x-ray|เอกซเรย์ปอด","sputum smear|afb|xpert|gene xpert|naat|ตรวจเสมหะ|เพาะเชื้อเสมหะ"]
 };
 const ages={o01:"55 ปี",o02:"49 ปี",o03:"57 ปี",o04:"21 ปี",o05:"53 ปี",o06:"42 ปี",o07:"40 ปี",o08:"46 ปี",o09:"25 ปี",o10:"38 ปี",o11:"6 เดือน",o12:"2 ปี",o13:"18 เดือน",o15:"22 เดือน",o16:"36 ปี"};
 const associated={o01:[3],o02:[3,6],o03:[2,3],o04:[3],o05:[4],o06:[3,5],o07:[3],o08:[3],o09:[2],o10:[2],o11:[7],o12:[2],o13:[2],o15:[1],o16:[1]};
 const isMother=id=>["o11","o12","o13","o15","o17"].includes(id);
 const female=id=>["o02","o04","o06","o08","o09","o10","o11","o12","o13","o14","o15","o17"].includes(id);
 const polite=id=>female(id)?"ค่ะ":"ครับ";
 const normalize=t=>String(t||"").normalize("NFC").toLowerCase().replace(/[\u200b\u200c\u200d\ufeff]/g,"").replace(/\s+/g," ").trim();
 const weak=new Set(["เคย","โรค","ยา","ปวด","เจ็บ","เกิด","ดู","ตรวจ","เวลา","ประวัติ","ท้อง","เลือด","ขา","แขน","มือ","ชื่อ","pain","symptom","head","anti","blood","test","question","understand","work","drug","medic","prior"]);
 function termHit(t,p){
   // Short Latin abbreviations must match whole tokens, not arbitrary parts of words.
   if(/^[a-z0-9]{1,4}$/.test(p))return new RegExp("(^|[^a-z0-9])"+p+"(?=$|[^a-z0-9])","i").test(t);
   try{return new RegExp(p,"i").test(t)}catch{return false}
 }
 function splitTerms(p){
   const out=[];let start=0,depth=0,bracket=false,escape=false;
   for(let i=0;i<p.length;i++){const ch=p[i];if(escape){escape=false;continue}if(ch==="\\"){escape=true;continue}
     if(ch==="[")bracket=true;else if(ch==="]")bracket=false;
     else if(!bracket){if(ch==="(")depth++;else if(ch===")")depth--;else if(ch==="|"&&depth===0){out.push(p.slice(start,i));start=i+1}}
   }out.push(p.slice(start));return out;
 }
 const any=(t,p)=>!!p&&splitTerms(p).some(x=>x&&termHit(t,x));
 function intent(t,name){return any(t,I[name])}
 function scores(id,t,role){
  const a=actors[id],groups=role==="history"?a.history:role==="exam"?a.exam:a.tests;
  return groups.map((g,i)=>{
   const raw=splitTerms(g.k).filter(p=>termHit(t,p));
   const direct=raw.filter(p=>!weak.has(p));
   const phrase=role==="history"?extra[id]?.[i]:role==="exam"?E[id]?.[i]:T[id]?.[i];
   const named=role==="history"?(H[id]?.[i]||"").split(" ").filter(x=>x&&intent(t,x)):[];
   let score=any(t,phrase)?17:0;
   score+=named.length?11+Math.min(6,(named.length-1)*3):0;
   score+=direct.length?Math.min(9,5+2*(direct.length-1)):0;
   // Generic terms alone do not resolve a clinical question.
   if(score&&raw.length>direct.length)score+=1;
   return {i,score,g,named,raw};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.i-b.i)
 }
 const response=(text,mode="patient",matched=[],unavailable=false)=>({text,mode,matched,unavailable});
 const explicitTest=t=>/(?:ขอ(?:ดู|ทราบ)?ผล|ขอส่ง|ส่งตรวจ|สั่งตรวจ|ส่งทำ|ขอทำ|order|request|investigat|obtain|lab result|result of|perform (?:an? )?(?:ecg|ekg|ct|mri|ultrasound|blood test))/i.test(t);
 const explicitExam=t=>/(?:ขอตรวจ|ขออนุญาตตรวจ|ตรวจร่างกาย|ขอฟัง|ขอคลำ|ขอวัด|ขอทดสอบ|ฟังเสียง|คลำท้อง|คลำชีพจร|วัดความดัน|วัดชีพจร|ตรวจหา|ตรวจประเมิน|ตรวจแรง|ตรวจระบบ|i (?:would |will |want to )?(?:examine|assess|inspect|palpate|auscultate|measure|test)|perform|on examination|physical exam)/i.test(t);
 const historyQuestion=t=>/(?:เคย|ประวัติ|ครั้งก่อน|ก่อนหน้า|did you|have you|has (?:he|she|your)|previous|เคยตรวจ|ที่ผ่าน)/i.test(t);
 function examAnswer(id,t,role){
  const a=actors[id],group=role==="exam"?a.exam:a.tests,rank=scores(id,t,role);
  if(!group.length)return response(role==="exam"?"Examiner: No physical findings are supplied for this station.":"Examiner: No investigation results are supplied for this station.",role,[],true);
  const all=role==="exam"&&(/^(?:ตรวจร่างกาย(?:ทั้งหมด|ทั่วไป|ครบทุกระบบ)?|physical exam(?:ination)?|general physical examination)$/.test(t.replace(/[?.!？]/g,"").trim()));
  const chosen=all?rank.filter(x=>x.score>=5):rank.filter(x=>x.score>=Math.max(5,rank[0]?.score-5||5));
  if(chosen.length)return response(chosen.map(x=>x.g.t).join("\n"),role,chosen.map(x=>x.i));
  return response(role==="exam"?"Examiner: No additional finding is available for that examination. Continue the station.":"Examiner: No result is available for that investigation. You may state that you would request it and continue.",role,[],true);
 }
 function resolve(c,input,role="patient",context={}){
   const id=c.id,a=actors[id],t=normalize(input),p=polite(id);
   if(!a)return response("No patient entry is available.","patient",[],true);
   if(role==="patient"&&!historyQuestion(t)){
     const ts=scores(id,t,"test"),es=scores(id,t,"exam");
     if((explicitTest(t)||/^ขอ(?:ทำ|ดู)?/.test(t))&&ts.length&&(!es.length||ts[0].score>=es[0].score))return examAnswer(id,t,"test");
     if((explicitExam(t)||/^ตรวจ\s*[a-z]/.test(t))&&es.length)return examAnswer(id,t,"exam");
     if(explicitTest(t)&&!es.length)return examAnswer(id,t,"test");
     if(explicitExam(t)&&!ts.length)return examAnswer(id,t,"exam");
   }
   if(role==="exam"||role==="test")return examAnswer(id,t,role);
   // Recognise candidate counselling without giving away the answer before disclosure.
   if(role==="report"){
     if(/เข้าใจไหม|เข้าใจหรือไม่|ทวน|ช่วยสรุป|มีคำถาม|สงสัยไหม|any question|teach.?back|understand/.test(t)){
       return response(id==="o14"?a.history[6].t:"เข้าใจมากขึ้นแล้ว"+p+" ขอบคุณที่อธิบายให้ฟัง"+p,"report");
     }
     if(/ขอบคุณ|thank|ลาก่อน|สวัสดี/.test(t))return response("ขอบคุณคุณหมอมาก"+p,"report");
     if(id==="o14"&&any(t,extra.o14[4])&&!context.disclosed){context.disclosed=true;context.reportConcern=true;return response(a.history[4].t,"report",[4]);}
     if(!context.reportConcern){context.reportConcern=true;return response(a.concern,"report")}
     if(/รักษา|นัด|follow.up|treat|plan|แผน|แนะนำ/.test(t))return response("เข้าใจแล้ว"+p+" แล้วต้องทำอะไรต่อจากนี้บ้างคะ/ครับ?".replace("คะ/ครับ",female(id)?"คะ":"ครับ"),"report");
     return response("เข้าใจมากขึ้นแล้ว"+p+" ขอบคุณคุณหมอ"+p,"report");
   }
   if(/อายุเท่า|อายุกี่|กี่ขวบ|อายุของ|how old|your age|patient age|child.s age/.test(t)){
     if(ages[id])return response((isMother(id)?"น้องอายุ ":"อายุ ")+ages[id]+p);
   }
   const open=/เป็นอะไรมา|มาด้วยอะไร|มาด้วยเรื่องอะไร|มาวันนี้ด้วยอะไร|วันนี้มาเรื่องอะไร|วันนี้มาทำอะไร|มาหาหมอทำไม|มาโรงพยาบาลทำไม|มาหาหมอเพราะอะไร|มาหาหมอ(?:ด้วย|เรื่อง|เพราะ)?อะไร|วันนี้(?:มา)?(?:มี)?(?:อาการ|ปัญหา)อะไร|อาการ(?:เป็น)?อย่างไรบ้าง|วันนี้เป็นยังไง|มีอะไรให้ช่วย|ไหนลองเล่า|เล่า(?:เรื่อง|อาการ|ให้ฟัง)|chief complaint|what brings|what happened|what.s wrong|how can i help|what can i do for you|what is the problem|tell me about (?:your|the) (?:symptoms|problem)/.test(t);
   let rank=scores(id,t,"history");
   // Prevent a patient asked for their understanding from accidentally receiving a disclosure.
   if(id==="o14"&&!context.disclosed){
     const disclosure=any(t,extra.o14[4])&&!/\?|ไหม|หรือเปล่า|หรือไม่|ใช่ไหม|do you know|what do you think/.test(t);
     if(disclosure){context.disclosed=true;context.reportConcern=true;return response(a.history[4].t,"patient",[4]);}
     rank=rank.filter(x=>x.i!==4&&x.i!==6);
   }
   if(intent(t,"assoc")&&associated[id]){
     const ids=associated[id];context.last=ids;
     return response(ids.map(i=>a.history[i].t).join(" "), "patient",ids);
   }
   // Greetings/identity must not be interpreted as medication name or illness.
   const name=/ชื่ออะไร|ชื่อคุณ|ขอทราบชื่อ|ชื่อผู้ป่วย|what.s your name|what is your name|your name|ชื่อ.*นามสกุล/.test(t);
   if(name&&!rank.some(x=>x.score>=14))return response((isMother(id)?"เป็นคุณแม่ของ"+a.name.replace(/^คุณแม่ของ/,""):"ชื่อ"+a.name.replace(/^คุณ/,""))+p);
   if(open && !/ต่อ|ร่วม|อย่างอื่น|เพิ่ม/.test(t))return response(a.opening);
   if(/^(?:สวัสดี|hello|hi|good morning|good afternoon|good evening)(?:ค่ะ|ครับ|คะ|หมอ|คุณหมอ|นะคะ|\s|[.!])*$/i.test(t)||(/ขออนุญาตซัก|ขออนุญาตถาม|ขอซักประวัติ|ขอถามประวัติ|may i ask|can i ask you some questions/.test(t)&&!rank.some(x=>x.score>=11)))return response("สวัสดี"+p+" ได้เลย"+p);
   // Generic diagnosis prompts are not the history of a specific condition.
   if(/คิดว่าเป็นโรคอะไร|คุณคิดว่าเป็นอะไร|เกิดจากอะไร|วินิจฉัยว่า|what do you think (?:it is|is wrong)|diagnosis/.test(t)&&id!=="o14"&&!rank.some(x=>x.score>=14))return response("ยังไม่ทราบเหมือนกัน"+p+" อยากให้คุณหมอช่วยดูให้"+p);
   if(/ขอบคุณ|thank you|thanks/.test(t)&&!rank.some(x=>x.score>=11))return response("ขอบคุณคุณหมอ"+p);
   if(intent(t,"conf")&&id!=="o11"&&id!=="o14"&&id!=="o15"&&id!=="o16"&&!rank.some(x=>x.score>=11))return response(a.concern);
   if(rank.length){
     // Pick specific intents over incidental symptom words. Compound queries can hit multiple groups.
     const multi=/และ|หรือ|กับ|รวมถึง|ด้วยไหม|,|;|\band\b|\bor\b/i.test(t);
     // Family history is a distinct intent, not a question about the patient's own illness.
     if(intent(t,"family") && !/(?:และ|,|;|\band\b)/i.test(t)){
        const fam=rank.find(x=>x.named.includes("family"));if(fam){context.last=[fam.i];return response(fam.g.t,"patient",[fam.i]);}
     }
     const top=rank[0].score;
     const chosen=rank.filter((x,i)=>i===0||(multi&&i<3&&x.score>=Math.max(10,top-8))||(top<=9&&i<3&&x.score>=top&&x.raw.length>=2));
     context.last=chosen.map(x=>x.i);return response(chosen.sort((a,b)=>a.i-b.i).map(x=>x.g.t).join("\n"),"patient",context.last);
   }
   if(/^(?:แล้ว(?:ยังไง|อย่างไร|ล่ะ|ละ)?|ยังไงต่อ|ต่อจากนั้น|แล้วต่อมา|แล้วเป็นยังไงต่อ|เล่าเพิ่ม|ขอรายละเอียดเพิ่ม|อีกไหม|any more|tell me more|and then|what else|can you elaborate)[?!.ค่ะครับคะ\s]*$/i.test(t)){
      const prior=context.last||[];
      if(prior.length){const i=prior[prior.length-1];return response("เท่าที่จำได้ก็ประมาณนี้"+p+"", "patient", [i]);}
      return response(a.opening);
   }
   // Natural non-informative responses, explicitly excluded from clinical scoring.
   const unknown=/จำ|ระลึก|remember|recall|exact|กี่ครั้ง|เท่าไร|เท่าไหร่|how many|how much|which|อะไร/.test(t);
   return response(unknown?"จำรายละเอียดนั้นไม่ได้แน่ชัด"+p:"เรื่องนั้นไม่แน่ใจ"+p+" ไม่ได้สังเกตเป็นพิเศษ"+p,"patient",[],true);
 }
 return {resolve,normalize,scores};
})();

