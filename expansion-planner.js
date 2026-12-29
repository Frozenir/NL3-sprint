/* Explainable, local-only expansion and study prioritization.
   Recall associations are explicitly curated; family evidence is contextual.
   Scores are scheduling points, NOT examination probabilities or clinical grades. */
const ExpansionPlanner=(()=>{
 const formats=["MEQ","OSCE"];
 const {byId,targets}=CouncilData;
 const mapping=ExpansionMap;
 const latestYear=Math.max(...HistoryModel.records.map(r=>r.year));
 const unique=a=>[...new Set(a)];
 const verifiedRows=ids=>ids.map(id=>byId[id]).filter(r=>r?.verified);
 // Editorial resuscitation emphasis, not a Council subdivision or epidemiologic ranking.
 const initialResuscitation=new Set(["S-087","S-093","S-120","S-121","S-123","S-125","P-001","P-006","P-018"]);
 const confirmed=rs=>rs.filter(r=>r.confidence!=="uncertain");
 const allGroups=new Map();
 const rowRecords=new Map();
 for(const record of HistoryModel.records){
  const key=record.kind+"|"+record.topic;
  (allGroups.get(key)||allGroups.set(key,[]).get(key)).push(record);
  for(const id of mapping[record.topic]?.rows||[]){
   if(!byId[id]?.verified)continue;
   const k=record.kind+"|"+id;
   (rowRecords.get(k)||rowRecords.set(k,[]).get(k)).push(record);
  }
 }
 function framework(row){
  if(row.category==="Emergency")return 30+(initialResuscitation.has(row.id)?6:0);
  if(row.category==="Disease")return row.group==="2"?23:14;
  if(row.category==="Presentation")return 19;
  if(row.category==="Investigation")return 17;
  if(row.category==="Procedure")return row.levels.includes("1.1")?24+(initialResuscitation.has(row.id)?6:0):row.levels.includes("1.2")?21:row.levels.includes("2.2")||row.levels.includes("2.1")?10:8;
  return 0;
 }
 function reviewedHistory(state){
  const rs=Array.isArray(state?.simHistory)?state.simHistory:[];
  return StudyUpgrade.currentReviewed(rs).filter(r=>Number.isFinite(r.at)&&r.score>=0&&r.score<=100);
 }
 function weakness(ids,history,max=12){
  const selected=history.filter(r=>ids.includes(r.id));
  if(!selected.length)return {points:0,count:0,average:null};
  const mean=selected.reduce((n,r)=>n+r.score,0)/selected.length;
  return {points:Math.round(max*(100-mean)/100),count:selected.length,average:Math.round(mean)};
 }
 function evidence(records){
  const rs=confirmed(records);
  return {count:rs.length,uncertain:records.length-rs.length,recent:rs.filter(r=>r.year>=latestYear-1).length,
   years:[...new Set(rs.map(r=>r.year))].sort((a,b)=>b-a),records:rs};
 }
 function components(rows,ev,status,checked,weak){
  return {
   framework:rows.length?Math.max(...rows.map(framework)):8, // uncertain/unindexed topic is not assumed unimportant
   recurrence:Math.min(24,ev.count*3),
   recent:Math.min(8,ev.recent*2),
   gap:status==="Missing"?20:status==="Related only"?14:0,
   review:rows.length?Math.round(8*rows.filter(r=>!checked[r.id]).length/rows.length):0,
   performance:weak.points
  };
 }
 function prepare(kind="All",state={},bank=BANK){
  const checked=state.officialChecked||{};
  const actual=Object.fromEntries(bank.map(c=>[c.id,c]));
  const hist=reviewedHistory(state);
  const validIds=(ids,k)=>unique(ids).filter(id=>actual[id]?.kind===k);
  const topicPlans=[];
  for(const [key,records] of allGroups){
   const {kind:k,topic}=records[0];if(kind!=="All"&&k!==kind)continue;
   const map=mapping[topic]||{rows:[],targeted:[],related:[]};
   const rows=verifiedRows(map.rows);
   const direct=validIds(map.targeted,k);
   const related=validIds(map.related,k);
   const families=unique(records.map(r=>r.family));
   const familyCases=bank.filter(c=>c.kind===k&&families.includes(HistoryModel.mappings[c.id])).map(c=>c.id);
   const contextual=unique([...related,...familyCases]).filter(id=>!direct.includes(id));
   const status=direct.length?"Targeted":contextual.length?"Related only":"Missing";
   const ev=evidence(records);
   const weak=weakness(direct.length?direct:contextual,hist,direct.length?12:6);
   const points=components(rows,ev,status,checked,weak);
   topicPlans.push({key,origin:"Recall topic",kind:k,topic,families,rows:map.rows,verified:rows.map(r=>r.id),direct,related:contextual,status,evidence:ev,weak,weakScope:direct.length?"Targeted cases":"Related family context",points,score:Object.values(points).reduce((a,b)=>a+b,0)});
  }
  const councilPlans=[];
  for(const r of CouncilData.rows){
   if(!r.verified)continue;
   // Suggested practice format, not a claim about the official exam blueprint.
   for(const k of r.category==="Procedure"?["OSCE"]:formats){
    if(kind!=="All"&&k!==kind)continue;
    const direct=validIds(targets[r.id]||[],k);
    const related=bank.filter(c=>c.kind===k&&r.families.includes(HistoryModel.mappings[c.id])&&!direct.includes(c.id)).map(c=>c.id);
    const status=direct.length?"Targeted":related.length?"Related only":"Missing";
    const ev=evidence(rowRecords.get(k+"|"+r.id)||[]);
    const weak=weakness(direct.length?direct:related,hist,direct.length?12:6);
    const points=components([r],ev,status,checked,weak);
    councilPlans.push({key:k+"|"+r.id,origin:"Council row",kind:k,topic:r.topic,families:r.families,rows:[r.id],verified:[r.id],direct,related,status,evidence:ev,weak,weakScope:direct.length?"Targeted cases":"Related family context",points,score:Object.values(points).reduce((a,b)=>a+b,0)});
   }
  }
  const sort=(a,b)=>b.score-a.score||b.evidence.count-a.evidence.count||a.topic.localeCompare(b.topic)||a.key.localeCompare(b.key);
  return {topics:topicPlans.sort(sort),council:councilPlans.sort(sort)};
 }
 function filter(plans,{status="Gap",search="",source="Recall topic",kind="All",category="All"}={}){
  const list=source==="Council row"?plans.council:plans.topics;
  const q=search.trim().toLocaleLowerCase();
  return list.filter(p=>(kind==="All"||p.kind===kind)&&(status==="All"||status==="Gap"&&p.status!=="Targeted"||status===p.status)&&(category==="All"||p.verified.some(id=>byId[id].category===category))&&(!q||[p.topic,...p.rows,...p.families.map(f=>HistoryModel.familyMap[f]?.name||f),...p.rows.map(id=>byId[id]?.topic||"")].join(" ").toLocaleLowerCase().includes(q)));
 }
 function batch(plans,{kind="All",perFormat=3}={}){
  const n=Math.min(10,Math.max(1,Math.floor(Number(perFormat)||3)));
  const batch=[];
  for(const k of kind==="All"?formats:[kind]){
   const topics=plans.topics.filter(p=>p.kind===k&&p.status!=="Targeted"&&p.evidence.count>0);
   // Reserve at least one slot for an unrepresented Council row with no recalled association
   // in this format. A topic absent from the recall archive must not be omitted from preparation.
   const alreadyCouncil=new Set(batch.filter(p=>p.origin==="Council row").flatMap(p=>p.verified));
   const coreAll=plans.council.filter(p=>p.kind===k&&p.status!=="Targeted"&&p.evidence.count===0&&!p.verified.some(id=>alreadyCouncil.has(id)));
   // In OSCE, ensure basic procedural / simulated-skill practice is represented, without
   // suggesting the actual exam blueprint or independent performance outside supervision.
   const graduateProcedures=k==="OSCE"?coreAll.filter(p=>p.verified.some(id=>byId[id].category==="Procedure"&&byId[id].levels.some(l=>l.startsWith("1.")))):[];
   const core=graduateProcedures.length?[...graduateProcedures,...coreAll.filter(p=>!graduateProcedures.includes(p))]:coreAll;
   const selected=[], used=new Set();
   const reserve=core.length&&n>1?1:0;
   const add=p=>{selected.push(p);p.families.forEach(f=>used.add(f));};
   for(const p of topics){
    if(selected.length>=n-reserve)break;
    if(p.families.some(f=>used.has(f)))continue;
    add(p);
   }
   for(const p of topics){if(selected.length>=n-reserve)break;if(!selected.includes(p))add(p);}
   const relevant=new Set(selected.flatMap(p=>p.verified));
   const nonoverlap=core.filter(p=>p.verified.every(id=>!relevant.has(id)));
   // Council-only slot + remaining gaps, preferring different systems/families.
   for(const p of nonoverlap){
    if(selected.length>=n)break;
    if(p.families.some(f=>used.has(f)))continue;
    add(p);
   }
   for(const p of nonoverlap){if(selected.length>=n)break;if(!selected.includes(p))add(p);}
   batch.push(...selected);
  }
  return batch;
 }
 function caseBonus(id,kind,checked={}){
  const recs=HistoryModel.records.filter(r=>r.kind===kind&&r.confidence!=="uncertain"&&mapping[r.topic]?.targeted.includes(id));
  // Small selection preference; due reviews, reviewed performance and recent practice remain primary.
  return Math.min(8,recs.length*.45)+Math.min(3,recs.filter(r=>r.year>=latestYear-1).length*.6)+CouncilData.bonus(id,checked);
 }
 function brief(plan){
  const refs=plan.rows.map(id=>{
   const r=byId[id];return r?{id,label:r.topic,code:r.code,source:r.source,link:CouncilData.url(r),numbered:r.verified,expectation:r.expectation,levels:r.levels||[]}:null;
  }).filter(Boolean);
  const procedural=refs.some(r=>r.levels.length);
  return {key:plan.key,format:plan.kind,topic:plan.topic,source:plan.origin,recalls:{reported:plan.evidence.count,uncertain:plan.evidence.uncertain,years:plan.evidence.years},council:refs,
   authoring:plan.kind==="MEQ"?["Original progressive written case, eight stages where appropriate","Staged investigations; hide results and answer key until intended stage","Explicit point-based rubric, clinical rationale, synthetic case data"]:
    ["Original ten-minute station; candidate task and Thai/English actor/examiner profiles","Observable marking criteria; separate critical safety items and debrief","Procedural stations require training/supervision and may test explanation, interpretation or simulated skills rather than independent performance"],
   validation:["Verify applicable Council standard and current Thai/institutional clinical guidance","Use original case material, not reconstructed exam questions","Check assessment scope, clinical consistency, reference provenance, scoring and interaction tests",...(procedural?["Respect the specified training levels; later-stage procedures are knowledge/counselling or supervised learning as appropriate"]:[])]};
 }
 function exportBriefs(plans){return {version:1,description:"Original content-authoring backlog; not official exam predictions or personal assessment.",items:plans.map(brief)};}
 return {prepare,filter,batch,caseBonus,brief,exportBriefs,framework};
})();
