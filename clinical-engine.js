/* Hybrid clinical dialogue: curated facts + confidence-based lexical intent classifier,
   dialogue state and optional in-browser multilingual embeddings. No paid inference. */
const ClinicalEngine=(()=>{
 const norm=t=>String(t||"").normalize("NFC").toLowerCase().replace(/[\u200b\u200c\u200d\ufeff]/g,"").replace(/มั้ย|ไหม๊|ไม๊/g,"ไหม").replace(/เท่าไหร่/g,"เท่าไร").replace(/เมื่อไหร่/g,"เมื่อไร").replace(/[？]/g,"?").replace(/\s+/g," ").trim();
 function splitTerms(p){let out=[],start=0,depth=0,bracket=false,escape=false;for(let i=0;i<p.length;i++){let ch=p[i];if(escape){escape=false;continue}if(ch==="\\"){escape=true;continue}if(ch==="[")bracket=true;else if(ch==="]")bracket=false;else if(!bracket){if(ch==="(")depth++;else if(ch===")")depth--;else if(ch==="|"&&depth===0){out.push(p.slice(start,i));start=i+1}}}out.push(p.slice(start));return out.filter(Boolean)}
 function hit(t,p){try{return new RegExp(/^[a-z0-9/]{1,4}$/.test(p)?"(^|[^a-z0-9])"+p+"(?=$|[^a-z0-9])":p,"i").test(t)}catch{return false}}
 const any=(t,p)=>splitTerms(p||"").some(x=>hit(t,x));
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
   return make(fs.map(f=>f.answer).join(" "),"patient",ids,{matched:[...new Set(fs.map(f=>f.g))],method,...opt});
 }
 function report(c,t,ctx,p){
   const a=actors[c.id],pol=polite(p);
   if(c.id==="o14"){
     const disclose=/(?:ผล(?:ตรวจ|ชิ้นเนื้อ).*?(?:มะเร็ง|เนื้อร้าย)|(?:ยืนยัน|พบ)ว่า.*(?:มะเร็ง|เนื้อร้าย)|เป็นมะเร็ง(?:จริง|เต้านม)|you have (?:breast )?cancer|biopsy (?:shows|confirms).*(?:cancer|carcinoma)|invasive carcinoma)/i.test(t);
     if(disclose&&!ctx.disclosed&&!isQuestion(t)){ctx.disclosed=true;return make(a.history[4].t,"report",["disclosure"])}
     if(/ทวน|สรุป|เข้าใจไหม|มีอะไรสงสัย|มีคำถามไหม|teach.?back|any questions|tell me what you understand/.test(t)&&ctx.disclosed)return make(a.history[6].t,"report",["teachback"]);
     if(/เสียใจ|ขอโทษ|เข้าใจ.*ความรู้สึก|ยาก.*รับ|take your time|i am sorry|must be difficult|empath/.test(t))return make(ctx.disclosed?"(น้ำตาคลอ) ขอบคุณค่ะ ขอเวลาทำใจสักครู่นะคะ":"ขอบคุณค่ะ ดิฉันพร้อมฟังผลแล้วค่ะ","report");
     if(/ขั้นตอน|แผน|รักษา|ส่งต่อ|next step|treat|plan/.test(t)&&ctx.disclosed)return make(a.history[5].t,"report");
     return make(ctx.disclosed?"ค่ะ ดิฉันยังรู้สึกกังวลอยู่ แต่พร้อมค่อย ๆ ฟังค่ะ":"ค่ะ คุณหมอค่อย ๆ อธิบายให้ฟังหน่อยนะคะ","report");
   }
   if(c.id==="o15"){
     if(/ทวน|สรุป|เข้าใจไหม|สงสัย|teach.?back|any questions/.test(t))return make("เข้าใจมากขึ้นแล้วค่ะ คราวหน้าจะพยายามจับเวลาและขอความช่วยเหลือตามที่คุณหมอแนะนำค่ะ","report");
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
 function examiner(c,t,role,ctx){const r=ClinicalLanguage.resolve(c,t,role,ctx);return {...r,method:"direct",facts:(r.matched||[]).map(i=>(role==="exam"?"e":"t")+i)};}
 function rankHistory(p,t){
   let rank=p.facts.map(f=>scoreFact(t,f)).filter(x=>x.score>0);
   const family=/(?:ครอบครัว|ทางบ้าน|ญาติ|คนในบ้านมีใคร|คนที่บ้านมีใคร|family|parent|sibling)/.test(t);
   if(family){for(let x of rank)x.score+=x.f.id==="family"?24:x.f.id==="pmh"||x.f.id==="cardiac_history"||x.f.id==="concern"?-16:0}
   const allergy=/(?:แพ้ยา|แพ้อาหาร|ประวัติแพ้|allerg)/.test(t);
   if(allergy){for(let x of rank)x.score+=x.f.id==="allergy"?20:x.f.id==="meds"?-9:0}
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
 function resolve(c,input,role="patient",ctx={}){
   const p=ClinicalProfiles.cases[c.id],a=actors[c.id],t=norm(input);
   if(!p)return {...ClinicalLanguage.resolve(c,t,role,ctx),facts:[],method:"legacy"};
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
   if(role==="exam"||role==="test")return examiner(c,t,role,ctx);
   if(role==="report")return report(c,t,ctx,p);
   if(!histQuestion(t)){
     const tests=ClinicalLanguage.scores(c.id,t,"test"),exams=ClinicalLanguage.scores(c.id,t,"exam");
     if((testRequest(t)||/^ขอ(?:ทำ|ดู)?/.test(t))&&tests.length&&(!exams.length||tests[0].score>=exams[0].score))return examiner(c,t,"test",ctx);
     if(examRequest(t)&&exams.length)return examiner(c,t,"exam",ctx);
     if(testRequest(t)&&!exams.length)return examiner(c,t,"test",ctx);
     if(examRequest(t)&&!tests.length&&!/ขออนุญาตซัก|ขอตรวจสอบชื่อ|ตรวจประวัติ/.test(t))return examiner(c,t,"exam",ctx);
   }
   if(c.id==="o14"&&/(?:ผล(?:ตรวจ|ชิ้นเนื้อ).*?(?:มะเร็ง|เนื้อร้าย)|(?:ยืนยัน|พบ)ว่า.*(?:มะเร็ง|เนื้อร้าย)|you have (?:breast )?cancer|biopsy (?:shows|confirms).*(?:cancer|carcinoma))/.test(t)&&!isQuestion(t))return report(c,t,ctx,p);
   if(c.id==="o14"&&ctx.disclosed&&/ทวน|เข้าใจไหม|มีคำถาม|สงสัยไหม|teach.?back|any questions/.test(t))return report(c,t,ctx,p);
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
 return {resolve,resolveAsync,norm,examples,rankHistory,lexical,any,hit,semanticExamples};
})();

