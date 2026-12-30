/* Release gates: independently reproduce the review's four defects. */
const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),crypto=require("node:crypto");
const html={innerHTML:""},storage={};
const context=vm.createContext({console,Intl,document:{getElementById:id=>id==="app"?html:null,querySelector:()=>null,addEventListener:()=>{},hidden:false,createElement:()=>({remove:()=>{}}),body:{appendChild:()=>{}}},window:{scrollTo:()=>{}},navigator:{},localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},location:{protocol:"file:",hostname:""},setInterval:()=>1,clearInterval:()=>{},setTimeout:()=>1,clearTimeout:()=>{},requestAnimationFrame:()=>{},confirm:()=>true});
for(const [,f] of fs.readFileSync("index.html","utf8").matchAll(/<script src="([^"]+)"><\/script>/g))vm.runInContext(fs.readFileSync(f,"utf8"),context,{filename:f});
const run=s=>vm.runInContext(s,context);
const {BYID,ClinicalEngine:E,StrictRubric:R,PaperEditions:P,MEQ_EXAM,ClinicalProfiles}=run("({BYID,ClinicalEngine,StrictRubric,PaperEditions,MEQ_EXAM,ClinicalProfiles})");
let n=0;const check=(name,fn)=>{fn();n++;console.log("PASS "+name)};
const digest=x=>crypto.createHash("sha256").update(JSON.stringify(x)).digest("hex");
const resolve=(id,q,context={},role="patient")=>E.resolve(BYID[id],q,role,context);
for(const id of ["o01","o29","o32"])for(const q of ["มีไข้ไหมคะ","มีไข้ช่วงก่อนวันนี้ไหมคะ","Have you had a fever?"])check(id+" unknown fever must not become a definite negative: "+q,()=>{
 const r=resolve(id,q);assert.equal(r.unavailable,true);assert.equal(r.facts.length,0);assert.doesNotMatch(r.text,/ไม่มีไข้|ไม่เคยมีไข้|no fever/i);assert.match(r.text,/ไม่แน่ใจ/);
});
for(const id of ["o29","o32"])for(const q of ["ดื่มแอลกอฮอล์ไหมคะ","Do you drink alcohol?"])check(id+" unknown alcohol is not assigned abstinence: "+q,()=>{
 const r=resolve(id,q);assert.equal(r.unavailable,true);assert.equal(r.facts.length,0);assert.doesNotMatch(r.text,/ไม่ได้ดื่ม|ไม่ดื่ม|abstain|never drink/i);
});
check("Authored fever and alcohol answers remain available",()=>{
 assert.match(resolve("o13","มีไข้ไหมคะ").text,/39.1|ไข้/);assert.match(resolve("o01","ดื่มแอลกอฮอล์ไหมคะ").text,/ดื่มบ้าง/);
 assert.match(resolve("o07","มีไข้ไหมคะ").text,/ไม่มีไข้/);assert.match(resolve("o26","ดื่มแอลกอฮอล์ไหมคะ").text,/เบียร์/);
});
check("Generic teach-back does not claim prior understanding",()=>{
 for(const role of ["patient","report"]){const r=resolve("o32","ช่วยทวนสิ่งที่หมออธิบายหน่อยค่ะ",{},role);assert.doesNotMatch(r.text,/พอเข้าใจ|เข้าใจแล้ว/);assert.equal(r.facts.length,0);}
});
check("Unexplained cancer, HIV or seizure first aid cannot be supplied by patient teach-back",()=>{
 for(const id of ["o14","o25","o15"]){const r=resolve(id,"ช่วยทวนสิ่งที่หมออธิบายหน่อยค่ะ");assert.doesNotMatch(r.text,/เป็นมะเร็ง|ผลยืนยันการติดเชื้อ|ต้องตะแคง|กินยาต่อเนื่อง/);assert.equal(r.facts.length,0);}
});
check("Every pre-release MEQ paper is preserved byte-for-byte as JSON",()=>{
 const prev=Object.fromEntries(Object.keys(MEQ_EXAM).filter(id=>!["m81","m82"].includes(id)).map(id=>[id,P.pages(id,{})]));
 assert.equal(digest(prev),"4409a0ff81bbfed06057e2c46084ec483d1577b8b894336ced26988e92a76e75");
});
check("Original o11 rubric including history answer is preserved exactly",()=>{
 assert.equal(digest(R.station("o11",1)),"b413cf8a04974127e7dc58d91637fef3c8a4d2d46cca1452b7d73db712281dca");
 assert.equal(R.station("o11",1).items.length,32);assert.equal(R.station("o11").items.length,35);
});
check("Same five old m61 ticks remain 25 marks; new version earns 20.83 without TXA",()=>{
 const checked=Object.fromEntries(Array.from({length:5},(_,i)=>["meq2:3-0:"+i,true]));
 const a={id:"m61",kind:"MEQ",rubricVersion:2,checked},b={...a,contentEdition:2};
 assert.equal(R.meqMeasure(a).earned,25);assert.ok(Math.abs(R.meqMeasure(b).earned-20.8333333333333)<1e-8);
 assert.equal(P.pages("m61",a)[3].questions[0].points.length,5);assert.equal(P.pages("m61",b)[3].questions[0].points.length,6);
});
check("Old previously scored attempt retains score on render AND re-save",()=>{
 run('state=fresh();state.simHistory=[{uid:"old61",id:"m61",kind:"MEQ",at:1,rubricVersion:2,reviewed:true,score:25,answers:{"3-0":"old candidate answer"},transcript:[],checked:Object.fromEntries(Array.from({length:5},(_,i)=>["meq2:3-0:"+i,true]))}];state.simSession=null;session=null;tab="sim-record";simViewRecord="old61";render()');
 assert.match(html.innerHTML,/original release/);assert.doesNotMatch(html.innerHTML,/Tranexamic acid 1 g/);
 run('scoreRecord("old61")');assert.ok(Math.abs(run('simRecord("old61").score')-25)<1e-8);assert.equal(run('state.results["m61:3"].points'),25);
});
check("Existing draft resumes legacy MEQ content and new draft uses the updated paper",()=>{
 run('state=fresh();state.simHistory=[];state.simSession=null;session=null;startSim("MEQ",1,"m61",true);delete sim().contentEdition;launchUnit();for(let i=0;i<3;i++)turnPage();saveAnswer(0,"old draft");sim().sealed=true;render()');
 assert.doesNotMatch(html.innerHTML,/Tranexamic acid 1 g/);assert.match(html.innerHTML,/old draft/);
 run('while(sim().phase==="running")turnPage()');assert.equal(run('simRecord(sim().completed[0]).contentEdition'),1);
 run('state.simSession=null;startSim("MEQ",1,"m61",true);launchUnit();for(let i=0;i<3;i++)turnPage();saveAnswer(0,"new draft");sim().sealed=true;render()');
 assert.match(html.innerHTML,/Tranexamic acid 1 g/);assert.equal(run('sim().contentEdition'),2);
});
check("Older guided question keeps its original key, new guided question has six points",()=>{
 run('state.simSession=null;session=null;begin(BYID.m61,3,"quick");delete session.contentEdition');assert.equal(run('getQ().points.length'),5);
 run('session=null;begin(BYID.m61,3,"quick")');assert.equal(run('getQ().points.length'),6);
});
const tick=q=>{const r={id:"o11",kind:"OSCE",rubricVersion:2,contentEdition:2,checked:{},transcript:[{role:"candidate",mode:"report",text:q}]};R.init(r);return Object.keys(r.checked).filter(k=>k.startsWith("strict:vax_")).sort()};
for(const q of ["ให้วัคซีนตามนัด","PCV","DTP","OPV","ไม่ต้องให้ PCV catch-up","PCV catch-up ไม่จำเป็น"])check("Incomplete or negated vaccine response earns no plan mark: "+q,()=>assert.deepEqual(tick(q),[]));
for(const [q,want] of [
 ["ให้ DTP-HB-Hib3 วันนี้",["strict:vax_dtp3"]],
 ["Give DTP-HB-Hib dose 3 today",["strict:vax_dtp3"]],
 ["หยอด OPV3 วันนี้",["strict:vax_opv3"]],
 ["Give OPV dose 3 today",["strict:vax_opv3"]],
 ["จัดแผน PCV catch-up",["strict:vax_pcv_catchup"]],
 ["Arrange PCV catch-up",["strict:vax_pcv_catchup"]],
 ["ให้ DTP-HB-Hib3 วันนี้; หยอด OPV3 วันนี้; จัดแผน PCV catch-up",["strict:vax_dtp3","strict:vax_opv3","strict:vax_pcv_catchup"]]
])check("Specific positive vaccination plan: "+q,()=>assert.deepEqual(tick(q),want));
check("Previous o11 encounter uses its original scoring denominator and vaccine history",()=>{
 const r={id:"o11",kind:"OSCE",rubricVersion:2,checked:{},transcript:[]};for(const x of R.station("o11",1).items)r.checked["strict:"+x.id]=true;
 assert.equal(R.measure(r).percent,100);assert.equal(R.measure(r).total,32);
 assert.doesNotMatch(resolve("o11","รับวัคซีนอะไรมาบ้างคะ",{contentEdition:1}).text,/PCV/);
 assert.match(resolve("o11","รับวัคซีนอะไรมาบ้างคะ",{contentEdition:2}).text,/PCV/);
});
check("Odd archived pending pills do not inflate progress or appear in Today",()=>{
 run('state=fresh();state.simHistory=[];state.simSession=null;session=null;for(const [i,q] of BYID.m01.qs.entries())state.results["m01:"+i]={id:"m01",index:i,rating:"confident",score:1,points:1,total:1,due:1,at:1};state.toPop=["m01","m01","bad-id"];tab="progress";render()');
 assert.match(html.innerHTML,/88 left in your pack/);assert.doesNotMatch(html.innerHTML,/data-action="pop" data-id="m01"/);
 assert.equal(run('activeWaiting().length'),0);assert.equal(run('validateBackup(state).toPop.length'),0);assert.ok(run('validateBackup(state).results["m01:0"]'));
 run('tab="today";render()');assert.doesNotMatch(html.innerHTML,/pill[s]? ready to pop/);
});
check("Real active waiting pill is counted exactly once and archived records stay in Notes",()=>{
 run('for(const [i,q] of BYID.m61.qs.entries())state.results["m61:"+i]={id:"m61",index:i,rating:"confident",score:1,points:1,total:1,due:1,at:1};state.toPop=["m01","m61","m61"];tab="progress";render()');
 assert.match(html.innerHTML,/88 left in your pack/);assert.match(html.innerHTML,/data-action="pop" data-id="m61"/);
 run('state.toPop=[];render()');assert.match(html.innerHTML,/87 left in your pack/);assert.match(html.innerHTML,/1 old MEQ paper/);
});
check("Edition metadata roundtrips through backup without changing old attempts",()=>{
 const d=run('validateBackup({...fresh(),simHistory:[{uid:"old",id:"m61",kind:"MEQ",at:1,rubricVersion:2,reviewed:true,score:25,answers:{"3-0":"old"},transcript:[],checked:{}},{uid:"new",id:"m61",kind:"MEQ",at:2,rubricVersion:2,contentEdition:2,reviewed:true,score:30,answers:{"3-0":"new"},transcript:[],checked:{}}]})');
 assert.equal(d.simHistory[0].contentEdition,undefined);assert.equal(d.simHistory[0].score,25);assert.equal(d.simHistory[1].contentEdition,2);
});
check("Edition and desktop assets are cached for offline release",()=>{assert.match(fs.readFileSync("sw.js","utf8"),/"\.\/paper-editions\.js"/);assert.match(fs.readFileSync("sw.js","utf8"),/"\.\/desktop\.css"/);});
console.log(n+" production readiness checks passed");
