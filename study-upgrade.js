/* Study recommendations and checked-criterion revision. No personal data leaves browser. */
const StudyUpgrade=(()=>{
 const domainNames=["Differential","History","Examination","Investigations","Interpretation","Diagnosis","Management","Follow-up"];
 // Explicit page-specific domains for cases whose clinical sequence differs from
 // the usual history/exam/investigation progression. Mixed questions remain mixed.
 const domainOverrides={
 m29:["Differential","History","Examination","Investigations / Management","Interpretation / Follow-up","Diagnosis","Management","Follow-up"],
 m30:["Differential","History","Examination","Investigations / Management","Interpretation / Management","Diagnosis","Management","Follow-up"],
 m31:["Management","Management","Interpretation / Management","Management","Management","Interpretation","Management","Follow-up"],
 m33:["Management","Examination","Examination / Interpretation","Investigations / Management","Interpretation / Management","Management","Management","Follow-up"],
 m34:["Management","Management","Management","Management","Management","Management","Interpretation / Management","Follow-up"],
 m35:["Management","Differential / Examination","Management","Investigations","Interpretation","Management","Management","Follow-up"],
 m36:["Differential","History","Examination","Investigations / Management","Interpretation / Diagnosis","Management","Management","Follow-up"],
 m37:["Differential","History","Examination","Investigations / Management","Interpretation / Management","Management","Management","Follow-up"],
 m38:["Differential / History","Examination","Investigations","Interpretation / Diagnosis","Management","Safety counselling","Interpretation / Management","Follow-up"],
 m39:["Differential / History","Examination","Investigations / Management","Interpretation / Diagnosis","Management","Management","Management","Follow-up"],
 m40:["Differential / History","Examination","Diagnosis / Management","Differential / Examination","Interpretation / Investigations","Management","Follow-up","Follow-up"]
 };
 const currentReviewed=(records)=>Object.values(records.filter(r=>r.reviewed&&Number.isFinite(r.score)&&r.rubricVersion===2).reduce((m,r)=>{if(!m[r.id]||r.at>=m[r.id].at)m[r.id]=r;return m;},{}));
 function items(r){
   const c=BYID[r.id];if(!c)return [];
   if(r.kind==="OSCE")return (StrictRubric.prepare(r)||[]).map(x=>({...x,key:"strict:"+x.id,domain:x.category,index:0}));
   return PaperEditions.pages(r.id,r).flatMap((p,pi)=>p.questions.flatMap((q,qi)=>StrictRubric.meqPoints(r.id,pi+"-"+qi,q).map(x=>({...x,key:"meq2:"+x.id,domain:PilotMEQ[r.id]?(domainOverrides[r.id]?.[pi]||domainNames[pi]):"Written MEQ",index:PilotMEQ[r.id]?pi:Math.min(Math.max(pi-2,0),c.qs.length-1)}))));
 }
 function mistakes(records){
   return currentReviewed(records).flatMap(r=>items(r).filter(x=>!r.checked?.[x.key]).map(x=>({...x,id:r.id,record:r.uid,at:r.at,kind:r.kind,label:x.label}))).sort((a,b)=>Number(!!b.critical)-Number(!!a.critical)||b.weight-a.weight||a.at-b.at);
 }
 function domains(r){
   const groups={};
   for(const x of items(r)){const d=groups[x.domain]??={earned:0,total:0};d.total+=x.weight;if(r.checked?.[x.key])d.earned+=x.weight;}
   return groups;
 }
 function priority(id,records,now=Date.now()){
   const rs=records.filter(r=>r.id===id).sort((a,b)=>b.at-a.at),r=rs.find(r=>r.reviewed&&Number.isFinite(r.score));
   if(!r)return rs.length?20:70;
   const interval=(r.score>=80?72:r.score>=50?24:6)*3600000;
   const due=now-r.at>=interval;
   const misses=items(r).filter(x=>x.critical&&!r.checked?.[x.key]).length;
   return due?100+(100-r.score)/2+Math.min(misses,5):10+(100-r.score)/5;
 }
 // These exact text cues are only suggestions, never marks. Do not infer clinical intention.
 const cues={
  "Acute coronary syndrome":["acute coronary syndrome","\\bacs\\b","กล้ามเนื้อหัวใจขาดเลือด"],
  "Aortic dissection":["aortic dissection","หลอดเลือดแดงใหญ่ฉีก"],
  "Pulmonary embolism":["pulmonary embolism","\\bpe\\b","ลิ่มเลือดอุดตันในปอด"],
  "Pneumothorax":["pneumothorax","ลมรั่วในช่องเยื่อหุ้มปอด"],
  "Kawasaki disease":["kawasaki","คาวาซากิ"],
  "Acute appendicitis":["appendicitis","ไส้ติ่งอักเสบ"],
  "Urine/serum pregnancy test":["pregnancy test","hcg","ตรวจการตั้งครรภ์"]
 };
 function evidence(label,answer){
   const lines=String(answer||"").split(/\n|[;；]/).filter(Boolean);
   const exact=label.trim().toLowerCase();
   for(const line of lines){const t=line.toLowerCase().trim();
     if(!t)continue;
     if(t.includes(exact)||((cues[label]||[]).some(p=>new RegExp(p,"i").test(t))))return line.trim();
   }return null;
 }
 return {mistakes,domains,priority,evidence,currentReviewed};
})();
