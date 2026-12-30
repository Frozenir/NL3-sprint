/* Production review: exact rendered marking keys, safe evidence cues, and
 * preservation of edition-3 scoring while adding edition-4 subdivisions. */
const fs=require("node:fs"),vm=require("node:vm");
const html={innerHTML:""},storage={},events={};
const ctx=vm.createContext({console,Intl,html,storage,events,document:{getElementById:id=>id==="app"?html:null,querySelector:()=>null,addEventListener:(name,fn)=>(events[name]??=[]).push(fn),hidden:false,createElement:()=>({remove:()=>{}}),body:{appendChild:()=>{}}},window:{scrollTo:()=>{}},navigator:{},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},location:{protocol:"file:",hostname:""},setInterval:()=>1,clearInterval:()=>{},setTimeout:()=>1,clearTimeout:()=>{},requestAnimationFrame:()=>{},confirm:()=>true});
for(const [,f] of fs.readFileSync("index.html","utf8").matchAll(/<script src="([^"]+)"><\/script>/g))vm.runInContext(fs.readFileSync(f,"utf8"),ctx,{filename:f});
vm.runInContext(`{
 const M=MarkingAssist,R=StrictRubric,P=PaperEditions;
 let n=0,added=0,blocks=0,questions=0;
 const check=(a,b)=>{n++;if(!a)throw Error(b);};
 const eq=(a,b,why)=>check(Math.abs(a-b)<1e-8,why+" ("+a+" vs "+b+")");
 const base={kind:"MEQ",contentEdition:P.CURRENT,markingEdition:4,rubricVersion:2,reviewed:true,score:0,at:1,transcript:[]};
 for(const c of ACTIVE_MEQ){
  const id=c.id,r={...base,id,uid:"new-"+id,answers:{},checked:{}};
  const prev={...r,markingEdition:3,checked:{},answers:{}};
  const pages=P.pages(id,r);
  for(const [pi,p] of pages.entries())for(const [qi,q] of p.questions.entries()){
   questions++;const key=pi+"-"+qi;r.answers[key]=prev.answers[key]="test response";
   let total=0;
   for(const x of R.meqPoints(id,key,q)){
    total+=x.weight;const currentParts=M.parts(id,r,x),oldParts=M.parts(id,prev,x);
    if(currentParts.length)blocks++;
    if(MEQ_REVIEW_SPLITS[id]?.[x.id]){
     added++;check(!MEQ_DEPTH_SPLITS[id]?.[x.id],id+" review allocation does not overwrite existing splits");
     check(!oldParts.length&&currentParts.length>=2,id+" only new scoring gains parts");
     eq(currentParts.reduce((s,p)=>s+p.weight,0),x.weight,id+" exact new sum");
     check(currentParts.every(p=>p.weight>0&&p.label),id+" meaningful positive components");
     prev.checked[M.parent(x)]=true;eq(R.meqEarned(prev,x),x.weight,id+" prior full-block saved credit preserved");
     r.checked[M.parent(x)]=true;eq(R.meqEarned(r,x),0,id+" prior parent key ignored in latest scheme");
     r.checked[currentParts[0].key]=true;eq(R.meqEarned(r,x),currentParts[0].weight,id+" actual partial");
     check(!M.validKey(r,id,M.parent(x)),id+" old parent cannot be ticked");
     check(M.validKey(r,id,currentParts[0].key),id+" independent tick allowed");
    }else{
     check(JSON.stringify(currentParts)===JSON.stringify(oldParts),id+" existing splits unchanged");
    }
    for(const option of M.choices(id,r,x))r.checked[option.key]=true;
    for(const option of M.choices(id,prev,x))prev.checked[option.key]=true;
    eq(R.meqEarned(r,x),x.weight,id+" full score");
   }
   eq(total,q.marks,id+" question total");
  }
  eq(R.meqMeasure(r).earned,100,id+" latest full paper");
  eq(R.meqMeasure(prev).earned,100,id+" version-3 full paper");
  eq(Object.values(StudyUpgrade.domains(r)).reduce((s,p)=>s+p.earned,0),100,id+" latest domain sum");
 }
 check(added===23,"23 new reviewed compound blocks");check(blocks===183,"all 183 scored blocks");check(questions===253,"all current questions");
 check(M.cue("Anaphylaxis","1. Anaphylaxis.")!==null,"standalone answer cue");
 check(!M.cue("Anaphylaxis","anaphylaxis; anaphylaxis ruled out"),"conflicting answer, no positive prompt");
 check(!M.cue("0.5 mg","5 mg"),"no decimal dose alias");
 check(!M.cue("5 mg","0.5 mg"),"no decimal-prefix stripping");
 check(!M.cue("IV access and fluids","IV access"),"no credit prompt for incomplete compound");
 check(M.conflict("m48",{id:"3-0:1"},"adrenaline 0.5 mg IV"),"detect drug-dose-route sequence for review");
 check(M.conflict("m48",{id:"3-0:1"},"ให้ adrenaline เข้าหลอดเลือดดำ"),"Thai route conflict prompt");
 check(M.conflict("m41",{id:"2-0:3"},"No allergy, give GTN"),"independent positive action after unrelated negative");
 check(!M.conflict("m48",{id:"3-0:1"},"Do not give IV adrenaline"),"negated unsafe action suppressed");
 check(!M.conflict("m48",{id:"3-0:1"},"IV adrenaline infusion for refractory shock"),"conditional escalation not blanket flagged");
 const r={...base,id:"m48",uid:"safety",answers:{"3-0":"Adrenaline IV bolus; IM adrenaline 0.5 mg"},checked:{}};
 const x=R.meqPoints(r.id,"3-0",P.pages(r.id,r)[3].questions[0]).find(x=>x.id==="3-0:1");
 const parts=M.parts(r.id,r,x);r.checked[parts[0].key]=true;r.checked[parts[2].key]=true;
 eq(R.meqEarned(r,x),3,"partial credit before adjudication");
 let markup=meqMark(r,x,r.answers["3-0"],true);
 check(markup.includes("Possible unsafe contradiction"),"visible conflict prompt");
 check(!markup.includes("Possible match:"),"conflict suppresses positive match");
 check(markup.includes("depth-criterion-compact"),"compact rubric details");
 r.checked[M.unsafe(x)]=true;eq(R.meqEarned(r,x),0,"safety override");
 check(!M.validKey(r,r.id,parts[0].key)&&M.validKey(r,r.id,M.unsafe(x)),"excluded cannot edit, flag can be undone");
 markup=meqMark(r,x,r.answers["3-0"],true);
 check(markup.includes("is-excluded")&&markup.includes("0 / 5 · excluded"),"explicit excluded score");
 check(/data-component-choice checked disabled/.test(markup),"selected excluded controls disabled");
 check(StudyUpgrade.mistakes([r]).some(x=>x.critical&&x.detail.includes("Unsafe contradiction")),"safety miss surfaced as critical");
 delete r.checked[M.unsafe(x)];eq(R.meqEarned(r,x),3,"undo restores selections");
 const tpp={kind:"OSCE",id:"o23",markingEdition:4,contentEdition:P.CURRENT,transcript:[{role:"candidate",mode:"report",text:"TPP"},{role:"candidate",mode:"test",facts:["t0","t2"],text:"Tests"},{role:"candidate",mode:"report",text:"TPP"}]};
 const item=R.station("o23").items.find(x=>x.id==="dx_tpp");
 check(M.osce(item,tpp)?.index===2,"only later, eligible report selected for candidate evidence");
 check(!M.osce(item,{...tpp,transcript:tpp.transcript.slice(0,2)}),"premature report not credited");
 state=fresh();state.simHistory=[];state.simSession=null;session=null;
 startSim("MEQ",1,"m48",true);sim().markingEdition=3;launchUnit();sim().page=3;saveAnswer(0,"version 3 response");sim().sealed=true;
 const oldKey="meq2:3-0:3";check(M.validKey(sim(),"m48",oldKey,3),"previous version parent available");
 sim().checked[oldKey]=true;const backup=validateBackup(JSON.parse(JSON.stringify(state)));check(backup.simSession.markingEdition===3,"prior version import");
 settleUnit();const old=state.simHistory[0];check(old.markingEdition===3,"old draft settles with correct edition");eq(R.meqMeasure(old).earned,5,"old draft mark preserved");
 scoreRecord(old.uid);eq(old.score,5,"old score saved unchanged");
 state=fresh();state.simHistory=[];state.simSession=null;session=null;
 startSim("MEQ",1,"m48",true);launchUnit();sim().page=3;saveAnswer(0,"oxygen");sim().sealed=true;render();
 check(sim().markingEdition===4,"new draft uses latest");
 check(html.innerHTML.includes("sealed-answer")&&!html.innerHTML.includes('data-examanswer="0"'),"sealed answer is read-only compact text");
 check(html.innerHTML.includes("meq3:3-0:3:0"),"new oxygen submark actually rendered");
 check(!html.innerHTML.includes('data-pagekey="meq2:3-0:3"'),"new parent not rendered");
 console.log(n+" review checks passed; "+added+" additional compound blocks; "+blocks+" total.");
}`,ctx,{filename:"marking-review-suite"});
