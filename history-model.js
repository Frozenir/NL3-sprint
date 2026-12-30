/* History model. Each row is one documented recall slot, not an official exam item. */
const HistoryModel=(()=>{
 const familyMap=Object.fromEntries(HistoryData.families.map(([id,system,name,tier,core,safety])=>[id,{id,system,name,tier,core,safety}]));
 const records=HistoryData.recall.map(([id,kind,year,round,slot,family,topic,source,page,confidence])=>({id,kind,year,round,slot,family,topic,source,page,confidence}));
 const official=CouncilData.rows;
 const years=[...new Set(records.map(r=>r.year))].sort((a,b)=>a-b);
 const kinds=["MEQ","OSCE"];
 const mappings={
  m01:"R1",m02:"R1",m03:"N4",m04:"T2",m05:"E1",m06:"O4",m07:"O4",m08:"O4",m09:"O2",m10:"G5",m11:"N4",m12:"R5",m13:"K2",m14:"H1",m15:"G6",m16:"K2",m17:"G2",m18:"T1",m19:"T1",m20:"R3",m21:"CV1",m22:"G4",m23:"CV1",m24:"I1",m25:"G2",m26:"I1",m27:"K1",m28:"G3",m29:"G1",m30:"R2",m31:"T3",m32:"O1",m33:"T2",m34:"P1",m35:"T1",m36:"O4",m37:"N2",m41:"CV1",m42:"K2",m43:"T1",m44:"G2",
  o01:"CV1",o02:"N1",o03:"N1",o04:"N3",o05:"N3",o06:"G2",o07:"M2",o08:"M1",o09:"O3",o10:"O1",o11:"P2",o12:"H1",o13:"K1",o14:"C1",o15:"N4",o16:"R3",o17:"G4",o18:"I2",o19:"N1",o20:"P1",o21:"M3",o22:"CV1",o23:"N2",o24:"T3",o25:"I2",o26:"G3",o27:"T3",o28:"E1",o29:"O1",o30:"P1",o42:"R4",o43:"N2",o44:"T3",o45:"M3",o46:"E2",m81:"K2",m82:"H2"
 };
 for(const [old,id] of Object.entries(FullRealismMEQ.revised))if(mappings[old]&&!mappings[id])mappings[id]=mappings[old];
 const norm=s=>String(s||"").toLocaleLowerCase().trim();
 const title=r=>familyMap[r.family]?.name||r.family;
 const evidence=r=>({TK:"TK MEQ recall index",Corgi:"Corgi OSCE recall compilation",Recall:"Additional user-provided recall notes"}[r.source]||"Recall notes")+(r.page?" · p. "+r.page:"");
 function filter({kind="All",year="All",family="All",search="",confidence="All",topic=""}={}){
  return records.filter(r=>(kind==="All"||r.kind===kind)&&(year==="All"||r.year===Number(year))&&(family==="All"||r.family===family)&&(confidence==="All"||r.confidence===confidence)&&(!topic||r.topic===topic)&&(!search||norm([r.topic,title(r),familyMap[r.family]?.system,r.id].join(" ")).includes(norm(search))));
 }
 function aggregate(list=records,mode="topic"){
  const groups=new Map();
  for(let r of list){const key=mode==="family"?r.family:r.topic;
   if(!groups.has(key))groups.set(key,{key,label:mode==="family"?title(r):r.topic,counts:{MEQ:0,OSCE:0},years:{MEQ:{},OSCE:{}},uncertain:0,latest:0,families:new Set(),records:[]});
   let g=groups.get(key);g.counts[r.kind]++;g.years[r.kind][r.year]=(g.years[r.kind][r.year]||0)+1;g.uncertain+=Number(r.confidence==="uncertain");g.latest=Math.max(g.latest,r.year);g.families.add(r.family);g.records.push(r);
  }
  return [...groups.values()].sort((a,b)=>(b.counts.MEQ+b.counts.OSCE)-(a.counts.MEQ+a.counts.OSCE)||b.latest-a.latest||a.label.localeCompare(b.label));
 }
 function officialFilter({search="",category="All",system="All",group="All",family="All",status="All",scope="Verified",coverage="All",checked={}}={}){
  return official.filter(r=>(scope==="All"||(scope==="Verified"?r.verified:!r.verified))&&(category==="All"||r.category===category)&&(system==="All"||r.system===system)&&(group==="All"||(group.startsWith("clinical:")?r.category!=="Procedure"&&r.group===group.slice(9):group.startsWith("procedure:")?r.category==="Procedure"&&r.levels.includes(group.slice(10)):r.group===group||r.levels?.includes(group)))&&(family==="All"||r.families.includes(family))&&(status==="All"||Boolean(checked[r.id])===(status==="Checked"))&&(coverage==="All"||Boolean(CouncilData.targets[r.id]?.length)===(coverage==="Targeted"))&&(!search||norm([r.topic,r.id,r.system,r.sourceSystem,r.category,r.group,r.code,r.source].join(" ")).includes(norm(search))));
 }
 const sourceYears=Object.fromEntries(kinds.map(k=>[k,new Set(records.filter(r=>r.kind===k).map(r=>r.year))]));
 function bonus(id,kind){
  const f=mappings[id];if(!f)return 0;
  const list=records.filter(r=>r.kind===kind&&r.family===f&&r.confidence!=="uncertain");
  // Modest preference among similar study needs. Zero history is never a reason to omit content.
  return Math.min(8,list.length*.45)+Math.min(3,list.filter(r=>r.year>=2025).length*.6);
 }
 function related(families,bank,kind="All"){return bank.filter(c=>families.includes(mappings[c.id])&&(kind==="All"||c.kind===kind))}
 return {records,official,familyMap,years,kinds,mappings,filter,aggregate,officialFilter,sourceYears,bonus,related,evidence,targetedCases:CouncilData.targeted,councilBonus:CouncilData.bonus};
})();
