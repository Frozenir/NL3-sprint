/* Builds study-only views from original clinical teaching notes plus the exact
   current station rubric. Does not run any matcher or mutate a criterion. */
const StudyOsceDepth=(()=>{
 const common={
  intro:["Introduce yourself by name and role, e.g. สวัสดีค่ะ/ครับ ดิฉัน/ผมเป็นนักศึกษาแพทย์ที่ดูแลวันนี้","Greeting without role"],
  identity:["Confirm patient identity with two identifiers before examination or disclosure; if manikin, verify simulated identity.","Assume identity from bed/location"],
  consent:["Explain purpose and seek consent before examination/procedure; discuss risks where relevant.","Proceed without permission"],
  privacy:["Offer private setting, confidentiality and permission before involving others.","Discuss sensitive result in public"],
  empathy:["Acknowledge the named concern/feeling without judgment; allow response.","False reassurance or dismiss concern"],
  questions:["Invite an open question about patient's concerns.","End without chance to ask"],
  teachback:["Ask patient/caregiver to explain in their own words how they will act or what they understood; do not supply their response.","Ask only 'understand?' or answer for them"],
  teach:["Ask patient to describe key advice/next action in their own words.","Assume understanding or answer for patient"],
  followup:["Arrange a specific follow-up plan including timing, who will review, and pending issues relevant to this station.","Return as needed alone"],
  follow:["Agree a concrete follow-up time/contact and issue to reassess given the case.","No review plan"],
  chaperone:["Explain indication, obtain consent and offer appropriate chaperone for intimate/sensitive examination.","Proceed without consent/privacy"],
  exposure:["Explain exam, expose only relevant area and protect dignity/comfort.","Unnecessary exposure"],
  vital:["Explicitly request BP, HR, RR, temperature and SpO₂ as relevant; interpret abnormal values given by examiner.","Only ask whether stable"],
  vitals:["Request current vital signs and evaluate instability, not a generic check-up.","Assume stable without measurement"],
  general:["Assess appearance, mental status/distress and relevant general signs.","Only a diagnosis without examining"],
  pallor:["Inspect conjunctivae/palms for pallor and assess clinical effect.","CBC alone without examining pallor"],
  jaundice:["Look for scleral/skin jaundice and report findings.","Only ask about urine colour"],
  abcde:["Assess airway, breathing, circulation, disability and exposure, start necessary support while assessing.","Finish full history before stabilisation"]
 };
 function derive(x,p,c){
  const fact=p.facts.find(f=>f.id===x.fact),custom=OSCE_DEPTH_MARKS[c.id]?.[x.id];
  if(custom){const [yes,no]=custom.split("|");return [yes,no];}
  if(fact){
   const sample=fact.sample||fact.examples;
   const question=String(fact.ask||fact.label||x.label).replace(/\s+/g," ").trim();
   // Ask for the specific authored fact. The patient response supports recall,
   // but does not earn a candidate mark or count as having asked.
   return [sample&&typeof sample==="string"&&sample.length<180?
    'Ask specifically about '+question.toLowerCase()+'; e.g. '+sample+'.':
    'Elicit this specific item with a focused question: '+question+'.',
    'Only a broad history question, unrelated symptom, or repeating the patient’s unsolicited information.',
    fact.answer];
  }
  if(common[x.id])return common[x.id];
  const label=x.label;
  const mode=x.mode||"",category=x.category||"";
  if(x.afterFacts?.length||x.requireFacts?.length){
   return [label+'. Demonstrate the required assessment/result at the appropriate stage before stating the conclusion or next action.',
    'Giving the conclusion or advancing the simulation before requesting the necessary finding.'];
  }
  if(category==="Physical examination"||mode==="exam"){
   return [label+'. Explicitly request or demonstrate this examination in the appropriate mode and report the actual finding when asked.',
    'Saying only “perform a physical examination” or naming a different manoeuvre.'];
  }
  if(category==="Investigations"||mode==="test"){
   return [label+'. Name this specific investigation/result and interpret its supplied finding in the clinical context.',
    'Ordering a generic panel without specifying this test, or assuming a result not supplied.'];
  }
  // Some rubrics already have exact numerical thresholds or named actions.
  // Preserve wording; do not invent narrower criteria or new scores.
  return [label+'. State this explicitly in the correct clinical context.',
   'Omitting the specified action, giving only a vague plan, or stating the opposite.'];
 }
 const titles=["Clinical recognition / differential","Focused history","Examination and safety","Investigations and interpretation","Management and follow-up","Patient communication (Thai)"];
 const staged={
  o24:["Before attempt: perfusing pulse, HR98 BP128/76 SpO₂98% with oxygen; poor airway protection.","After simulation: chest motion present, breath sounds equivocal, no confirmed visual passage and no sustained waveform CO₂. This is not successful placement."],
  o27:["At start: no response, agonal gasps, no central pulse, organized wide-complex 36/min → PEA.","After first 2-min simulated CPR: organized 48/min still no pulse; ward context missed dialysis. K7.1 mmol/L, pH7.15; manage reversible cause.","After second 2-min cycle: sinus 96/min and palpable central pulse, BP92/58, ongoing assisted ventilation → ROSC care."],
  o30:["Initial steps → HR80 and persistent apnoea → PPV.","First 30 s PPV: HR55, no chest rise → correct ventilation; no compressions yet.","30 s corrected effective ventilation: HR52, bilateral chest rise → coordinated 3:1.","60 s coordinated support: HR78 but apnoeic → stop compressions, continue PPV; no adrenaline.","30 s continued PPV: HR132 and regular spontaneous breathing → wean and monitor."],
  o33:["Pre-LP: stable BP118/74 SpO₂98, GCS15 no focal deficit/seizure/papilloedema, lumbar skin intact; no bleeding/antithrombotics, platelets240k INR1.0 aPTT29, serum glucose105.","After all safety requests and simulated LP: opening pressure 28 cm H₂O; cloudy CSF WBC2160/µL (92% neutrophils), RBC12, protein210 mg/dL, glucose24 mg/dL (ratio0.23). Gram stain no organisms seen; culture/PCR pending."]
 };
 function build(){
  const out={};
  for(const c of OSCE){
   const content=OSCE_DEPTH_CONTENT[c.id];if(!content)continue;
   const p=ClinicalProfiles.cases[c.id],r=StrictRubric.station(c.id),actor=actors[c.id],
    criteria=Object.fromEntries(r.items.map(x=>[x.id,derive(x,p,c)]));
   const exam=actor?.exam?.map(x=>x.t)||[],test=actor?.tests?.map(x=>x.t)||[];
   const refs=c.refs.map(k=>REF[k]).filter(Boolean).map(([label,url])=>[label,url]);
   const procedureTitles=c.id==="o33"?["Clinical recognition / indication","Consent and pre-procedure history","Safety assessment and contraindications","Supervised procedure technique","CSF interpretation and aftercare","Patient communication (Thai)"]:c.id==="o30"||c.id==="o27"||c.id==="o24"?["Clinical recognition","Preparation and team","Immediate assessment and support","Decision points and reassessment","Recovery / ongoing management","Communication (Thai)"]:titles;
   const sections=procedureTitles.map((h,i)=>[h,[content[i]]]);
   // Expose exact case findings only in study mode, including the staged
   // examiner sequences. Do not fabricate results from generic clinical notes.
   if(exam.length)sections.splice(3,0,["Scripted examination findings",exam]);
   if(test.length)sections.splice(sections.length-2,0,["Scripted investigation findings",test]);
   if(staged[c.id])sections.splice(sections.length-2,0,["Scripted examiner sequence (simulation, not clinical performance)",staged[c.id]]);
   const approach=[
    "Start: "+(p.manikin?"Identify team/supervision, establish indication and assess immediate safety; use the staged requests.":"Introduce, confirm identity and consent; assess urgent safety and ask the patient’s priority."),
    "Focused questions: "+content[1],
    "Examination: "+content[2],
    "Synthesis and investigations: "+content[0]+" "+content[3],
    "Treatment, explanation and close: "+content[4]+" "+content[5]
   ];
   out[c.id]={title:c.title,subtitle:c.system+" · OSCE",quick:[content[0],content[2].split(/\.(?=\s[A-Z])/)[0]+".",content[4].split(/\.(?=\s[A-Z])/)[0]+".",c.pitfall],sections,approach,refs,criteria,expanded:true};
  }
  return out;
 }
 return {build};
})();
