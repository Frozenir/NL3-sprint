/* Stand-alone guided OSCE study cases, authored from topic gaps, not past exam
   text. All clinical vignettes and findings are fictional. No patient AI. */
const GuidedExpansion=(()=>{
 const p=(answer,why,critical=false,marks=1)=>({answer,why,critical,marks});
 const q=(stage,question,context,hint,points,trap,alternative="")=>({stage,question,context,hint,points,trap,alternative});
 const r=(question,answer,why)=>({question,answer,why});
 const topics=[
 {
 id:"gs-copd",title:"COPD exacerbation",system:"Medicine",priority:"Emergency",
 stem:"ชายไทยอายุ 69 ปี มี COPD มารพ.ด้วยเหนื่อยมากขึ้น 2 วัน ไอมีเสมหะเปลี่ยนสี ใช้ยาพ่นฉุกเฉินบ่อยขึ้น เจ้าหน้าที่แจ้งว่าพูดได้เป็นวลี",
 task:"ประเมินอาการหอบ สั่งการตรวจที่จำเป็น แปลผล และเสนอ initial management ต่ออาจารย์",
 key:["Distinguish acute worsening from baseline COPD; actively consider pneumonia, heart failure, pneumothorax and PE.","Assess gas exchange and work of breathing early; a normal-looking saturation on supplemental oxygen does not exclude CO₂ retention.","Controlled oxygen, inhaled short-acting bronchodilators, systemic steroids and selected antibiotics are initial measures; reassess for NIV or escalation."],
 refs:[["GOLD 2027 report","https://goldcopd.org/wp-content/uploads/2026/11/GOLD-Report-2027-FINAL-v1.1-20Nov2026_WMV.pdf"],["GOLD 2026 report","https://goldcopd.org/wp-content/uploads/2025/12/GOLD-REPORT-2026-v1.3-8Dec2025_WMV.pdf"]],
 stages:[
 q("Focused history","ซักประวัติ 4 กลุ่มที่เปลี่ยนการดูแลผู้ป่วยรายนี้","ยังไม่มีผลตรวจอื่น","Ask what changed from baseline, possible causes, and previous severity.",[
 p("ถาม baseline และระยะเวลา/ความรุนแรงของอาการเหนื่อย รวมการใช้ยาพ่นเพิ่ม","Establish deterioration and baseline functional reserve."),
 p("ถามปริมาณเสมหะและสี/ความข้น รวมไข้และอาการติดเชื้อ","Purulence and symptom change help assess infection and antibiotic indication."),
 p("ถามเจ็บหน้าอกแบบ pleuritic, ขาบวม, orthopnea หรืออาการที่ชี้ alternative diagnosis","Not every episode of dyspnea in known COPD is an exacerbation."),
 p("ถาม prior admission/NIV/intubation, ยาพ่นที่ใช้ การสูบบุหรี่ และยาหรือออกซิเจนที่บ้าน","Risk of severe recurrence and treatment gaps.")],"A generic respiratory review alone misses severity and competing diagnoses."),
 q("Examination","Specify four examination priorities and how they determine severity.","BP 146/86, HR 116/min, RR 30/min, SpO₂ 84% room air, T 37.8°C. Alert but speaking in phrases.","Airway, effort, oxygenation, alternative causes.",[
 p("ABCDE, call senior/ED team, monitor vitals and mental status immediately","This degree of hypoxemia and tachypnea needs treatment while evaluating.",true),
 p("Assess respiratory effort: accessory muscles, fatigue, ability to speak, cyanosis","Detect impending respiratory failure."),
 p("Auscultate bilateral breath sounds, wheeze, air entry and unilateral reduction or focal crackles","Helps differentiate obstruction, pneumothorax and pneumonia."),
 p("Assess perfusion plus JVP, edema and focal DVT signs as appropriate","Look for circulatory compromise or cardiac/embolic alternative.")],"Do not delay oxygen to finish the history; diminished wheeze does not necessarily mean improvement."),
 q("Investigation interpretation","Interpret these results and state the escalation needed.","After controlled oxygen: pH 7.28, PaCO₂ 68 mmHg, HCO₃⁻ 31 mmol/L, PaO₂ 61 mmHg; CXR hyperinflation without focal consolidation; ECG sinus tachycardia.","Interpret pH before CO₂; distinguish acute from chronic compensation.",[
 p("Respiratory acidosis: elevated PaCO₂ with low pH","High carbon dioxide is the primary acidifying process."),
 p("Raised bicarbonate suggests pre-existing compensation; compatible with acute-on-chronic hypercapnic respiratory failure","Do not call this fully compensated because pH remains acidemic."),
 p("Maintain controlled oxygen target SpO₂ 88–92% while reassessing gases","Treat hypoxemia without uncontrolled oxygen administration.",true),
 p("Urgent senior review for NIV after initial therapy; monitor closely, consider intubation if NIV fails or contraindications exist","Acidemic hypercapnia in a suitable patient is an indication to consider NIV urgently.",true)],"Do not label it as type 1 respiratory failure or give high-flow uncontrolled oxygen solely to normalize saturation."),
 q("Immediate management","Give an actionable initial treatment plan besides NIV.","Inhaler use is irregular, sputum volume and purulence increased. No known drug allergy.","Use inhaled drugs, short steroid course, selective antibiotics.",[
 p("Inhaled SABA such as salbutamol plus SAMA such as ipratropium via suitable delivery; repeat according to response","Rapid bronchodilation reduces airflow limitation."),
 p("Systemic glucocorticoid, e.g. prednisone-equivalent 40 mg PO daily for 5 days if able","Short systemic course can hasten recovery; choose route by clinical condition."),
 p("Antibiotic indicated here by purulence and increased sputum/dyspnea; choose per local Thai antibiogram, allergies and severity","Avoid prescribing antibiotics to all exacerbations."),
 p("Serial RR, mentation, SpO₂, ABG and response; treat identified trigger, admit for respiratory failure","Escalation depends on trajectory, not one ABG.",true)],"Saying only 'nebulizer and observe' omits steroids, indication for antibiotics and respiratory failure monitoring."),
 q("Counselling & disposition","Explain the condition and give a discharge-prevention plan in Thai (after stabilization).","Patient asks: จะกลับไปใช้ชีวิตเหมือนเดิมได้ไหมครับ","Describe inhaler plan, prevention, follow-up and return warning signs.",[
 p("ตอนนี้โรคปอดอุดกั้นกำเริบ ทำให้หายใจลำบากและคาร์บอนไดออกไซด์คั่ง ต้องเฝ้าดูการหายใจก่อน","Explain why admission is needed without promising recovery."),
 p("ทบทวนยาพ่นประจำและยาพ่นฉุกเฉิน ให้ผู้ป่วยสาธิตการใช้ยา ตรวจ adherence","Technique is a modifiable cause of exacerbation."),
 p("แนะนำเลิกบุหรี่ วัคซีนตามข้อบ่งชี้ และ pulmonary rehabilitation หลังอาการคงที่","Reduce recurrence and functional loss."),
 p("นัดติดตามหลังจำหน่ายและรีบกลับหากหอบมากขึ้น พูดไม่ไหว ซึมหรือเขียว","Specific emergency return instructions.",true)],"Do not discharge while acidemia or respiratory distress persists.")
 ],
 rapid:[r("Target oxygen saturation in acute COPD with risk of hypercapnia?","88–92% pending blood gases, with controlled oxygen.","Avoid both hypoxemia and excess oxygen."),r("When is NIV particularly relevant?","Persistent acute hypercapnic respiratory acidosis after initial treatment, if suitable and monitored.","NIV supports ventilation; reassess failure promptly."),r("What sputum feature helps guide antibiotics?","New purulence, interpreted with increased volume/dyspnea, previous cultures and severity.","Antibiotics are not indicated for every exacerbation.")]
 },
 {
 id:"gs-croup",title:"Croup",system:"Paediatrics",priority:"Emergency",
 stem:"เด็กชายอายุ 2 ปี น้ำหนัก 12 กก. ไอเสียงก้อง มีเสียงดังเวลาเข้า หายใจลำบากตอนกลางคืน มา ER กับมารดา",
 task:"ประเมิน upper airway obstruction โดยไม่ทำให้เด็ก agitated เลือกการรักษาตาม severity และให้คำแนะนำผู้ปกครอง",
 key:["Typical croup: barking cough, hoarse voice and inspiratory stridor after viral symptoms; clinical diagnosis.","Distinguish moderate/severe obstruction using stridor at rest, retractions, air entry and behavior; hypoxia is a late sign.","Keep the child calm; severe disease needs nebulized adrenaline, dexamethasone, senior support and observation."],
 refs:[["RCH Croup clinical guideline","https://www.rch.org.au/clinicalguide/guideline_index/Croup_Laryngotracheobronchitis/"]],
 stages:[
 q("Focused history","ซักประวัติจากมารดาเพื่อประเมิน croup และภาวะที่ต้องรีบจัดการ","มารดาบอกว่าไอเหมือนแมวน้ำตั้งแต่เมื่อคืน","Clarify stridor at rest, choking, drooling and distress.",[
 p("ถาม onset, URI symptoms, barking cough, hoarseness และเสียงตอนหายใจเข้า","Characteristic viral upper-airway findings."),
 p("ถาม stridor ขณะพัก/นอน, หน้าอกบุ๋ม, ซึม, เขียว หรือกินไม่ได้","Severity and impending respiratory failure.",true),
 p("ถาม sudden choking/foreign body, severe fever, drooling, กลืนไม่ได้หรือท่านั่งผิดปกติ","Identify alternative airway emergencies.",true),
 p("ถามประวัติ croup/airway abnormality, prematurity, โรคประจำตัวและการรักษาที่ได้รับ","Risk modifiers and prior response.")],"Do not assume every stridor is viral croup."),
 q("Focused examination","Assess severity and describe how you would examine safely.","Child sitting on mother's lap, alert but anxious, continuous stridor at rest, marked sternal/intercostal recession, reduced air entry, RR 42/min, SpO₂ 93% RA, T 38.0°C.","Observe before touching; behavior and effort are key.",[
 p("Keep child upright with caregiver, minimize distress; assess ABC and call senior help","Agitation can worsen obstruction.",true),
 p("Observe stridor at rest, marked recession and air entry","These are severe upper-airway findings."),
 p("Assess alertness/fatigue, color, oxygen saturation if tolerated and signs of drooling","Hypoxia/fatigue can indicate impending obstruction."),
 p("Classify as severe croup and consider bacterial tracheitis, epiglottitis or foreign body if atypical","Severity is clinical; no forced throat exam.")],"Do not forcibly examine the pharynx or separate an obstructed child from caregiver."),
 q("Investigation reasoning","Would you order CXR, neck X-ray, CBC or viral swab in this typical acute presentation? Explain.","Barking cough, rhinorrhea, hoarse voice, no drooling/choking; examination as above.","Does a typical clinical diagnosis require tests?",[
 p("Clinical diagnosis of croup based on compatible history and airway findings","Tests are not routinely needed."),
 p("No routine neck/chest X-ray, CBC or viral swab at this stage","Unnecessary handling can worsen distress.",true),
 p("Investigate alternative diagnosis only if atypical course or findings when airway safe","Imaging must not delay acute treatment."),
 p("Repeated bedside assessment after treatment: stridor, retractions, air entry, alertness and SpO₂","Response determines observation/escalation.")],"Do not send a distressed child away for routine imaging."),
 q("Immediate treatment","Give treatment for severe croup. Calculate dexamethasone for 12 kg using the RCH severe-dose regimen.","Marked recession and stridor at rest persist. Weight 12 kg.","Dexamethasone 0.6 mg/kg, nebulized adrenaline and airway support.",[
 p("Dexamethasone 0.6 mg/kg × 12 kg = 7.2 mg once (PO/IM/IV as clinically appropriate); max 12 mg per cited protocol","Correct dose and route; protocols vary."),
 p("Give nebulized adrenaline promptly per pediatric emergency protocol (for dose selection check the institutional pathway; RCH specifies 5 mL 1 mg/mL [1:1000] nebulized in its life-threatening pathway)","Temporarily improves upper-airway edema; not an IV bolus.",true),
 p("Provide oxygen as tolerated if needed, senior pediatric/airway team review; prepare expert airway support if deterioration","Severe obstruction can deteriorate rapidly.",true),
 p("Monitor response and recurrence; observe for at least 3 hours after nebulized adrenaline per RCH guideline","Effect may wane; longer observation if access or recurrence risk.")],"Never give the nebulized adrenaline dose intravenously. Don't discharge immediately after improvement."),
 q("Counselling","Explain to mother in Thai how to manage after discharge and when to return.","After observation, child has no stridor at rest, minimal work of breathing, drinking, normal saturation on room air; senior agrees discharge.","Explain disease, calm child, fluids and return warnings.",[
 p("เป็นการอักเสบบริเวณกล่องเสียงและหลอดลม ส่วนใหญ่เกิดจากไวรัส ทำให้ไอเสียงก้อง","Simple explanation and reassurance only if stable."),
 p("ให้อยู่ในท่าที่สบาย ไม่บังคับนอนหรือทำให้ร้องมาก จิบน้ำบ่อย ๆ เมื่อหายใจได้ดี","Maintain comfort and hydration."),
 p("ไม่จำเป็นต้องใช้ยาปฏิชีวนะใน croup ที่ไม่ซับซ้อน และให้ยาตามที่แพทย์สั่ง","Avoid routine antibiotics."),
 p("รีบกลับถ้ามีเสียงหายใจดังขณะพัก หน้าอกบุ๋ม ซึม เขียว กลืนไม่ได้หรือดื่มไม่ได้","Concrete danger signs.",true)],"Do not promise symptoms cannot recur tonight.")
 ],
 rapid:[r("What makes croup severe here?","Resting stridor with marked work of breathing and reduced air entry.","Behavior, oxygenation and fatigue refine severity."),r("Typical croup investigation?","Clinical diagnosis; no routine radiograph or blood/viral test.","Avoid agitation and treatment delay."),r("Minimum observation after nebulized adrenaline per RCH?","Three hours, longer if recurrent symptoms or limited access.","Discharge only if no resting stridor and clinically suitable.")]
 },
 {
 id:"gs-dengue",title:"Dengue with warning signs",system:"Medicine",priority:"Emergency",
 stem:"หญิงไทยอายุ 19 ปี ไข้สูงมา 4 วัน วันนี้ไข้เริ่มลงแต่ปวดท้องและคลื่นไส้มากขึ้น อยู่ในชุมชนที่มีผู้ป่วยไข้เลือดออก",
 task:"ซัก warning signs ประเมิน perfusion แปล trend CBC และวางแผนดูแลอย่างปลอดภัย",
 key:["The critical phase may begin as fever falls; clinical condition and perfusion are more useful than fever alone.","Warning signs include severe abdominal pain, persistent vomiting, mucosal bleeding, fluid accumulation, altered behavior, hepatomegaly and rising hematocrit.","Dengue with warning signs requires inpatient monitoring, tailored isotonic fluid therapy, reassessment and avoiding unnecessary platelets/NSAIDs."],
 refs:[["Thai DMS dengue CPG 2566","https://cpg.dms.go.th/storage/media/xOBzcL8u8AIKmgi5erp6w5CVBA8da5vVVOYYLZV5.pdf"],["CDC clinical care of dengue","https://www.cdc.gov/dengue/hcp/clinical-care/"],["CDC clinical signs of dengue","https://www.cdc.gov/dengue/hcp/clinical-signs/index.html"]],
 stages:[
 q("Focused history","Ask history that determines likely dengue and risk of progression.","Fever started four days ago; decreased today.","Disease timing, warning signs, intake/urine, exposure/medications.",[
 p("ถามไข้กี่วัน จุดที่ไข้ลง อาการปวดเมื่อย/ปวดกระบอกตา ผื่น และ exposure ในพื้นที่","Establish phase and compatible symptoms."),
 p("ถาม abdominal pain, persistent vomiting, กิน/ดื่มไม่ได้","Warning signs and hydration.",true),
 p("ถามเลือดออกตามไรฟัน จมูก ถ่ายดำ อาเจียนเลือด ประจำเดือนมาก ซึมหรือกระสับกระส่าย","Detect bleeding or progression.",true),
 p("ถามปัสสาวะครั้งล่าสุด/ปริมาณ, NSAIDs/aspirin, โรคประจำตัวและการตั้งครรภ์ตามสมควร","Perfusion and risk factors.")],"Do not stop the assessment because fever has settled."),
 q("Examination","Interpret perfusion and classify provisional severity.","BP 108/82 mmHg, HR 108, RR 20, T 37.2°C, alert, warm extremities, refill 2 s. Epigastric tenderness, vomited four times in six hours, no respiratory distress.","Pulse pressure = systolic minus diastolic; warning signs may precede shock.",[
 p("Assess ABCDE, pulse pressure 26 mmHg, serial BP/HR, mental state, capillary refill and urine output","Look for compensated shock, not only hypotension.",true),
 p("Assess hepatomegaly, abdominal tenderness, ascites/effusion and mucosal bleeding","Physical warning signs and leakage."),
 p("Abdominal pain with persistent vomiting = suspected dengue with warning signs","Classify for inpatient care."),
 p("Not currently enough evidence of severe dengue/shock; repeat perfusion frequently because deterioration may be rapid","Do not wait for hypotension or dismiss risk.",true)],"Normal systolic pressure and absence of bleeding do not exclude danger."),
 q("Investigation interpretation","Interpret the trend and the diagnostic tests; give further monitoring.","Day 3 Hct 35%, platelet 115,000/µL; day 4 Hct 42%, platelet 64,000/µL, WBC 2,900/µL. NS1 positive. No overt bleeding.","Compare hematocrit to baseline and correlate with circulation.",[
 p("Positive NS1 in this acute illness supports dengue","Timing matters; later testing may use serology."),
 p("Hct rising by 7 percentage points (relative rise 20%) suggests hemoconcentration/plasma leakage in context","Not a platelet-count diagnosis alone."),
 p("Leukopenia and falling platelets support the pattern; do not use platelet count alone as severity or transfusion trigger","Severity depends on leakage, bleeding and organ dysfunction."),
 p("Serial CBC/Hct, vitals including pulse pressure, I/O; renal/liver/electrolytes as clinically indicated","Use trends to guide fluids and detect complications.",true)],"Do not automatically diagnose severe dengue or transfuse platelets solely at 64,000/µL."),
 q("Management","Plan immediate treatment and monitoring.","Continues vomiting; cannot sustain oral hydration. No shock currently.","Admission, isotonic fluids titrated to perfusion, reassess before additional fluid.",[
 p("Admit to facility with frequent clinical/lab monitoring and call senior team","Warning signs at defervescence require observation.",true),
 p("Give isotonic crystalloid because oral intake is inadequate. Thai 2566 adult example without shock and Hct up about 20%: start 80–100 mL/h, counting what she drinks, then titrate to perfusion, urine and Hct","Avoid fixed unmonitored fluid or overload.",true),
 p("Regular reassessment of pulse pressure, urine output, cap refill, respiratory signs and Hct; reduce fluids as leakage resolves","Differentiate worsening leakage from occult bleeding."),
 p("Paracetamol if needed; avoid aspirin/NSAIDs, routine steroids and prophylactic platelet transfusion; consider blood for clinically significant bleeding","Reduce bleeding risk and unnecessary treatment.")],"Do not provide standard maintenance plus unlimited boluses without phase-specific reassessment."),
 q("Explain & safety-net","Explain to patient in Thai why she still needs hospitalization and what symptoms to report.","Patient asks: ไข้ลงแล้วทำไมยังกลับบ้านไม่ได้","Defervescence risk, monitoring, bleeding/poor perfusion and mosquito prevention.",[
 p("ไข้ลงไม่ได้แปลว่าหาย ช่วงนี้น้ำอาจรั่วออกจากหลอดเลือดและความดันตกได้","Accurate, lay explanation."),
 p("ตอนนี้ปวดท้องและอาเจียนเป็นสัญญาณเตือน จึงต้องเฝ้าดูชีพจร ปัสสาวะและความเข้มข้นเลือด","Explain individual indication for admission."),
 p("แจ้งทันทีถ้าปวดท้องมากขึ้น อาเจียนไม่หยุด เลือดออก หน้ามืด ซึม มือเท้าเย็นหรือปัสสาวะน้อย","Prompt reporting of deterioration.",true),
 p("หลีกเลี่ยงยาแก้ปวดกลุ่ม NSAIDs/aspirin และป้องกันยุงกัดช่วงป่วย","Prevent bleeding and onward transmission.")],"Do not reassure based on falling temperature.")
 ],
 rapid:[r("What are warning signs near defervescence?","Abdominal pain, persistent vomiting, mucosal bleed, lethargy/restlessness, fluid accumulation, enlarged liver or rising Hct.","Hospital monitoring rather than routine outpatient reassurance."),r("Rising Hct + falling platelets means?","Suggests hemoconcentration/plasma leakage in the right context; assess perfusion.","Platelet count alone doesn't define severe dengue."),r("What if Hct falls while perfusion worsens despite fluids?","Consider occult significant bleeding; urgent senior assessment and blood as indicated.","Do not assume a fall always means recovery.")]
 },
 {
 id:"gs-block",title:"Syncope with complete heart block",system:"Medicine",priority:"Emergency",
 stem:"ชายไทย 72 ปี หมดสติชั่วครู่ขณะเดินในบ้าน ฟื้นเอง แต่หน้ามืดและเหงื่อออก ชีพจรช้ามาก",
 task:"ประเมิน syncope และ hemodynamic compromise แปล ECG และจัดการ symptomatic bradycardia",
 key:["Cardiac syncope red flags include exertion, palpitations, structural heart disease, abnormal ECG and absence of typical vasovagal prodrome.","Complete AV block: atria and ventricles beat independently, with escape rhythm. Rate-related poor perfusion determines urgency.","Unstable high-degree block needs monitor/pacing readiness and early escalation; don't wait for repeated ineffective atropine."],
 refs:[["AHA 2025 adult bradycardia with pulse algorithm","https://cpr.heart.org/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-Bradycardia-250514.pdf"],["AHA adult advanced life support","https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/adult-advanced-life-support"]],
 stages:[
 q("Focused history","Elicit four high-yield history domains for syncope.","Witness says loss of consciousness for 20 seconds, then oriented.","Before, during, after; heart disease and drug causes.",[
 p("Circumstances, posture/exertion, prodrome and palpitations/chest pain","Separate reflex/orthostatic from cardiac causes."),
 p("Witnessed duration, injury, seizure-like movement, recovery and postictal confusion","Distinguish transient hypoperfusion from seizure and other mimics."),
 p("Prior syncope, cardiac disease, conduction disease and family history of sudden death","Cardiac risk."),
 p("Medication review including beta-blocker, non-DHP calcium channel blocker, digoxin; fluid loss and diabetes","Reversible bradycardia or alternative causes.")],"Do not diagnose seizure from brief movements alone."),
 q("Examination","Interpret initial vitals and state four urgent assessment steps.","BP 80/46 mmHg, HR 32 regular, RR 22, SpO₂ 96% RA, cold extremities, alert but dizzy.","Bradycardia plus hypotension = poor perfusion, not routine outpatient syncope.",[
 p("Recognize hemodynamically unstable bradycardia with hypotension and poor perfusion","Requires emergency intervention.",true),
 p("ABCDE, call senior/resuscitation team, continuous ECG/BP/SpO₂ monitoring","Immediate coordinated care.",true),
 p("Check pulse, mental state, capillary refill, signs of ischemia/HF; support airway/ventilation and oxygen if hypoxemic","If pulseless use cardiac-arrest pathway instead."),
 p("IV access, 12-lead ECG and bedside glucose without delaying stabilization; attach pacing/defibrillator pads","Treat and investigate concurrently.",true)],"Do not perform orthostatic BP testing in this unstable patient."),
 q("ECG interpretation","Describe ECG findings and diagnose the rhythm.","12-lead rhythm description: regular P waves at 86/min, QRS at 31/min, PR varies with no fixed relationship, QRS width 148 ms.","Compare atrial and ventricular rate, relationship and QRS.",[
 p("Regular atrial activity at 86/min and slower ventricular activity at 31/min","Two rhythms."),
 p("No consistent association of P waves with QRS; variable PR","AV dissociation."),
 p("Wide ventricular escape rhythm (148 ms)","Suggests distal escape/conduction disease in this context."),
 p("Third-degree (complete) AV block with symptomatic unstable bradycardia","Links ECG with hemodynamic state.",true)],"Do not call Mobitz II simply because there are more P than QRS complexes."),
 q("Immediate treatment","Give a safe bradycardia management plan. State drug dose if using atropine.","BP remains 78/44. IV obtained, pads attached.","AHA symptomatic algorithm; early pacing in high-degree block.",[
 p("Atropine 1 mg IV; may repeat every 3–5 min to max total 3 mg under ALS pathway, but prepare pacing immediately","Atropine may be ineffective in distal block; don't delay pacing.",true),
 p("Prompt transcutaneous pacing if persistent instability; confirm electrical AND mechanical capture, provide analgesia/sedation if feasible without delay","Pacing supports ventricular rate and perfusion.",true),
 p("If pacing delayed/ineffective, epinephrine 2–10 µg/min or dopamine 5–20 µg/kg/min infusion per AHA, titrate with monitoring","Bridge to definitive pacing; expert supervision.",true),
 p("Urgent cardiology for transvenous pacing; investigate ischemia, electrolytes incl K, meds/toxins and other reversible causes","Treat cause and assess permanent pacemaker indication.")],"Do not wait until all atropine doses are used before preparing pacing; do not give an arrest-dose epinephrine bolus."),
 q("Explanation","Explain the likely cause, admission and next steps in Thai.","Patient asks: แค่พักก็หายแล้ว กลับบ้านได้ไหม","Explain intermittent risk even when consciousness returns.",[
 p("สัญญาณไฟฟ้าจากหัวใจห้องบนลงห้องล่างไม่ได้ ทำให้หัวใจเต้นช้าและเลือดไปสมองไม่พอ","Plain-language explanation."),
 p("ถึงฟื้นแล้ว ความดันยังต่ำและอาจหมดสติซ้ำ ต้องดูแลฉุกเฉินและเฝ้าระวัง","Explain need for admission.",true),
 p("อาจต้องกระตุ้นหัวใจชั่วคราว ตรวจหาสาเหตุ และให้แพทย์หัวใจพิจารณาเครื่องกระตุ้นระยะยาว","Give realistic plan without guarantee."),
 p("หลีกเลี่ยงเดินลำพังหรือขับรถจนได้รับการประเมิน แจ้งทันทีหากเจ็บหน้าอก หอบ หน้ามืด","Prevent injury and detect recurrence.")],"A normal level of consciousness now does not make complete heart block safe to discharge.")
 ],
 rapid:[r("Key ECG feature of complete AV block?","Atrial and ventricular rhythms independent, with no fixed PR and a slower escape rhythm.","Recognize AV dissociation."),r("Atropine adult bradycardia dose (AHA 2025)?","1 mg IV every 3–5 min if needed, maximum 3 mg total; do not delay pacing for unstable high-grade block.","Different from older 0.5 mg algorithms."),r("How do you confirm transcutaneous pacing works?","Electrical capture plus mechanical capture (pulse/BP and improved perfusion).","Monitor spikes alone are not proof of perfusion.")]
 },
 {
 id:"gs-appendix",title:"Acute appendicitis",system:"Surgery",priority:"Emergency",
 stem:"หญิงไทย 23 ปี ปวดท้อง 18 ชั่วโมง เริ่มปวดรอบสะดือ ตอนนี้ปวดด้านขวาล่าง คลื่นไส้ เบื่ออาหาร",
 task:"ซักประวัติ abdominal pain และ reproductive history ตรวจตามข้อบ่งชี้ สรุป differential และการจัดการ",
 key:["Migratory pain, anorexia and right-iliac-fossa tenderness support appendicitis but are not individually diagnostic.","In reproductive-age patients consider ectopic pregnancy, ovarian torsion and PID; pregnancy test can change imaging and management.","Early analgesia, surgical assessment and appropriate imaging; peritonitis or instability needs urgent escalation."],
 refs:[["WSES Jerusalem appendicitis guideline 2025 edition","https://pubmed.ncbi.nlm.nih.gov/41604201/"],["WSES 2020 full guideline","https://link.springer.com/article/10.1186/s13017-020-00306-3"]],
 stages:[
 q("Focused history","Ask four focused history groups that distinguish appendicitis from other causes.","Pain started around umbilicus then moved to RLQ.","Pain sequence, bowel and urinary/reproductive causes.",[
 p("Ask onset, migration, progression, location, exacerbation with movement/cough and severity","Characteristic migration and peritoneal irritation."),
 p("Ask anorexia, nausea/vomiting in relation to pain, fever, diarrhea/constipation","Supports inflammation and distinguishes gastroenteritis."),
 p("Ask dysuria, frequency, hematuria and flank radiation","Consider urinary causes."),
 p("Ask LMP, pregnancy possibility, bleeding/discharge, sexual history sensitively; prior surgery/meds","Ectopic pregnancy and adnexal emergencies must be considered.",true)],"Don't assume no pregnancy from the patient's age or reported contraception."),
 q("Examination","Name four focused examination priorities.","BP 116/72 HR 99 RR 18 T 38.1°C. Alert, locally tender RLQ.","Assess stability, abdominal signs, examination consent.",[
 p("Check vitals/general appearance/perfusion; assess dehydration and sepsis","Urgency and safe evaluation."),
 p("Inspect then gently palpate abdomen starting away from pain; localize maximal RLQ tenderness and guarding","Detect localized vs generalized peritonitis."),
 p("Assess cough/percussion tenderness or appropriate peritoneal signs without repeatedly provoking severe pain","Support appendicitis; not all classic signs present."),
 p("Consider flank/CVA tenderness, hernia exam or indicated pelvic evaluation with consent and chaperone","Assess important alternatives.")],"Do not repeatedly elicit rebound or perform an unnecessary invasive exam."),
 q("Investigations","Request and interpret the results, including imaging.","β-hCG negative; UA no pyuria or hematuria; WBC 14,600/µL neutrophils 86%, CRP raised; US noncompressible blind-ending 9 mm tubular structure at RLQ with local inflammatory fat.","Look at diameter/compressibility; assess complication.",[
 p("Pregnancy excluded by current test in this context; CBC/CRP support inflammation but aren't specific","Recognize relevant tests."),
 p("UA does not support UTI/stone strongly; cannot exclude every alternative","Avoid absolute exclusion based on UA."),
 p("US describes enlarged noncompressible appendix with surrounding inflammation, supporting acute appendicitis","Use positive imaging evidence."),
 p("No supplied abscess/perforation findings; likely uncomplicated, surgeon assesses; consider further imaging if equivocal or complications suspected","Risk stratification, not assumption of guaranteed uncomplicated disease.")],"A positive clinical score alone does not rule out gynecologic causes.", "Ultrasound is a reasonable initial test; contrast CT is appropriate in selected adults when diagnosis remains uncertain. In pregnancy use pregnancy-appropriate pathway."),
 q("Management","Give immediate plan and definitive treatment discussion.","Stable, localized tenderness; no generalized peritonism.","Analgesia, NPO, surgical consultation, antibiotics as indicated.",[
 p("NPO for urgent surgical assessment, IV access, fluids if indicated and monitor vitals","Prepare for intervention while correcting deficits."),
 p("Provide analgesia and antiemetic; reassess pain, peritonism and perfusion","Do not withhold pain relief."),
 p("Early surgical consultation for appendectomy (laparoscopic if suitable); selected uncomplicated patients may discuss nonoperative antibiotics after assessment","Definitive plan individualized.",true),
 p("Perioperative antibiotic covering enteric Gram-negative and anaerobes per local protocol; urgent broad coverage/source control if complicated","Avoid unsafe delay or inappropriate regimen.")],"Don't discharge a patient with supported appendicitis without a defined surgical plan."),
 q("Explain & consent","Explain the working diagnosis and next steps in Thai.","Patient afraid of surgery and asks whether the appendix could burst.","Plain language, potential complication, options, consent and questions.",[
 p("สงสัยไส้ติ่งอักเสบจากอาการและอัลตราซาวด์ หากอักเสบมากอาจแตกและติดเชื้อในช่องท้อง","Explain reason and risks."),
 p("ตอนนี้ให้งดอาหารและน้ำ ดูแลปวดและสารน้ำ พร้อมให้ศัลยแพทย์ประเมิน","Immediate plan."),
 p("อธิบายทางเลือกและความเสี่ยง/ประโยชน์ของการผ่าตัดหรือไม่ผ่าตัดในรายที่เหมาะสม ไม่รับประกันผล","Shared informed decision."),
 p("เปิดโอกาสถาม ยืนยันความเข้าใจ แจ้งทันทีหากปวดทั่วท้องมากขึ้น หน้ามืด หรือไข้สูง","Specific communication and safety.")],"Do not state perforation is already present without evidence.")
 ],
 rapid:[r("Classic appendicitis pain migration?","Periumbilical visceral pain to localized right lower quadrant pain.","Parietal peritoneal irritation localizes pain."),r("Why order pregnancy testing?","Assess ectopic pregnancy and guide imaging/management in reproductive-age patient.","Never omit relevant reproductive differential."),r("Does analgesia need to wait for the surgeon?","No: provide adequate analgesia and reassess while arranging surgical review.","Pain relief does not replace ongoing assessment.")]
 },
 {
 id:"gs-hfmd",title:"Hand, foot and mouth disease",system:"Paediatrics",priority:"Counselling",
 stem:"เด็กหญิง 3 ปี ไข้ 2 วัน เจ็บปาก ไม่อยากกินข้าว มีตุ่มตามมือและเท้า มารดากังวลว่าจะเกิดภาวะแทรกซ้อน",
 task:"ประเมินเด็กที่มี fever and rash ให้ differential และ counselling รวมป้องกันการระบาด",
 key:["Typical HFMD involves painful mouth lesions plus vesicles on hands/feet; other enterovirus presentations overlap.","Key practical concerns are hydration and rare neurologic or cardiorespiratory deterioration.","Uncomplicated disease is treated supportively; educate family about symptom relief, hydration, hygiene and return precautions."],
 refs:[["Thai DDC 2569 school / parent advice","https://www.ddc.moph.go.th/brc/news.php?deptcode=brc&news=60668&news_views=1221"],["CDC HFMD signs and complications","https://www.cdc.gov/hand-foot-mouth/signs-symptoms/index.html"],["CDC HFMD prevention and care","https://www.cdc.gov/hand-foot-mouth/about/index.html"]],
 stages:[
 q("History","Ask four focused histories from caregiver.","Several children in same nursery class have fever and mouth ulcers.","Symptoms, hydration, complications, contacts.",[
 p("ถามลำดับไข้ แผลในปาก เจ็บเวลากลืน ตุ่มที่มือ/เท้า/ก้น","Recognize typical distribution."),
 p("ถามน้ำดื่ม/อาหาร ปัสสาวะ น้ำตา อาเจียน","Assess dehydration."),
 p("ถามซึม กระสับกระส่าย สะดุ้งมากผิดปกติ ชัก หายใจเหนื่อย ไข้ต่อเนื่อง","Identify neurologic/cardiorespiratory complication warning signs.",true),
 p("ถาม daycare/ผู้สัมผัส ภูมิคุ้มกัน โรคประจำตัวและยาที่ได้","Exposure and risk modifiers.")],"Do not focus only on the rash or ask only about fever."),
 q("Examination","What key examination findings would you assess?","T 38.3°C, HR 110, RR 24, SpO₂ 99% RA. Alert, mild sore mouth, cap refill <2 s, wet mucosa, vesicles on palms and soles, small posterior oral ulcers.","Hydration/neurologic status plus lesion description.",[
 p("Vitals/general state, responsiveness, work of breathing and perfusion","Detect serious illness."),
 p("Assess hydration: mucosa, tears, intake/urine, cap refill","Painful mouth ulcers can lead to dehydration."),
 p("Inspect mouth and skin distribution including palms, soles, buttocks/body; document vesicles and ulcers","Characterize exanthem."),
 p("Focused neurologic assessment for abnormal movements, consciousness, gait/weakness as development permits","Detect unusual neurologic involvement.")],"The supplied exam suggests no current severe complication; reassess if trajectory changes."),
 q("Recognition & investigation","Give most likely diagnosis, two differentials and investigation decision.","Typical palm/sole vesicles and oral ulcers; stable, immunocompetent.","Clinical diagnosis; compare herpangina, varicella, HSV.",[
 p("Uncomplicated hand, foot and mouth disease","Specific diagnosis using lesion distribution."),
 p("Herpangina: posterior oral ulcers often without characteristic hand/foot rash","Alternative enteroviral presentation."),
 p("Varicella or HSV gingivostomatitis as appropriate; describe differentiating distribution/gingival involvement","Use clinical distinctions."),
 p("No routine laboratory testing in typical uncomplicated case; investigate atypical/severe illness or public-health indications","Avoid unnecessary testing.")],"Do not diagnose chickenpox just because the lesions are vesicular."),
 q("Supportive treatment","Provide treatment and decide disposition.","Drinks small amounts, voided 3 times today; caregiver reliable. No red flags.","Relieve oral pain and improve fluid intake.",[
 p("Oral fluids in frequent small volumes, cool/soft food; avoid irritating drinks and monitor urine","Prevent dehydration."),
 p("Paracetamol weight-based for pain/fever according to pediatric protocol; avoid aspirin","Safe symptomatic treatment."),
 p("No routine antibiotics or specific antiviral in uncomplicated HFMD","Viral course; no bacterial indication."),
 p("Outpatient care if drinking and stable, arrange review if prolonged fever/poor intake; urgent re-evaluation for severe features","Disposition linked to hydration and safety.",true)],"Do not prescribe antibiotics simply for mouth ulcers."),
 q("Parent counselling","Give concrete advice in Thai including infection control and red flags.","Parent asks: ให้ไปโรงเรียนได้ไหม แล้วจะอันตรายไหมคะ","Handwashing, childcare policy, return triggers.",[
 p("โรคมือเท้าปากส่วนใหญ่หายเอง ดูแลเจ็บปาก ไข้ และการดื่มน้ำ","Reassure while acknowledging rare complications."),
 p("ล้างมือด้วยสบู่หลังเปลี่ยนผ้าอ้อม/เข้าห้องน้ำ แยกของใช้ ทำความสะอาดของเล่นและพื้นผิว","Reduce fecal-oral/contact spread."),
 p("ให้พักที่บ้านและงดเรียนช่วงป่วย ตามคำแนะนำกรมควบคุมโรคให้หยุด 5 วันทำการหรือจนกว่าจะหายเป็นปกติ ประสานโรงเรียนและสาธารณสุขช่วงระบาด","Use the current Thai DDC school guidance rather than assuming foreign return criteria."),
 p("รีบกลับหากดื่มไม่ได้ ปัสสาวะน้อย ซึม สะดุ้งผิดปกติ ชัก หายใจเร็วหรือเหนื่อย","Identify severe features.",true)],"Do not send a symptomatic child to daycare or ignore local outbreak control.")
 ],
 rapid:[r("Typical HFMD distribution?","Oral ulcers with vesicular rash on palms and soles (may involve buttocks/other sites).","Distribution helps distinguish mimics."),r("Most common practical complication?","Dehydration from painful swallowing.","Monitor intake and urination."),r("What are urgent neurologic signs?","Altered responsiveness, abnormal jerks, seizure or new weakness, and respiratory distress.","Escalate rather than provide reassurance remotely.")]
 },
 {
 id:"gs-pancreas",title:"Acute pancreatitis",system:"Surgery",priority:"Emergency",
 stem:"ชายไทย 42 ปี ปวดลิ้นปี่รุนแรงร้าวไปหลัง 12 ชั่วโมง คลื่นไส้อาเจียน เคยมีนิ่วถุงน้ำดี",
 task:"ประเมิน acute epigastric pain แปลผล lipase หาสาเหตุและความรุนแรง แล้วเสนอแผนการรักษา",
 key:["Diagnose acute pancreatitis with two of three: characteristic pain, lipase/amylase at least three times upper normal limit, characteristic imaging.","Look for biliary cause, alcohol, triglycerides, medication and other causes; evaluate organ dysfunction rather than relying on lipase magnitude.","Early monitored isotonic hydration, analgesia, early oral feeding when tolerated and cause-specific care; no routine prophylactic antibiotics."],
 refs:[["ACG acute pancreatitis guideline highlights, 2024","https://webfiles.gi.org/links/journals/AJG-Clinical-Guidelines-Highlights-Acute-Pancreatitis-2024-FINAL.pdf"]],
 stages:[
 q("Focused history","Ask high-yield history and dangerous alternatives.","Severe persistent epigastric pain radiating posteriorly.","Pain, triggers, gallstone/alcohol and alternative emergencies.",[
 p("Ask acute onset, character, radiation, severity, vomiting, aggravation/relief","Pattern compatible with pancreatitis."),
 p("Ask fever/jaundice, dark urine, prior biliary colic, gallstones or interventions","Biliary etiology and cholangitis risk."),
 p("Ask alcohol, recent drugs, prior pancreatitis, triglycerides or family/metabolic history","Alternative etiologies."),
 p("Ask syncope, chest pain, hematemesis, sudden maximal pain and thromboembolic/vascular risk as appropriate","Consider ACS, perforation, aortic/ischemic disease.",true)],"Do not equate all epigastric pain with gastritis."),
 q("Examination","Name key assessments for severity and diagnosis.","BP 104/66 HR 118 RR 23 SpO₂ 96%, T 37.4°C; dry mucosa, epigastric tenderness without rigidity, alert.","Look for perfusion, organ dysfunction and competing diagnoses.",[
 p("ABCDE, serial vitals, perfusion, mentation and urine output","Detect hypovolemia and organ failure.",true),
 p("Inspect and gently palpate abdomen for distension, focal tenderness and peritonism","Alternative surgical emergency."),
 p("Assess scleral icterus, fever and right upper quadrant findings","Evaluate biliary obstruction/cholangitis."),
 p("Assess respiratory/cardiac findings, oxygenation and fluid status","Detect pleural/respiratory complications and fluid overload risk.")],"Don't infer severity from pain intensity alone."),
 q("Result interpretation","Interpret tests: diagnose and identify likely etiology. Does he require CT now?","Lipase 980 U/L (ULN 60), ALT 210 U/L, total bilirubin 1.4 mg/dL, BUN 26 mg/dL. US gallstones, CBD 5 mm, no ductal stone. No fever/jaundice.","Two-of-three criteria; image for cause, CT for diagnostic uncertainty or deterioration.",[
 p("Typical pain and lipase 16 times the ULN meet 2 of 3 diagnostic criteria","CT not required just to confirm."),
 p("Gallstones and ALT elevation suggest biliary pancreatitis; assess dynamic liver tests and obstruction","Likely etiology, not proof of current duct stone."),
 p("BUN elevation/tachycardia suggest volume depletion or severity risk; monitor trend and organ function","Use physiology rather than enzyme size."),
 p("No routine early CT if diagnosis clear; reserve for uncertainty or lack of improvement/complication evaluation","Avoid unnecessary imaging.")],"Lipase magnitude is not a severity score; do not diagnose cholangitis solely from ALT."),
 q("Initial management","Give fluid, analgesia, feeding and antibiotic/ERCP plan.","No HF/CKD history; no fever or clinical cholangitis.","Moderately aggressive monitored fluid, clinical response, oral feeding early.",[
 p("Monitored isotonic crystalloid (LR preferred if suitable), adjust to volume status and reassess within hours using vitals, BUN/Hct, urine and overload signs","Avoid indiscriminate large volume.",true),
 p("Analgesia and antiemetic; monitor oxygenation, electrolytes, renal function and organ failure","Support and identify deterioration."),
 p("Early low-fat oral feeding in mild disease when tolerated; enteral support if oral intake not possible","Avoid prolonged routine NPO."),
 p("No prophylactic antibiotics; ERCP urgently if cholangitis/appropriate obstruction indication, not routinely for every biliary pancreatitis","Reserve invasive/antibiotic therapy for indications.")],"No fixed high fluid rate for all cases; avoid routine prolonged fasting."),
 q("Disposition & counselling","Explain likely course and definitive biliary management in Thai.","After therapy, stable, symptoms improving, no organ failure. Surgeon confirms mild biliary pancreatitis.","Explain source of recurrence, surgery, monitoring.",[
 p("ตับอ่อนอักเสบ น่าจะเกี่ยวข้องกับนิ่วถุงน้ำดี ต้องดูแลน้ำและอาการปวด พร้อมประเมินการทำงานอวัยวะ","Patient-level explanation."),
 p("เริ่มรับประทานได้เมื่อทนได้ตามแผน ไม่จำเป็นต้องงดอาหารนานทุกราย","Explain recovery."),
 p("ปรึกษาศัลยแพทย์เรื่องตัดถุงน้ำดีในคราวนอนโรงพยาบาลนี้หาก mild และเหมาะสม เพื่อป้องกันเป็นซ้ำ","Definitive prevention."),
 p("กลับมาทันทีหากปวดรุนแรง ไข้ ตัวเหลือง หายใจลำบากหรือดื่มไม่ได้ และนัดติดตาม","Return instructions.",true)],"Do not promise all cases are mild or discharge before stability.")
 ],
 rapid:[r("Diagnostic criteria for acute pancreatitis?","Two of three: characteristic pain, enzymes ≥3× ULN, characteristic imaging.","Two criteria are enough; imaging not always necessary."),r("When is urgent ERCP useful?","Biliary pancreatitis with cholangitis; selected patients with persistent biliary obstruction per evaluation.","Not routine in uncomplicated biliary pancreatitis."),r("Routine prophylactic antibiotics for sterile pancreatitis?","No; use antibiotics when infection is suspected/confirmed.","Prevent unnecessary antibiotic exposure.")]
 },
 {
 id:"gs-influenza",title:"Influenza in a high-risk patient",system:"Medicine",priority:"Counselling",
 stem:"หญิงไทย 66 ปี มีเบาหวาน ไข้สูง ปวดเมื่อยทั่วตัว ไอแห้งมา 3 วัน หลานป่วยไข้หวัดใหญ่",
 task:"ประเมิน influenza และ complication เลือกการตรวจ/ยาต้านไวรัส ให้คำแนะนำการแพร่เชื้อ",
 key:["Influenza often has abrupt systemic symptoms and cough; evaluate pneumonia and other respiratory pathogens when appropriate.","Older age and diabetes increase risk; start indicated antiviral treatment without waiting for a result and do not exclude priority patients solely by the 48-hour rule.","Assess hydration, oxygenation and complication risk; infection-control advice and clear return precautions."],
 refs:[["CDC influenza antiviral medications for clinicians","https://www.cdc.gov/flu/hcp/antivirals/summary-clinicians.html"]],
 stages:[
 q("History","Ask history that establishes influenza likelihood and risk.","Contact with confirmed influenza at home.","Onset, lower respiratory symptoms, high risk and contacts.",[
 p("ถาม abrupt fever, chills, myalgia, headache, dry cough และระยะเวลาที่เริ่ม","Clinical influenza pattern and antiviral timing."),
 p("ถามหอบ เจ็บหน้าอก ไข้กลับสูงขึ้น เสมหะมาก ซึม","Possible pneumonia or progression.",true),
 p("ถามโรคหัวใจ/ปอด เบาหวาน ภูมิคุ้มกัน โรคไต ตั้งครรภ์ถ้าเกี่ยวข้อง และวัคซีน","Risk and medication dosing."),
 p("ถาม exposure, การดื่มน้ำ/ปัสสาวะ และยาที่ใช้","Transmission and hydration.")],"The 48-hour window alone does not determine eligibility in high-risk or severe illness."),
 q("Examination","Assess stability and differential diagnoses.","BP 123/75, HR 101, RR 18, SpO₂ 97% RA, T 38.8°C, alert, no accessory muscles, lungs clear, drinking.","Vitals and focal respiratory/complication findings.",[
 p("Assess ABC, saturation, RR, BP, HR, mental state and hydration","Recognize severe infection and disposition."),
 p("Examine respiratory effort and auscultate for focal crackles, decreased air entry or wheeze","Assess pneumonia and alternatives."),
 p("Assess cardiac and relevant comorbid symptoms, bedside glucose in diabetes if clinically indicated","Detect decompensation."),
 p("Likely uncomplicated influenza currently; consider COVID-19 and other respiratory infection; no current hypoxemia/focal findings","Provisional diagnosis and severity, not absolute exclusion.")],"Do not declare no pneumonia by auscultation alone."),
 q("Testing","Interpret molecular test; would you delay treatment while waiting?","Respiratory molecular assay: influenza A detected, SARS-CoV-2 not detected; glucose 162 mg/dL, creatinine clearance 75 mL/min.","High-risk patient; results may affect infection control and differential.",[
 p("Positive influenza A molecular assay supports diagnosis with compatible illness","Specific interpretation."),
 p("Because age ≥65 and diabetes increase risk, start indicated antiviral before result if suspected","Do not delay in priority group.",true),
 p("CXR or additional labs if hypoxemia, focal signs, severe illness or concern for complications; not routine for stable uncomplicated cases","Target investigations."),
 p("Negative SARS-CoV-2 test reduces likelihood according to assay/timing, but avoid overclaiming exclusion or coinfection","Interpret test limitations.")],"Do not wait for lab confirmation or order broad tests without indication."),
 q("Treatment","Give an appropriate antiviral prescription and supportive care.","Symptoms 72 hours, CrCl 75 mL/min; no drug allergy; able to take PO.","High-risk, renal function adequate; assess outpatient suitability.",[
 p("Oseltamivir 75 mg PO twice daily for 5 days with normal/adequate adult renal function","Correct drug, dose, route, frequency and duration under cited regimen."),
 p("Treat promptly despite >48 hours because patient higher-risk; adjust dose if renal impairment","Timing exception for priority groups."),
 p("Hydration, rest, paracetamol as appropriate, monitor blood glucose and keep comorbidity plan","Support recovery."),
 p("No routine antibiotic absent bacterial indication; reassess if deteriorating or suspected secondary bacterial infection","Avoid unnecessary antibiotics.")],"Don't withhold antivirals solely because 72 hours have elapsed; avoid duplicate antipyretic products."),
 q("Counselling","Give Thai counselling including follow-up and household precautions.","Patient asks whether she can be around grandchildren.","Explain spread, home care, risk and return triggers.",[
 p("เป็นไข้หวัดใหญ่ ไม่ใช่แค่หวัดธรรมดา อายุและเบาหวานทำให้เสี่ยงภาวะแทรกซ้อน จึงให้ยาต้านไวรัส","Explain rationale."),
 p("พัก ดื่มน้ำ รับยาตามสั่ง ติดตามน้ำตาลตามแผนและกินอาหารเท่าที่ไหว","Self-care and comorbidity monitoring."),
 p("อยู่บ้านขณะป่วย สวมหน้ากากเมื่อใกล้ผู้อื่น ล้างมือ ระบายอากาศ หลีกเลี่ยงผู้เสี่ยง และตามเกณฑ์สาธารณสุข/ที่ทำงาน","Reduce transmission."),
 p("รีบกลับหากหอบ เจ็บหน้าอก ซึม ดื่มไม่ได้ ไข้/ไอกลับแย่ลง; นัด/ติดต่อเพื่อติดตามในผู้เสี่ยง","Specific safety net.",true)],"Do not guarantee that antiviral treatment prevents every complication.")
 ],
 rapid:[r("Who receives prompt empiric influenza antiviral treatment?","Hospitalized, severe/progressive, or high-risk patients with suspected/confirmed influenza.","Do not wait for test confirmation."),r("Can treatment help after 48 hours?","Yes, priority patients such as high-risk or severe/hospitalized patients should still be considered and treated promptly.","Not a blanket time exclusion."),r("What does recurrent fever with worse cough after improvement suggest?","Consider secondary bacterial pneumonia or other complication and reassess.","No routine antibiotics for initial uncomplicated influenza.")]
 },
 {
 id:"gs-perforation",title:"Perforated peptic ulcer",system:"Surgery",priority:"Emergency",
 stem:"ชายไทย 58 ปี ปวดลิ้นปี่ฉับพลันมาก 5 ชั่วโมงก่อนมา ตอนนี้ปวดทั่วท้อง ขยับตัวแล้วเจ็บ มีประวัติกินยาแก้ปวดข้อเป็นประจำ",
 task:"ประเมิน acute abdomen with suspected perforation ระบุการตรวจ แปล film/CT และจัดการฉุกเฉิน",
 key:["Sudden severe abdominal pain with guarding and rigid abdomen suggests hollow-viscus perforation and peritonitis.","CT is preferred when promptly available and feasible; pneumoperitoneum on erect chest radiography supports perforation; negative radiograph does not exclude.","Urgent surgical source control, sepsis resuscitation, IV broad-spectrum antibiotics including anaerobic coverage, and no delays for unnecessary testing."],
 refs:[["WSES perforated and bleeding peptic ulcer guideline","https://link.springer.com/article/10.1186/s13017-019-0283-9"]],
 stages:[
 q("History","Ask four discriminating histories for acute surgical abdomen.","Sudden pain while resting, progressively generalized.","Onset, peritoneal signs, NSAID and differential.",[
 p("Ask abrupt onset/time, maximal severity, location then spread, worsening movement","Suggests perforation/peritoneal irritation."),
 p("Ask fever, vomiting, GI bleeding, bowel habit/flatus, oral intake","Complication and differential."),
 p("Ask prior ulcer/dyspepsia, H. pylori therapy, NSAIDs/steroid use and smoking","Perforated peptic ulcer risk."),
 p("Ask syncope, chest/back pain, vascular history and prior abdominal surgery","Consider aortic pathology, ACS, bowel ischemia/obstruction.",true)],"Do not assume previous ulcer automatically establishes source."),
 q("Exam","Describe immediate assessment and examination findings.","BP 90/58 HR 125 RR 26 SpO₂ 96%, T 38.2°C; cold extremities, generalized board-like rigidity and percussion tenderness.","Shock features + generalized peritonitis.",[
 p("Recognize suspected shock and generalized peritonitis; call surgery/resuscitation team now","Time-critical source control.",true),
 p("ABCDE, mental state, cap refill, monitor HR/BP/SpO₂ and urine output","Track perfusion and organ dysfunction."),
 p("Gentle exam: diffuse guarding/rigidity and peritoneal tenderness; avoid repeatedly painful provocation","Supports surgical abdomen."),
 p("Assess other life-threatening causes (cardiac/vascular, hernia etc.) without delaying resuscitation","Maintain differential.")],"Do not serially observe a rigid abdomen with hypotension as ordinary dyspepsia."),
 q("Investigation interpretation","Interpret the investigation results and state what further imaging is appropriate.","Erect CXR: crescentic free air beneath right hemidiaphragm. WBC 17,900, lactate 4.2 mmol/L, creatinine 1.6 mg/dL.","Pneumoperitoneum, physiological compromise, source control.",[
 p("Free subdiaphragmatic air is pneumoperitoneum, strongly supports hollow-viscus perforation in this context","Interpret visible finding."),
 p("Likely perforated gastroduodenal ulcer given onset/risk; definitive site not proven by plain film","Avoid overclaiming site."),
 p("Raised lactate and kidney dysfunction with clinical shock suggest hypoperfusion/sepsis risk","Urgent resuscitation."),
 p("CT abdomen with IV contrast if promptly feasible and clinically safe to localize source; do not delay operative review/control when unstable with convincing peritonitis","Negative plain film would not exclude perforation.",true)],"Do not insist on CT if it would dangerously delay source control."),
 q("Orders","Provide initial resuscitation/management orders and definitive approach.","Persistently hypotensive, no known allergy.","Parallel surgery and resuscitation; antibiotics and source control.",[
 p("NPO, IV access, monitored isotonic crystalloid resuscitation with frequent perfusion reassessment; escalate vasopressor under senior/ICU guidance if persistent shock","Correct circulatory compromise.",true),
 p("Obtain CBC, renal/electrolytes, lactate/blood gas, coag, group and screen/crossmatch; cultures if indicated without delaying antibiotics","Prepare for operation and assess severity."),
 p("Early IV broad-spectrum antibiotic covering enteric Gram-negatives and anaerobes per local antibiogram; analgesia, IV PPI and consider NG decompression as appropriate","Treat intra-abdominal contamination and support care."),
 p("Urgent surgical source control with anesthesia/ICU support; reassess resuscitation in parallel","Definitive treatment is time-critical.",true)],"IV PPI alone is not definitive treatment for free perforation with peritonitis."),
 q("Explain & follow-up","Explain to patient/family and discuss aftercare if confirmed perforated ulcer.","Family asks why emergency surgery is needed.","Plain language, source control, uncertainties, prevention.",[
 p("สงสัยกระเพาะหรือลำไส้เป็นรู ทำให้ลมและสิ่งในทางเดินอาหารรั่วเข้าช่องท้อง เกิดการอักเสบและความดันตก","Explain seriousness."),
 p("กำลังให้สารน้ำ ยาปฏิชีวนะและประสานศัลยแพทย์เพื่อควบคุมแหล่งติดเชื้ออย่างเร่งด่วน","Explain priority without guaranteeing outcome.",true),
 p("อธิบายประโยชน์ ความเสี่ยง และทางเลือกกับทีมศัลย์/วิสัญญี ให้โอกาสถามและขอความยินยอมตามสถานการณ์","Respect consent and emergency context."),
 p("หลังคงที่ ประเมิน H. pylori และรักษาหากพบพร้อมยืนยันการกำจัดเชื้อ; ทบทวน NSAID/ปัจจัยเสี่ยง","Recurrence prevention.")],"Do not promise spontaneous closure in diffuse peritonitis and shock.")
 ],
 rapid:[r("Plain-film finding suggesting perforated viscus?","Free intraperitoneal air, e.g. beneath diaphragm on erect chest radiograph.","Absence of free air does not exclude perforation."),r("Most urgent definitive action for free perforation with generalized peritonitis?","Urgent surgical consultation/source control while resuscitating and giving IV antibiotics.","Not PPI alone."),r("Why is lactate useful?","Marker of possible tissue hypoperfusion; trend with circulation and clinical response.","Not a substitute for exam/source control.")]
 },
 {
 id:"gs-pyelonephritis",title:"Acute pyelonephritis",system:"Medicine",priority:"Emergency",
 stem:"หญิงไทย 31 ปี ไข้สูง หนาวสั่น ปวดเอวขวา 2 วัน ก่อนหน้านี้ปัสสาวะแสบขัดและบ่อย",
 task:"แยก lower UTI, pyelonephritis และ obstructed infected system ตรวจที่จำเป็นและวางแผนยาปฏิชีวนะ",
 key:["Fever, flank pain/CVA tenderness and urinary symptoms support upper UTI; assess sepsis and obstructive causes, especially stones.","Obtain urine culture before antibiotics when feasible; use renal function, risk factors and local resistance to select treatment.","Severe illness or inability to tolerate oral medication warrants hospital assessment and IV therapy; infected obstruction needs urgent drainage."],
 refs:[["NICE NG111 acute pyelonephritis antimicrobial prescribing","https://www.nice.org.uk/guidance/ng111/chapter/Recommendations"]],
 stages:[
 q("History","Ask four domains guiding diagnosis and risk.","Urinary symptoms preceded fever and flank pain.","Upper vs lower symptoms, complications, resistance, pregnancy.",[
 p("ถาม dysuria, frequency/urgency, flank pain, fever/chills, nausea/vomiting","Upper urinary involvement vs uncomplicated cystitis."),
 p("ถาม colicky pain, hematuria, stone/procedure/structural history and urine output","Assess infected obstruction or renal compromise.",true),
 p("ถาม previous culture/UTI, antibiotics, hospitalization, allergy and diabetes/immunosuppression","Resistance and complicated infection risk."),
 p("ถาม LMP, pregnancy possibility, vaginal discharge/pelvic pain and oral intake","Pregnancy and alternative diagnoses affect management.")],"Don't treat as simple cystitis when fever and flank pain are present."),
 q("Examination","Assess severity and initial priorities.","BP 96/60, HR 120, RR 24, T 39.4°C, SpO₂98%, alert but dehydrated after repeated vomiting; right CVA tenderness.","Signs of systemic illness; evaluate perfusion and sepsis.",[
 p("ABCDE, serial BP/HR/RR/SpO₂, perfusion, mental state and urine output; urgent senior assessment","Possible sepsis/hypovolemia.",true),
 p("Assess hydration and abdominal tenderness, peritonism, suprapubic tenderness","Volume and alternative diagnosis."),
 p("Assess CVA tenderness bilaterally; right positive supports upper UTI","Localizes urinary tract signs."),
 p("Focused other exam and pregnancy/pelvic evaluation if indicated with consent/chaperone","Exclude competing source safely.")],"Don't decide outpatient treatment on age alone."),
 q("Test interpretation","Interpret urinalysis and labs; select imaging based on risk.","UA nitrite +, LE 3+, WBC >50/HPF; creatinine 1.5 mg/dL (baseline 0.8), WBC 16,800, lactate 2.8; urine pregnancy test negative.","Suggest upper UTI, AKI, possible sepsis; consider obstruction.",[
 p("Pyuria/nitrite and clinical fever/flank pain support acute pyelonephritis (likely bacterial)","Urinalysis alone does not localize infection."),
 p("Creatinine increased from 0.8 to 1.5 suggests AKI; tachycardia/hypotension/lactate raise concern for sepsis/poor perfusion","Monitor and escalate.",true),
 p("Send urine culture and susceptibility before antibiotics if feasible; blood cultures in significant systemic illness, not delaying therapy","Guide definitive antibiotic."),
 p("Renal ultrasound or appropriate imaging for obstruction given AKI/severity; urgent urology if infected obstructed collecting system","Source control may be necessary.",true)],"A positive nitrite doesn't identify organism or susceptibility."),
 q("Treatment","Give initial treatment, antimicrobial approach and escalation.","Unable to retain oral fluids or tablets, BP still low-normal; prior culture unknown; no allergy.","Admission, IV fluids/antibiotic, review results, obstruction.",[
 p("Admit, IV access and isotonic fluid resuscitation as indicated with frequent reassessment; monitor urine and creatinine","Treat compromised circulation and AKI.",true),
 p("Prompt empiric IV agent for hospitalized pyelonephritis, e.g. ceftriaxone if local resistance/severity supports, adjust for culture/renal function; broader treatment if sepsis/resistant risk","Use local Thai antimicrobial protocol; no nitrofurantoin for upper UTI."),
 p("Sepsis/infected obstruction pathway with urgent source control if hydronephrosis/stone plus infection; consult urology","Antibiotic alone may fail if obstructed.",true),
 p("Review IV therapy and culture at 48 h or earlier; step down when stable and PO tolerated to susceptible agent, complete protocol-dependent course","Stewardship with clinical response.")],"Do not give nitrofurantoin or fosfomycin as routine treatment of renal parenchymal infection."),
 q("Counselling","Explain diagnosis and follow-up in Thai.","Patient asks: กินยากระเพาะปัสสาวะอักเสบแล้วกลับบ้านได้ไหม","Different location/severity, admission, culture, return signs.",[
 p("สงสัยติดเชื้อขึ้นไปถึงไต ทำให้ไข้สูงและปวดเอว ต่างจากติดเชื้อเฉพาะกระเพาะปัสสาวะ","Lay diagnosis."),
 p("ตอนนี้อาเจียนและมีสัญญาณไตทำงานผิดปกติ จึงต้องให้น้ำและยาทางหลอดเลือด พร้อมเฝ้าดูความดัน/ปัสสาวะ","Explain admission and monitoring."),
 p("เมื่ออาการดีขึ้น ใช้ยาตามผลเพาะเชื้อและกินจนครบตามแผน นัดทบทวนผลและการทำงานไต","Follow-up and adherence."),
 p("แจ้งทันทีหากซึม หน้ามืด ปัสสาวะน้อย ปวดเอวมากขึ้น หรือไข้ไม่ดีขึ้น/กลับสูง","Safety net.",true)],"Do not promise a single oral cystitis prescription is sufficient.")
 ],
 rapid:[r("Upper vs lower UTI clinical clue?","Fever, chills, flank pain/CVA tenderness or systemic illness favor pyelonephritis.","Dysuria alone does not localize to kidney."),r("Why avoid nitrofurantoin in pyelonephritis?","It does not achieve suitable renal parenchymal concentrations.","Select systemic antibiotic based on susceptibility and severity."),r("What if fever/AKI with obstructing ureteric stone?","Infected obstructed system: emergency urology assessment and drainage plus antibiotics/resuscitation.","Source control cannot be deferred solely for antibiotic response.")]
 }
 ];
 topics.push(...Batch7Learning.guided);
 return Object.freeze({topics});
})();
