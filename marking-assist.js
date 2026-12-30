/* Version 3 practice marking: independent component credit, explicit safety adjudication.
   Evidence prompts are conservative, local, and never award marks. */
const MarkingAssist=(()=>{
 const VERSION=3;
 const active=(id,r)=>r?.markingEdition===VERSION&&r.kind==="MEQ"&&PaperEditions.edition(r)===PaperEditions.CURRENT&&MEQ.some(c=>c.id===id)&&!FullRealismMEQ.archived.has(id);
 const idOf=r=>r.id||r.queue?.[r.unit];
 const parent=x=>"meq2:"+x.id;
 const unsafe=x=>"meq3:unsafe:"+x.id;
 const parts=(id,r,x)=>active(id,r)?StudyBenchmark.split(id,x.id,r,x.weight).map((p,i)=>({...p,key:"meq3:"+x.id+":"+i})):[];
 const safety=(id,r,x)=>active(id,r)?StudyBenchmark.safety(id,x.id,r):"";
 const question=x=>x.id.slice(0,x.id.lastIndexOf(":"));
 const choices=(id,r,x)=>{const p=parts(id,r,x);return p.length?p:[{label:x.label,weight:x.weight,key:parent(x)}];};
 const keys=(id,r,x)=>[...choices(id,r,x).map(p=>p.key),...(safety(id,r,x)?[unsafe(x)]:[])];
 function earned(r,x,id=idOf(r)){
   if(!active(id,r))return r.checked?.[parent(x)]?x.weight:0;
   if(!r.answers?.[question(x)]?.trim()||(safety(id,r,x)&&r.checked?.[unsafe(x)]))return 0;
   const p=choices(id,r,x),selected=p.filter(c=>r.checked?.[c.key]);
   return selected.length===p.length?x.weight:selected.reduce((n,c)=>n+c.weight,0);
 }
 function clear(r,x,id=idOf(r)){for(const k of [parent(x),...keys(id,r,x)])delete r.checked?.[k];}
 function validKey(r,id,key,page=null){
   if(!active(id,r))return false;
   return PaperEditions.pages(id,r).some((p,pi)=>(page===null||page===pi)&&p.questions.some((q,qi)=>!!r.answers?.[pi+"-"+qi]?.trim()&&StrictRubric.meqPoints(id,pi+"-"+qi,q).some(x=>keys(id,r,x).includes(key))));
 }
 // Exact concept aliases only; no broad keyword, dose, route or clinical inference.
 // Even a literal match may be wrong in context, so show the excerpt ONLY.
 const aliases=[
  [/^(?:acute coronary syndrome|ACS)$/i,/\b(?:acute coronary syndrome|ACS)\b|กล้ามเนื้อหัวใจขาดเลือดเฉียบพลัน/i],
  [/^(?:appendicitis|acute appendicitis)$/i,/\b(?:acute )?appendicitis\b|ไส้ติ่งอักเสบ/i],
  [/^(?:ectopic pregnancy)$/i,/\bectopic pregnancy\b|ตั้งครรภ์นอกมดลูก|ท้องนอกมดลูก/i],
  [/^(?:ovarian torsion)$/i,/\bovarian torsion\b|รังไข่บิดขั้ว/i],
  [/^(?:epidural \(extradural\) haematoma)$/i,/\b(?:epidural|extradural) h[ae]+matoma\b|\bEDH\b/i],
  [/^(?:acute asthma exacerbation)$/i,/\b(?:acute asthma exacerbation|asthma attack)\b|หอบหืดกำเริบ/i],
  [/^(?:adrenaline\/epinephrine)$/i,/\b(?:adrenaline|epinephrine)\b|อะดรีนาลีน|อะดรีนาลิน/i],
  [/^(?:aspirin as loading treatment)$/i,/\b(?:aspirin|ASA)\b.{0,28}\b(?:loading|load|stat)\b|แอสไพริน.{0,24}(?:โหลด|ทันที)/i],
  [/^(?:assess airway and protection)$/i,/\b(?:assess|check) (?:the )?airway\b|ประเมินทางเดินหายใจ/i],
  [/^(?:primary PCI)$/i,/\bprimary PCI\b|สวนหัวใจเปิดหลอดเลือดทันที/i],
  [/^(?:replace potassium)$/i,/\b(?:replace|replete|correct) (?:the )?(?:potassium|K)\b|แก้ไขโพแทสเซียม|ทดแทนโพแทสเซียม/i],
  [/^(?:diagnose NSTEMI \/ non-ST-elevation myocardial infarction)$/i,/\bNSTEMI\b|กล้ามเนื้อหัวใจตายชนิดไม่ยก ST/i],
  [/^(?:identify typical knee osteoarthritis)$/i,/\bknee (?:OA|osteoarthritis)\b|ข้อเข่าเสื่อม/i],
  [/^(?:identify adhesive capsulitis\/frozen shoulder)$/i,/\b(?:adhesive capsulitis|frozen shoulder)\b|ไหล่ติด/i],
  [/^(?:recognize iron-deficiency anemia)$/i,/\b(?:iron.deficiency an[ae]mia|IDA)\b|โลหิตจางจากการขาดธาตุเหล็ก/i],
  [/^(?:probable adhesive mechanical SBO)$/i,/\badhesive (?:mechanical )?SBO\b|ลำไส้เล็กอุดตันจากพังผืด/i],
  [/^(?:identify thyrotoxic hypokalemic periodic paralysis)$/i,/\b(?:thyrotoxic hypokal[ae]mic periodic paralysis|TPP)\b/i],
  [/^(?:identify organized pulseless electrical activity)$/i,/\b(?:pulseless electrical activity|PEA)\b/i],
  [/^(?:identify significant upper GI bleeding)$/i,/\b(?:upper GI bleed(?:ing)?|UGIB)\b|เลือดออกทางเดินอาหารส่วนบน/i],
  [/^(?:recognise possible acute cholecystitis)$/i,/\bacute cholecystitis\b|ถุงน้ำดีอักเสบเฉียบพลัน/i]
 ];
 const negative=/\b(?:no|not|never|avoid|without|exclude|excluded|rule[d]? out|r\/o|unlikely|deny|denies|doubt|hold|defer|instead of|rather than)\b|ไม่|งด|ห้าม|ปฏิเสธ|ตัดออก/i;
 const uncertain=/\?|(?:\b(?:maybe|perhaps|possible|consider|versus|vs)\b|หรือไม่|ไหม|หรือเปล่า)/i;
 const segments=a=>String(a||"").split(/[\n;；]+/).map(x=>x.trim()).filter(Boolean);
 function cue(label,answer){
   const pair=aliases.find(([p])=>p.test(label));if(!pair)return null;
   const lines=segments(answer);
   // Conflicting or qualified mentions should not be highlighted as positive.
   if(lines.some(l=>pair[1].test(l)&&(negative.test(l)||uncertain.test(l))))return null;
   return lines.find(l=>pair[1].test(l)&&!negative.test(l)&&!uncertain.test(l))||null;
 }
 // Narrow, case-specific conflict prompts taken from the authored safety rules.
 // These are indications for human review, not automatic adverse grades.
 const conflicts={
  "m41/2-0:3":/\b(?:give|administer|start)\s+(?:sublingual |SL )?(?:nitrates?|nitroglycerin|GTN)\b|ให้(?:ยา)?(?:ไนเตรต|nitroglycerin|GTN)/i,
  "m41/3-0:5":/\bwait\s+(?:for\s+)?(?:positive\s+)?troponin\b|รอ(?:ผล)?\s*troponin/i,
  "m48/3-0:1":/\b(?:IV|intravenous|SC|subcutaneous)\s+(?:bolus\s+)?(?:adrenaline|epinephrine)\b|\b(?:adrenaline|epinephrine)\s+(?:IV|intravenous|SC|subcutaneous)\b/i,
  "m49/3-0:1":/\b(?:start|give|initiate)\s+(?:IV\s+)?insulin\s+(?:now|immediately|before potassium)\b|เริ่ม\s*insulin\s*ทันที/i,
  "m60/4-0:2":/\b(?:give|start|administer)\s+(?:routine\s+)?prophylactic antibiotics\b/i,
  "m79/4-0:2":/\b(?:give|start|administer)\s+(?:IV\s+)?(?:diltiazem|verapamil)\b/i
 };
 function conflict(id,x,answer){
   const pattern=conflicts[id+"/"+x.id];if(!pattern)return null;
   return segments(answer).find(l=>pattern.test(l)&&!negative.test(l))||null;
 }
 function osce(item,r){
   if(r.markingEdition!==VERSION||r.kind!=="OSCE"||item.fact||item.mode!=="statement")return null;
   const turns=(r.transcript||[]).map((m,i)=>({...m,i})).filter(m=>m.role==="candidate"&&m.mode==="report");
   const matched=cue(item.label,turns.map(m=>m.text).join("\n"));
   if(!matched)return null;
   const t=turns.find(m=>m.text.includes(matched));
   if(!t||item.requireFacts?.some(f=>!t.facts?.includes(f))||item.afterFacts?.some(f=>!(r.transcript||[]).slice(0,t.i).some(m=>m.role==="candidate"&&m.facts?.includes(f))))return null;
   return {index:t.i,text:matched,status:"needs-review",kind:"equivalence",suggested:true,reason:"Possible bilingual equivalent; confirm complete criterion and clinical context."};
 }
 return {VERSION,active,idOf,parent,unsafe,parts,safety,question,choices,keys,earned,clear,validKey,cue,conflict,osce};
})();