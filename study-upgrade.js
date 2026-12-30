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
 function questionDomain(q){
   const ask=q.ask||"",found=[];
   if(/differential|สาเหตุ|แยกโรค|ภาวะที่ต้องนึกถึง/i.test(ask))found.push("Differential");
   if(/ประวัติ|ซัก|history/i.test(ask))found.push("History");
   if(/ตรวจร่างกาย|primary survey|physical exam|การประเมิน|ประเมินความรุนแรง/i.test(ask))found.push("Examination");
   if(/ส่งตรวจ|ตรวจเพิ่มเติม|investigation|การตรวจประกอบ/i.test(ask))found.push("Investigations");
   if(/แปล|interpret|คำนวณ|calculate|calculation/i.test(ask))found.push("Interpretation");
   if(/diagnos|วินิจฉัย|สรุป syndrome|problem list/i.test(ask))found.push("Diagnosis");
   if(/รักษา|การดูแล|จัดการ|คำสั่ง|การให้ยา|management|treatment|orders|reperfusion|definitive care/i.test(ask))found.push("Management");
   if(/แนะนำ|อธิบาย|counsel|discussion|ติดตาม|follow.up|discharge|ส่งต่อ|handover/i.test(ask))found.push("Counselling / follow-up");
   return found.join(" / ")||"Written MEQ";
 }
 function items(r){
   const c=BYID[r.id];if(!c)return [];
   if(r.kind==="OSCE")return (StrictRubric.prepare(r)||[]).map(x=>({...x,key:"strict:"+x.id,domain:x.category,index:0}));
   return PaperEditions.pages(r.id,r).flatMap((p,pi)=>p.questions.flatMap((q,qi)=>StrictRubric.meqPoints(r.id,pi+"-"+qi,q).map(x=>({...x,critical:!!(x.critical||MarkingAssist.safety(r.id,r,x)),key:"meq2:"+x.id,domain:MarkingAssist.active(r.id,r)?questionDomain(q):PilotMEQ[r.id]?(domainOverrides[r.id]?.[pi]||domainNames[pi]):"Written MEQ",index:PilotMEQ[r.id]?pi:Math.min(Math.max(pi-2,0),c.qs.length-1)}))));
 }
 const earned=(r,x)=>r.kind==="MEQ"?StrictRubric.meqEarned(r,x):r.checked?.[x.key]?x.weight:0;
 function missedDetail(r,x){
   if(!MarkingAssist.active(r.id,r))return "";
   if(!r.answers?.[MarkingAssist.question(x)]?.trim())return "No answer submitted";
   if(MarkingAssist.safety(r.id,r,x)&&r.checked?.[MarkingAssist.unsafe(x)])return "Unsafe contradiction — 0 for criterion";
   return MarkingAssist.parts(r.id,r,x).filter(p=>!r.checked?.[p.key]).map(p=>p.label).join("; ");
 }
 function mistakes(records){
   return currentReviewed(records).flatMap(r=>items(r).filter(x=>earned(r,x)<x.weight-1e-8).map(x=>({...x,id:r.id,record:r.uid,at:r.at,kind:r.kind,label:x.label,missing:x.weight-earned(r,x),detail:missedDetail(r,x)}))).sort((a,b)=>Number(!!b.critical)-Number(!!a.critical)||b.missing-a.missing||a.at-b.at);
 }
 function domains(r){
   const groups={};
   for(const x of items(r)){const d=groups[x.domain]??={earned:0,total:0};d.total+=x.weight;d.earned+=earned(r,x);}
   return groups;
 }
 function priority(id,records,now=Date.now()){
   const rs=records.filter(r=>r.id===id).sort((a,b)=>b.at-a.at),r=rs.find(r=>r.reviewed&&Number.isFinite(r.score));
   if(!r)return rs.length?20:70;
   const interval=(r.score>=80?72:r.score>=50?24:6)*3600000;
   const due=now-r.at>=interval;
   const misses=items(r).filter(x=>x.critical&&earned(r,x)<x.weight-1e-8).length;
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
