/* Source-calibrated, authored component boundaries for high-yield compound
   rubric criteria. Integers are relative units, not new score weights.
   The guide maps them onto the existing criterion's full weight. A safety
   condition is educational guidance, not an automatic penalty or new scorer. */
const MEQ_DEPTH_SPLITS={
m41:{
"0-0:3":[[2,"ABCDE/assess instability"],[1,"Monitor and obtain IV access"]],
"1-0:0":[[3,"ST elevation"],[2,"Inferior leads II, III, aVF"]],
"3-0:0":[[3,"Primary PCI"],[3,"Predicted 90 min wire crossing is within 120 min"]],
"3-0:1":[[1,"Aspirin as loading treatment"],[1,"162–325 mg (e.g. 300 mg)"],[1,"Non-enteric, chewed PO immediately once"],[1,"Check contraindication and prior load"]],
"3-0:3":[[1,"Urgent transfer to accepting centre"],[2,"Monitored with IV/resuscitation capability"],[1,"Appropriate skilled team"]],
"5-0:3":[[1,"Arrange follow-up"],[1,"Explicit urgent return for chest pain, dyspnoea or syncope"]]
},
m42:{
"1-0:3":[[2,"UA/microscopy for glomerular RBC/casts"],[1,"Quantify protein"]],
"2-0:3":[[2,"Low C3 with relatively preserved C4"],[2,"Raised ASO supports post-streptococcal process"]],
"2-0:4":[[3,"Acute nephritic syndrome"],[3,"Likely post-streptococcal glomerulonephritis"]],
"3-0:2":[[2,"Immediate ABCDE"],[1,"Upright position"],[2,"Oxygen/respiratory support and monitoring"]],
"3-0:5":[[2,"Controlled BP reduction by specialist/local protocol"],[2,"Avoid precipitous hypotension"]],
"4-0:3":[[2,"Repeat complement at about 8 weeks"],[1,"Persistent low C3 requires nephrology reassessment"]]
},
m43:{
"0-0:0":[[2,"Assess airway and protection"],[2,"Maintain cervical spine protection"]],
"2-0:0":[[1,"E2"],[1,"V2"],[1,"M5"],[1,"Total 9, worsening from 13"]],
"3-0:0":[[4,"Epidural (extradural) haematoma"],[2,"Right temporal location"]],
"3-0:1":[[1,"Biconvex/lentiform"],[1,"Extra-axial"],[1,"Hyperdense blood"]],
"3-0:2":[[3,"Mass effect/midline shift"],[3,"Risk of herniation"]],
"4-0:2":[[2,"Latest GCS components"],[1,"Pupils"],[1,"Current vitals"],[1,"CT diagnosis and mass effect"]]
},
m44:{
"0-0:0":[[3,"Appendicitis"],[2,"Ask migration of pain/anorexia"]],
"0-0:1":[[3,"Ectopic pregnancy"],[2,"Ask LMP/pregnancy possibility/bleeding"]],
"0-0:2":[[3,"Ovarian torsion"],[2,"Ask sudden unilateral pain/vomiting"]],
"0-0:3":[[3,"PID or urinary cause"],[2,"Linked discharge/sexual history for PID OR urinary symptoms for urinary cause"]],
"2-0:2":[[2,"Enlarged noncompressible appendix"],[1,"Blind-ending tubular structure"],[2,"Surrounding inflammation"]],
"3-0:2":[[1,"Preoperative antibiotic"],[1,"Enteric Gram-negative cover"],[1,"Anaerobe cover"],[1,"Local allergy/protocol consideration"]]
},
m45:{
"2-0:0":[[2,"Acute asthma exacerbation"],[2,"Severe grade"]],
"3-0:1":[[2,"Controlled supplemental oxygen"],[3,"Target 92–95% in GINA 2026"]],
"3-0:2":[[3,"Repeated inhaled salbutamol/SABA"],[2,"Add ipratropium for severe exacerbation"]],
"3-0:4":[[2,"Consider IV magnesium for inadequate response"],[3,"Reassess deterioration/need for ICU or ventilatory support"]],
"4-0:1":[[3,"ICS-containing controller"],[2,"Avoid SABA-only management"]]
},
m46:{
"3-0:0":[[1,"pH 7.28 acidemia"],[1,"PaCO₂ 68 elevated"],[2,"Acute hypercapnic respiratory acidosis"]],
"3-0:2":[[1,"Controlled oxygen"],[2,"Target 88–92% initially"]],
"3-0:5":[[2,"Antibiotics if indicated"],[2,"Name purulence with worsening symptoms or requiring ventilation"]],
"3-0:6":[[2,"NIV"],[1,"Hypercapnic acidosis indication"],[1,"Assess appropriateness/airway and reassess response"]]
},
m47:{
"3-0:1":[[2,"LP only if safe"],[1,"CSF cell count and differential"],[1,"Paired serum/CSF glucose"],[1,"Protein"],[1,"Gram stain/culture ± PCR"]],
"3-0:2":[[2,"No present CT-first indication; safe to proceed after reassessment"],[2,"State relevant contraindicating findings/new deterioration"]],
"4-0:1":[[2,"Prompt IV meningitis-dose ceftriaxone or cefotaxime"],[1,"Correct adult dosing if giving exact order"],[1,"Add Listeria coverage if risk"],[1,"Adjust resistance cover per local protocol"]],
"4-0:2":[[1,"Dexamethasone when indicated"],[1,"With/before first antibiotic rather than delayed"]]
},
m48:{
"3-0:0":[[2,"Call for help / assess ABCDE"],[2,"Safe supine or appropriate position"],[1,"Avoid sudden standing/walking"]],
"3-0:1":[[2,"Adrenaline/epinephrine"],[1,"IM anterolateral thigh"],[1,"0.5 mg adult (or appropriate weight-based)"],[1,"Immediately; correct 1 mg/mL concentration if stating volume"]],
"3-0:2":[[2,"Repeat IM adrenaline for persistent severe features"],[3,"About 5 minutes"]],
"4-0:2":[[2,"Auto-injector where indicated"],[2,"Demonstrate use"],[1,"Emergency action plan"]]
},
m49:{
"3-0:1":[[2,"Replace potassium"],[2,"DEFER insulin because K 3.1"],[1,"Recheck before insulin (safe local threshold; 3.5 international / 3.3 Thai)"]],
"3-0:2":[[1,"Only once potassium safe"],[2,"IV short-acting insulin 0.1 U/kg/h"],[2,"Serial glucose/ketones/pH/electrolytes/perfusion"]],
"3-0:3":[[2,"Add 5–10% dextrose when glucose <250 per adult consensus"],[1,"Reduce insulin typically to 0.05 U/kg/h"],[2,"Continue until ketoacidosis resolves"]],
"4-0:1":[[2,"Ketones <0.6 mmol/L"],[2,"AND pH ≥7.3 OR bicarbonate ≥18"],[1,"Ideally glucose <200"]],
"4-0:2":[[3,"Transition to SC basal insulin"],[2,"Overlap 1–2 hours before IV insulin stops"]]
},
m50:{
"3-0:0":[[2,"Empty uterus"],[2,"Adnexal mass separate from ovary/free fluid"],[2,"Likely tubal ectopic (not from empty uterus alone)"]],
"3-0:2":[[2,"Repeat vitals and clinical assessment"],[1,"Pain/peritonism or escalating free fluid"],[2,"Suspected rupture → urgent surgery"]],
"4-0:0":[[3,"Ruptured ectopic pregnancy"],[2,"Hemorrhagic shock"]],
"4-0:1":[[2,"ABCDE"],[1,"Large-bore IV access"],[2,"Blood resuscitation as indicated"]]
},
m51:{
"4-0:1":[[2,"Immediate treatment of sustained severe hypertension"],[1,"Appropriate agent (labetalol/hydralazine/nifedipine)"],[1,"Monitored contraindication-based local choice"]],
"4-0:2":[[1,"Magnesium sulfate for seizure prevention"],[1,"Appropriate IV loading and maintenance regimen"],[1,"Monitor respiratory rate/reflexes/urine"],[1,"Calcium gluconate available for toxicity"]],
"4-0:3":[[2,"Stabilize mother"],[1,"Expedite delivery at 34+2 severe features"],[1,"Mode according to obstetric indication"]]
},
m52:{
"3-0:1":[[1,"Uterine massage"],[2,"IV oxytocin first-line"],[1,"Additional uterotonic as needed"],[1,"Contraindications including asthma/hypertension"]],
"3-0:2":[[1,"TXA"],[1,"1 g IV over 10 min"],[1,"Within 3 h of birth"],[2,"Repeat 1 g if bleeding persists 30 min or recurs within 24 h"]],
"3-0:4":[[2,"Inspect genital tract for trauma"],[1,"Assess placenta/tissue"],[2,"Escalate source control"]],
"4-0:1":[[2,"Activate major hemorrhage/transfusion pathway if indicated"],[3,"Correct coagulopathy with appropriate blood products"]]
},
m53:{
"3-0:0":[[2,"GC/CT NAAT"],[1,"HIV test with consent"],[1,"Syphilis test with consent"]],
"3-0:2":[[2,"Ceftriaxone 1 g IM once (Thai 2567 example)"],[2,"Doxycycline 100 mg PO BID 14 d"],[2,"Metronidazole 500 mg PO BID 14 d (or appropriate local equivalent)"],[1,"Eligible nonpregnant, allergy/local protocol"]],
"3-0:3":[[2,"Severe illness, pregnancy or TOA"],[1,"Unable to tolerate oral"],[1,"No response by 72 h"],[1,"Surgical emergency not excluded"]],
"4-0:0":[[2,"Abstain from sex"],[2,"Until treatment achieved for patient and partners"],[1,"Symptoms resolve"]]
},
m54:{
"3-0:1":[[2,"NPO"],[1,"Analgesia"],[2,"Early pediatric surgical/radiology consult"]],
"4-0:0":[[3,"Image-guided air/contrast enema reduction"],[2,"Appropriate stable uncomplicated case and surgical backup"]],
"4-0:1":[[2,"Surgery for perforation/peritonitis"],[1,"Unstable patient"],[1,"Failed reduction"]]
},
m55:{
"2-0:3":[[1,"No recurrence within 24 h"],[1,"Complete recovery"]],
"3-0:2":[[2,"Treat AOM with analgesia"],[2,"Antibiotic indicated under 2 with fever ≥39°C"],[1,"Check allergy and guideline"]],
"4-0:0":[[2,"Side position"],[1,"Protect from injury"],[2,"Nothing in mouth"]],
"4-0:1":[[1,"Time seizure"],[2,"Emergency help if ≥5 minutes"],[2,"Breathing difficulty/focal or recurrent seizure"]]
},
m56:{
"3-0:1":[[2,"Dexamethasone"],[2,"Severity-appropriate dose using local guideline"],[1,"Appropriate route; no needless distress"]],
"3-0:2":[[3,"Nebulized adrenaline"],[2,"Significant/severe stridor with distress"]],
"4-0:2":[[2,"Observe after last nebulized adrenaline"],[2,"RCH minimum 3 h or supported local protocol"],[1,"Longer if severe/poor access"]]
},
m57:{
"3-0:0":[[2,"Bite cells/polychromasia"],[1,"Oxidative hemolysis"],[2,"G6PD deficiency most likely"]],
"3-0:2":[[2,"DAT"],[2,"Positive supports immune hemolysis"],[1,"Negative supports nonimmune with context"]],
"3-0:3":[[2,"G6PD activity"],[1,"False-normal during attack due to young RBCs"],[2,"Repeat after recovery ~2–3 months"]]
},
m58:{
"3-0:2":[[2,"Diagnostic paracentesis"],[1,"Cell count/differential"],[1,"Culture"],[1,"Albumin and protein"]],
"4-0:0":[[1,"SAAG 1.7"],[1,"Portal hypertension"],[1,"PMN 80"],[1,"Below SBP threshold 250/µL"]],
"4-0:1":[[2,"Sodium restriction"],[1,"Appropriate diuretics"],[1,"Renal/electrolyte monitoring"]]
},
m59:{
"3-0:1":[[2,"IV calcium promptly for ECG changes"],[2,"Appropriate salt/dose/rate per formulation/local protocol"],[1,"Repeat ECG/monitor"]],
"3-0:2":[[2,"IV regular insulin + glucose (e.g. 10 U +25 g UKKA)"],[1,"Monitor and prevent hypoglycemia"],[1,"Salbutamol adjunct if indicated"],[1,"Not sole therapy / reassess"]],
"3-0:4":[[2,"Urgent senior/nephrology"],[1,"Serial K and ECG"],[2,"Serial glucose ≥6 h per protocol / rebound vigilance"]]
},
m60:{
"2-0:3":[[1,"Imaging when diagnosis uncertain"],[2,"Two of three diagnostic criteria"]],
"4-0:0":[[2,"Crystalloid with reassessment"],[1,"Analgesia"],[1,"Antiemetic"]],
"4-0:3":[[2,"ERCP if cholangitis or selected ongoing obstruction"],[2,"Not routinely in uncomplicated disease"]]
},
m61:{
"3-0:2":[[2,"Persistent shock plus free fluid = likely intra-abdominal hemorrhage"],[1,"Large-bore IV access"],[2,"Blood products/major hemorrhage protocol"]],
"3-0:5":[[1,"TXA indicated and within 3 h"],[2,"1 g IV over 10 min"],[2,"Then 1 g over 8 h"]],
"4-0:1":[[2,"No CT while unstable"],[2,"Would delay definitive bleeding control"]]
},
m62:{
"3-0:1":[[2,"Quality sputum samples incl early morning"],[2,"Rapid molecular TB testing"],[2,"AFB smear/culture"]],
"4-0:0":[[2,"Susceptible TB intensive phase 2HRZE"],[2,"Continuation 4HR"],[1,"Weight-based current Thai guideline / confirm eligibility"]]
},
m63:{
"2-0:2":[[2,"WHO some dehydration"],[2,"Sunken eyes and eager drinking"],[1,"Confirm other signs; not shock from supplied data"]],
"3-0:0":[[2,"ORS for some dehydration"],[2,"75 mL/kg over 4 h"],[1,"Small frequent amounts"],[1,"Reassess/tailor"]],
"3-0:3":[[2,"NG/IV if oral fails"],[2,"IV urgent if severe/unstable"]]
},
m64:{
"4-0:0":[[2,"ST elevation II, III, aVF"],[1,"Reciprocal depression I/aVL"],[2,"Inferior STEMI"]],
"4-0:1":[[1,"V4R elevation"],[1,"RV infarct"]],
"4-0:4":[[2,"Hypotension with clear lungs"],[2,"RV preload sensitivity"],[1,"Urgent reperfusion"]]
},
m65:{
"5-0:0":[[2,"Complete Kawasaki disease"],[1,"Fever ≥5 days"]],
"5-0:4":[[1,"Extremity changes"],[1,"Cervical lymphadenopathy"]],
"6-0:1":[[2,"IVIG"],[2,"2 g/kg single infusion"],[1,"Monitored administration"]],
"7-0:0":[[2,"Cardiology follow-up"],[1,"Echo ~1–2 weeks"],[1,"Echo ~4–6 weeks/individualize"]]
},
m66:{
"4-0:3":[[2,"Narrow pulse pressure"],[1,"Delayed CRT/cool hands"],[2,"Compensated shock despite preserved SBP"]],
"6-0:1":[[2,"Prompt isotonic crystalloid per dengue shock pathway"],[2,"Case-specific Thai compensated adult example or safe equivalent"],[1,"Adjust to comorbidity/response, not for decompensated shock"]],
"6-0:2":[[2,"Repeat perfusion/pulse pressure"],[1,"Urine output"],[2,"Hematocrit trend guides fluid adjustment"]],
"6-0:3":[[2,"Persistent shock: evaluate bleeding and leakage"],[1,"Other causes"],[2,"Escalate care"]]
},
m67:{
"4-0:4":[[2,"Hydronephrosis with ureteric calculus"],[2,"Obstruction"],[2,"Infected system requires source control"]],
"5-0:3":[[2,"Recognize risk of septic shock"],[2,"Do not label without post-resuscitation vasopressor and lactate evidence"]],
"6-0:4":[[2,"Urgent urology consultation"],[2,"Decompression by ureteric stent OR nephrostomy"]],
"6-0:6":[[1,"Urine output"],[1,"Renal function"],[1,"Fluid balance"],[1,"Lactate/perfusion trend"]]
},
m68:{
"4-0:2":[[1,"Elevated lactate"],[1,"Poor perfusion"],[2,"Shock"]],
"6-0:3":[[2,"Base blood need on active hemorrhage/shock"],[1,"Cardiac comorbidity"],[1,"Restrictive threshold only when stable"]],
"6-0:5":[[2,"Urgent endoscopy after initial stabilization"],[2,"Endoscopic hemostasis if high-risk lesion"]],
"7-0:2":[[2,"Confirm eradication with appropriate active test"],[1,"At appropriate post-treatment interval / medication washout"]]
},
m69:{
"3-0:2":[[2,"Hold PPI ~2 weeks before active test"],[2,"Antibiotic/bismuth ~4 weeks if safe"]],
"4-0:2":[[2,"No active infection on reliable test"],[2,"No routine eradication antibiotic"]],
"5-0:0":[[2,"Functional dyspepsia"],[1,"Predominant epigastric pain/burning"]]
},
m70:{
"4-0:3":[[1,"Urea >7 mmol/L"],[1,"RR ≥30"],[2,"CURB-65 score =2"]],
"5-0:1":[[2,"Pleural pH 7.08 (≤7.2)"],[2,"High risk; drainage if safe"]],
"6-0:1":[[2,"Timely ultrasound-guided pleural drainage by trained team"],[1,"Small-bore often appropriate initially"]],
"6-0:5":[[1,"Repeat imaging if no response"],[2,"Specialist additional drainage/intrapleural or surgical options"]]
},
m71:{
"2-0:0":[[2,"Ventricular fibrillation"],[1,"Shockable rhythm"]],
"2-0:4":[[2,"Resume CPR immediately after shock"],[1,"Recheck rhythm after ~2 min"]],
"3-0:1":[[2,"Epinephrine 1 mg IV/IO"],[1,"During CPR after second shock"]],
"6-0:3":[[1,"Appropriate fluids/vasopressor"],[2,"MAP ≥65 and reassess"]]
},
m72:{
"4-0:4":[[2,"Two adult diagnostic components sufficient after exclusion"],[2,"US or AMH not necessary here"]],
"5-0:2":[[2,"Regular progestogen when combined pill unsuitable"],[1,"Endometrial protection"]],
"7-0:3":[[2,"Letrozole first-line"],[1,"Anovulatory PCOS without other infertility factors"],[1,"Clinician-supervised"]]
},
m73:{
"2-0:1":[[1,"18% trunk extent as described"],[1,"4.5% one arm area as described"],[2,"TBSA 22.5%"]],
"5-0:0":[[1,"Coefficient 2 (specified ABA)"],[1,"70 kg ×22.5"],[1,"3,150 mL/24 h"]],
"5-0:1":[[1,"Half = 1,575 mL"],[1,"First 8 h from injury"]],
"5-0:2":[[1,"1,575−300=1,275 mL"],[1,"1,275/7≈182 mL/h"]],
"5-0:3":[[1,"Titrate to perfusion and UO"],[1,"0.5 mL/kg/h (35 mL/h)"]]
},
m74:{
"3-0:0":[[2,"Ventilation ineffective (no chest rise)"],[1,"Do not start compressions based on ineffective interval"]],
"4-0:0":[[1,"HR remains <60"],[2,"After ≥30 s effective ventilation → compressions"]],
"4-0:1":[[2,"3:1 coordinated ratio"],[1,"90 compressions +30 breaths/min"]],
"5-0:0":[[1,"HR <60"],[2,"Despite effective PPV and 60 s coordinated compressions → epinephrine"]],
"5-0:1":[[1,"IV/UVC route"],[1,"0.01–0.03 mg/kg"],[1,"0.1 mg/mL concentration (0.1–0.3 mL/kg)"]],
"6-0:3":[[1,"Urgent neonatal specialist"],[1,"Term moderate/severe encephalopathy"],[1,"Cooling eligibility within 6 h per protocol"]]
},
m75:{
"4-0:0":[[2,"Unstable open-book/AP compression pelvic fracture"],[2,"Likely pelvic hemorrhage"]],
"5-0:1":[[1,"TXA within 3 h, 1 g IV over 10 min"],[1,"Then 1 g over 8 h"]],
"6-0:0":[[2,"Immediate damage-control/pelvic stabilization"],[1,"No delaying for CT during instability"]],
"6-0:4":[[1,"RUG/urology before blind urethral catheter"],[1,"After immediate life threats controlled"]]
},
m76:{
"4-0:1":[[1,"Persistent vasopressors needed to MAP≥65"],[1,"Lactate >2 after fluids"],[1,"Septic shock"]],
"5-0:1":[[1,"Norepinephrine first-line persistent shock"],[1,"MAP ~65, monitor access/perfusion"]],
"5-0:2":[[2,"Appropriate broad IV aerobic/anaerobic regimen"],[1,"Adjust AKI/allergy/local resistance"]],
"6-0:0":[[2,"Urgent evacuation of infected retained products by OB"],[1,"After initial resuscitation and antibiotics underway"],[1,"Method individualized by GA/skill"]]
},
m77:{
"4-0:2":[[1,"Disabling ischemic stroke in IVT window"],[1,"Eligible if full checklist confirms"],[1,"Prompt IVT"]],
"4-0:3":[[1,"Left M1 LVO"],[1,"NIHSS 15 / independent baseline / early time"],[1,"Urgent thrombectomy"]],
"5-0:0":[[1,"Choose ONE thrombolytic, valid dose formula"],[1,"Correct total dose or approved product weight-band regimen"],[1,"Correct IV delivery (TNK bolus or alteplase bolus and remainder)"],[1,"Correct limits/duration"]],
"5-0:1":[[1,"Eligibility, weight/local protocol check"],[1,"BP <185/110 before IVT"]],
"5-0:3":[[1,"No routine antithrombotic during first 24 h"],[1,"Repeat imaging before use"]]
},
m78:{
"3-0:1":[[2,"Graves disease"],[1,"Positive TRAb"],[1,"Diffuse vascular goitre"]],
"5-0:0":[[1,"Stop antithyroid drug"],[1,"Fever/sore throat/mouth ulcers"],[2,"Urgent clinical evaluation and CBC/differential"]],
"6-0:0":[[2,"FT4/FT3 improvement"],[2,"TSH recovery can lag"]],
"7-0:1":[[1,"PTU if ATD needed first trimester"],[1,"Review possible switch after and avoid self-changing"]]
},
m79:{
"4-0:0":[[2,"Immediate synchronized cardioversion"],[2,"Because unstable due to AF (shock/ischemia/pulmonary edema)"]],
"4-0:2":[[1,"Avoid verapamil/diltiazem low EF"],[1,"Do not initiate/escalate beta blocker in severe decompensation"],[1,"Consider when stable"]],
"4-0:3":[[1,"AF prolonged/uncertain duration"],[1,"≥3 weeks therapeutic anticoagulation OR imaging-guided exclusion"],[1,"Then elective cardioversion"]],
"5-0:0":[[1,"Heart failure +1"],[1,"HTN +1"],[1,"Age 65–74 +1"],[1,"Diabetes +1 (total 4)"]]
},
m80:{
"2-0:1":[[2,"Topical antipseudomonal antibiotic"],[1,"Appropriate to local ophthalmology formulary"]],
"4-0:0":[[2,"Microbial keratitis/corneal ulcer"],[1,"Likely bacterial"],[1,"Central, vision-threatening"]],
"4-0:2":[[1,"Specialist corneal scraping"],[1,"Microscopy/Gram stain"],[1,"Culture/susceptibility for significant lesion"]],
"5-0:0":[[2,"Urgent intensive topical broad-spectrum antibacterial"],[1,"Antipseudomonal cover"],[1,"According to severity/ophtho/local resistance; specimens if no delay"]]
}
};
/* Specific unsafe contradictions for the relevant block. These must not be
   used to infer negative scores elsewhere. */
const MEQ_DEPTH_SAFETY={
m41:{"2-0:3":"Nitrates despite hypotension or suspected RV infarct.","3-0:5":"Waiting for troponin before activating reperfusion."},
m42:{"3-0:5":"Rapid uncontrolled BP reduction."},
m43:{"2-0:2":"Delaying airway help despite loss of protection.","3-0:3":"Observation alone despite deterioration and mass effect."},
m44:{"1-0:2":"Assuming pregnancy impossible without testing."},
m45:{"3-0:4":"Sedation or no escalation despite exhaustion/silent chest."},
m46:{"3-0:2":"Uncontrolled oxygen in this hypercapnic but perfusing patient."},
m47:{"3-0:1":"LP despite an unsafe neurological or unstable status.","3-0:3":"Delaying empiric antibiotics for CT or LP."},
m48:{"3-0:1":"Antihistamine/steroid first, subcutaneous/IV bolus instead of indicated IM, or unsafe concentration/dose."},
m49:{"3-0:1":"Starting insulin at K 3.1 before replacement.","3-0:3":"Stopping insulin solely at the glucose threshold."},
m50:{"4-0:3":"Waiting on serial hCG or methotrexate for suspected unstable rupture."},
m51:{"4-0:1":"Observing sustained severe-range BP without treatment.","4-0:2":"Magnesium without toxicity monitoring or an unsafe regimen."},
m52:{"3-0:2":"Using a clearly unsafe TXA dose/route or delaying its indicated administration."},
m53:{"3-0:2":"Inadequate empiric cover or unsafe regimen despite contraindication."},
m54:{"4-0:0":"Enema reduction in unstable/perforated/peritonitic patient."},
m55:{"4-0:0":"Put an object or medication in the mouth during seizure."},
m56:{"3-0:0":"Needlessly agitating a severely obstructed child."},
m57:{"3-0:3":"Rule out G6PD from a normal test during acute hemolysis alone."},
m58:{"3-0:2":"Withhold diagnostic paracentesis merely because afebrile."},
m59:{"3-0:1":"No calcium despite ECG changes or unsafe product dose.","3-0:2":"Insulin without glucose/monitoring safeguards.","3-0:4":"No post-insulin glucose surveillance."},
m60:{"4-0:2":"Routine prophylactic antibiotics solely for sterile pancreatitis."},
m61:{"2-0:2":"Wait for film before decompression of unstable tension pneumothorax.","4-0:1":"Send unstable patient to CT before hemorrhage control."},
m62:{"4-0:0":"Assume susceptibility or ignore resistance results."},
m63:{"3-0:3":"Persist with oral-only fluids in shock or clinical instability."},
m64:{"4-0:4":"Nitrates or unmonitored delays despite RV-related hypotension."},
m65:{"6-0:6":"Delay indicated treatment to await echo."},
m66:{"6-0:1":"Unmonitored fixed aggressive fluids or apply compensated regimen to decompensated shock.","6-0:5":"Prophylactic platelets based only on count."},
m67:{"6-0:4":"Antibiotics alone with no urgent decompression of infected obstruction."},
m68:{"6-0:3":"Delay necessary blood in active shock solely for stable-patient Hb threshold."},
m69:{"4-0:2":"Empiric eradication despite a reliable negative active test without another indication."},
m70:{"6-0:1":"Ignore drainage indication of infected, septated effusion."},
m71:{"2-0:4":"Delay CPR after shock.","3-0:1":"Delay shock/CPR to give drug."},
m72:{"4-0:4":"Diagnose based only on LH:FSH or ovarian appearance."},
m73:{"5-0:3":"Follow a fixed fluid formula regardless of response."},
m74:{"3-0:0":"Compress before effective ventilation.","4-0:0":"Compress when HR ≥60 or before adequate ventilation.","5-0:1":"Concentrated IV epinephrine or unsafe neonatal dose."},
m75:{"6-0:0":"CT before control of ongoing hemorrhage in unstable patient.","6-0:4":"Blind urethral catheter despite suspected injury."},
m76:{"6-0:0":"Wait for fever/cultures to fully resolve before urgent source control."},
m77:{"5-0:0":"Give both thrombolytics or unsafe dose; give IVT despite contraindication.","5-0:3":"Routine antithrombotic before 24h imaging after IVT."},
m78:{"5-0:0":"Continue methimazole despite warning signs of agranulocytosis without assessment."},
m79:{"4-0:2":"Diltiazem/verapamil despite low EF.","4-0:3":"Unprotected elective cardioversion of prolonged/uncertain AF."},
m80:{"5-0:0":"Delay urgent ophthalmic antibiotic care for unavailable testing.","5-0:2":"Unsupervised topical steroid, patch or home anesthetic."}
};

/* Review edition 4: preserve version 3 allocations; these additional blocks
   use only independently identifiable elements of the existing authored key.
   Relative units are educational editorial allocations, not examiner marks. */
const MEQ_REVIEW_SPLITS={
 m41:{"3-0:4":[[2,"Communicate symptom and ECG times"],[1,"Communicate vital signs"],[1,"Communicate RV findings"],[1,"Communicate treatments already given"]]},
 m42:{"3-0:4":[[3,"Control fluid overload with a loop diuretic if appropriate"],[1,"Strict fluid balance"]]},
 m43:{"2-0:2":[[2,"Assess airway and ventilation"],[2,"Urgent skilled airway team if airway protection is inadequate"]]},
 m44:{"1-0:0":[[2,"Provide analgesia; do not withhold pain relief"],[2,"Reassess"]]},
 m45:{"3-0:0":[[2,"ABCDE assessment"],[1,"Monitor"],[2,"Call senior clinician"]]},
 m47:{"3-0:0":[[1,"Blood cultures"],[1,"CBC"],[1,"Glucose"],[1,"Renal function and electrolytes"]]},
 m48:{"3-0:3":[[1,"Oxygen"],[1,"IV access"],[2,"Rapid isotonic crystalloid"],[1,"Reassess response"]]},
 m49:{"3-0:0":[[3,"IV isotonic crystalloid"],[2,"Assess perfusion and fluid status"]]},
 m50:{"3-0:1":[[2,"Quantitative β-hCG"],[1,"CBC"],[1,"Blood group/Rh"],[1,"Crossmatch"]]},
 m51:{"3-0:1":[[2,"CBC including platelets"],[1,"Creatinine"],[1,"AST/ALT"],[1,"Assess urine protein"]]},
 m52:{
  "3-0:0":[[2,"Call obstetric haemorrhage team"],[1,"ABC assessment"],[1,"Monitoring"],[1,"IV access"]],
  "3-0:3":[[2,"IV fluids/blood products guided by haemodynamics and bleeding"],[1,"CBC"],[1,"Coagulation and fibrinogen"],[1,"Crossmatch"]]
 },
 m54:{"3-0:0":[[2,"Assess ABC and perfusion"],[1,"IV access"],[2,"Fluids as needed"]]},
 m55:{
  "3-0:1":[[1,"No routine EEG in this well child with simple febrile seizure without concerning findings"],[1,"No routine neuroimaging in this well child without concerning findings"],[1,"No routine LP in this well child without concerning findings"]],
  "3-0:3":[[2,"Acute seizure protocol if ongoing convulsion ≥5 min"],[2,"Benzodiazepine as indicated for ongoing convulsion"]]
 },
 m56:{"3-0:3":[[2,"Oxygen if hypoxaemic"],[3,"Early senior/airway team if severe"]]},
 m58:{"3-0:0":[[1,"CBC"],[1,"Liver profile"],[1,"Albumin"],[1,"INR"],[1,"Renal function and electrolytes"]]},
 m59:{"3-0:0":[[3,"Immediate ECG and cardiac monitoring"],[2,"Repeat specimen if needed without delaying treatment"]]},
 m61:{"3-0:3":[[1,"Pelvic stabilisation if indicated"],[1,"Early trauma team"],[2,"Definitive haemorrhage control"]]},
 m62:{"3-0:0":[[1,"Mask"],[1,"Good ventilation"],[2,"Airborne precautions until infectiousness is assessed"]]},
 m63:{"3-0:2":[[2,"Replace ongoing losses"],[1,"Reassess tolerance"],[1,"Reassess clinical hydration"]]},
 m68:{"4-0:4":[[2,"Recognise high-risk UGIB requiring admission"],[1,"Resuscitation"],[2,"Urgent endoscopic assessment"]]},
 m78:{"2-0:0":[[2,"TSH"],[1,"Free T4"],[1,"Free or total T3 when indicated"]]}
};
