/* Phase 10: controlled-clock workflow regressions. This is not clinical sign-off
 * and does not replace the separate real-browser/device checks. */
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const scripts=[...fs.readFileSync("index.html","utf8").matchAll(/<script src="([^"]+)"><\/script>/g)].map(x=>x[1]);
const key="nl3-sprint-v1";
let clock=Date.parse("2026-12-28T20:00:00+07:00");
class TestDate extends Date{constructor(...args){super(...(args.length?args:[clock]));}static now(){return clock;}}
function harness(storage={}){
 let root={innerHTML:""},listeners={},field={value:""},status={textContent:"",hidden:true},failWrites=false;
 const doc={hidden:false,getElementById:id=>id==="app"?root:id==="simInput"?field:id==="storageStatus"?status:null,querySelector:()=>null,addEventListener:(k,f)=>(listeners[k]??=[]).push(f),createElement:()=>({remove(){}}),body:{appendChild(){}}};
 let decision=true;
 const ctx=vm.createContext({console,Intl,Date:TestDate,document:doc,window:{scrollTo(){}},navigator:{},localStorage:{getItem:k=>storage[k]??null,setItem:(k,v)=>{if(failWrites)throw Error("Quota");storage[k]=v;}},location:{protocol:"file:",hostname:""},setInterval:()=>1,clearInterval(){},setTimeout:()=>1,clearTimeout(){},requestAnimationFrame(){},confirm:()=>decision});
 for(const f of scripts)vm.runInContext(fs.readFileSync(f,"utf8"),ctx,{filename:f});
 const run=x=>vm.runInContext(x,ctx);
 const event=(name,target,extra={})=>Promise.all((listeners[name]||[]).map(f=>f({target,...extra})));
 const click=(a,attrs={})=>event("click",{closest:s=>s==="[data-sim-action]"?{dataset:{simAction:a,...attrs}}:null});
 const input=value=>{field.value=value;event("input",{id:"simInput",value,matches:()=>false})};
 const send=value=>{input(value);click("send")};
 return {run,root,storage,click,input,send,event,status,failWrites:v=>failWrites=v,confirm:v=>decision=v,advance:ms=>{clock+=ms;run("tickExam()")}};
}
let n=0;const check=(name,fn)=>{fn();console.log("PASS "+name);n++};
let boot=harness();let ids=JSON.parse(boot.run("JSON.stringify(BANK.map(c=>[c.id,c.kind]))"));
for(const [id,kind] of ids){
 check(id+" complete timed encounter, saved review, and reload",()=>{
  let h=harness();const run=h.run;
  run("startSim("+JSON.stringify(kind)+",1,"+JSON.stringify(id)+");launchUnit()");
  assert.equal(run("sim().phase"),"running");
  if(kind==="MEQ"){
   const pages=run("MEQ_EXAM."+id+".length");
   for(let p=0;p<pages;p++){
    assert.equal(run("sim().page"),p);assert.doesNotMatch(h.root.innerHTML,/Exam-ready model answer|Performance by clinical skill/);
    const count=run("MEQ_EXAM."+id+"["+p+"].questions.length");
    for(let q=0;q<count;q++)run("saveAnswer("+q+","+JSON.stringify("คำตอบ "+p+"-"+q)+")");
    h.click("seal");run('saveAnswer(0,"late attempt")');
    assert.equal(run("sim().answers["+JSON.stringify(p+"-0")+"]"),"คำตอบ "+p+"-0");
    h.advance(run("sim().deadline-Date.now()"));
   }
  }else{
   assert.doesNotMatch(h.root.innerHTML,/Exam-ready station approach|Performance by clinical skill|Critical criteria not yet credited/);
   if(!run("ClinicalProfiles.cases."+id+".manikin"))h.send("สวัสดีครับ ขออนุญาตซักประวัติ");
   else {h.click("role",{role:"exam"});h.send("ขอประเมินสัญญาณชีพ");}
   assert.equal(run('sim().transcript.filter(m=>m.role==="candidate").length'),1);
   h.advance(600000);
  }
  assert.equal(run("sim().phase"),"review");assert.equal(run("state.simHistory.length"),1);
  assert.equal(run("state.simHistory[0].id"),id);
  run("scoreRecord(sim().completed[0])");
  assert.equal(run("state.simHistory[0].reviewed"),true);
  assert.ok(run("Number.isFinite(state.simHistory[0].score)"));
  assert.ok(run("Object.keys(state.results).length")>=1);
  // Full saved progress must survive actual new JS context initialization.
  let h2=harness(h.storage);
  assert.equal(h2.run("storageReadBlocked"),false);
  assert.equal(h2.run("state.simHistory[0].id"),id);assert.equal(h2.run("state.simHistory[0].reviewed"),true);
  h2.click("resume");assert.match(h2.root.innerHTML,/class="room review"/);
 });
}
function mixedMock(kind,nCases){
 let h=harness();const run=h.run;
 run("startSim("+JSON.stringify(kind)+","+nCases+")");
 assert.equal(run("new Set(sim().queue).size"),nCases);
 for(let i=0;i<nCases;i++){
  assert.equal(run("sim().unit"),i);h.click("begin");
  if(kind==="MEQ"){
   run('saveAnswer(0,"mock response")');
   const ms=run("MEQ_EXAM[eCase().id].reduce((n,p)=>n+p.minutes,0)*60000");
   h.advance(ms);
  }else{h.advance(600000);}
  assert.equal(run("state.simHistory.length"),i+1);
  if(i<nCases-1){
   assert.equal(run("sim().phase"),"between");assert.doesNotMatch(h.root.innerHTML,/Model answers|Performance by clinical skill/);
   const done=run("sim().completed.at(-1)");
   h.click("leave");
   assert.equal(run("visibleExamHistory().length"),0);assert.match(h.root.innerHTML,/Marks for this mock stay hidden/);
   h.click("review-record",{uid:done});assert.equal(run("tab"),"exam");
   run("scoreRecord("+JSON.stringify(done)+")");assert.equal(run("simRecord("+JSON.stringify(done)+").reviewed"),false);
   h.click("resume");assert.equal(run("sim().phase"),"between");
  }
 }
 assert.equal(run("sim().phase"),"review");assert.equal(run("visibleExamHistory().length"),nCases);
 if(kind==="OSCE"){assert.match(h.root.innerHTML,/Time is up/);h.click("walk");}
 for(let i=0;i<nCases;i++){const uid=run("sim().completed["+i+"]");h.click("pick-review",{uid});assert.match(h.root.innerHTML,/Performance by clinical skill/);h.click("score",{uid});}
 assert.equal(run("state.simHistory.filter(r=>r.reviewed).length"),nCases);
 let restored=harness(h.storage);assert.equal(restored.run("storageReadBlocked"),false);assert.equal(restored.run("state.simHistory.length"),nCases);
}
check("Full 8-case MEQ mock, feedback locked until all 8, review all after",()=>mixedMock("MEQ",8));
check("Full 10-station OSCE circuit, feedback locked until all 10",()=>mixedMock("OSCE",10));
check("Mini mock with a previous completed attempt still keeps new debrief locked",()=>{
 let h=harness();h.run('startSim("OSCE",1,"o01");launchUnit()');h.advance(600000);h.click("score",{uid:h.run("sim().completed[0]")});
 h.run('startSim("OSCE",3);launchUnit()');h.advance(600000);h.click("leave");assert.equal(h.run("visibleExamHistory().length"),1);assert.equal(h.run("feedbackLocked(sim().completed[0])"),true);
});
check("OSCE unsent bilingual draft, mode and transcript survive reload",()=>{
 let h=harness();h.run('startSim("OSCE",1,"o22");launchUnit()');h.send("เจ็บร้าวไปไหนไหม");h.click("role",{role:"test"});h.input("ขอผล ECG");
 let h2=harness(h.storage);h2.click("resume");
 assert.equal(h2.run("activeRole"),"test");assert.match(h2.root.innerHTML,/ขอผล ECG/);assert.match(h2.root.innerHTML,/แขนซ้ายและกราม/);
 h2.send("ขอผล ECG");assert.match(h2.run("sim().transcript.at(-1).text"),/ST depression/);assert.match(h2.root.innerHTML,/class="result-card/);assert.equal(h2.run("sim().chatDraft"),"");
});
check("Reload of an older manikin session defaults to exam, preserving instructor context",()=>{
 let h=harness();h.run('startSim("OSCE",1,"o30",true);launchUnit();sim().patientContext.nrpStage=2;delete sim().activeRole;save()');
 let h2=harness(h.storage);h2.click("resume");assert.equal(h2.run("activeRole"),"exam");assert.equal(h2.run("sim().patientContext.nrpStage"),2);
});
check("MEQ sealed draft persists across reload and overdue timer advances correct pages",()=>{
 let h=harness();h.run('startSim("MEQ",1,"m23");launchUnit();saveAnswer(0,"คำตอบแรก")');h.click("seal");
 let h2=harness(h.storage);h2.click("resume");assert.equal(h2.run("sim().sealed"),true);assert.match(h2.root.innerHTML,/คำตอบแรก/);
 h2.advance(h2.run("sim().deadline-Date.now()")+MEQPageMs(h2,1));
 assert.equal(h2.run("sim().page"),2);assert.equal(h2.run("sim().answers['0-0']"),"คำตอบแรก");
 function MEQPageMs(h,p){return h.run("MEQ_EXAM.m23["+p+"].minutes*60000");}
});
check("Elapsed time during reload finishes blank OSCE once, without XP",()=>{
 let h=harness();h.run('startSim("OSCE",1,"o22");launchUnit();save()');let before=h.run("sim().deadline");
 clock=before+10;let h2=harness(h.storage);assert.equal(h2.run("sim().phase"),"review");assert.equal(h2.run("state.xp"),0);h2.run("tickExam();tickExam();save()");assert.equal(h2.run("state.simHistory.length"),1);assert.equal(h2.run("state.xp"),0);
});
check("Expired page seal cannot lock newly revealed page",()=>{
 let h=harness();h.run('startSim("MEQ",1,"m23");launchUnit()');clock=h.run("sim().deadline");h.click("seal");assert.equal(h.run("sim().page"),1);assert.equal(h.run("sim().sealed"),false);
});
check("Late semantic callbacks cannot contaminate the next station",()=>{
 let h=harness();h.run('startSim("OSCE",3);launchUnit();sim().transcript.push({role:"candidate",text:"old request",mode:"patient"});var old=sim(),oldUnit=sim().unit,oldAt=sim().startedAt;settleUnit(true);launchUnit();sim().transcript.push({role:"candidate",text:"new request",mode:"patient"});postSimResponse(old,"old request",{mode:"test",facts:["t0"],text:"old station result"},1,oldUnit,oldAt)');
 assert.doesNotMatch(h.root.innerHTML,/old station result/);assert.equal(h.run("sim().transcript.length"),2);
});
check("Legacy timed MEQ creates only guided results for the three corresponding questions",()=>{
 let h=harness();h.run('startSim("MEQ",1,"m01");launchUnit();turnPage();turnPage();saveAnswer(0,"answer 1");turnPage();saveAnswer(0,"answer 2");turnPage();saveAnswer(0,"answer 3");settleUnit(true)');h.run("scoreRecord(sim().completed[0])");
 assert.equal(h.run('Object.keys(state.results).sort().join(",")'),"m01:0,m01:1,m01:2");
});
check("Reviewing an older OSCE does not overwrite newer attempt's revision score",()=>{
 let h=harness();h.run('startSim("OSCE",1,"o22");launchUnit();sim().transcript.push({role:"candidate",text:"Hello",mode:"patient"});settleUnit(true);var oldUid=sim().completed[0]');h.advance(1000);
 h.run('startSim("OSCE",1,"o22");launchUnit();sim().transcript.push({role:"candidate",text:"Hello",mode:"patient"});settleUnit(true);var newUid=sim().completed[0];var newer=simRecord(newUid);newer.checked["strict:intro"]=true;scoreRecord(newUid);var resultAt=state.results["o22:0"].at;scoreRecord(oldUid)');
 assert.equal(h.run('state.results["o22:0"].at'),h.run("resultAt"));assert.equal(h.run("simRecord(oldUid).reviewed"),true);
});
check("Unreviewed completed mock can be resumed on dashboard after reload",()=>{
 let h=harness();h.run('startSim("OSCE",1,"o22");launchUnit();settleUnit(true)');
 const h2=harness(h.storage);assert.match(h2.root.innerHTML,/Resume debrief/);h2.click("resume");assert.match(h2.root.innerHTML,/class="room review"/);assert.match(h2.root.innerHTML,/Not saved yet|need your check|Nothing was said/);
});
check("Backup validation accepts complete serialised progress and older baseline format",()=>{
 let h=harness();h.run('startSim("OSCE",1,"o22");launchUnit();settleUnit(true);scoreRecord(sim().completed[0])');
 assert.equal(h.run("validateBackup(JSON.parse(localStorage.getItem(STORAGE))).simHistory.length"),1);
 assert.equal(h.run("validateBackup({results:{},daily:{},xp:0}).simHistory.length"),0);
});
check("Malformed backups are rejected without altering stored progress",()=>{
 let h=harness();const old=h.storage[key];
 for(const bad of ['{results:[],daily:{},xp:0}','{results:{},daily:{},xp:-5}','{results:{},daily:{},xp:0,simHistory:[{uid:"bad",id:"fake"}]}','{results:{},daily:{},xp:0,simSession:{uid:"x",kind:"MEQ",phase:"running",queue:["fake"],unit:0}}']){
  assert.throws(()=>h.run("validateBackup("+bad+")"),/Invalid/);
 }
 assert.equal(h.storage[key],old);
});
check("Unreadable saved data is not overwritten on boot",()=>{
 const storage={[key]:"{broken-json"};let h=harness(storage);
 assert.equal(h.run("storageReadBlocked"),true);assert.equal(storage[key],"{broken-json");assert.match(h.root.innerHTML,/Existing browser data was not overwritten/);
});
check("Storage quota failure is visible; subsequent successful write clears warning",()=>{
 let h=harness();h.run('startSim("MEQ",1,"m23");launchUnit()');h.failWrites(true);h.run('saveAnswer(0,"in memory")');
 assert.match(h.status.textContent,/only in this tab/);assert.equal(h.status.hidden,false);
 h.failWrites(false);h.run("save()");assert.equal(h.status.hidden,true);assert.equal(JSON.parse(h.storage[key]).simSession.answers["0-0"],"in memory");
});
check("IME composition Enter is not sent as a candidate turn",()=>{
 let h=harness();h.run('startSim("OSCE",1,"o22");launchUnit()');h.input("ทดสอบ");let prevented=false;
 h.event("keydown",{id:"simInput"},{key:"Enter",isComposing:true,preventDefault(){prevented=true}});
 assert.equal(prevented,false);assert.equal(h.run('sim().transcript.filter(r=>r.role==="candidate").length'),0);
});
check("Stale tab refuses to overwrite newer progress",()=>{
 const shared={},a=harness(shared),b=harness(shared);a.run("state.xp=17;save()");
 const prior=shared[key];b.run("state.xp=42;save()");assert.equal(shared[key],prior);assert.match(b.status.textContent,/another tab/);
 assert.equal(b.run("state.xp"),42);
});
check("Guided draft is resumable and cannot be silently replaced",()=>{
 const h=harness();h.run('begin(BYID.m01);session.answer="my draft";save();switchTab("today")');
 assert.match(h.root.innerHTML,/Guided practice paused/);
 h.confirm(false);h.run('begin(BYID.m02);begin(BYID.m01)');assert.equal(h.run("session.answer"),"my draft");
});
check("Blank timed units save history but no XP, steps or revision entries",()=>{
 const h=harness();h.run('startSim("MEQ",1,"m23");launchUnit();saveAnswer(0,"   ");settleUnit(true);scoreRecord(sim().completed[0])');
 assert.equal(h.run("state.xp"),0);assert.equal(h.run("Object.keys(state.daily).length"),0);assert.equal(h.run("Object.keys(state.results).length"),0);
 h.run('startSim("OSCE",1,"o22");launchUnit();settleUnit(true);scoreRecord(sim().completed[0])');
 assert.equal(h.run("state.simHistory.length"),2);assert.equal(h.run("Object.keys(state.results).length"),0);
});
check("Nonblank timed attempts count once; partial MEQ only counts answered questions",()=>{
 const h=harness();h.run('startSim("MEQ",1,"m23");launchUnit();saveAnswer(0,"answer");settleUnit(true);scoreRecord(sim().completed[0])');
 assert.equal(h.run("state.daily[today()].meq"),1);assert.ok(h.run("state.xp")>0&&h.run("state.xp")<30);
 assert.equal(h.run("Object.keys(state.results).length"),1);
 let xp=h.run("state.xp");h.run('startSim("OSCE",1,"o22");launchUnit()');h.send("Hello");h.run('settleUnit(true);settleUnit(true);scoreRecord(sim().completed[0])');
 assert.equal(h.run("state.xp"),xp+20);assert.equal(h.run("state.daily[today()].osce"),1);
});
check("Background exam expiry preserves current guided UI and draft",()=>{
 const h=harness();h.run('startSim("OSCE",1,"o22");launchUnit();begin(BYID.m01);session.answer="draft";save()');
 const before=h.root.innerHTML;h.advance(600000);assert.equal(h.run("sim().phase"),"review");assert.equal(h.run("tab"),"quiz");assert.equal(h.root.innerHTML,before);assert.equal(h.run("session.answer"),"draft");
});
check("Every MEQ can be practised without a clock, checked page by page, and saved",()=>{
 for(const [id] of ids.filter(x=>x[1]==="MEQ")){
  const h=harness(),run=h.run;h.click("guided",{kind:"MEQ",id});h.click("begin");
  assert.equal(run("sim().guided"),true);h.advance(3600000);assert.equal(run("sim().phase"),"running");assert.equal(run("sim().page"),0);
  const pages=run("MEQ_EXAM."+id+".length");let ticked=0,expected=0;
  for(let p=0;p<pages;p++){
   assert.equal(run("sim().page"),p);run('saveAnswer(0,"คำตอบ")');assert.doesNotMatch(h.root.innerHTML,/data-pagekey/);
   h.click("seal");
   const control=h.root.innerHTML.match(/data-pagekey="([^"]+)"/);assert.ok(control,"sealed marking control");
   const k=control[1],choice=JSON.parse(run('JSON.stringify(MarkingAssist.choices(eCase().id,sim(),StrictRubric.meqPoints(eCase().id,sim().page+"-0",PaperEditions.pages(eCase().id,sim())[sim().page].questions[0])[0])[0])'));
   assert.equal(k,choice.key);expected+=choice.weight;
   h.event("change",{matches:s=>s==="[data-pagekey]",dataset:{pagekey:k},checked:true});ticked++;
   assert.equal(run("sim().checked["+JSON.stringify(k)+"]"),true,"actual rendered control records credit");
   if(p===1){const r=harness(h.storage);assert.equal(r.run("storageReadBlocked"),false);assert.equal(r.run("Object.keys(sim().checked).length"),2);}
   h.click("next-page");
  }
  assert.equal(run("sim().phase"),"review");assert.equal(run("Object.values(state.simHistory[0].checked).filter(Boolean).length"),ticked);
  run("scoreRecord(sim().completed[0])");
  assert.ok(Math.abs(run("StrictRubric.meqMeasure(state.simHistory[0]).earned")-expected)<1e-8);
  assert.ok(run("state.simHistory[0].score")>0);
 }
});
check("Skip the wait gives the next timed page its full time; a page that is not handed in cannot be skipped",()=>{
 const h=harness();h.run('startSim("MEQ",1,"m23");launchUnit()');h.click("next-page");assert.equal(h.run("sim().page"),0);
 h.click("seal");h.click("next-page");assert.equal(h.run("sim().page"),1);assert.equal(h.run("remained(sim())"),h.run("MEQ_EXAM.m23[1].minutes*60"));assert.equal(h.run("sim().sealed"),false);
});
check("Clock choice, stars and own notes survive a reload; bad values are dropped",()=>{
 const h=harness();assert.match(h.root.innerHTML,/data-sim-action="guided"/);
 h.run('state.timed=true;state.bookmarks=["m23"];keepMyNote({dataset:{id:"m23"},value:"<b>MONA</b>"})');
 const r=harness(h.storage);assert.equal(r.run("timed()"),true);assert.equal(r.run('noteStarred("m23")'),true);r.run('openNote("m23")');assert.match(r.root.innerHTML,/&lt;b&gt;MONA/);
 const bad=JSON.parse(h.storage[key]);bad.timed="x";bad.bookmarks=["zz"];bad.myNotes={zz:"a",m23:4};
 const b=harness({[key]:JSON.stringify(bad)});assert.equal(b.run("storageReadBlocked"),false);assert.equal(b.run("Object.keys(state.myNotes).length+state.bookmarks.length"),0);assert.equal(b.run("timed()"),false);
});
check("Every note opens, and its covered steps hide the text until tapped",()=>{
 const h=harness();for(const [id] of ids){h.run('openNote("'+id+'");StudyBenchmarkView.select("walkthrough");render()');assert.match(h.root.innerHTML,/class="(steps|depth-marklist)"/);assert.doesNotMatch(h.root.innerHTML,/undefined|NaN/);
  const label=h.run('esc(noteSections(BYID["'+id+'"])[0].steps[0].label)');h.run("noteCover=true;render()");assert.match(h.root.innerHTML,/class="steps"/);assert.ok(!h.root.innerHTML.includes('<span class="step-text">'+label));h.run('noteSeen.add("0-0");render()');assert.ok(h.root.innerHTML.includes('<span class="step-text">'+label));}
});
check("Editing a saved review clears dependent current score before re-save",()=>{
 const h=harness();h.run('startSim("OSCE",1,"o22");launchUnit()');h.send("Hello");h.run('settleUnit(true);scoreRecord(sim().completed[0])');
 const uid=h.run("sim().completed[0]");h.event("change",{matches:s=>s==="[data-reviewkey]",dataset:{reviewuid:uid,reviewkey:"strict:intro"},checked:true});
 assert.equal(h.run("simRecord(sim().completed[0]).score"),null);assert.equal(h.run("simRecord(sim().completed[0]).reviewed"),false);assert.equal(h.run("Object.keys(state.results).length"),0);
});

check("Re-check exact rendered OSCE checkboxes on positive, rejected and safety-critical answers",()=>{
 const examples=[
  ["o05","bppv","BPPV ไม่มี central sign",true],
  ["o08","cts","CTS ไม่มี thenar wasting",true],
  ["o01","dissection","need to rule out aortic dissection",true],
  ["o01","troponin","ขอ troponin ไม่ต้องรอผลก่อนส่ง PCI",true],
  ["o08","cts","ไม่น่าใช่ CTS",false],
  ["o12","ida","ไม่เหมือน IDA",false],
  ["o13","uti","UTI is excluded",false],
  ["o05","bppv","BPPV ruled out",false],
  ["o12","diet","ให้กินนมเพิ่ม ลดเนื้อสัตว์",false],
  ["o01","acs","DDx ACS",false],
  ["o05","bppv","rule out BPPV",false]
 ];
 for(const [id,k,answer,tick] of examples){
  const h=harness(),run=h.run;run('startSim("OSCE",1,'+JSON.stringify(id)+');launchUnit()');
  h.click("role",{role:"report"});h.send(answer);
  run("settleUnit(true)");
  const input=h.root.innerHTML.match(new RegExp('<input[^>]*data-reviewkey="strict:'+k+'"[^>]*>'))?.[0];
  assert.ok(input,id+":"+k+" missing rendered checkbox");
  assert.equal(/\schecked(?:\s|>)/.test(input),tick,id+":"+k+" tick for "+answer);
  assert.equal(run('!!simRecord(sim().completed[0]).checked["strict:'+k+'"]'),tick);
  const reload=harness(h.storage);reload.click("resume");
  const again=reload.root.innerHTML.match(new RegExp('<input[^>]*data-reviewkey="strict:'+k+'"[^>]*>'))?.[0];
  assert.ok(again);assert.equal(/\schecked(?:\s|>)/.test(again),tick);
 }
});

async function importChecks(){
 const source=harness();source.run('startSim("OSCE",1,"o22");launchUnit()');source.click("role",{role:"test"});source.input("ขอผล ECG");
 const backup=source.storage[key],target=harness();target.run("state.xp=99;save()");
 const makeInput=text=>({id:"importFile",files:[{text:async()=>text}],value:"chosen.json",matches:()=>false});
 const prior=target.storage[key];
 await target.event("change",makeInput("{bad-json"));assert.equal(target.storage[key],prior);
 console.log("PASS Invalid import event preserves existing progress");n++;
 target.confirm(false);await target.event("change",makeInput(backup));assert.equal(target.storage[key],prior);
 console.log("PASS Cancel import preserves existing progress");n++;
 target.confirm(true);target.failWrites(true);await target.event("change",makeInput(backup));assert.equal(target.storage[key],prior);assert.equal(target.run("state.xp"),99);target.failWrites(false);
 console.log("PASS Import refuses replacement if recovery backup cannot be written");n++;
 target.confirm(true);await target.event("change",makeInput(backup));assert.equal(target.storage[key+"-previous"],prior);assert.equal(target.run("state.xp"),0);target.click("resume");
 assert.equal(target.run("sim().phase"),"running");assert.equal(target.run("activeRole"),"test");assert.match(target.root.innerHTML,/ขอผล ECG/);
 console.log("PASS Valid import replaces progress only after confirmation and restores active draft");n++;
 const reloaded=harness(target.storage);assert.equal(reloaded.run("storageReadBlocked"),false);assert.equal(reloaded.run("sim().chatDraft"),"ขอผล ECG");
 console.log("PASS Imported progress persists across a fresh context");n++;
 console.log(n+" functional mock checks passed");
}
importChecks().catch(e=>{console.error(e);process.exitCode=1;});
