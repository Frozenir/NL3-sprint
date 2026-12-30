/* Reference-calibrated study guidance for the active paper editions.
   Read-only: does not change scoring, paper data or learner records. */
const StudyMeqDepth=(()=>{
 const active=()=>MEQ.filter(c=>!FullRealismMEQ.archived.has(c.id));
 const titles=["Clinical recognition and differential","Focused assessment and investigations","Management and safety","Discharge, counselling and follow-up"];
 const current={contentEdition:PaperEditions.CURRENT};
 const refsCal=[
  ["MEQ examiner command-word and item marking approach (RANZCP)","https://www.ranzcp.org/getcontentasset/7f3ed1d9-4f09-4adc-940c-7b8ca8dd073e/dfc3d011-8f63-43f6-9ed8-4b444333a1d0/meq-marking-guide-instructions.pdf?language=en-AU"],
  ["OSCE design and rubric selection (medical education literature)","https://pmc.ncbi.nlm.nih.gov/articles/PMC11369580/"]
 ];
 // Separate question command, rather than matching isolated candidate words.
 function promptRule(q){
  const ask=q.ask||"";
  if(/คำนวณ|calculate|calculation/i.test(ask))return "Show the requested formula or method, substituted case values, units, result and interpretation/clinical use. Give only the requested regimen if alternatives are offered.";
  if(/คำสั่ง|orders|order|ขนาด|dose|regimen/i.test(ask))return "Write actionable orders. Include drug/intervention, the requested dose, route, timing/duration, indication and safety/monitoring. State local protocol if the exact regimen legitimately varies.";
  if(/เหตุผล|พร้อม.*หลักฐาน|rationale|justify|evidence/i.test(ask))return "Pair each requested history/exam/test/diagnosis with its specific clinical reason or supporting finding. A list without the reason does not earn full paired credit.";
  if(/แปล|interpret/i.test(ask))return "Use the supplied result (value, lead, image finding or change), interpret it and link it to the case diagnosis/decision. Do not invent findings.";
  if(/คำแนะนำ|อธิบาย|สื่อสาร|counsel|discharge|follow-up|ติดตาม/i.test(ask))return "Address the exact patient/caregiver and phase of care. Include concrete instructions and return/follow-up triggers when requested; avoid jargon-only or false reassurance.";
  if(/วินิจฉัย|diagnos|differential/i.test(ask))return "Name the diagnoses at the specificity requested, distinguish alternatives, and provide a reason only when asked. Do not list contradictory diagnoses as simultaneous certainties.";
  if(/ตรวจ|investigat|exam|ซัก|history/i.test(ask))return "State each relevant focused item explicitly. Do not use only a system heading or blanket panel when the question asks for individual findings/tests.";
  return "Give distinct, relevant points in order of clinical priority, matching the number and scope requested by the question; do not count synonymous items twice.";
 }
 function rule(id,key,q,x){
  const split=MEQ_DEPTH_SPLITS[id]?.[x.id],safety=MEQ_DEPTH_SAFETY[id]?.[x.id],label=x.label;
  let insufficient;
  if(safety)insufficient=safety;
  else if(split)insufficient="Only one part of the compound response, or an unlinked explanation. The component guide below identifies what is missing.";
  else if(/\b(?:no |avoid |do not |not routinely|without delaying)\b/i.test(label))insufficient="Omitting the stated limitation, or recommending the excluded action without a clinical indication.";
  else if(/\b(?:follow.?up|return|urgent|reassess|monitor)\b/i.test(label))insufficient="A vague review or safety-net plan that omits the specific trigger, measurement or timing named in this criterion.";
  else if(/\b(?:mg|mL|mmol|µg|minutes|hours|days|weeks|kg)\b|\d+%/.test(label))insufficient="An unspecified or incorrect required quantity, unit, timing or treatment context.";
  else if(/\b(?:blood|CBC|urine|serum|ECG|ultrasound|CT|radiograph|test|culture|NAAT|exam|assess)\b/i.test(label))insufficient="An unspecified broad work-up or irrelevant finding instead of this named investigation/assessment.";
  else if(/\b(?:or|±)\b/.test(label))insufficient="A vague answer that does not name a clinically appropriate alternative; do not double count alternatives within this block.";
  else insufficient="An unrelated or overly broad answer; the specific finding, clinical diagnosis or action named here must be present.";
  return [label+(split?". Full credit requires the applicable components below.":". State this independently in the context of the question."),insufficient];
 }
 function build(){
  const out={};
  for(const c of active()){
   const content=MEQ_DEPTH_CONTENT[c.id];if(!content)continue;
   const pages=PaperEditions.pages(c.id,current),criteria={},answers={},questionRules={};
   const approach=[],sections=titles.map((h,i)=>[h,[content[i]]]);
   for(const [pi,p] of pages.entries()){
    const heading="Page "+(pi+1)+" · case context";
    const findings=(p.results||[]).map(([test,res,ref])=>test+": "+res+(ref?" (reference "+ref+")":""));
    sections.push([heading,[p.scenario,...findings].filter(Boolean)]);
    for(const [qi,q] of p.questions.entries()){
     const key=pi+"-"+qi,points=StrictRubric.meqPoints(c.id,key,q);
     questionRules[key]=promptRule(q);
     for(const x of points)criteria[x.id]=rule(c.id,key,q,x);
     // Existing original authored criterion labels are the model-answer core.
     // Elaborated worked versions are independently authored above. Keep the
     // answer tied to this exact question, never to a later reveal.
     answers[key]=MEQ_DEPTH_WORKED[c.id]?.[key]||points.map(x=>x.label);
     approach.push("Page "+(pi+1)+": "+q.ask+" — "+(q.why||questionRules[key]));
    }
   }
   out[c.id]={title:c.title,subtitle:c.system+" · "+pages.length+"-page MEQ · 100 marks",quick:[...c.summary,c.pitfall],sections,approach,refs:c.refs.map(k=>REF[k]).filter(Boolean),criteria,answers,questionRules,expanded:true};
  }
  return out;
 }
 function split(id,key,weight,markingEdition){
  const list=MEQ_DEPTH_SPLITS[id]?.[key]||(markingEdition!==3?MEQ_REVIEW_SPLITS[id]?.[key]:undefined);if(!list)return [];
  const units=list.reduce((n,[w])=>n+w,0);
  return list.map(([w,label])=>({weight:weight*w/units,label}));
 }
 const safety=(id,key)=>MEQ_DEPTH_SAFETY[id]?.[key]||"";
 return {build,split,safety,promptRule,refsCal};
})();
