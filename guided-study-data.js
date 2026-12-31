/* Read-only study bank. Existing MEQ content and mark weights are reused;
   guided cases and rapid recalls never enter the original exam scoring bank. */
const GuidedStudyData=(()=>{
 const edition={contentEdition:PaperEditions.CURRENT,markingEdition:3};
 const topics=[...GuidedExpansion.topics,...StationLearning.topics];
 const byTopic=new Map(topics.map(t=>[t.id,t]));
 const gKey=(id,i)=>"g:"+id+":"+i,rKey=(id,i)=>"r:"+id+":"+i,mKey=(id,pi,qi)=>"m:"+id+":"+pi+"-"+qi;
 const validIndex=x=>/^(?:0|[1-9]\d*)$/.test(x)&&Number.isSafeInteger(Number(x));
 const total=q=>q.points.reduce((n,p)=>n+p.marks,0);
 function get(key){
  if(typeof key!=="string")return null;
  const [mode,id,index,...rest]=key.split(":");if(rest.length||!id||!index)return null;
  if(mode==="g"||mode==="r"){
   if(!validIndex(index))return null;
   const topic=byTopic.get(id),i=Number(index),entry=topic?.[mode==="g"?"stages":"rapid"]?.[i];if(!entry)return null;
   if(mode==="g")return {...entry,key,mode,id,i,title:topic.title,stem:topic.stem,task:topic.task,refs:topic.refs};
   return {key,mode,id,i,title:topic.title,stage:"Rapid recall",question:entry.question,context:"",hint:"Think of the specific decision, finding or threshold—not a general management heading.",points:[{answer:entry.answer,why:entry.why,marks:1,critical:false}],refs:topic.refs,trap:"Check your clinical meaning rather than exact wording."};
  }
  if(mode!=="m"||typeof ACTIVE_MEQ==="undefined"||!ACTIVE_MEQ.some(c=>c.id===id))return null;
  const [a,b,...extra]=index.split("-");if(extra.length||!validIndex(a||"")||!validIndex(b||""))return null;
  const pi=Number(a),qi=Number(b),pages=PaperEditions.pages(id,edition),page=pages[pi],q=page?.questions[qi];if(!q)return null;
  const points=StrictRubric.meqPoints(id,index,q).flatMap(x=>{
   const split=StudyBenchmark.split(id,x.id,edition,x.weight),guide=StudyBenchmark.criterion(id,x.id,edition),safety=StudyBenchmark.safety(id,x.id,edition);
   return split.length?split.map(part=>({answer:part.label,why:guide?.[0]||"Credit this independent part only if you stated it.",insufficient:guide?.[1]||"",marks:part.weight,critical:!!x.critical||!!safety,safety})): [{answer:x.label,why:guide?.[0]||"Credit the specific answer asked for.",insufficient:guide?.[1]||"",marks:x.weight,critical:!!x.critical||!!safety,safety}];
  });
  return {key,mode,id,pi,qi,title:BYID[id].title,stage:"Page "+(pi+1)+" · Question "+(qi+1),question:q.ask,context:page.scenario||"",results:page.results||[],earlier:pages.slice(0,pi).map(p=>({context:p.scenario||"",results:p.results||[]})),hint:StudyBenchmark.questionRule(id,index,edition)||StudyMeqDepth.promptRule(q),points,worked:StudyBenchmark.answer(id,index,edition)||[],trap:q.why||"Award only independently demonstrated clinical items. Do not credit unsafe contradictory actions.",refs:StudyBenchmark.topics[id]?.refs||[]};
 }
 function keys(mode,id){
  if(mode==="g"||mode==="r"){const t=byTopic.get(id);return (t?.[mode==="g"?"stages":"rapid"]||[]).map((_,i)=>(mode==="g"?gKey:rKey)(id,i));}
  if(mode==="m"&&ACTIVE_MEQ.some(c=>c.id===id))return PaperEditions.pages(id,edition).flatMap((p,pi)=>p.questions.map((_,qi)=>mKey(id,pi,qi)));
  return [];
 }
 const allRapid=()=>topics.flatMap(x=>keys("r",x.id));
 const allMEQ=()=>ACTIVE_MEQ.flatMap(x=>keys("m",x.id));
 function clean(value){
  const out={version:1,answers:{},last:""};
  if(!value||typeof value!=="object"||Array.isArray(value)||value.version!==1||!value.answers||typeof value.answers!=="object"||Array.isArray(value.answers))return out;
  for(const [key,v] of Object.entries(value.answers).slice(0,1000)){
   const q=get(key);if(!q||!v||typeof v!=="object"||Array.isArray(v))continue;
   const draft=typeof v.draft==="string"?v.draft.slice(0,10000):"",spoken=v.spoken===true,revealed=v.revealed===true&&(!!draft.trim()||spoken);
   const checked=revealed&&Array.isArray(v.checked)?[...new Set(v.checked.filter(i=>Number.isInteger(i)&&i>=0&&i<q.points.length))]:[];
   out.answers[key]={draft,spoken,revealed,checked,reviewed:revealed&&v.reviewed===true,at:Number.isFinite(v.at)&&v.at>=0?v.at:0};
  }
  if(get(value.last))out.last=value.last;
  return out;
 }
 function earned(q,entry){return entry?.revealed?q.points.reduce((n,p,i)=>n+(entry.checked?.includes(i)?p.marks:0),0):0;}
 // Safety omissions first, then missing fraction; never alter exam scores.
 function reviewPlan(value,examMisses=[]){
  const candidates=new Map();
  const add=(key,missing,safety,source,at)=>{
   const q=get(key);if(!q||missing<=0)return;
   const prior=candidates.get(key),next={key,id:q.id,stage:q.stage,title:q.title,missing,safety,source,at};
   if(!prior)candidates.set(key,next);
   else candidates.set(key,{...prior,missing:Math.max(prior.missing,missing),safety:prior.safety||safety,source:prior.source===source?source:"Guided + exam",at:Math.max(prior.at,at)});
  };
  for(const [key,e] of Object.entries(value?.answers||{})){
   const q=get(key);if(!q||!e.reviewed||!e.revealed)continue;
   const lost=q.points.filter((_,i)=>!e.checked?.includes(i));
   add(key,lost.reduce((n,p)=>n+p.marks,0)/total(q),lost.some(p=>p.critical),"Guided",e.at||0);
  }
  const byQuestion=new Map();
  for(const m of examMisses){
   if(m.kind!=="OSCE"||!m.key?.startsWith("strict:"))continue;
   const id="gs-"+m.id,criterion=m.key.slice(7);
   for(const key of keys("g",id)){
    const q=get(key),p=q.points.find(p=>p.criterion===criterion);
    if(!p)continue;
    const e=value?.answers?.[key];
    // A later guided success for this precise criterion clears this *learning* recommendation.
    if(e?.reviewed&&e.at>=m.at&&e.checked?.includes(q.points.indexOf(p)))continue;
    const group=byQuestion.get(key)||{lost:new Map(),safety:false,at:0};
    group.lost.set(criterion,p.marks);group.safety||=!!m.critical||!!p.critical;group.at=Math.max(group.at,m.at||0);byQuestion.set(key,group);
   }
  }
  for(const [key,g] of byQuestion)add(key,[...g.lost.values()].reduce((n,w)=>n+w,0)/total(get(key)),g.safety,"Exam",g.at);
  return [...candidates.values()].sort((a,b)=>Number(b.safety)-Number(a.safety)||b.missing-a.missing||a.at-b.at||a.key.localeCompare(b.key));
 }
 return {topics,byTopic,get,keys,allRapid,allMEQ,clean,total,earned,reviewPlan};
})();
