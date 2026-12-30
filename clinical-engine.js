/* Hybrid clinical dialogue: curated facts + confidence-based lexical intent classifier,
   dialogue state and optional in-browser multilingual embeddings. No paid inference. */
const ClinicalEngine=(()=>{
 const norm=t=>String(t||"").normalize("NFC").toLowerCase().replace(/[\u200b\u200c\u200d\ufeff]/g,"").replace(/มั้ย|ไหม๊|ไม๊/g,"ไหม").replace(/เท่าไหร่/g,"เท่าไร").replace(/เมื่อไหร่/g,"เมื่อไร").replace(/[？]/g,"?").replace(/\s+/g," ").trim();
 function splitTerms(p){let out=[],start=0,depth=0,bracket=false,escape=false;for(let i=0;i<p.length;i++){let ch=p[i];if(escape){escape=false;continue}if(ch==="\\"){escape=true;continue}if(ch==="[")bracket=true;else if(ch==="]")bracket=false;else if(!bracket){if(ch==="(")depth++;else if(ch===")")depth--;else if(ch==="|"&&depth===0){out.push(p.slice(start,i));start=i+1}}}out.push(p.slice(start));return out.filter(Boolean)}
 function hit(t,p){try{return new RegExp(/^[a-z0-9/]{1,4}$/.test(p)?"(^|[^a-z0-9])"+p+"(?=$|[^a-z0-9])":p,"i").test(t)}catch{return false}}
 const any=(t,p)=>splitTerms(p||"").some(x=>hit(t,x));
 // Expose exact match locations using the same term/boundary semantics as any().
 // The rubric uses these offsets to distinguish the named clinical concept from
 // an unrelated negative finding in the same candidate statement.
 function matchSpans(t,p){
   const spans=[];
   for(const term of splitTerms(p||"")){
     try{
       const short=/^[a-z0-9/]{1,4}$/.test(term),re=new RegExp(short?"(^|[^a-z0-9])("+term+")(?=$|[^a-z0-9])":term,"gi");
       for(const m of t.matchAll(re)){
         const start=m.index+(short?m[1].length:0),end=start+(short?m[2].length:m[0].length);
         if(end>start)spans.push({start,end});
       }
     }catch{}
   }
   // A shorter alternative nested within a longer match is the same evidence,
   // not an independent affirmation of a negated multiword term.
   return spans.filter((x,i)=>!spans.some((y,j)=>j!==i&&y.start<=x.start&&y.end>=x.end&&(y.start<x.start||y.end>x.end||j<i)));
 }

 const clean=t=>norm(t).replace(/(?:ครับ|คะ|ค่ะ|นะคะ|นะครับ|รึเปล่า|หรือเปล่า|หรือไม่|ไหม|นะ|please|could you|can you|do you|have you|tell me|คุณหมอ|คุณแม่|คนไข้|ผู้ป่วย|คุณ|น้อง)/g,"").replace(/[\s\p{P}\p{S}]/gu,"");
 const patterns=new WeakMap, exampleCache=new WeakMap;
 const exactPatterns=f=>{if(!patterns.has(f))patterns.set(f,splitTerms(f.pattern||""));return patterns.get(f)};
 const aliases=f=>exactPatterns(f).filter(x=>!/[()\[\]\\*+?.^$]/.test(x)).map(x=>x.replace(/\b/g,"")).filter(x=>x.length>=3);
 const extraExamples={
   onset:["อาการเริ่มขึ้นตอนไหน","ก่อนหน้านี้ปกติดีไหม","เริ่มเป็นตั้งแต่เมื่อไร","ตอนแรกเป็นเมื่อไร","when did this begin","when were you last well"],
   duration:["อาการเป็นมานานหรือยัง","เป็นมานานแค่ไหน","เป็นมากี่วันแล้ว","how long has this been going on"],
   site:["เจ็บตรงบริเวณไหน","ปวดแถวไหน","ตำแหน่งที่มีอาการ","where exactly is it"],
   quality:["ลักษณะอาการเป็นยังไง","รู้สึกเจ็บแบบไหน","รู้สึกอย่างไรตอนมีอาการ","what does it feel like"],
   severity:["ถ้าเต็มสิบให้กี่คะแนน","ปวดมากขนาดไหน","ปวดแค่ไหน","how bad is the pain"],
   radiation:["เจ็บแล้วร้าวไปที่อื่นหรือไม่","ปวดลามไปไหนบ้าง","does the pain go anywhere else"],
   aggravation:["อะไรที่ทำให้อาการเป็นหนักขึ้น","มีอะไรที่ทำให้อาการแย่ลง","เวลาไหนจะปวดมาก","what makes it worse"],
   relief:["อะไรทำให้อาการทุเลาลง","ทำยังไงถึงจะหาย","อะไรที่ทำให้อาการดีขึ้น","what makes it better"],
   previous:["ก่อนหน้านี้เคยมีอาการแบบนี้หรือไม่","นี่เป็นครั้งแรกไหม","เคยเป็นมาก่อนหรือเปล่า","have you had this before"],
   pmh:["ก่อนหน้านี้มีปัญหาสุขภาพไหม","ปกติรักษาโรคอะไรอยู่","มีโรคอะไรประจำตัวไหม","any underlying diseases","past medical history"],
   meds:["ปกติรับประทานยาอะไรบ้าง","มียาที่ใช้เป็นประจำไหม","ทานยาตัวไหนอยู่","what medication do you take"],
   allergy:["เคยมีประวัติแพ้ยา หรืออาหารไหม","มีอะไรที่แพ้บ้าง","are you allergic to anything"],
   family:["ทางบ้านมีใครเป็นโรคแบบนี้หรือไม่","ญาติคนอื่นมีอาการคล้ายกันไหม","does this run in the family"],
   smoking:["สูบบุหรี่เป็นประจำหรือเปล่า","สูบวันละเท่าไหร่","do you smoke cigarettes"],
   alcohol:["ปกติดื่มสุราหรือไม่","ดื่มเครื่องดื่มแอลกอฮอล์ไหม","do you drink alcohol"],
   occupation:["ปกติประกอบอาชีพอะไร","ทำงานเกี่ยวกับอะไร","what is your occupation"],
   function:["อาการรบกวนการใช้ชีวิตอย่างไร","ส่งผลต่อชีวิตประจำวันไหม","how does this affect daily life"],
   dyspnoea:["มีอาการเหนื่อยหอบไหม","รู้สึกหายใจไม่เต็มอิ่มไหม","มีอาการหายใจไม่สะดวกหรือเปล่า","are you short of breath"],
   sweat:["เหงื่อออกผิดปกติไหม","มีเหงื่อออกมากร่วมด้วยไหม","any sweating"],
   nausea:["รู้สึกคลื่นไส้อยากจะอ้วกไหม","do you feel nauseated"],
   vomiting:["อ้วกหรืออาเจียนบ้างไหม","have you vomited"],
   syncope:["มีอาการหน้ามืดจะเป็นลมหรือไม่","เคยวูบหมดสติไหม","have you fainted"],
   palpitations:["รู้สึกหัวใจเต้นผิดปกติไหม","heart racing or pounding"],
   weakness:["มีแขนขาข้างไหนไม่มีแรงบ้างไหม","รู้สึกแรงลดลงหรือไม่","any weakness in the limbs"],
   numb:["มีความรู้สึกชาตรงไหนไหม","รู้สึกเหมือนเข็มทิ่มหรือไม่","any tingling or numbness"],
   fever:["วัดไข้ได้เท่าไหร่","มีตัวร้อนร่วมด้วยหรือเปล่า","have you had a fever"],
   urine:["ปัสสาวะได้ตามปกติหรือเปล่า","น้องฉี่วันละกี่ครั้ง","how is your urination"],
   stool:["ขับถ่ายเป็นอย่างไรบ้าง","ถ่ายอุจจาระปกติหรือเปล่า","how are your bowel movements"],
   diet:["ปกติกินอาหารแบบไหน","น้องทานอะไรเป็นหลัก","ทานอาหารได้ตามปกติไหม","what do you usually eat"],
   pregnancy:["เคยตั้งท้องมากี่ครั้ง","มีโอกาสตั้งครรภ์ไหม","how many pregnancies have you had"],
   concern:["มีอะไรที่รู้สึกเป็นห่วงมากที่สุด","มีอะไรที่กลัวเป็นพิเศษไหม","what are you most worried about"],
   invitation:["อยากให้หมอเล่าผลละเอียดแค่ไหน","พร้อมที่ฟังผลตอนนี้หรือเปล่า","how much would you like to know"],
   perception:["ก่อนมาวันนี้ทราบเรื่องของตัวเองแค่ไหน","เข้าใจเกี่ยวกับอาการตัวเองอย่างไร","what is your understanding of the situation"],
   support:["อยากให้ใครมาอยู่ด้วยตอนคุยไหม","มาคนเดียวหรือว่ามีคนมาด้วย","would you like someone with you"]
 };
 function examples(f){if(exampleCache.has(f))return exampleCache.get(f);let e=[f.label,...(extraExamples[f.id]||[]),...aliases(f),...(f.examples||"").split("~")].filter(Boolean);exampleCache.set(f,[...new Set(e)]);return exampleCache.get(f)}
 const stop=new Set(["อาการ","เป็น","รู้สึก","มี","ไหม","ตอน","ประวัติ","บ้าง","แล้ว","เรื่อง","อย่างไร","ยังไง","อะไร","ทำ","ที่","คน","ได้","บอก","หมอ","คุณ","ปกติ","มาก","หรือ","และ","any","have","the","you","what","your","is","do","does","how","there","for","and","with","it","about","of"]);
 const segmenter=typeof Intl?.Segmenter==="function"?new Intl.Segmenter("th",{granularity:"word"}):null;
 function words(t){t=norm(t);return segmenter?[...segmenter.segment(t)].filter(x=>x.isWordLike).map(x=>x.segment).filter(x=>!stop.has(x)):t.split(/\W+/).filter(x=>!stop.has(x))}
 function grams(t){const s=clean(t),v=new Set();for(let n of [2,3,4])for(let i=0;i<=s.length-n;i++)v.add(s.slice(i,i+n));return v}
 function simSet(a,b){if(!a.size||!b.size)return 0;let n=0;for(let x of a)if(b.has(x))n++;return 2*n/(a.size+b.size)}
 function lexical(t,f){
   const q=grams(t),w=new Set(words(t));let best=0;
   for(const ex of examples(f)){const v=grams(ex),u=new Set(words(ex));let char=simSet(q,v),tok=simSet(w,u);best=Math.max(best,0.7*char+0.3*tok)}
   return best;
 }
 function scoreFact(t,f){
   let matches=exactPatterns(f).filter(p=>hit(t,p)),score=0;
   for(const m of matches){let n=clean(m.replace(/[()\[\]\\*+?.^$]/g,"")).length;score=Math.max(score,n>=15?22:n>=9?18:n>=5?13:8)}
   // Specific multiple cues support an intent, but never drown out a more precise phrase.
   if(matches.length>1)score+=Math.min(5,matches.length-1)*2;
   return {f,score,matches,similarity:0};
 }
 const polite=p=>p.gender==="m"?"ครับ":"ค่ะ";
 const make=(text,mode="patient",facts=[],opts={})=>({text,mode,facts,matched:[],unavailable:false,method:"direct",...opts});
 const isQuestion=t=>/[?]|ไหม|หรือเปล่า|หรือไม่|อะไร|อย่างไร|ยังไง|เท่าไร|กี่|หรือยัง|ใคร|ไหน|when|how|what|which|have you|do you|did you|is it|are you|could you|can you/i.test(t);
 const histQuestion=t=>/(?:เคย|ประวัติ|ก่อนหน้า|ครั้งก่อน|previous|have you|has (?:he|she)|did you)/i.test(t);
 const testRequest=t=>/(?:ขอ(?:ดู|ทราบ)?ผล|ส่งตรวจ|สั่งตรวจ|ขอส่ง|ขอทำ|ขอ(?:ดู)?(?:ekg|ecg|cbc|x-ray|xray|ct|mri|us|ultrasound)|ขออัลตรา|order|request|obtain|investigat|result of|lab result)/i.test(t);
 const examRequest=t=>/(?:ขอตรวจ|ขออนุญาตตรวจ|ขอฟัง|ขอคลำ|ขอวัด|ขอทดสอบ|^ตรวจ|^ทำ (?:finger|heel)|ฟังเสียง|คลำชีพจร|คลำท้อง|วัดความดัน|วัดชีพจร|perform|examin|auscultate|palpate|inspect|measure)/i.test(t);
 // An explicitly declined test/examination is not a request. Keep this anchored so
 // genuine history questions such as "ไม่มีไข้ใช่ไหม" still work.
 const declinedRequest=t=>/^(?:(?:i\s+)?(?:do not|don't|dont|will not|won't|no need to|skip|avoid)\s+(?:(?:request|order|check|obtain|perform|examine|assess|measure|simulate|do|inspect|auscultate|palpate|get|test|ct|ecg|x.ray|cbc|lp)\b)|(?:ไม่ขอ(?:ตรวจ|ดู|ทราบ|ส่ง|ทำ|ฟัง|คลำ|วัด)|ไม่(?:ต้อง|จำเป็นต้อง)?(?:ส่งตรวจ|ตรวจ|สั่งตรวจ|ฟัง|คลำ|วัด|จำลอง|ทำ(?:\s*(?:ecg|ekg|cbc|ct|mri|lp)|การตรวจ|หัตถการ))|งด(?:ตรวจ|ส่งตรวจ|ทำ)))/i.test(t);

 const assoc=t=>/(?:อาการอื่น|อาการร่วม|มีอาการอะไรอีก|มีอะไรอีก|อย่างอื่นร่วม|อย่างอื่นอีก|นอกจาก(?:นี้|อาการ)|มีอะไรผิดปกติอีก|anything else|other symptoms|associated symptoms|accompanying|along with)/i.test(t);
 const opening=t=>/(?:มาด้วยอะไร|มาด้วยเรื่องอะไร|มาวันนี้ด้วยอะไร|วันนี้มาเรื่องอะไร|วันนี้มาทำอะไร|มาหาหมอ(?:เพราะ|ด้วย|เรื่อง)?อะไร|มาโรงพยาบาลทำไม|มาหาหมอทำไม|อาการอะไร|เป็นอะไรมา|ช่วยเล่า(?:อาการ|ให้ฟัง)|เล่าอาการ|อาการเป็นยังไงบ้าง|chief complaint|what brings|what happened|what.s wrong|how can i help|what is the problem|tell me about (?:your|the) symptoms)/i.test(t);
 const greeting=t=>/(?:สวัสดี|hello|^hi[ .!,]|good morning|good afternoon)/i.test(t);
 const consent=t=>/(?:ขออนุญาต(?:ซัก|ถาม|พูดคุย)|ขอซักประวัติ|ขอถาม|ขออนุญาตคุย|may i ask|can i ask you|permission to ask)/i.test(t);
 const bareFollow=t=>/^(?:แล้ว(?:ไง|ยังไง|อย่างไร|ล่ะ|ละ|ต่อมา|ต่อไป)?|ต่อจากนั้น|ยังไงต่อ|เล่าเพิ่ม|ขอรายละเอียดเพิ่ม|อีกไหม|tell me more|and then|what else|any more)[?.!\sค่ะครับคะ]*$/i.test(t);
 function contextIds(p,t,ctx){
   if(!ctx.topic)return [];
   const duration=/นาน|กี่ปี|กี่เดือน|ตั้งแต่|how long|since/i.test(t),adh=/สม่ำเสมอ|ลืม|ครบ|ขาดยา|adher|compliance/i.test(t);
   if(ctx.topic==="meds"&&(duration||adh)&&!/(?:อาการ|ปวด|เจ็บ|ไข้|ชัก|โรค)/.test(t))return p.facts.filter(f=>f.topic==="meds"&&f.context&&(duration?f.id.includes("duration"):f.id.includes("adherence")));
   if(ctx.topic==="smoking"&&duration&&!/อาการ|ปวด|เจ็บ/.test(t))return p.facts.filter(f=>f.id==="smoking_duration");
   if(ctx.topic==="pmh"&&duration&&!/อาการ|ปวด|เจ็บ/.test(t))return p.facts.filter(f=>f.id==="pmh_duration");
   return [];
 }
 function respondFacts(p,rank,ctx,method="direct",opt={}){
   const fs=rank.map(x=>x.f||x),ids=fs.map(f=>f.id);
   ctx.topic=fs[fs.length-1].topic;ctx.last=ids;ctx.asked??=[];for(let id of ids)if(!ctx.asked.includes(id))ctx.asked.push(id);
   return make(fs.map(f=>p.id==="o11"&&f.id==="vaccine"&&ctx.contentEdition===1?PaperEditions.oldO11Rubric.items.find(x=>x.fact==="vaccine").explain:f.answer).join(" "),"patient",ids,{matched:[...new Set(fs.map(f=>f.g))],method,...opt});
 }
 function report(c,t,ctx,p){
   const a=actors[c.id],pol=polite(p);
   if(c.id==="o25"){
     const disclosure=/(?:คุณ(?:มี|ติด|เป็น).*?(?:เอชไอวี|hiv)|ผล(?:ตรวจ|เลือด).*?(?:ยืนยัน|พบการติดเชื้อ)|(?:you have|you are infected with) hiv|confirmed hiv (?:infection|positive)|diagnosis is hiv)/.test(t)&&!isQuestion(t)&&!/ยังไม่|ไม่สามารถ|not confirmed|not yet|cannot confirm/.test(t);
     if(disclosure&&!ctx.hivConfirm)return make(ctx.hivScreen?"ผมยังสงสัยอยู่ครับ ผลตรวจครั้งแรกยืนยันได้เลยหรือครับ":"คุณหมอเห็นผลแล้วหรือครับ ผมยังไม่ทราบว่าผลเป็นอย่างไร","report");
     if(disclosure&&ctx.hivConfirm&&!ctx.disclosed){ctx.disclosed=true;return make("(เงียบไปครู่หนึ่ง) ถ้าอย่างนั้นผมจะรักษาได้ไหมครับ ผมยังใช้ชีวิตกับคนอื่นได้ตามปกติหรือเปล่า","report",["disclosure"]);}
     if(ctx.disclosed&&/ยาต้าน|antiretroviral|\bart\b|hiv clinic|คลินิก.*เอชไอวี|ทีมรักษา/.test(t)&&!isQuestion(t))ctx.hivCounselled=true;
     if(ctx.disclosed&&/ทวน|เข้าใจไหม|teach.?back|tell me what you understand/.test(t))return make(ctx.hivCounselled?"ผมเข้าใจว่าต้องไปพบทีมรักษาและกินยาต่อเนื่องครับ อยากทราบว่าจะนัดเมื่อไหร่":"ผมเข้าใจว่าผลยืนยันการติดเชื้อครับ แต่ยังไม่แน่ใจว่าต้องทำอะไรต่อ","report");
     if(/เข้าใจ.*ความรู้สึก|ขอเวลา|take your time|sorry|must be difficult|empath/.test(t))return make("ขอบคุณครับคุณหมอ ผมขอเวลาคิดสักครู่นะครับ","report");
   }
   const added=Batch5OSCE.cases[c.id];
   if(added){
     if(/เข้าใจ.*(?:ความรู้สึก|กังวล)|เสียใจ|ให้เวลา|empath|take your time|i am sorry/.test(t)&&!isQuestion(t))return make("ขอบคุณ"+pol+" คุณหมอ"+pol,"report");
     if(!ctx.reportConcern&&!isQuestion(t)&&new RegExp(added.trigger,"i").test(t)){ctx.reportConcern=true;return make(a.concern,"report");}
     return make("Examiner: Your statement has been recorded.","report",[],{examiner:true});
   }
   if(c.id==="o28"||c.id==="o29"){
     const teach=/ทวน|เข้าใจไหม|teach.?back|tell me what you understand/.test(t);
     const explanation=c.id==="o28"?/น้ำตาล|ไขมัน|ยา|ไต|glucose|diabet|statin|kidney|treatment/:/เลือด|มดลูก|ก้อน|ชิ้นเนื้อ|fibroid|bleeding|hysteroscopy|biopsy/;
     if(teach)return make("คุณหมอช่วยสรุปอีกครั้งได้ไหม"+pol+" ว่าต้องทำอะไรต่อและจะมาติดตามเมื่อไหร่","report");
     if(explanation.test(t)&&!ctx.reportConcern&&!isQuestion(t)){ctx.reportConcern=true;return make(a.concern,"report");}
     if(/เข้าใจ.*(?:ความรู้สึก|กังวล)|ขอเวลา|empath|take your time/.test(t))return make("ขอบคุณ"+pol+" ที่อธิบายให้ฟัง","report");
   }
   if(c.id==="o14"){
     const disclose=/(?:ผล(?:ตรวจ|ชิ้นเนื้อ).*?(?:มะเร็ง|เนื้อร้าย)|(?:ยืนยัน|พบ)ว่า.*(?:มะเร็ง|เนื้อร้าย)|เป็นมะเร็ง(?:จริง|เต้านม)|you have (?:breast )?cancer|biopsy (?:shows|confirms).*(?:cancer|carcinoma)|invasive carcinoma)/i.test(t);
     if(disclose&&!/(?:ไม่(?:ได้|ใช่|พบ|เป็น|มี|ยืนยัน)|ไม่.*(?:มะเร็ง|เนื้อร้าย)|\b(?:no|not|negative for|benign)\b.*(?:cancer|carcinoma))/.test(t)&&!ctx.disclosed&&!isQuestion(t)){ctx.disclosed=true;return make(a.history[4].t,"report",["disclosure"])}
     if(!ctx.disclosed&&/ข่าว.*(?:ไม่ดี|ไม่ค่อยดี)|ผล.*ไม่เป็นอย่างที่หวัง|ผล.*น่าเป็นห่วง|difficult news|bad news|unfortunately/.test(t)){ctx.warned=true;return make("ค่ะ... คุณหมอค่อย ๆ บอกนะคะ ดิฉันพร้อมฟังแล้วค่ะ","report");}
     if(/ทวน|สรุป|เข้าใจไหม|มีอะไรสงสัย|มีคำถามไหม|teach.?back|any questions|tell me what you understand/.test(t)&&ctx.disclosed)return make(ctx.planExplained?a.history[6].t:"ดิฉันเข้าใจว่าเป็นมะเร็งค่ะ แต่ยังไม่รู้ว่าต้องทำอย่างไรต่อ","report",["teachback"]);
     if(/เสียใจ|ขอโทษ|เข้าใจ.*ความรู้สึก|ยาก.*รับ|take your time|i am sorry|must be difficult|empath/.test(t))return make(ctx.disclosed?"(น้ำตาคลอ) ขอบคุณค่ะ ขอเวลาทำใจสักครู่นะคะ":"ขอบคุณค่ะ ดิฉันพร้อมฟังผลแล้วค่ะ","report");
     if(/ขั้นตอน|แผน|รักษา|ส่งต่อ|next step|treat|plan|staging|ตรวจเพิ่มเติม/.test(t)&&ctx.disclosed){
       if(!isQuestion(t)&&/ส่งต่อ|ตรวจเพิ่มเติม|ประเมินระยะ|staging|specialist|oncology|วางแผน/.test(t))ctx.planExplained=true;
       return make(ctx.planExplained?"ค่ะ แล้วนัดต่อไปต้องพาใครมาด้วยไหมคะ":"ถ้ามีทางรักษา อยากทราบว่าต้องเริ่มอย่างไรต่อค่ะ","report");
     }
     return make(ctx.disclosed?"ค่ะ ดิฉันยังรู้สึกกังวลอยู่ แต่พร้อมค่อย ๆ ฟังค่ะ":"ค่ะ คุณหมอค่อย ๆ อธิบายให้ฟังหน่อยนะคะ","report");
   }
   if(c.id==="o15"){
     if(/ทวน|สรุป|เข้าใจไหม|สงสัย|teach.?back|any questions/.test(t))return make(ctx.seizureFirstAid?"เข้าใจว่าต้องดูแลอย่างที่คุณหมออธิบายค่ะ แต่ขอทวนว่าเมื่อไหร่ต้องเรียกความช่วยเหลืออีกทีได้ไหมคะ":"ยังไม่แน่ใจว่าถ้าลูกชักอีกควรทำอย่างไรค่ะ ช่วยอธิบายอีกครั้งได้ไหมคะ","report");
     if(!isQuestion(t)&&/ตะแคง|จับเวลา|nothing in.*mouth|first aid|time the seizure/.test(t))ctx.seizureFirstAid=true;
     if(!ctx.reportConcern){ctx.reportConcern=true;return make(a.concern,"report")}
     if(/ชัก.*(?:นาที|อีกครั้ง)|ปฐมพยาบาล|ตะแคง|first aid|seizure/.test(t))return make("เข้าใจแล้วค่ะ ถ้าเกิดอีกจะทำตามคำแนะนำค่ะ","report");
     return make("ขอบคุณที่อธิบายให้ฟังค่ะ","report");
   }
   if(c.id==="o16"){
     if(!ctx.reportConcern){ctx.reportConcern=true;return make(a.concern,"report")}
     if(/ตรวจ|เสมหะ|ติดเชื้อ|แพร่เชื้อ|sputum|infection/.test(t))return make("เข้าใจครับ แล้วคนที่บ้านต้องมาตรวจด้วยไหมครับ?","report");
     return make("ขอบคุณที่ช่วยอธิบายครับ","report");
   }
   if(c.id==="o18"||c.id==="o20"||c.id==="o21"){
     if(/ทวน|สรุปให้|เข้าใจไหม|teach.?back|any questions/.test(t)){
       if(!ctx.reportConcern){ctx.reportConcern=true;return make(a.concern,"report")}
       return make("ขอให้คุณหมอสรุปขั้นตอนที่ต้องทำและเวลานัดอีกครั้งได้ไหม"+pol,"report");
     }
     if(c.id==="o18"&&/pep|ผลตรวจ|hiv|เอชไอวี|ยาป้องกัน/.test(t)&&!ctx.reportConcern){ctx.reportConcern=true;return make(a.concern,"report")}
     if(c.id==="o20"&&/เหลือง|bilirubin|นมแม่|phototherapy|ส่องไฟ/.test(t)&&!ctx.reportConcern){ctx.reportConcern=true;return make(a.concern,"report")}
     if(c.id==="o21"&&/ข้อเข่าเสื่อม|osteoarthritis|exercise|ออกกำลัง|รักษา/.test(t)&&!ctx.reportConcern){ctx.reportConcern=true;return make(a.concern,"report")}
   }
   if(/ขอบคุณ|thank you|ลาก่อน/.test(t))return make("ขอบคุณคุณหมอ"+pol,"report");
   if(/อธิบาย|แนะนำ|คุณจะ|เราจะ|เราควร|follow.up|explain|counsel/i.test(t)){if(!ctx.reportConcern){ctx.reportConcern=true;return make(a.concern,"report")}return make("เข้าใจมากขึ้นแล้ว"+pol,"report")}
   return make("Examiner: Your stated findings and assessment are recorded.","report",[],{examiner:true});
 }
 // Named tests in the anaemia station are independent requests; a compound order
 // must return all explicitly requested results, not merely the highest-scoring term.
 function examiner(c,t,role,ctx){
   if(c.id==="o12"&&role==="test"){
     const tests=[/\bcbc\b|complete blood count|เม็ดเลือด|ความสมบูรณ์ของเลือด|\bhb\b|\bmcv\b/i,/ferritin|iron studies|iron profile|เฟอร์ริติน|ธาตุเหล็ก/i,/\bpbs\b|peripheral (?:blood )?(?:smear|film)|blood film|สเมียร์/i,/reticulocyte|\bretic\b|เรติคูโลไซต์|เม็ดเลือดแดงตัวอ่อน/i];
     const clauses=t.split(/(?:แต่|และ|,|;|\band\b|\bbut\b)/i).filter(x=>!declinedRequest(x.trim())&&!/^\s*(?:ไม่เอา|ไม่ขอ|ไม่ต้อง|skip|without)/i.test(x));
     const ids=tests.flatMap((pattern,i)=>clauses.some(clause=>pattern.test(clause))?[i]:[]);
     if(ids.length)return make(ids.map(i=>actors.o12.tests[i].t).join("\n"),"test",ids.map(i=>"t"+i),{matched:ids,examiner:true,confidence:"high"});
   }
   // Independently named orders are resolved separately; never reveal explicitly declined findings.
   const clauses=t.split(/(?:แต่|และ|,|;|\band\b|\bbut\b)/i).map(x=>x.trim()).filter(x=>x&&!declinedRequest(x)&&!/^(?:ไม่เอา|ไม่ขอ|ไม่ต้อง|skip|without|not )/i.test(x));
   if(/(?:แต่|และ|,|;|\band\b|\bbut\b)/i.test(t)&&clauses.length&&!ClinicalProfiles.cases[c.id]?.manikin&&c.id!=="o25"){
     const matches=[];
     for(const clause of clauses){const rank=ClinicalLanguage.scores(c.id,clause,role),top=rank[0];if(top&&top.score>=5&&(!rank[1]||top.score>rank[1].score)&&!matches.includes(top.i))matches.push(top.i);}
     if(matches.length){const group=role==="exam"?actors[c.id].exam:actors[c.id].tests;return make(matches.map(i=>group[i].t).join("\n"),role,matches.map(i=>(role==="exam"?"e":"t")+i),{matched:matches,examiner:true,confidence:"high",method:"direct"});}
   }
   const r=ClinicalLanguage.resolve(c,t,role,ctx);return {...r,method:"direct",facts:(r.matched||[]).map(i=>(role==="exam"?"e":"t")+i)};
 }
 // High-precision, independently authored intent anchors for the benchmark stations.
 // No blanket threshold decrease: only explicit clinical concepts can earn direct evidence.
 const benchmarkIntents={
   o01:[
     ["site",/เจ็บ(?:ตรง|บริเวณ|แถว|ที่)ไหน|ปวด(?:ตรง|บริเวณ|แถว|ที่)ไหน|where (?:exactly )?(?:is|does).*pain|pain location/],
     ["radiation",/ร้าว(?:ไป|ถึง|มั้ย|ไหม)|ลามไป|radiat|spread (?:to|anywhere)/],
     ["family",/(?:คนในบ้าน|คนที่บ้าน|ครอบครัว|ทางบ้าน|ญาติ).*(?:โรคหัวใจ|หัวใจ|เสียชีวิต|อายุ)|family history.*(?:heart|cardiac|coronary)|(?:parent|sibling).*(?:heart attack|heart disease)/]
   ],
   o02:[
     ["rest",/วางมือ|มือ(?:อยู่)?นิ่ง|อยู่นิ่ง|(?:ตอน|ขณะ)พัก|at rest|resting tremor/],
     ["action",/กินข้าว|ใช้ช้อน|ใช้มือ|จับแก้ว|ถือแก้ว|เขียน(?:หนังสือ|ชื่อ)|หยิบของ|while (?:eating|writing|holding)|kinetic tremor|action tremor/],
     ["posture",/เหยียดแขน|ยื่นแขน|กางแขน|outstretch|postural tremor/]
   ],
   o12:[
     ["milk",/นม(?:วัว|กี่|วันละ|มาก|เท่า)|ดื่มนม|กินนม|cow.s milk|milk intake|how much milk/],
     ["diet",/กิน(?:ข้าว|เนื้อ|ผัก|อาหาร)|อาหาร(?:อะไร|แบบไหน)|eat (?:meat|vegetables)|diet|iron.rich food/],
     ["pica",/กินดิน|กินของแปลก|\bpica\b/]
   ],
   o14:[
     ["perception",/ก่อน(?:มา|วันนี้).*(?:รู้|ทราบ|เข้าใจ)|(?:เข้าใจ|ทราบ|รู้).*(?:โรค|เรื่อง|ผลตรวจ|ผลชิ้นเนื้อ|ความเจ็บป่วย|ของตัวเอง)|คิดว่า.*(?:ผล|โรค)|what (?:do you know|have you been told)|understanding of (?:your|the)/],
     ["invitation",/พร้อม(?:ที่)?(?:จะ)?ฟัง|อยาก(?:รู้|ทราบ|ฟัง).*ผล|อยากให้.*อธิบาย|how much.*(?:know|information)|ready to hear/],
     ["support",/มาคนเดียว|ใครมาด้วย|อยาก.*(?:ญาติ|สามี|คนที่ไว้ใจ).*ด้วย|someone with you|support person/]
   ]
 };
 function benchmarkHistory(p,t,ctx){
   const patterns=benchmarkIntents[p.id];if(!patterns)return null;
   // Back radiation/tearing is a specific red flag, not generic radiation.
   if(p.id==="o01"&&/ร้าว.*หลัง|ฉีก|tearing|radiat.*back/.test(t))return null;
   // Do not treat a declarative diagnosis or a refusal to ask as a history question.
   if(/^(?:ไม่(?:ได้|ขอ|ต้อง|จำเป็นต้อง)?(?:ถาม|ซัก)|do not ask|don't ask|skip asking)/.test(t))return make("Examiner: No history question was asked.","patient",[],{examiner:true,unavailable:true,method:"context"});
   const matches=patterns.filter(([,pattern])=>pattern.test(t)).map(([id])=>p.facts.find(f=>f.id===id)).filter(Boolean);
   if(!matches.length)return null;
   // If there are multiple explicit anchors, always answer each. For one anchor in a
   // compound question, preserve the original recognizer for other independent concepts.
   if(matches.length===1&&/และ|หรือ|กับ|แล้ว|,|\band\b|\bor\b/.test(t)){
     const r=rankHistory(p,t);for(const x of chooseRank(r,t))if(x.score>=13&&!matches.some(f=>f.id===x.f.id)&&x.matches.some(m=>!r.find(y=>y.f.id===matches[0].id)?.matches.includes(m)))matches.push(x.f);
   }
   return respondFacts(p,matches,ctx,"direct",{confidence:"high"});
 }
 // High-precision authored question anchors; keep generic thresholds unchanged.
 function revisedHistory(p,t,ctx){
   const entries=FullRealismOSCE.anchors[p.id]||[];
   if(!entries.length||!(isQuestion(t)||Batch5OSCE.cases[p.id]&&/เมื่อไร|ข้างเดียวหรือ/.test(t))||/^(?:ไม่(?:ได้|ขอ|ต้อง|จำเป็นต้อง)?(?:ถาม|ซัก)|do not ask|don't ask|skip asking)/.test(t))return null;
   const clauses=t.split(/(?:และ|;|,|\band\b|\bbut\b|(?<!ตั้ง)แต่(?!ละ))/i).map(x=>x.trim()).filter(x=>x&&!/^(?:ไม่(?:ได้|ขอ|ต้อง)?(?:ถาม|ซัก)|do not ask|don't ask|skip asking)/.test(x));
   const chosen=[];
   for(const clause of clauses){
     const matched=entries.filter(([,re])=>re.test(clause)).map(([id])=>p.facts.find(f=>f.id===id)).filter(Boolean);
     if(matched.length)for(const f of matched){if(!chosen.some(x=>x.id===f.id))chosen.push(f);}
     else if(clauses.length>1){const top=rankHistory(p,clause)[0];if(top?.score>=13&&!chosen.some(f=>f.id===top.f.id))chosen.push(top.f);}
   }
   return chosen.length?respondFacts(p,chosen,ctx,"direct",{confidence:"high"}):null;
 }
 function rankHistory(p,t){
   let rank=p.facts.map(f=>scoreFact(t,f)).filter(x=>x.score>0);
   const family=/(?:ครอบครัว|ทางบ้าน|ญาติ|คนในบ้านมีใคร|คนที่บ้านมีใคร|family|parent|sibling)/.test(t);
   if(family){for(let x of rank)x.score+=x.f.id==="family"?24:x.f.id==="pmh"||x.f.id==="cardiac_history"||x.f.id==="concern"?-16:0}
   const allergy=/(?:แพ้ยา|แพ้อาหาร|ประวัติแพ้|allerg)/.test(t);
   // Some scripts answer drug allergy inside another fact, such as "กินยาความดัน ไม่มีประวัติแพ้ยา".
   const drugAllergy=/(?:แพ้ยา|ประวัติแพ้|allerg)/.test(t)&&!p.facts.some(f=>f.id==="allergy");
   if(allergy){for(let x of rank)x.score+=x.f.id==="allergy"?20:drugAllergy&&/แพ้ยา/.test(x.f.answer)?13:x.f.id==="meds"?-9:0}
   const past=/เคย.*(?:ก่อน|มาแล้ว)|previous|before|first time/.test(t);
   if(past){for(let x of rank)if(x.f.id==="previous"||x.f.id==="prior_uti")x.score+=13;}
   if(/ครั้งสุดท้าย|ครั้งล่าสุด|last menstrual|last period|\blmp\b/.test(t)){let x=rank.find(x=>x.f.id==="lmp");if(x)x.score+=26;}
   if(/กี่แผ่น|ผ้าอนามัย|เปลี่ยนผ้า|how many pads/.test(t)){let x=rank.find(x=>x.f.id==="quantity");if(x)x.score+=22;}
   if(/ตอนฉี่.*ร้อง|ร้องตอนฉี่|ฉี่แสบ|ปัสสาวะแสบ|dysuria/.test(t)){let x=rank.find(x=>x.f.id==="dysuria");if(x)x.score+=25;}
   if(/กลิ่น.*(?:ฉี่|ปัสสาวะ)|(?:ฉี่|ปัสสาวะ).*กลิ่น|foul.*urine/.test(t)){let x=rank.find(x=>x.f.id==="urine_odor");if(x)x.score+=25;}
   if(/หายใจลึก|เจ็บตอนหายใจ|deep breath|pleuritic/.test(t)){let x=rank.find(x=>x.f.id==="pleurisy");if(x)x.score+=24;}
   if(/ร้าว.*หลัง|ฉีก|tearing/.test(t)){let x=rank.find(x=>x.f.id==="tearing");if(x)x.score+=25;}
   if(/เป็นครั้งแรก|เคยเป็นมาก่อน|เคยปวดแบบ|had this before/.test(t)){let x=rank.find(x=>x.f.id==="previous");if(x)x.score+=15;}
   if(/เดิน.*เซ|เซไป|เอียงไป/.test(t)){let x=rank.find(x=>x.f.id==="balance");if(x)x.score+=25;}
   if(/ชาก้น|ก้นชา|อานม้า|หว่างขา|saddle|อวัยวะเพศชา/.test(t)){let x=rank.find(x=>x.f.id==="saddle");if(x)x.score+=30;}
   return rank.filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.f.g-b.f.g);
 }
 function chooseRank(rank,t){
   if(!rank.length)return [];
   let top=rank[0];
   const compound=/และ|กับ|หรือ|รวมถึง|ด้วยไหม|,|;|\band\b|\bor\b|\?|แล้ว(?:มี|ปวด|เคย|เป็น|กิน|เจ็บ|ร้าว)/.test(t);
   let picked=[top];
   if(compound){
     // A conjunction does not make generic overlapping triggers into separate facts.
     for(let x of rank.slice(1,4)){
       if(x.score>=Math.max(13,top.score-10)&&x.matches.some(m=>!top.matches.includes(m))&&x.f.id!==top.f.id)picked.push(x);
     }
   }
   return picked;
 }
 function fuzzyRank(p,t){
   return p.facts.map(f=>({f,score:0,similarity:lexical(t,f)})).sort((a,b)=>b.similarity-a.similarity);
 }
 // The staged stations below are examiner-run, not treatment-response models.
 // Only explicitly requested observations are returned. State belongs to one attempt.
 function hivResult(t,role,ctx){
   const confirm=/\b(?:a2|a3)\b|confirm|supplement|additional assay|ชุดตรวจ.*(?:สอง|สาม|2|3)|ยืนยัน/.test(t);
   const independent=/second (?:sample|specimen)|new sample|identity verification|ตัวอย่างที่สอง|ตัวอย่างใหม่|เจาะเลือด.*อีก|ยืนยันตัวบุคคล/.test(t);
   const screening=/\ba1\b|screen|hiv (?:test|result)|ผลเลือด|ผลตรวจ|คัดกรอง|ตรวจเอชไอวี/.test(t);
   if(!screening&&!confirm&&!independent)return make("Examiner: No other laboratory result is supplied; state your proposed baseline work-up.","test",[],{examiner:true});
   if(/^(?:ไม่ขอ|ไม่ตรวจ|do not|don't|no need)/.test(t))return make("Examiner: No additional test was requested.","test",[],{examiner:true});
   if(!ctx.hivScreen){ctx.hivScreen=true;return make(actors.o25.tests[0].t,"test",["t0"],{examiner:true});}
   if(independent&&!ctx.hivConfirm)return make("Examiner: Request the completed supplemental assay report first.","test",[],{examiner:true});
   if(independent){ctx.hivIdentity=true;return make(actors.o25.tests[2].t,"test",["t2"],{examiner:true});}
   if(confirm){ctx.hivConfirm=true;return make(actors.o25.tests[1].t,"test",["t1"],{examiner:true});}
   return make(actors.o25.tests[0].t,"test",["t0"],{examiner:true});
 }
 function cprScenario(t,role,ctx){
   const respond=(msg,facts=[])=>make("Examiner: "+msg,role,facts,{examiner:true});
   const cycle=ctx.cprCycle||0;
   if(role!=="report"&&/^(?:ไม่ขอ|ไม่ตรวจ|do not|don.t|no need)/.test(t))return respond("No action was requested.");
   if(role==="patient")return respond("This is an unresponsive manikin. Use Examine / simulate, Investigate and Report to examiner.");
   if(role==="report")return respond("Your verbal plan is recorded. Request the necessary assessment or scripted next CPR cycle.");
   const advance=/(?:จำลอง.*(?:cpr|กู้ชีพ|กดหน้าอก).*(?:2|สอง)\s*(?:นาที|min)|simulate.*(?:2|two)[ -]*(?:minute|min).*cpr|simulate.*cpr.*(?:2|two)[ -]*(?:minute|min))/i.test(t);
   if(role==="exam"&&advance&&!/ไม่จำลอง|ไม่.*(?:cpr|กู้ชีพ)|do not|don't|not simulate/.test(t)){
     if(cycle>=2)return respond("The fixed resuscitation sequence is complete. Assess post-arrest findings and report your plan.");
     if(!ctx.cprPulseSeen||!ctx.cprRhythmSeen)return respond("Before advancing this scenario, request the current pulse assessment and monitor rhythm. In real arrest, do not delay CPR for rhythm assessment.");
     ctx.cprCycle=cycle+1;ctx.cprPulseSeen=false;ctx.cprRhythmSeen=false;
     return respond("The instructor advances the clock by two minutes of simulated team CPR. "+(cycle===0?"During this interval the airway-trained team placed and verified an advanced airway. ":"")+"Reassess rhythm and pulse as appropriate. Results are scripted, not an evaluation of actual compression quality.",["cprCycle"+ctx.cprCycle]);
   }
   if(role==="exam"){
     const facts=[],lines=[];
     if(/responsive|conscious|ตอบสนอง|รู้สึกตัว|ปลุก|เรียก.*ผู้ป่วย/.test(t)){facts.push("responsiveness");lines.push(cycle<2?"No response to voice or touch.":"Unresponsive to voice; ongoing assisted ventilation.");}
     const combined=/physical exam|ตรวจร่างกาย|primary survey|abcde/.test(t);
     if(combined||/breath|gasp|หายใจ/.test(t)){facts.push("breathing");lines.push(cycle<2?"Occasional agonal gasps only.":"No adequate spontaneous respiratory effort; team continues assisted ventilation.");}
     if(combined||/pulse|carotid|femoral|ชีพจร/.test(t)){ctx.cprPulseSeen=true;facts.push("pulse"+cycle);lines.push(cycle<2?"No definite central pulse within 10 seconds.":"A central pulse is now palpable.");}
     if(/bp|blood pressure|วัดความดัน|ความดัน/.test(t)){facts.push("bp"+cycle);lines.push(cycle<2?"No reliable noninvasive pressure during pulselessness.":"BP 92/58 mmHg after return of pulse.");}
     if(/history|medical record|chart|ประวัติ|เวชระเบียน|โรคประจำตัว/.test(t)){facts.push("chart");lines.push("Ward nurse: Patient has end-stage kidney disease; dialysis catheter dysfunction caused a missed dialysis session. No documented limitation of resuscitation.");}
     if(/oxygen|equipment|defibrillator|อุปกรณ์|เครื่องช็อก|ออกซิเจน|bag.mask|bvm/.test(t)){facts.push("equipment");lines.push("Team has a manual monitor/defibrillator, oxygen, bag-mask, suction, IV/IO equipment and resuscitation medications.");}
     return lines.length?respond(lines.join("\n"),facts):respond("No additional examination finding is available. Request responsiveness, breathing, pulse, BP or ward history as appropriate.");
   }
   if(role==="test"){
     if(/ecg|ekg|rhythm|monitor|คลื่นหัวใจ|คลื่นไฟฟ้า|จังหวะหัวใจ/.test(t)){
       ctx.cprRhythmSeen=true;
       return respond(cycle===0?"Monitor: organized slow wide-complex rhythm, 36/min. Assess pulse separately.":cycle===1?"Monitor: organized rhythm, 48/min; pulse status must be assessed separately.":"Monitor: organized sinus rhythm, 96/min; assess pulse and perfusion.",["rhythm"+cycle]);
     }
     if(/potassium|\bk\b|blood gas|electrolyte|โพแทสเซียม|เกลือแร่|แก๊สในเลือด/.test(t)){
       if(cycle===0)return respond("A point-of-care sample has been sent. Result not available until the first scripted reassessment.");
       return respond("Point-of-care blood gas from immediately before the first review (no hemolysis flagged): K 7.1 mmol/L, pH 7.15. Integrate with ward history and review response.",["potassium"]);
     }
     if(/capnograph|etco2|end.tidal|แคปโน/.test(t)){if(cycle===0)return respond("No advanced airway capnography waveform is supplied before the first cycle.");return respond(cycle<2?"With team-confirmed advanced airway and ongoing compressions, waveform ETCO₂ is 14 mmHg.":"With team-confirmed advanced airway, ETCO₂ rises to 38 mmHg; confirm pulse and perfusion.",["capno"+cycle]);}
     return respond("No other result is supplied. State any additional proposed investigations.");
   }
   return respond("Use the station modes to request findings or report your plan.");
 }
 // Fixed delivery-room instructor scenario; separate from adult CPR/intubation.
 // Every observed HR/chest finding is scoped to a stage and a candidate request.
 function newbornScenario(t,role,ctx){
   const respond=(msg,facts=[])=>make("Examiner: "+msg,role,facts,{examiner:true});
   const stage=ctx.nrpStage||0;
   if(role==="patient")return respond("This is a newborn manikin. Use Examine / simulate, Investigate and Report to examiner.");
   if(role==="report")return respond("Your verbal assessment and plan are recorded. Request the observations or the simulated actions you choose.");
   const initial=/initial steps|initial care|ขั้นตอนแรก|การดูแลเบื้องต้น|ให้ความอบอุ่น.*กระตุ้น|warm.*stimulat/.test(t);
   const ventilation=/\bppv\b|ventilat|positive pressure|ช่วยหายใจ|บีบ.*(?:mask|หน้ากาก|ถุง)/.test(t);
   const correction=/correct|optimis|optimiz|adjust|แก้ไข|ปรับ.*(?:หน้ากาก|การช่วยหายใจ)|ปรับ.*seal/.test(t);
   const compress=/compress|กดหน้าอก|นวดหัวใจ/.test(t);
   const stopCompress=/stop.*compress|discontinue.*compress|หยุด.*(?:กดหน้าอก|นวดหัวใจ)/.test(t);
   const seconds30=/(?:30|สามสิบ|thirty)[ -]*(?:s\b|sec|วินาที)|ครึ่งนาที/.test(t);
   const seconds60=/(?:60|หกสิบ|sixty)[ -]*(?:s\b|sec|วินาที)|(?:1|one|หนึ่ง)[ -]*(?:min|นาที)/.test(t);
   const action=/simulate|จำลอง/.test(t);
   if(role!=="report"&&/^(?:ไม่ขอ|ไม่ตรวจ|ไม่จำลอง|do not|don't|no need)|(?:not simulate|ไม่ต้องจำลอง|ไม่จำลอง|do not stop.*compress|don.t stop.*compress|ไม่หยุด.*กดหน้าอก)/.test(t))return respond("No action or finding was requested.");
   if(role==="exam"&&action){
     if(stage===5)return respond("The fixed sequence is complete. Request recovery observations and report ongoing care.");
     const seen=ctx.nrpSeen||{};
     const required=stage===0?[]:stage===1?["hr","breathing"]:stage===2||stage===3?["hr","chest"]:["hr","breathing"];
     if(!required.every(key=>seen[key]))return respond("Request the current assessment findings before advancing the instructor's clock. In real resuscitation, do not delay necessary support.");
     const valid=stage===0?initial&&!compress:stage===1?ventilation&&seconds30&&!compress:stage===2?ventilation&&correction&&seconds30&&!compress:stage===3?compress&&ventilation&&seconds60&&!stopCompress:ventilation&&seconds30&&(!compress||stopCompress);
     if(!valid)return respond("That scripted transition is not available at this point. State your clinical decision and request the simulation action with its intended duration.");
     ctx.nrpStage=stage+1;ctx.nrpSeen={};
     const events=[
       "The instructor completes the simulated initial steps. Request updated findings.",
       "The instructor advances by 30 seconds of simulated mask ventilation. Request heart rate and chest movement.",
       "The neonatal airway-skilled team has corrected ventilation, placed and verified an advanced airway for this scenario, then provided 30 seconds of lung-inflating ventilation. Request reassessment.",
       "The instructor advances by 60 seconds of simulated coordinated neonatal compressions and ventilation. Reassess heart rate and respiratory effort.",
       "The instructor advances by 30 seconds of continued ventilation after the compression interval. Assess recovery and report ongoing care."
     ];
     return respond(events[stage],["nrpStep"+(stage+1)]);
   }
   if(role==="exam"||role==="test"){
     const facts=[],lines=[];
     ctx.nrpSeen??={};
     const add=(key,line)=>{ctx.nrpSeen[key]=true;facts.push(key+stage);lines.push(line);};
     const all=/^(?:physical exam(?:ination)?|ตรวจร่างกาย|assessment|ตรวจประเมิน)$/.test(t);
     if(all||/heart rate|\bhr\b|ชีพจร|คลำชีพจร|อัตราการเต้น.*หัวใจ|ฟังหัวใจ|ecg|คลื่นไฟฟ้าหัวใจ/.test(t))add("hr",["Heart rate has not been measured reliably yet; initial evaluation is underway.","HR 80/min by neonatal auscultation/ECG.","HR 55/min.","HR 52/min after 30 seconds of effective ventilation.","HR 78/min after 60 seconds of coordinated support.","HR 132/min with clear perfusing rhythm."][stage]);
     if(all||/breathing|respiratory effort|gasp|ร้อง|หายใจ|apnea|apnoea/.test(t)&&!/ช่วยหายใจ|ventilat|chest rise|chest movement|ทรวงอก/.test(t))add("breathing",["Apneic, limp, not crying.","Persistent apnea despite initial steps.","No adequate spontaneous breathing.","No adequate spontaneous breathing.","Still apneic; assisted ventilation needed.","Regular spontaneous respirations with improving tone."][stage]);
     if(all||/chest rise|chest movement|chest.*mov|ทรวงอก.*(?:ขยับ|ยก)|หน้าอก.*(?:ขยับ|ยก)|lung inflation|chest expansion/.test(t))add("chest",["No assisted ventilation yet, no spontaneous chest rise.","No assisted ventilation yet.","No visible chest movement with the initial mask ventilation.","Visible bilateral chest movement during the full 30 seconds of corrected ventilation.","Chest rises with coordinated ventilations.","Spontaneous bilateral chest movement."][stage]);
     if(/tone|ตัวอ่อน|muscle tone/.test(t))add("tone",stage<5?"Poor tone.":"Tone improving.");
     if(/preductal|pulse ox|spo2|ออกซิเจนปลายนิ้ว|saturation/.test(t))add("spo2",["Pulse oximeter is being applied; no reliable signal.","Right-hand probe in place, signal not yet reliable.","Signal unreliable; prioritize effective ventilation.","Signal still intermittent during bradycardia.","Right-hand preductal SpO₂ 74% with a reliable signal at about 3 minutes after birth; reassess/titrate oxygen as appropriate.","Right-hand preductal SpO₂ 82% at about 4 minutes, improving; continue monitoring and titration."][stage]);
     if(/equipment|อุปกรณ์|radiant warmer|เครื่องให้ความอบอุ่น|mask|suction|blender/.test(t)&&!action){facts.push("nrpEquipment");lines.push("Radiant warmer, towels, neonatal ventilation device and masks, suction if indicated, air/oxygen blender, preductal oximeter, ECG and trained airway team are available.");}
     if(/history|chart|ประวัติ|เวชระเบียน|fetal distress/.test(t)){facts.push("nrpHistory");lines.push("Term infant, approximately 3.2 kg; fetal bradycardia before emergency delivery. Clear fluid; no known congenital anomaly.");}
     if(/glucose|น้ำตาล|temperature|อุณหภูมิ/.test(t)){if(stage<5)lines.push("No post-resuscitation glucose/temperature result is available yet.");else{facts.push("nrpRecovery");lines.push("After stabilization: temperature 36.6°C under warmer; bedside glucose 62 mg/dL; continue monitoring.");}}
     return lines.length?respond(lines.join("\n"),facts):respond("No additional result is supplied. Request heart rate, breathing, chest movement or relevant monitoring.");
   }
   return respond("Use the station interaction modes.");
 }
 // Staged LP: the candidate must actually request the pre-procedure safety data.
 function lpScenario(t,role,ctx){
   const respond=(msg,facts=[])=>make("Examiner: "+msg,role,facts,{examiner:true});
   if(role==="patient")return respond("This is a supervised manikin. Request findings in Examine / simulate or Investigate; report your plan.");
   if(role==="report")return respond("Your verbal assessment and plan are recorded. No procedure has been performed by reporting alone.");
   if(/^(?:ไม่ขอ|ไม่ตรวจ|ไม่จำลอง|do not|don't|no need)|(?:not simulate|ไม่ต้องจำลอง|ไม่จำลอง)/.test(t))return respond("No action or finding was requested.");
   ctx.lpSeen??={};
   const action=/simulate.*(?:lumbar puncture|\blp\b|spinal tap)|จำลอง.*(?:เจาะน้ำไขสันหลัง|lumbar puncture|\blp\b)/.test(t);
   if(action&&role==="exam"){
     if(ctx.lpDone)return respond("The fixed specimen collection is complete. Request the available findings.");
     if(!["stability","neuro","bleeding","site","coag","glucose"].every(k=>ctx.lpSeen[k]))return respond("Pre-procedure safety assessment is incomplete. Request stability, neurological assessment, bleeding/medication risk, puncture site, coagulation/platelets and paired serum glucose. Do not delay emergency treatment.");
     ctx.lpDone=true;
     return respond("The instructor has completed the fixed simulated specimen collection in lateral decubitus. Request the opening pressure and laboratory findings. No physical technique is inferred.",["lpDone"]);
   }
   const facts=[],lines=[];
   const add=(key,line)=>{ctx.lpSeen[key]=true;facts.push("lp_"+key);lines.push(line);};
   if(role==="exam"){
     if(/vital|stability|abcde|สัญญาณชีพ|ความดัน|ชีพจร|hemodynamic|respirat/.test(t))add("stability","T 38.5°C, HR 106, BP 118/74, RR 20, SpO₂ 98% room air; stable airway and perfusion.");
     if(/neuro|gcs|mental|conscious|focal|papill|seizure|ประสาท|รู้สึกตัว|ชัก|จอประสาท|กะโหลก/.test(t))add("neuro","Alert, GCS 15, no focal deficit, pupils equal/reactive, no papilledema detected, no recent seizures or known intracranial lesion; neck stiffness present.");
     if(/site|skin|lumbar spine|back|ผิวหนัง|หลัง|ตำแหน่ง.*เจาะ/.test(t))add("site","Lumbar skin intact, no local infection or major spinal deformity.");
     if(/history|chart|bleed|anticoag|antiplatelet|medication|ประวัติ|เลือดออก|ยาต้าน/.test(t))add("bleeding","No known bleeding disorder, antiplatelet/anticoagulant use, relevant spinal surgery or drug allergy per history/chart.");
   }
   if(role==="test"){
     if(/cbc|platelet|coag|inr|ptt|เกล็ดเลือด|การแข็งตัว/.test(t))add("coag","Platelets 240,000/µL, INR 1.0, aPTT 29 s.");
     if(/serum glucose|blood glucose|paired glucose|น้ำตาล.*เลือด|glucose.*serum/.test(t))add("glucose","Serum glucose immediately before LP: 105 mg/dL.");
     if(/ct|brain imaging|สมอง/.test(t))lines.push("No brain imaging has been performed. Assess specific indications; antibiotics are already underway.");
   }
   if(/opening pressure|csf|cerebrospinal|น้ำไขสันหลัง|แรงดันเปิด|gram stain|culture|cell count/.test(t)&&!action){
     if(!ctx.lpDone)lines.push("No CSF findings are available before the simulated specimen collection.");
     else {
       if(/opening pressure|แรงดันเปิด|ความดันเปิด/.test(t))add("pressure","Opening pressure in relaxed lateral decubitus: 28 cm H₂O.");
       if(/csf|cerebrospinal|น้ำไขสันหลัง|gram stain|culture|cell count/.test(t)&&role==="test")add("csf","CSF: cloudy, WBC 2,160/µL (92% neutrophils), RBC 12/µL, protein 210 mg/dL, glucose 24 mg/dL (paired serum 105; ratio 0.23). Gram stain no organisms seen; culture and PCR pending.");
     }
   }
   return lines.length?respond(lines.join("\n"),facts):respond("No additional result is provided. Request a specific pre-procedure or post-procedure finding.");
 }
 // Route strongly identified history topics before generic timing or symptom words.
 // If the authored profile has no requested detail, say so rather than invent a fact
 // or award an unrelated history mark. Unavailable contextual details bypass embeddings.
 // Unscripted history is unknown, not negative. Responses are in character but
 // cannot introduce new clinical findings. No current vital sign establishes past symptoms.
 const UNSTATED={
   fever:(p,e)=>"ไม่แน่ใจเรื่องไข้"+e,
   alcohol:(p,e)=>p.parent?"คุณหมอหมายถึงประวัติของเด็กหรือคนในบ้าน"+(p.gender==="m"?"ครับ":"คะ"):"เรื่องนี้ขอไม่ตอบตอนนี้นะ"+(p.gender==="m"?"ครับ":"คะ"),
   thunder:(p,e)=>"จำไม่ได้แน่ชัดว่าปวดขึ้นมาเร็วแค่ไหน"+e,
   cervical_screen:(p,e)=>"จำรายละเอียดการตรวจไม่ได้แน่ชัด"+e,
   contracep:(p,e)=>"เรื่องนี้ยังไม่แน่ใจว่าต้องตอบอย่างไร"+e+" คุณหมอช่วยถามให้เจาะจงอีกนิดได้ไหม"+(p.gender==="m"?"ครับ":"คะ"),
   lmp:(p,e)=>"ไม่แน่ใจเรื่องนี้"+e,
   anticoag:(p,e)=>"ไม่แน่ใจเรื่องยาที่คุณหมอถาม"+e,
   current_pain:(p,e)=>"ตอนนี้บอกยาก"+e
 };
 // "Do you understand what I explained?" asked in the Ask box instead of Explain.
 const teachBack=t=>/เข้าใจ(?:ที่|สิ่งที่|คำ)?.{0,12}(?:หมอ|ผม|ดิฉัน)?.{0,6}(?:อธิบาย|บอก|พูด|แนะนำ)|(?:อธิบาย|บอก|พูด|แนะนำ).{0,12}เข้าใจ|^(?:คุณ|คุณแม่)?\s*(?:พอ)?เข้าใจ(?:ไหม|หรือเปล่า|หรือไม่|ตรงกันไหม)|(?:ช่วย|ลอง|ขอให้).{0,10}ทวน|ทวน(?:ให้|สิ่งที่|คำ|ความเข้าใจ|อีก)|teach.?back|do you understand (?:what|my|the plan)|does that make sense|^(?:มี)?(?:อะไร)?(?:สงสัย|คำถาม).{0,12}ไหม|any questions/.test(t);
 function scopedHistory(p,t,ctx){
   const routes=[
    [/(?:ปวด|เจ็บ).{0,28}(?:รุนแรงที่สุด|หนักที่สุด|ที่สุดในชีวิต|ระเบิด).{0,18}(?:ทันที|ฉับพลัน)|ปวด (?:ทันที|ที่สุด)|ปวด.{0,12}แบบระเบิด|thunderclap|worst headache|sudden severe headache/,["thunder"]],
    [/(?:ตรวจ|คัดกรอง).{0,18}(?:มะเร็งปากมดลูก|ปากมดลูก)|pap smear|cervical (?:cancer )?screening|hpv (?:test|screen)/,["cervical_screen","pap_smear"]],
    [/ยาคุม|คุมกำเนิด|contracep|birth control|oral contracept|condom/,["contracep"]],
    [/(?:ประจำเดือน|รอบเดือน).*(?:ครั้งสุดท้าย|ครั้งล่าสุด|เมื่อไร|วันไหน)|(?:ครั้งสุดท้าย|ครั้งล่าสุด).*ประจำเดือน|\blast menstrual period\b|\blast period\b|\blmp\b/,["lmp","period"]],
    [/ยาละลายลิ่มเลือด|ยาต้านการแข็งตัว|ยาต้านเกล็ดเลือด|anticoagulant|antiplatelet|blood thinner|warfarin|apixaban|rivaroxaban/,["anticoag","anticoagulant","meds"]],
    [/(?:ตอนนี้|ขณะนี้|ยัง).{0,12}(?:เจ็บ|ปวด|แน่นอก).{0,6}(?:อยู่|ไหม|หรือไม่)|ยัง(?:เจ็บ|ปวด).{0,6}อยู่|still (?:in pain|hurts?|having pain)|pain (?:now|currently)|does it still hurt/,["current_pain","duration","course"]],
   ];
   for(const [pattern,ids] of routes){
     if(!pattern.test(t))continue;
     // Medication and pain answers must relate to the specifically requested detail.
     let f=ids.map(id=>p.facts.find(x=>x.id===id)).find(Boolean);
     if(ids[0]==="anticoag"&&f?.id==="meds"&&!/ยาละลาย|ยาต้าน|anticoag|antiplatelet|blood thinner|warfarin|apixaban|rivaroxaban/i.test(f.answer+" "+f.label))f=null;
     if(ids[0]==="current_pain"&&f?.id!=="current_pain"&&!/ยังไม่หาย|ไม่หาย|ยังปวด|ปวดต่อเนื่อง|เจ็บอยู่|still|persistent/i.test(f?.answer||""))f=null;
     if(f)return respondFacts(p,[f],ctx,"direct",{confidence:"high"});
     return make(UNSTATED[ids[0]](p,polite(p)),"patient",[],{unavailable:true,method:"context"});
   }
   // Avoid fuzzy matches for explicit topics entirely absent from an authored profile.
   const topic=/ดื่มเหล้า|ดื่มสุรา|แอลกอฮอล์|alcohol|drink beer/.test(t)&&!p.facts.some(f=>f.id==="alcohol")?"alcohol":
     /มีไข้|ตัวร้อน|เคยไข้|fever\b/.test(t)&&!p.facts.some(f=>/fever|ไข้/i.test(f.label+" "+f.pattern))&&!/และ|\band\b|หรือ/.test(t)?"fever":"";
   if(topic)return make(UNSTATED[topic](p,polite(p)),"patient",[],{unavailable:true,method:"context"});
   return null;
 }
 function resolve(c,input,role="patient",ctx={}){
   const p=ClinicalProfiles.cases[c.id],a=actors[c.id],t=norm(input);
   if((role==="exam"||role==="test"||(role==="patient"&&!histQuestion(t)))&&declinedRequest(t))return make("Examiner: No examination or investigation was requested.",role,[],{examiner:true});
   if(role==="patient"&&/^(?:ไม่(?:ได้|ขอ|ต้อง|จำเป็นต้อง)?(?:ถาม|ซัก)|do not ask|don't ask|skip asking)/.test(t))return make("Examiner: No history question was asked.","patient",[],{examiner:true,unavailable:true,method:"context"});
   if(!p)return {...ClinicalLanguage.resolve(c,t,role,ctx),facts:[],method:"legacy"};
   if(c.id==="o27")return cprScenario(t,role,ctx);
   if(c.id==="o30")return newbornScenario(t,role,ctx);
   if(c.id==="o33")return lpScenario(t,role,ctx);
   if(c.id==="o25"&&(role==="test"||(role==="patient"&&!histQuestion(t)&&testRequest(t))))return hivResult(t,"test",ctx);
   if(p.manikin){
     // A manikin cannot supply a patient history or reveal post-attempt data before the
     // explicit simulated transition. This is a fixed instructor scenario, not a motor simulator.
     if(role==="patient")return make("Examiner: This is a manikin, not a speaking patient. Request the simulated assessment in Examine, investigations in Investigate, or report your plan.", "patient",[],{examiner:true});
     if(role==="report")return make("Examiner: Your spoken assessment has been recorded. Continue with the requested simulated assessment or report the next steps.","report",[],{examiner:true});
     if(role==="exam"&&/จำลอง.*ใส่ท่อ|simulate.*intubation attempt|simulate.*tube placement/.test(t)&&!/ไม่จำลอง|ไม่.*ใส่ท่อ|do not|don.t|not simulate/.test(t)){
       ctx.airwayAttempt=true;return make("Examiner: The instructor has completed the fixed simulated first attempt. Request specific confirmation findings.","exam",["airwayAttempt"],{examiner:true});
     }
     const capno=/capnograph|capnogram|etco2|end.tidal|คาร์บอนไดออกไซด์|แคปโน/.test(t);
     const after=/chest rise|auscultation|breath sounds|ฟังปอด|ทรวงอก|หน้าอกขยับ|visualization|visualisation|vocal cords|เห็นสายเสียง|เห็นท่อ/.test(t);
     if(!ctx.airwayAttempt&&(capno||after))return make(capno?"Examiner: The capnograph is functional at preparation. No post-attempt waveform is available yet.":"Examiner: Post-attempt confirmation is not available yet. Request the simulated attempt first.",role,[],{examiner:true});
     if(capno&&ctx.airwayAttempt)return examiner(c,t,"test",ctx);
     if(role==="exam"||role==="test"){
       const result=examiner(c,t,role,ctx);
       if(!ctx.airwayAttempt){
         // Generic "whole examination" requests must not reveal confirmation data either.
         const safe=role==="exam"?(result.matched||[]).filter(i=>i<4):[];
         if((result.matched||[]).length!==safe.length){
           return safe.length?make(safe.map(i=>a.exam[i].t).join("\n"),role,safe.map(i=>"e"+i),{matched:safe,examiner:true}):make("Examiner: Post-attempt confirmation is not available yet.",role,[],{examiner:true});
         }
       }
       return result;
     }
   }
   const pol=polite(p);
   if(role==="exam"||role==="test"){
     if(role==="exam"&&/^(?:ขอ)?ตรวจร่างกาย(?:ทั้งหมด)?(?:ครับ|ค่ะ|คะ)?$|^(?:physical exam(?:ination)?|general exam(?:ination)?|examine (?:the )?patient)$/i.test(t))return make("Examiner: Please specify the examination or system you wish to assess (e.g. vital signs, general appearance, or focused examination).","exam",[],{examiner:true});
     return examiner(c,t,role,ctx);
   }
   if(teachBack(t)&&(role==="patient"||role==="report")){
     if(c.id==="o14"||c.id==="o15"||c.id==="o25"){const r=report(c,t,ctx,p);if(!r.examiner)return {...r,mode:role,facts:[]};}
     // An invitation for questions is not proof of comprehension or prior explanation.
     const question=/สงสัย|คำถาม|questions/.test(t);
     return make(question?a.concern:"คุณหมอช่วยอธิบายให้ฟังอีกครั้งได้ไหม"+(p.gender==="m"?"ครับ":"คะ"),role,[],{unavailable:true,method:"context"});
   }
   if(role==="report")return report(c,t,ctx,p);
   const revised=revisedHistory(p,t,ctx);if(revised)return revised;
   const scoped=scopedHistory(p,t,ctx);if(scoped)return scoped;
   if(!histQuestion(t)){
     const tests=ClinicalLanguage.scores(c.id,t,"test"),exams=ClinicalLanguage.scores(c.id,t,"exam");
     if((testRequest(t)||/^ขอ(?:ทำ|ดู)?/.test(t))&&tests.length&&(!exams.length||tests[0].score>=exams[0].score))return examiner(c,t,"test",ctx);
     if(examRequest(t)&&exams.length)return examiner(c,t,"exam",ctx);
     if(testRequest(t)&&!exams.length)return examiner(c,t,"test",ctx);
     if(examRequest(t)&&!tests.length&&!/ขออนุญาตซัก|ขอตรวจสอบชื่อ|ตรวจประวัติ/.test(t))return examiner(c,t,"exam",ctx);
   }
   if(c.id==="o14"&&/(?:ผล(?:ตรวจ|ชิ้นเนื้อ).*?(?:มะเร็ง|เนื้อร้าย)|(?:ยืนยัน|พบ)ว่า.*(?:มะเร็ง|เนื้อร้าย)|you have (?:breast )?cancer|biopsy (?:shows|confirms).*(?:cancer|carcinoma))/.test(t)&&!isQuestion(t))return report(c,t,ctx,p);
   if(c.id==="o14"&&!isQuestion(t)&&/ข่าว.*(?:ไม่ดี|ไม่ค่อยดี)|ผล.*ไม่เป็นอย่างที่หวัง|ผล.*น่าเป็นห่วง|difficult news|bad news|unfortunately/.test(t))return report(c,t,ctx,p);
   if(c.id==="o14"&&ctx.disclosed&&!isQuestion(t)&&/เสียใจ|ขอโทษ|เข้าใจ.*ความรู้สึก|ให้เวลา|พักก่อน|take your time|i am sorry|ตรวจเพิ่มเติม|ส่งต่อ|วางแผนการรักษา|staging/.test(t))return report(c,t,ctx,p);
   if(c.id==="o14"&&ctx.disclosed&&/ทวน|เข้าใจไหม|มีคำถาม|สงสัยไหม|teach.?back|any questions/.test(t))return report(c,t,ctx,p);
   const benchmark=benchmarkHistory(p,t,ctx);if(benchmark)return benchmark;
   if(/อายุเท่า|อายุกี่|กี่ขวบ|how old|your age|patient age|child.s age/.test(t))return make(p.age==="ไม่ระบุ"?"ขอไม่ระบุอายุนะคะ":(p.parent?"น้องอายุ ":"อายุ ")+p.age+pol,"patient",["age"]);
   if(/ชื่ออะไร|ขอทราบชื่อ|ขอชื่อ|ชื่อคุณ|what.s your name|what is your name|your name|confirm.*name/.test(t))return make((p.parent?"เป็น":"ชื่อ")+p.person+pol,"patient",["identity"]);
   if(opening(t)&&!assoc(t))return make(a.opening,"patient",["opening"]);
   if(p.development&&/พัฒนาการ|ทำอะไรได้บ้าง|development|milestone/.test(t)){
     const fs=p.facts.filter(f=>p.development.includes(f.id));return respondFacts(p,fs,ctx,"direct",{facts:["development"]});
   }
   if(assoc(t)&&p.associated?.length){
     let fs=p.facts.filter(f=>p.associated.includes(f.id));if(fs.length)return respondFacts(p,fs,ctx,"direct",{facts:["associated"]});
   }
   if(bareFollow(t)){
     const prior=(ctx.last||[]).map(id=>p.facts.find(f=>f.id===id)).filter(Boolean);
     if(prior.length){ctx.topic=prior.at(-1).topic;return make("รายละเอียดเท่าที่จำได้ก็ประมาณนี้"+pol,"patient",[],{method:"context"})}
     return make(a.opening,"patient",["opening"]);
   }
   const ctxFacts=contextIds(p,t,ctx);
   if(ctxFacts.length)return respondFacts(p,ctxFacts,ctx,"context");
   if(ctx.topic==="meds"&&/นาน|กี่ปี|กี่เดือน|ตั้งแต่เมื่อ|how long/.test(t)&&!/(อาการ|ปวด|เจ็บ|ไข้|ชัก|โรค)/.test(t))return make("จำไม่ได้แน่ชัดว่ากินมานานเท่าไร"+pol,"patient",[],{unavailable:true,method:"context"});
   let rank=rankHistory(p,t);
   // Avoid answering a personal health question just because the candidate introduced a name.
   if(greeting(t)&&!rank.some(x=>x.score>=13))return make("สวัสดี"+pol+" ได้เลย"+pol,"patient",[...(consent(t)?["consent"]:[]),"greeting"]);
   if(consent(t)&&!rank.some(x=>x.score>=13))return make("ได้เลย"+pol,"patient",["consent"]);
   if(/ขอบคุณ|thank you|thanks/.test(t)&&!rank.some(x=>x.score>=13))return make("ขอบคุณคุณหมอ"+pol);
   if(/คิดว่าเป็นโรคอะไร|เกิดจากอะไร|คิดว่าเป็นอะไร|what do you think (?:it is|is wrong)|diagnosis/.test(t)&&!p.communication)return make("ยังไม่ทราบเหมือนกัน"+pol+" อยากให้คุณหมอช่วยดู"+pol);
   // "What worries you?" is meaningful at every station, without extra leakage.
   if(/กังวล|เป็นห่วง|กลัว|worried|concern|afraid/.test(t)&&!rank.some(x=>x.f.id==="concern"&&x.score>=8))return make(a.concern,"patient",["concern"]);
   if(rank.length&&rank[0].score>=8){const chosen=chooseRank(rank,t);return respondFacts(p,chosen,ctx,"direct",{confidence:rank[0].score>=13?"high":"medium"});}
   const fuzzy=fuzzyRank(p,t);
   if(fuzzy[0]?.similarity>=0.57&&(fuzzy[0].similarity-(fuzzy[1]?.similarity||0)>=0.085)){
     return respondFacts(p,[fuzzy[0]],ctx,"fuzzy",{confidence:"review"});
   }
   // No invented normal/negative findings when a detail does not exist in the fictional profile.
   return make(/จำ|อะไร|เท่าไร|กี่|remember|how many|how much|which/.test(t)?"จำรายละเอียดนั้นไม่ได้แน่ชัด"+pol:"เรื่องนั้นไม่แน่ใจ"+pol+" ไม่ได้สังเกตเป็นพิเศษ"+pol,"patient",[],{unavailable:true,method:"unavailable",candidates:fuzzy.slice(0,3).map(x=>({id:x.f.id,similarity:x.similarity}))});
 }
 function semanticExamples(p){let arr=[];for(let f of p.facts){for(let text of examples(f).slice(0,16))arr.push({id:f.id,text});}return arr;}
 async function resolveAsync(c,input,role,ctx){
   const initial=resolve(c,input,role,ctx),p=ClinicalProfiles.cases[c.id];
   // The optional semantic model only resolves low-confidence/unknown history.
   if(!p||role!=="patient"||!initial.unavailable||initial.method==="context"||typeof SemanticLocal==="undefined"||!SemanticLocal.ready())return initial;
   if(/^(?:สวัสดี|hello|hi|thanks|ขอบคุณ)/i.test(norm(input)))return initial;
   try{
     const result=await SemanticLocal.match(p.id,semanticExamples(p),input);
     if(!result||result.score<0.82||result.margin<0.035)return initial;
     const f=p.facts.find(f=>f.id===result.id);if(!f)return initial;
     return respondFacts(p,[f],ctx,"semantic",{confidence:"review",semanticScore:result.score});
   }catch{return initial;}
 }
 return {resolve,resolveAsync,norm,examples,rankHistory,lexical,any,hit,matchSpans,semanticExamples,declinedRequest};
})();

