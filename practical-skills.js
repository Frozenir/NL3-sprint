/* Physical rehearsal: original teaching checklists, based on the existing station notes
   and linked clinical sources. No appearance of measured competence from text input.
   Procedures are verbal/manikin rehearsals only under trained clinical supervision. */
const PracticalSkills=(()=>{
 const item=(action,check,safety=false)=>({action,check,safety});
 const sheet=(title,setup,steps,report,refs=[])=>({title,setup,steps,report,refs});
 const sheets={
 o02:sheet("Tremor examination","Seated, arms supported; pen, paper and cup for a functional task.",[
 item("Introduce, verify identity, consent and expose both upper limbs.","Patient comfortable; explain that you will compare shaking at rest and in motion."),
 item("Observe both hands relaxed in the lap, then with distraction if needed.","Rest tremor, laterality and distribution."),
 item("Ask patient to hold both arms outstretched, then flex elbows with fingers near each other.","Postural tremor, amplitude and symmetry."),
 item("Finger–nose each side; writing, spiral drawing or cup-holding.","Kinetic tremor versus terminal worsening/dysmetria; effect on function."),
 item("Rapid thumb–index tapping, hand opening and closing; assess passive tone.","Look for decrement and rigidity, not tremor alone."),
 item("Observe rising, walking, arm swing and turning; guard if unsteady.","Parkinsonian or cerebellar features; do not provoke a fall.",true),
 item("Inspect for goitre, warm moist skin and review pulse/medicines.","Potential secondary or enhanced physiological tremor.")
 ],"State duration, distribution, rest/postural/kinetic pattern and associated neurological signs. In this case: bilateral action/postural tremor without clear parkinsonism; essential tremor is likely.",[["Merck · Tremor","https://www.merckmanuals.com/professional/neurologic-disorders/movement-and-cerebellar-disorders/tremor"]]),
 o03:sheet("Cerebellar examination","Safe seated position, sufficient space and an assistant for gait.",[
 item("Confirm onset/last known well and assess immediate neurological stability.","Acute ataxia requires urgent stroke evaluation; do not delay for a long exam.",true),
 item("Listen to speech; inspect eye position, pursue target and assess gaze-evoked nystagmus.","Dysarthria, nystagmus and other eye movement abnormalities."),
 item("Test finger–nose–finger bilaterally with changing target position.","Accuracy, overshoot and intention tremor."),
 item("Ask for alternating palm/dorsum movements or rapid pronation/supination.","Compare rhythm and speed between sides."),
 item("Test heel–shin on both legs while supported.","Heel placement and smoothness along shin."),
 item("Assess tone, power, reflexes and proprioception/sensation.","Identify alternative causes and associated neurological deficits."),
 item("Assess sitting/standing stability and gait with assistance; tandem only if safe.","Wide base, truncal instability, lateral veering; distinguish sensory loss where appropriate.",true)
 ],"Describe right-sided dysmetria, impaired rapid alternating movements and broad-based gait; acute posterior circulation stroke must be considered.",[["Merck · Gait and coordination","https://www.merckmanuals.com/professional/neurologic-disorders/neurologic-examination/how-to-assess-gait-stance-and-coordination"]]),
 o05:sheet("Positional vertigo assessment","Examination couch, space and trained support. Avoid unsafe neck extension or unstable patients.",[
 item("Clarify triggered brief attacks and screen for focal neurological symptoms or continuous vertigo.","If atypical or unsafe, stop and seek urgent assessment; do not use HINTS for brief triggered attacks.",true),
 item("Examine eye movements, cranial nerves, coordination and gait; inspect ears/gross hearing.","Baseline neurological and vestibular findings."),
 item("Explain positional testing, obtain consent and assess cervical/spinal limitations.","Support head and body; defer or modify if unsafe.",true),
 item("For Dix–Hallpike, turn head 45° to test side and assist recline with modest extension.","Observe eyes and symptoms; return safely to sitting."),
 item("Repeat on other side only if safe and needed.","Delayed, transient torsional upbeating nystagmus supports posterior canal BPPV on tested side."),
 item("Explain canalith repositioning and offer supervised treatment or referral.","Use canal-specific repositioning when appropriate; reassess and give return precautions.")
 ],"Report timing, direction and duration of nystagmus and associated findings; avoid diagnosing BPPV from dizziness alone."),
 o06:sheet("Focused abdominal examination","Patient supine, knees supported as necessary; cover private areas.",[
 item("Introduce, confirm consent, assess pain, vital signs and general appearance.","Recognise instability and arrange urgent help before detailed examination.",true),
 item("Inspect for scars, distension, visible masses and jaundice.","Expose abdomen appropriately, maintain privacy."),
 item("Auscultate, then percuss gently as appropriate.","Describe relevant bowel sounds and percussion findings; do not rely on sounds alone."),
 item("Light palpation starting away from pain, then deep palpation if tolerated.","Local tenderness, guarding, masses; avoid repeated painful manoeuvres."),
 item("For RUQ pain, palpate beneath right costal margin during inspiration.","Pain-related inspiratory arrest supports Murphy sign."),
 item("Assess peritonism; examine elsewhere as indicated and summarise.","Stop if severe pain; escalate generalized rigidity, shock or sepsis.",true)
 ],"Describe focal RUQ tenderness/Murphy sign and presence or absence of generalized peritonism; synthesize with ultrasound and labs."),
 o07:sheet("Lumbar radiculopathy examination","Examination couch; shoes off when walking if safe.",[
 item("Ask about bladder/bowel dysfunction, saddle symptoms and progressive weakness.","If suspected cauda equina, urgently escalate rather than complete routine manoeuvres.",true),
 item("Observe posture and gait, heel/toe walking if safe; gentle lumbar ROM.","Observe pain, asymmetry and functional weakness."),
 item("Compare hip flexion, knee extension, ankle dorsiflexion, great toe extension and plantarflexion.","Document side and MRC strength; screen L2–S1."),
 item("Compare relevant dermatomal sensation, including lateral foot.","Record sensory level/distribution."),
 item("Compare patellar and Achilles reflexes.","Reduced ankle jerk can support S1 involvement."),
 item("Supine straight-leg raise with knee extended; ask where symptoms occur.","Concordant radiating leg pain (not hamstring tightness alone) supports radiculopathy; stop if intolerable.")
 ],"Localize root from pain, sensory deficit, weakness and reflexes; report red flags separately."),
 o08:sheet("Median nerve examination","Patient seated, both hands exposed and supported.",[
 item("Inspect both hands including thenar bulk.","Compare wasting, scars and swelling."),
 item("Map light touch in median, ulnar and radial territories.","Compare thumb/index/middle/radial ring with little finger; thenar skin may be spared in CTS."),
 item("Test thumb abduction perpendicular to palm and opposition.","Compare power and functional impairment."),
 item("Perform gentle Phalen wrist flexion for up to about 60 seconds if tolerated.","Reproduction of typical median paraesthesia, not simply wrist pain."),
 item("Tap over median nerve at carpal tunnel for Tinel sign.","Reproduction of distal median distribution symptoms."),
 item("Check neck, proximal nerve and distal neurovascular status as indicated.","Motor deficit or progressive atrophy warrants specialist review.",true)
 ],"State median sensory pattern and objective motor findings; distinguish proximal neuropathy."),
 o17:sheet("Child dehydration assessment","Child with caregiver; obtain current/recent weight, if available.",[
 item("Observe mental state, breathing and vital signs before disturbing the child.","Shock or altered consciousness requires urgent assessment.",true),
 item("Assess peripheral temperature, pulses and capillary refill.","Combine perfusion markers; a normal single sign does not exclude dehydration."),
 item("Observe eyes, tears and mucosal moisture.","Interpret together with baseline and age."),
 item("Observe eagerness/ability to drink when safe.","Inability to drink or lethargy is concerning.",true),
 item("Check skin pinch/recoil on abdomen as appropriate; inspect abdomen.","Consider limitations of skin turgor and malnutrition."),
 item("Ask urine output, losses and intake; compare measured weight with recent baseline.","Weight change and serial exam are more reliable than one isolated sign."),
 item("Classify, state rehydration plan and timing of reassessment.","In this station use the existing WHO some-dehydration pathway; unstable/severe presentations need different escalation.",true)
 ],"Summarize hydration, perfusion, estimated severity and follow-up signs.",[["RCH · Dehydration","https://www.rch.org.au/clinicalguide/guideline_index/dehydration/"]]),
 o19:sheet("Parkinsonism examination","Seated then standing only with appropriate support.",[
 item("Observe facial expression, blink rate, speech and posture.","Hypomimia, hypophonia or other abnormalities."),
 item("Inspect hands relaxed then outstretched; compare sides.","Rest tremor, re-emergent or action component."),
 item("Finger tapping, hand opening/closing and alternating movements.","Look for progressive decrement and slowness."),
 item("Assess passive wrist/elbow tone; activation manoeuvre if appropriate.","Rigidity, asymmetry and cogwheeling."),
 item("Observe standing, gait, arm swing, stride and turning with guard.","Do not perform an unsupported pull test.",true),
 item("Check eye movements, power and relevant atypical signs.","Consider other parkinsonian syndromes.")
 ],"Report bradykinesia with decrement plus rest tremor or rigidity and asymmetry; arrange specialist assessment."),
 o21:sheet("Knee examination","Compare both bare knees; allow seated or supine rest.",[
 item("Inspect gait, standing alignment and quadriceps bulk.","Functional restriction, varus/valgus or wasting."),
 item("Palpate temperature and joint lines; assess effusion.","Look for warmth, tenderness and fluid."),
 item("Compare active then passive flexion/extension.","Pain, restricted range, crepitus."),
 item("Check stability with appropriate gentle ligament testing when indicated.","Avoid painful or unsafe stress testing."),
 item("Assess hip motion and relevant distal neurovascular findings.","Referred pain and alternate pathology."),
 item("Screen for acute hot swollen joint or fever.","Urgent evaluation for infection/crystal disease when indicated.",true)
 ],"State mechanical pain pattern and examination; typical OA may not require routine imaging."),
 o24:sheet("Adult airway safety · manikin only","Supervising trained airway clinician, monitor, oxygen, suction, capnography and rescue equipment.",[
 item("Brief team, confirm indication, airway/physiological risks, roles and backup plan.","Discuss when to stop and summon expert rescue.",true),
 item("Check monitoring, oxygen and mask ventilation, suction, laryngoscope, tube and rescue devices.","Waveform capnography ready before attempt."),
 item("Optimize position and preoxygenation; limit attempts.","Instructor performs or directs simulated attempt; no unsupervised airway instrumentation.",true),
 item("Request sustained exhaled CO₂ waveform; assess actual placement.","Chest movement or breath sounds alone are insufficient.",true),
 item("If no sustained waveform, call expert, reoxygenate, manage unconfirmed tube under expert protocol.","Do not persist with uncertain placement; maintain oxygenation.",true),
 item("After confirmed placement, check depth/bilateral ventilation and monitor waveform continuously.","Document, communicate difficulty and hand over.")
 ],"The supplied scenario has absent sustained CO₂: do not call successful intubation.",[["DAS · 2025 airway drills","https://das.uk.com/wp-content/uploads/2026/04/DAS-2025-Critical-Care-AirDrills-13_04-compressed.pdf"]]),
 o27:sheet("Adult cardiac arrest · manikin only","Resuscitation team and simulation monitor/defibrillator; follow current local ACLS.",[
 item("Safety, responsiveness, abnormal breathing and pulse check within 10 seconds.","Activate code team and begin CPR promptly if arrest.",true),
 item("Demonstrate 100–120 compressions/min, adult depth 5–6 cm, full recoil and minimal pauses.","Rotate compressor about every 2 minutes."),
 item("Provide bag-mask oxygen ventilation and ratio 30:2 before advanced airway.","Obtain IV/IO access and monitor rhythm."),
 item("Identify organized electrical activity without pulse as PEA.","Nonshockable; give indicated epinephrine and search for reversible causes.",true),
 item("During two-minute cycles, assess rhythm/pulse when indicated; resume if pulseless.","Treat reversible cause using team and local protocol."),
 item("Confirm ROSC with pulse and physiological reassessment, not electrical rhythm alone.","Post-arrest oxygenation, ventilation, perfusion, ECG, ICU and handover.",true)
 ],"PEA → CPR and nonshockable algorithm. Second cycle brings palpable pulse, then post-arrest care.",[["AHA · 2025 Adult Cardiac Arrest Algorithm","https://www.heart.org/en/-/media/CPR-Files/CPR-Guidelines-Files/2025-Algorithms/Algorithm-ACLS-CA-250527.pdf"]]),
 o30:sheet("Newborn resuscitation · manikin only","Neonatal-trained team, warmer, appropriately sized ventilation equipment, oxygen/air and monitoring.",[
 item("Team briefing, equipment and thermal preparation; warm, dry, stimulate and position.","Suction only if obstruction, not routinely."),
 item("Assess HR and breathing. Initiate PPV for apnoea or HR below 100 after initial steps.","Term infant starts with air; preductal oximetry and reassess chest rise/HR.",true),
 item("After ineffective PPV, correct mask seal, head position, obstruction and pressure; call trained airway help.","Do not compress before effective ventilation.",true),
 item("If HR remains below 60 after 30 seconds effective ventilation, begin coordinated 3:1 under team protocol.","Two-thumb encircling technique, lower third sternum, one-third AP depth; 100% oxygen."),
 item("After 60 seconds coordinated support, reassess HR and breathing.","HR 78 in scenario: stop compressions, continue ventilation; adrenaline not indicated now.",true),
 item("If HR persists below 60 despite adequate support, use neonatal drug/access protocol with team.","Never use adult dose/ratio.",true),
 item("When HR and breathing recover, wean support as appropriate; monitored care, temperature/glucose and family communication.","Assess need for advanced neonatal care.")
 ],"State what changes at each examiner result, especially ineffective ventilation and improved HR.",[["AHA/AAP · 2025 Neonatal Resuscitation","https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines/neonatal-resuscitation"]]),
 o33:sheet("Adult lumbar puncture · supervised manikin","Trained clinician, sterile equipment, local anaesthetic and labelled specimens. No practice on people without supervision.",[
 item("Verify identity and indication; explain risks and obtain consent.","Include post-LP headache, bleeding, infection and relevant serious risks."),
 item("Assess stability, neurology/raised ICP risk, skin infection, bleeding/antithrombotics and coagulation.","Defer if unsafe; suspected meningitis treatment must not wait for LP or imaging.",true),
 item("Measure paired blood glucose; prepare sterile field, PPE, equipment and tubes.","Use appropriate local anaesthesia and asepsis."),
 item("Position lateral decubitus for opening pressure; identify L3–4/L4–5 interspace.","Maintain comfort and safe positioning; trained clinician demonstrates needle technique."),
 item("Use appropriate atraumatic spinal needle with stylet; request supervised simulation.","Measure opening pressure in lateral position; collect and label specimens per laboratory protocol.",true),
 item("Send cell count/differential, protein/glucose, Gram stain/culture and relevant PCR.","Interpret in context of paired serum glucose and urgency."),
 item("Document procedure, observations and aftercare; monitor and escalate complications.","Review pending results and urgent treatment.")
 ],"Neutrophilic pleocytosis, low CSF-to-serum glucose and high protein support bacterial meningitis; negative Gram stain does not exclude it.",[["Merck · Lumbar puncture","https://www.merckmanuals.com/professional/neurologic-disorders/how-to-do-lumbar-puncture/how-to-do-lumbar-puncture"]]),
 o40:sheet("Shoulder examination","Both shoulders exposed; patient comfortable, avoid forced movements.",[
 item("Inspect both shoulders from front, side and back.","Wasting, deformity, swelling and skin change."),
 item("Palpate relevant joints, bony landmarks and tendons.","Compare warmth and focal tenderness."),
 item("Ask active flexion, abduction, internal and external rotation.","Observe pain, scapular compensation and range."),
 item("Gently compare passive range with stabilization where possible.","Restriction of both active and passive motion, particularly external rotation, supports capsulitis."),
 item("Assess rotator cuff strength within comfortable range.","Distinguish pain-limited effort and weakness."),
 item("Examine neck and distal neurovascular status.","No forced painful testing; urgent assessment for injury, infection or acute neurovascular deficit.",true)
 ],"Report range on both sides, especially external rotation, and distinguish capsular stiffness from isolated weakness.",[["Merck · Shoulder evaluation","https://www.merckmanuals.com/professional/musculoskeletal-and-connective-tissue-disorders/approach-to-the-patient-with-joint-symptoms/evaluation-of-the-shoulder"]]),
 o52:sheet("Radial wrist pain examination","Seated, forearms supported, compare both sides.",[
 item("Inspect wrist/thumb for swelling, erythema and deformity.","Identify trauma or signs of infection."),
 item("Palpate radial styloid and first dorsal compartment; check nearby sites as indicated.","Localize pain and consider competing diagnoses."),
 item("Assess active/passive thumb and wrist range.","Compare comfort and restriction."),
 item("Assess resisted thumb abduction/extension gently.","Reproduction of first-compartment pain."),
 item("Perform a gentle Finkelstein-type provocative assessment only if tolerated.","Reproduction of radial styloid pain; avoid forced movement."),
 item("Check distal sensation, perfusion and motor function.","Escalate acute trauma or neurovascular compromise.",true)
 ],"Describe first dorsal compartment tenderness and pain provocation, supporting de Quervain; consider CMC and other radial-sided wrist pathology.")
 };
 function content(id){
  const s=sheets[id];if(!s)return "";
  return '<section class="skill-sheet"><h2>Practical rehearsal</h2><h3>'+esc(s.title)+'</h3><p>'+esc(s.setup)+'</p><p class="help">Use a study partner or manikin. Tick only after actually demonstrating or verbalising the step. These temporary ticks do not prove clinical competency or affect exam scores.</p><ul class="ticks skill-steps">'+s.steps.map((x,i)=>'<li><label><input type="checkbox" data-skill-check="'+i+'"><span><strong>'+esc(x.action)+'</strong>'+(x.safety?' <span class="step-tag">Safety step</span>':'')+'<span class="help">'+esc(x.check)+'</span></span></label></li>').join("")+'</ul><p class="newdata"><strong>Report to examiner.</strong> '+esc(s.report)+'</p>'+(s.refs.length?'<p class="help">'+s.refs.map(([name,url])=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+'</a>').join(" · ")+'</p>':"")+'</section>';
 }
 return {sheets,content};
})();
