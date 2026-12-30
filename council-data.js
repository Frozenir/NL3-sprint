/* Source-audited clinical reference. The numbered rows are normalized study labels,
   not a verbatim transcription or a guarantee of examination content. */
const CouncilData=(()=>{
 const sources={
  "2567":{title:"Medical Council announcement 4/2567",url:"https://tmc.or.th/Media/media-2024-01-22-09-40-35.pdf",announcement:"https://tmc.or.th/News/Announcement/1145",date:"15 Jan 2567"},
  "2563":{title:"2012 competency framework, 2563 procedure amendment",url:"https://tmc.or.th/pdf/MCACNL2012-2-2563.pdf",date:"25 Mar 2563"}
 };
 const expectations={
  presentation:"Identify relevant differential diagnoses, evaluate and initiate appropriate management.",
  "1":"Recognize or diagnose promptly, initiate emergency care, counsel and seek appropriate help.",
  "2":"Diagnose and manage independently and rationally, including prevention and rehabilitation; escalate severe or complex disease.",
  "3":"Know differential diagnosis and management principles, stabilize and refer safely, and continue care under advice.",
  "3.1":"Explain indications, contraindications, risks and methods; perform or explain principles and interpret results.",
  "3.2":"Explain and interpret radiologic findings.",
  "3.3":"Explain, collect or prepare specimens as appropriate, and interpret results independently."
 };
 const levels={
  "1.1":{label:"Graduate · independent",description:"Expected to perform independently within the graduate competency framework."},
  "1.2":{label:"Graduate · may need supervision",description:"Expected to perform; expert supervision may be needed."},
  "2.1":{label:"Post-internship · independent",description:"Expected to perform independently after the internship / skills-development year."},
  "2.2":{label:"Post-internship · may need supervision",description:"Expected to perform after the internship / skills-development year; expert supervision may be needed."},
  "3":{label:"Knowledge / counsel; later supervised performance",description:"Graduate knows principles and provides counselling; after internship, performs with an experienced clinician."},
  "4":{label:"Knowledge / counsel; later observation or assistance",description:"Graduate knows principles and provides counselling; after internship, observes or assists."}
 };
 const diseaseSections=[
  [1,135,157,158,166,61,"Infectious and parasitic diseases"],
  [2,167,167,168,169,62,"Neoplasms"],
  [3,170,177,178,183,62,"Blood and immune disorders"],
  [4,184,193,194,199,63,"Endocrine, nutritional and metabolic diseases"],
  [5,200,201,202,210,63,"Mental and behavioural disorders"],
  [6,211,219,220,231,64,"Nervous system"],
  [7,232,236,237,244,65,"Eye"],
  [8,245,248,249,253,65,"Ear"],
  [9,254,259,260,267,66,"Circulatory system"],
  [10,268,276,277,283,66,"Respiratory system"],
  [11,284,293,294,304,67,"Digestive system"],
  [12,305,319,320,333,67,"Skin"],
  [13,334,340,341,356,68,"Musculoskeletal and connective tissue"],
  [14,357,373,374,389,69,"Genitourinary system"],
  [15,390,396,397,413,70,"Pregnancy, childbirth and puerperium"],
  [16,414,418,419,422,70,"Perinatal conditions"],
  [17,null,null,423,430,71,"Congenital conditions"],
  [18,431,439,440,449,71,"Injury and poisoning"],
  [19,450,457,458,459,72,"External causes"]
 ];
 const sourceMap=[
  ["Part 1","Basic medical sciences",10,48,"Reference; not exhaustively indexed"],
  ["Part 2 · section 1","General patient care",51,54,"Selected study aids"],
  ["Part 2 · section 2","Presentations and conditions",55,72,"All 459 numbered clinical rows indexed"],
  ["Part 2 · section 3","Investigations and procedures",72,74,"All 52 investigation rows; procedures supplemented from 2563 amendment"],
  ["Part 3","Health systems",77,79,"Selected study aids"],
  ["Part 4","Ethics and professionalism",82,83,"Selected study aids"],
  ["Part 5","Law and medical regulation",86,89,"Selected study aids"],
  ["Appendix","Committee membership",90,106,"Supporting material; not a competency"]
 ];
 const legacy=HistoryData.official.map(([id,system,category,group,topic,families,page])=>{
  const n=Number(id.slice(2));
  let r={id,system,category,group,topic,families,page,source:"2567",verified:n<=511,code:"Study aid",sourceSystem:system,expectation:"Use as a study aid; consult the source directly."};
  if(n<=84){r.code="2.1."+n;r.page=n<=33?56:n<=69?57:58;r.expectation=expectations.presentation;}
  else if(n<=134){r.code="2.2."+(n-84);r.page=n<=119?59:60;r.expectation=expectations["1"];}
  else if(n<=459){
   const [s,g2a,g2b,g3a,g3b,p,sourceSystem]=diseaseSections.find(([,a,b,c,d])=>(a!==null&&n>=a&&n<=b)||(n>=c&&n<=d));
   const g=g2a!==null&&n>=g2a&&n<=g2b?"2":"3";
   r.group=g;r.code="2.3."+s+" · G"+g+" #"+(n-(g==="2"?g2a:g3a)+1);r.page=n>=207&&n<=210?64:p;r.sourceSystem=sourceSystem;r.expectation=expectations[g];
  }else if(n<=511){
   const [sub,start,p]=n<=478?["3.1",460,n<=466?72:73]:n<=484?["3.2",479,73]:["3.3",485,n<=494?73:74];
   r.code=sub+"."+(n-start+1);r.page=p;r.expectation=expectations[sub];
  }
  if(n===131)r.topic="Life-threatening or serious injury (including electrical injury, burns, inhalation injury, traumatic brain injury and acute abdominal injury)";
  if(n===520)r.page=52;
  if(n===521){r.page=52;r.pageEnd=53;}
  if(n===536){r.page=10;r.pageEnd=48;r.topic="Basic sciences by organ system; integrate pathophysiology into clinical practice";}
  if(n===537){r.page=90;r.pageEnd=106;r.topic="Supporting material (committee membership); not an assessed competency";r.code="Appendix";r.expectation="Reference only; not part of the competency count.";}
  r.printedPage=r.page-1;
  return r;
 });
 const proceduralNames=[
  ["1.1",7,15,[
   "Advanced CPR","Amniotomy","Anterior nasal packing","Skin / subcutaneous aspiration","Capillary puncture","Adult endotracheal intubation","Episiotomy","External splinting","Trauma FAST ultrasound","First aid for injured patients","Incision and drainage","Injection (ID / SC / IM / IV)","IV fluid infusion","Intercostal drainage","Local infiltration / digital nerve block","Adult lumbar puncture","NG tube insertion and related feeding / lavage","Neonatal resuscitation","Normal labor","Pap smear","Radial arterial puncture for ABG","Nail / nail-fold removal","Limb skin traction","Strengthening / stretching exercise","Stump bandaging","Suturing","Urethral catheterization","Vaginal packing","Venipuncture","Wound dressing"
  ]],
  ["1.2",9,16,[
   "Abdominal paracentesis","Bursal aspiration (elbow / ankle)","Skin / superficial mass biopsy","Assisted breech delivery","Cervical biopsy","Cervical dilation and uterine curettage","Contraceptive implant insertion / removal","Wound debridement","Pediatric endotracheal intubation","Excision of benign skin / subcutaneous tumor or cyst","External hordeolum incision / curettage","Intraosseous access","Intrauterine contraceptive device insertion","Knee aspiration","Pediatric lumbar puncture","Manual placental removal","Manual vacuum aspiration","Plaster-of-Paris casting","Thoracentesis","Posterior nasal packing","Simple conjunctival foreign-body removal","Simple ear foreign-body removal","Simple nasal foreign-body removal","Simple throat foreign-body removal","Adult vaginal foreign-body removal","Child vaginal foreign-body removal","IUD removal","Postpartum tubal ligation / resection","Gravid-uterus ultrasound","Venesection or central venous catheterization","Umbilical venous catheterization","Vacuum-assisted delivery"
  ]],
  ["2.2",13,99,["Appendectomy","Bartholin cyst marsupialization","Cervical polypectomy","Finger / shoulder dislocation reduction"]],
  ["3",14,99,["Bone marrow aspiration","Circumcision","Closed reduction of simple fractures","General anesthesia for uncomplicated / simple surgery","Non-knee joint aspiration","Low transverse cesarean delivery","Breast needle biopsy","Peritoneal lavage","Embedded corneal foreign-body removal without incision","Hand extensor tendon repair","Salpingectomy","Suprapubic tap","Tracheostomy"]],
  ["4",15,99,["Cervical spine / pelvic traction","Low forceps extraction","Peritoneal dialysis","Pleural biopsy","Skeletal traction","Spinal anesthesia","Vasectomy"]]
 ];
 const postIndependent=[1,3,6,7,8,9,10,13,14,17,18,19,20,25,27,28,29,30];
 const postSupervised=[4,12,15,16,21,22,23,24,26,31,32];
 // 2.2 source list interleaves 1.2 cross-listed rows and four additional tasks.
 const extraSlots=[1,5,7,8];
 
 const procedures=[];
 for(const [level,firstPage,split,names] of proceduralNames){
  names.forEach((topic,i)=>{
   const local=i+1,n=procedures.length+1;
   const assigned=[level], refs=[{level,row:level==="2.2"?extraSlots[i]:local,page:firstPage+Number(local>split)}];
   if(level==="1.2"&&postIndependent.includes(local)){assigned.push("2.1");refs.push({level:"2.1",page:11,pageEnd:12});}
   if(level==="1.2"&&postSupervised.includes(local)){assigned.push("2.2");refs.push({level:"2.2",page:13});}
   procedures.push({id:"P-"+String(n).padStart(3,"0"),number:n,system:"Clinical procedures",category:"Procedure",group:level,levels:assigned,topic,families:[],source:"2563",verified:true,code:refs.map(x=>"3.4 · "+x.level+(x.row?" #"+x.row:"")).join(" / "),refs,page:refs[0].page,expectation:assigned.map(x=>levels[x].description).join(" ")});
  });
 }
 const rows=[...legacy.filter(r=>r.verified),...procedures,...legacy.filter(r=>!r.verified)];
 const byId=Object.fromEntries(rows.map(r=>[r.id,r]));
 // Explicit learning links; a linked case practices part of a numbered row, not its complete contents.
 // Deliberately no target for generic communication, nor for unrelated diseases in the same family.
 const caseTargets={
  m01:[34,95,268],m02:[32,34,95,270],m03:[1,215],m04:[91],m05:[100,184],m06:[11,60,400],m07:[116,402],m08:[128,396],m09:[59,371],m10:[11,298],m11:[1,23],m12:[32,94,276],m13:[39,43,358],m14:[56,102,172],m15:[12,160,287],m16:[44,99,112,359],m17:[11,284],m18:[91,98,131,441],m19:[119,131,447],m20:[32,154],m21:[35,85,259],m22:[18,141,185],m23:[35,85,259],m24:[1,50,356],m25:[11,127,294],m26:[1,91,136],m27:[1,370,382,388,132],m28:[16,20,128,293,299],m29:[11,289],m30:[1,32,34,272,274,466,479],m31:[87,85,471,"P-001"],m32:[61,366,496],m33:[131,307,94,130,437,476],m34:[125,"P-018"],m35:[131,91,128,444,170,492,483,476],m36:[411,132,91,390,60,359,170,477,492],m37:[123,262,22,504,476],m38:[9,36,192],m39:[34,36,39,89,254,258,471,479],m40:[65,68,110],m41:[35,85,259],m42:[39,43,358],m43:[119,131,447],m44:[11,127,294],
  o01:[35],o02:[24],o03:[7],o04:[3,214],o05:[4,251],o06:[11,296],o07:[26,337],o08:[25,229],o09:[393],o10:[61,357,366],o11:[472],o12:[56,176],o13:[1],o14:[],o15:[23],o16:[32,154],o17:[18,141,185],o18:[153,499],o19:[7,24,227],o20:[13,416],o21:[27,338],o22:[35,85,259,471,497],o23:[22,217,192,99,185,496,471],o24:["P-006"],o25:[143,153,499],o26:[20,91,128,299],o27:[87,99,471,476,"P-001"],o28:[184,256,257,359,455,496],o29:[357,366,168,60,176,485,486,477],o30:[125,"P-018"],o31:[127,298,11],o32:[34,95,268],o33:[215,466,"P-016"],
  o34:[495],o35:[390],o36:[],o37:[],o38:[3,218],o39:[276],o40:[27,340],o41:[79,80,201,204],
  o42:[34,273,98],o43:[3,213],o44:[103,266],o45:[27,348],o46:[187],m81:[185,451,198],m82:[58,174]
 };
 for(const [old,id] of Object.entries(FullRealismMEQ.revised))if(caseTargets[old]&&!caseTargets[id])caseTargets[id]=[...caseTargets[old]];
 const caseLinks=Object.fromEntries(Object.entries(caseTargets).map(([c,ns])=>[c,ns.map(n=>Number.isInteger(n)?"S-"+String(n).padStart(3,"0"):n)]));
 const targets=Object.fromEntries(rows.map(r=>[r.id,Object.keys(caseLinks).filter(id=>caseLinks[id].includes(r.id))]));
 const url=(r,page=r.page)=>sources[r.source].url+"#page="+page;
 function targeted(id,bank){return bank.filter(c=>targets[id]?.includes(c.id));}
 function bonus(id,checked={}){return Math.min(3,(caseLinks[id]||[]).filter(k=>byId[k].category==="Emergency"&&!checked[k]).length*1.5);}
 return {rows,byId,sources,sourceMap,levels,expectations,caseLinks,targets,procedures,url,targeted,bonus};
})();
