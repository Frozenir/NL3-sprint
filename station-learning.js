/* Full-station question drills from the existing original station rubric and notes.
   Existing authored guided questions retain their IDs and indices. The drill is
   educational self-marking only; the exam's rubric and recorded marks are unchanged. */
const StationLearning=(()=>{
 const proc={
  o24:[
   ["Team and indication","You are assisting the supervising airway clinician. What must you establish before attempting an airway?","The patient has impaired airway protection but is still perfusing.","supervision indication risk physiology brief plan"],
   ["Equipment and monitoring","State the equipment and monitoring checks before the attempt.","The team has arrived; prepare the airway station.","suction oxygen_supply laryngoscope tube rescue monitoring capno_ready"],
   ["Preparation and attempt","Describe preparation and the supervised attempt, including when to stop.","Equipment is ready. BP 128/76, HR 98, SpO₂ 98% with oxygen.","position preoxygenate attempt_limit view simulated_attempt"],
   ["Confirmation and immediate decision","How do you confirm placement and respond to this result?","After the instructor's simulated attempt: chest movement present, breath sounds equivocal and no confirmed visual passage. On requesting waveform capnography, there is no sustained exhaled CO₂.","waveform interpret_absence not_chest_only call_help"],
   ["Rescue and handover","The waveform remains absent. Describe the rescue plan and what to do after confirmed placement.","No sustained exhaled CO₂. Do not assume successful intubation.","oxygen_rescue remove reassess depth continuous document"]
  ],
  o27:[
   ["Recognition","Demonstrate the initial assessment and call for help.","Adult collapses on the ward.","safety response breathing pulse recognize activate"],
   ["High-quality CPR","Specify compression and ventilation technique and access.","No response, abnormal gasping, no central pulse.","compress rate depth recoil switch vent ratio access"],
   ["First rhythm","Interpret the organized rhythm and state the immediate drug/rhythm strategy.","Organized wide-complex rhythm 36/min; no central pulse.","initial_rhythm dx_pea no_shock epi epi_repeat reversible chart"],
   ["First reassessment","State the reassessment and cause-directed decisions.","After first 2-minute cycle: organized rhythm 48/min, no pulse. Missed dialysis; POC K 7.1 mmol/L, pH 7.15.","cycle1 recheck1 pulse1 continue_pea potassium hyperkalemia treat_cause"],
   ["Second reassessment and aftercare","State how you confirm recovery and manage the next phase.","After second cycle: sinus rhythm 96/min, palpable central pulse; BP 92/58.","cycle2 rhythm2 pulse2 rosc bp2 post_resp post_care handover"]
  ],
  o30:[
   ["Preparation and first actions","What do you do before and immediately after birth?","Term newborn not crying and with poor tone.","team warm equipment initial_care suction_only initial_step"],
   ["Initial reassessment and ventilation","Specify the next intervention and what you monitor.","After initial steps: HR 80/min and persistent apnoea.","hr1 breathing1 start_ppv air21 ppv_rate preductal initial_ppv"],
   ["Ineffective ventilation","The initial ventilation has failed. What do you reassess and correct?","After 30 seconds: HR 55/min, no chest rise.","hr2 chest2 ineffective defer_compressions correct alternative_airway corrected_ppv"],
   ["Effective ventilation but persistent bradycardia","What is the next coordinated intervention? State technique and reassessment timing.","After corrected effective PPV for 30 seconds: HR 52/min, bilateral chest rise.","hr3 chest3 compress_indicated ratio thumbs sternum depth oxygen100 compress_rate compress_interval"],
   ["Response to coordinated support","Interpret the response and state next steps, including the conditional medication decision.","After 60 seconds of coordinated support: HR 78/min, still apnoeic.","hr4 breathing4 stop_compress epi_not_indicated epi_conditional continued_ppv"],
   ["Recovery","How do you reassess and manage the infant now?","After continued PPV: HR 132/min and regular spontaneous breathing.","hr5 breathing5 recovery titrate_oxygen post_care encephalopathy family"]
  ],
  o33:[
   ["Consent and indication","Explain the purpose and risks before proceeding.","Supervised adult diagnostic LP in a patient with suspected meningitis.","identity consent risks"],
   ["Safety and contraindications","State the required assessments, tests and circumstances in which you would defer LP.","No safety findings have yet been provided; suspected bacterial meningitis must be treated promptly.","stability neuro site bleeding coag glucose defer no_delay"],
   ["Preparation and supervised technique","Describe positioning, equipment, asepsis, supervision and the planned measurements.","Stable, GCS 15, no focal deficit/papilloedema/seizure or local infection; platelets 240k, INR 1.0, paired serum glucose 105 mg/dL.","sterile position level local needle simulation pressure"],
   ["Specimens and interpretation","List tests, interpret the CSF and state immediate treatment.","OP 28 cm H₂O; cloudy CSF WBC 2160/µL (92% neutrophils), RBC 12, protein 210 mg/dL, glucose 24 mg/dL; Gram stain no organisms seen; culture/PCR pending.","csf specimens interpret antibiotics label aftercare"]
  ]
 };
 // Tailored clinical focus cues prevent the entire station from becoming an undifferentiated checklist.
 const focus={
 o01:"time-critical chest pain and competing diagnoses",o02:"the tremor pattern, triggers and impact on function",o03:"acute unsteadiness and posterior circulation warning signs",o04:"headache phenotype and secondary-headache red flags",o05:"brief positional vertigo versus central or other peripheral causes",o06:"abdominal pain and surgical red flags",o07:"radicular pain, neurological deficit and serious spinal pathology",o08:"distribution of hand paraesthesia and functional impact",o09:"pregnancy dating, maternal risks and screening",o10:"the bleeding pattern, pregnancy possibility and anaemia",o11:"growth, feeding, development and prevention",o12:"diet, anaemia symptoms and inherited or acquired causes",o13:"sources of fever, illness severity and hydration",o14:"the patient's understanding, preferences and support",o15:"the seizure description, recovery and dangerous alternatives",o16:"symptoms, infectious exposure and barriers to treatment",o17:"fluid losses, intake, urine and behaviour",o18:"the exposure, timing, source and relevant baseline risks",o19:"motor and nonmotor symptoms, function and falls",o20:"age in hours, jaundice onset, feeding and risk factors",o21:"mechanical pain, functional limitation and inflammatory warning signs",o22:"ischaemic symptoms, time course and competing emergencies",o23:"distribution of weakness, respiratory/bulbar risks and triggers",o25:"the reason for testing, exposure and understanding of results",o26:"bleeding severity, perfusion symptoms and precipitating risks",o28:"glycaemic control, complications and treatment barriers",o29:"bleeding quantification, endometrial risk and instability",o31:"obstruction symptoms, previous surgery and strangulation risk",o32:"asthma severity, prior attacks and current therapy",o34:"screening history, symptoms, risk and concerns",o35:"bleeding, pain, pregnancy history and preferences",o36:"feeding practice, milk supply, work routine and priorities",o37:"time since intercourse, contraceptive history and patient preferences",o38:"headache pattern, medication use and red flags",o39:"symptom duration, trajectory and complication signs",o40:"pain, stiffness, function and systemic risk factors",o41:"sleep pattern, mood, function and safety",o42:"acute respiratory symptoms, recurrence and menstrual relationship",o43:"sudden headache onset and neurological warning signs",o44:"limb symptoms, onset and vascular risks",o45:"hip pain, function and risk factors for bone pathology",o46:"newborn screening context, feeding and symptoms"
 };
 const startIds=new Set(["intro","identity","consent","privacy","exposure","chaperone"]);
 const ending=/^(follow|followup|teach|teachback|questions|safety_net|summary|explain_urgent)$/;
 const groups=(xs,n)=>Array.from({length:Math.ceil(xs.length/n)},(_,i)=>xs.slice(i*n,(i+1)*n));
 function point(c,x,guide){
  const fact=ClinicalProfiles.cases[c.id]?.facts.find(f=>f.id===x.fact),tip=guide.criteria?.[x.id]||[];
  const phrase=fact?(OSCE_PHRASES[c.id]?.[x.label]||""):"";
  return {criterion:x.id,answer:phrase?phrase+" — "+x.label:x.label,why:(tip[0]&&tip[0]!==x.label?tip[0]:fact?"Ask this as its own focused question.":"Credit only this specific action or finding in the case context.")+(fact?" Scripted response: "+fact.answer:""),insufficient:tip[1]||"",marks:x.weight||1,critical:!!x.critical};
 }
 function build(c){
  const info=StudyBenchmark.get(c.id),items=StrictRubric.station(c.id).items,stages=[];
  const append=(stage,question,context,xs,extra={})=>{
   if(!xs.length)return;
   stages.push({stage,question,context,hint:"Recall each action or finding separately. "+(xs.some(x=>x.critical)?"Include the safety decisions.":""),points:xs.map(x=>point(c,x,info)),trap:c.pitfall,...extra});
  };
  if(proc[c.id]){
   for(const [name,question,context,ids] of proc[c.id])append(name,question,context,ids.split(" ").map(id=>items.find(x=>x.id===id)));
  } else {
   const initial=items.filter(x=>x.category==="Communication"&&startIds.has(x.id)),
    history=items.filter(x=>x.fact||x.category==="History & patient perspective"),
    exam=items.filter(x=>x.category==="Physical examination"),
    tests=items.filter(x=>x.category==="Investigations"),
    plan=items.filter(x=>x.category==="Clinical assessment & plan"),
    end=items.filter(x=>!initial.includes(x)&&!history.includes(x)&&!exam.includes(x)&&!tests.includes(x)&&!plan.includes(x));
   const f=focus[c.id],a=actors[c.id];
   const batches=(arr,n,title,ask,context,extra)=>groups(arr,n).forEach((xs,i,all)=>append(title+(all.length>1?" · "+(i+1)+"/"+all.length:""),ask(xs.length,i),context,xs,extra));
   append("Opening the encounter","Introduce yourself and demonstrate the opening steps.", "You are meeting the patient or caregiver for the first time.",initial);
   const danger=history.filter(x=>x.critical),background=history.filter(x=>!danger.includes(x)&&/meds|medication|allerg|family|pmh|medical|prior|previous|smok|alcohol|occupation|support|concern|barrier|risk|history/i.test(x.id.replace(/^h_/,""))),symptoms=history.filter(x=>!danger.includes(x)&&!background.includes(x));
   append("Presenting symptoms","Ask the key questions to characterise "+f+".","The patient has not yet given these details.",symptoms);
   append("Danger signs","Ask additional questions that specifically screen for dangerous alternatives or urgent deterioration.","Do not assume that an apparently well patient is safe.",danger);
   append("Background and patient perspective","Ask about relevant past history, exposures, treatment, risks and the person's concerns as applicable.","Finish the targeted history.",background);
   // Examination and investigations are asked before their findings are revealed.
   batches(exam,7,"Focused examination",n=>"Describe "+n+" examination assessments you would perform or request. Include technique where relevant.", "Explain the purpose and request findings from the examiner.");
   batches(tests,6,"Investigations",n=>"Which "+n+" specific investigations or results should you request?", "You have completed your focused assessment.");
   const findings=[...(a?.exam||[]),...(a?.tests||[])].map(x=>x.t).join("\n");
   const relevantHistory=ClinicalProfiles.cases[c.id]?.facts.filter(x=>x.answer).map(x=>x.answer).join(" · ")||"";
   const clinicalContext=[relevantHistory?"History provided: "+relevantHistory:"",findings?"Examiner findings: "+findings:""].filter(Boolean).join("\n")||"Use the case and patient priorities above.";
   const synth=plan.filter(x=>/^(dx|diagnos|ddx|differ|classify|recogn|interpret|report|localiz|et$|parkinson$|cerebellar$|bppv$|radiculopathy$|cts$|syndrome$|brady$|asym$|er$|anatomy$)|diagnos|localis|differential|interpret|recognis|classify/i.test(x.id+" "+x.label));
   const counsel=plan.filter(x=>!synth.includes(x)&&/counsel|advise|explain|discuss|follow|refer|safety|return|teach|smoke|prevention|questions|warning/i.test(x.label));
   const treatment=plan.filter(x=>!synth.includes(x)&&!counsel.includes(x));
   append("Clinical synthesis","State the diagnosis or clinical interpretation, supporting findings and important alternatives as relevant.",clinicalContext,synth);
   append("Treatment and immediate plan","Provide the specific clinical actions, treatment and investigations or escalation needed for this patient.",clinicalContext,treatment);
   append("Advice and disposition","Explain the plan, counselling and follow-up or urgent return advice appropriate to this case.",clinicalContext,counsel,{modelThai:OSCE_DEPTH_CONTENT[c.id]?.[5]||""});
   batches(end,7,"Communication and close",n=>"Say "+n+" things you would explain or do before ending the encounter. Use Thai where appropriate.", "The patient or caregiver is waiting for your explanation.",{modelThai:OSCE_DEPTH_CONTENT[c.id]?.[5]||""});
  }
  const covered=stages.flatMap(s=>s.points.map(p=>p.criterion));
  if(covered.length!==items.length||new Set(covered).size!==items.length||items.some(x=>!covered.includes(x.id)))throw Error("Incomplete station drill: "+c.id);
  return {id:"gs-"+c.id,stationId:c.id,title:c.title,system:c.system,priority:c.priority,stem:c.stem,task:c.task,key:(OSCE_QUICK[c.id]||c.summary).slice(0,3),refs:info.refs,stages,rapid:[],adapted:true};
 }
 const topics=OSCE.filter(c=>Number(c.id.slice(1))<=46).map(build);
 return {topics};
})();
