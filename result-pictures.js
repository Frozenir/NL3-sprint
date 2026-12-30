/* Results you read yourself. The stored finding, the marking and the transcript stay as they were: only what is shown changes.
 * ECG and monitor traces are drawn here from numbers. Photographs come from openly licensed case reports, listed in media/CREDITS.md. */
const picturesOn=()=>state.pictures!==false;
const ResultPictures=(()=>{
 /* ---------- Traces ---------- */
 const bell=(t,at,w)=>Math.exp(-(((t-at)/w)**2)/2),step=(t,at,w)=>1/(1+Math.exp(-(t-at)/w));
 // One beat, in mV, with t in seconds from the R peak. st is level from the end of the QRS until the T wave has passed.
 function beat(t,b){
  const w=b.wide||1,tAt=b.tAt||.27,tw=b.tw||.045;
  return b.p*bell(t,b.pAt||-.16,.022)-b.q*bell(t,-.027*w,.008*w)+b.r*bell(t,0,.010*w)-b.s*bell(t,.028*w,.010*w)+
   (b.st||0)*step(t,.05*w,.005)*(1-step(t,tAt+tw*1.5,.018))+b.t*bell(t,tAt,t<tAt?tw*1.2:tw)+(b.u||0)*bell(t,b.uAt||.42,.034);
 }
 const B=(p,q,r,s,t,more={})=>({p,q,r,s,t,...more});
 // Leads I and II and the chest leads are given; the other limb leads follow from them, as they do in a patient.
 const NORMAL={I:B(.08,.03,.6,.08,.18),II:B(.13,.04,.95,.12,.26),V1:B(.05,0,.2,.85,-.05),V2:B(.06,0,.35,1.2,.35),V3:B(.07,0,.65,.85,.4),V4:B(.08,.03,1.1,.45,.38),V5:B(.08,.05,1.15,.2,.32),V6:B(.08,.05,.9,.08,.25)};
 const each=(base,f)=>Object.fromEntries(Object.entries(base).map(([k,b])=>[k,{...b,...f(k,b)}]));
 const ECG={
  // o01: ST elevation in II, III and aVF, ST depression in I and aVL. Rate 101.
  inferior:{rate:101,leads:{...each(NORMAL,()=>({tAt:.25})),I:B(.08,.02,.55,.1,-.06,{st:-.1,tAt:.25}),II:B(.13,.1,.8,.05,.24,{st:.2,tAt:.25,tw:.05})}},
  // Original district-hospital MEQ: limb voltages derive from I and II.
  inferior64:{rate:64,leads:{...each(NORMAL,()=>({tAt:.27})),I:B(.08,.02,.55,.1,-.06,{st:-.1}),II:B(.13,.1,.8,.05,.24,{st:.2})}},
  // o22: sinus 96, 1 mm horizontal ST depression in V4 to V6.
  lateral:{rate:96,leads:each(NORMAL,k=>/V[456]/.test(k)?{st:-.105,t:.14,tAt:.275,tw:.032}:{tAt:.26})},
  // o23: sinus tachycardia 112, flat T waves, prominent U waves.
  uwave:{rate:112,leads:each(NORMAL,(k,b)=>({pAt:-.13,t:Math.sign(b.t)*.025,tAt:.2,tw:.035,u:({I:.06,II:.13,V1:.07,V2:.24,V3:.26,V4:.2,V5:.14,V6:.1})[k],uAt:.315}))}
 };
 const STRIP={
  slowwide:{rate:36,beat:B(0,0,.9,.55,-.4,{wide:3.2,tAt:.36,tw:.08})},
  organized:{rate:48,beat:B(0,.05,.8,.25,.22,{wide:1.3,tAt:.32,tw:.06})},
  sinus:{rate:96,beat:B(.13,.04,.95,.12,.26,{tAt:.26})}
 };
 const LIMB={I:l=>l.I,II:l=>l.II,III:l=>l.II-l.I,aVR:l=>-(l.I+l.II)/2,aVL:l=>l.I-l.II/2,aVF:l=>l.II-l.I/2};
 const wander=(t,k)=>.012*Math.sin(t*1.7+k)+.006*Math.sin(t*41+k*3)+.004*Math.sin(t*67+k);
 // First beat placed so that no QRS falls where one lead hands over to the next, at 2.5, 5 and 7.5 seconds.
 const firsts={},first=rate=>firsts[rate]??=(rr=>{let best=.35,room=-1;for(let o=.3;o<.3+rr;o+=.01){const gap=Math.min(...[2.5,5,7.5].map(t=>{const d=(((t-o)%rr)+rr)%rr;return Math.min(d/2,rr-d);}));if(gap>room){room=gap;best=o;}}return best;})(60/rate);
 function rhythm(t,rate,b){const rr=60/rate,at=first(rate),n=Math.round((t-at)/rr);let v=0;for(let i=n-1;i<=n+1;i++)v+=beat(t-at-i*rr,b);return v;}
 // Coarse ventricular fibrillation: no beat to find, so several drifting waves.
 const fib=t=>(.34+.16*Math.sin(t*1.3)+.1*Math.sin(t*3.1+1))*(Math.sin(t*31+2.2*Math.sin(t*2.3))+.55*Math.sin(t*22+1.7*Math.sin(t*3.7))+.3*Math.sin(t*49));
 const volt=(lead,t,e)=>LIMB[lead]?LIMB[lead]({I:rhythm(t,e.rate,e.leads.I),II:rhythm(t,e.rate,e.leads.II)}):rhythm(t,e.rate,e.leads[lead]);
 const f2=n=>Number(n.toFixed(2));
 // 25 mm for a second and 10 mm for a millivolt: one unit in the drawing is one small square.
 const path=(x0,y0,from,to,v)=>{let d="";for(let t=from;t<=to+1e-9;t+=.008)d+=(d?" ":"M")+f2(x0+(t-from)*25)+" "+f2(y0-10*v(t));return d;};
 const paper=(id,w,h,body,label)=>'<svg class="ecg" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+label+'"><defs><pattern id="'+id+'s" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M1 0H0V1" class="ecg-small"/></pattern><pattern id="'+id+'b" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M5 0H0V5" class="ecg-big"/></pattern></defs><rect width="'+w+'" height="'+h+'" class="ecg-paper"/><rect width="'+w+'" height="'+h+'" fill="url(#'+id+'s)"/><rect width="'+w+'" height="'+h+'" fill="url(#'+id+'b)"/>'+body+'</svg>';
 function twelve(name){
  const e=ECG[name],rows=[["I","aVR","V1","V4"],["II","aVL","V2","V5"],["III","aVF","V3","V6"],["II"]],H=30,X=8;let out="";
  rows.forEach((row,r)=>{const y=18+r*H,span=row.length===1?10:2.5;out+='<path class="ecg-line" d="M1 '+y+'h1.5v-10h4v10H'+X+'"/>';
   row.forEach((lead,c)=>{const x=X+c*62.5;out+='<path class="ecg-line" d="'+path(x,y,c*2.5,c*2.5+span,t=>volt(lead,t,e)+wander(t,r))+'"/><text x="'+(x+1.5)+'" y="'+(y-12)+'">'+lead+'</text>'+(c?'<path class="ecg-line" d="M'+x+' '+(y-3)+'v6"/>':'');});});
  return paper("ecg-"+name,260,126,out+'<text x="9" y="124" class="ecg-scale">25 mm/s, 10 mm/mV</text>',"12-lead ECG");
 }
 function strip(name){
  const s=STRIP[name],v=name==="vf"?fib:t=>rhythm(t,s.rate,s.beat);
  return paper("strip-"+name,150,34,'<path class="ecg-line" d="'+path(0,20,0,6,t=>v(t)+wander(t,1))+'"/><text x="2" y="5.5">II</text><text x="2" y="32" class="ecg-scale">25 mm/s, 10 mm/mV</text>',"Monitor strip, lead II");
 }
 function capno(){
  // Two small, fading washes of gas, then nothing.
  const y=t=>26-9*Math.exp(-(((t-2.2)/.5)**4))*.45-9*Math.exp(-(((t-6)/.45)**4))*.16;let d="";for(let t=0;t<=24;t+=.1)d+=(d?" ":"M")+f2(12+t*5.6)+" "+f2(y(t));
  return '<svg class="ecg capno" viewBox="0 0 150 34" role="img" aria-label="Capnography trace"><rect width="150" height="34"/>'+[[40,8],[20,17],[0,26]].map(([n,at])=>'<path class="capno-grid" d="M12 '+at+'H147"/><text x="10" y="'+(at+1.3)+'" text-anchor="end">'+n+'</text>').join("")+'<path class="capno-line" d="'+d+'"/><text x="12" y="32.5">CO₂ mmHg, 24 seconds</text></svg>';
 }
 const photo=(file,w,h,label)=>'<img src="media/'+file+'.jpg" width="'+w+'" height="'+h+'" alt="'+label+'" decoding="async">';

 /* ---------- Which finding has a picture ---------- */
 const DRAWN="Drawn for practice.",OPEN="Teaching image from an open-access case report.";
 const chest={name:"Chest X-ray",art:()=>photo("chest-1",750,533,"Chest X-ray"),from:OPEN};
 const MAP={
  "o42:t0":{name:"Chest X-ray",art:()=>photo("chest-3",750,621,"Chest X-ray"),from:OPEN},
  "o43:t0":{name:"CT brain, no contrast",art:()=>photo("head-1",750,851,"CT brain, no contrast"),from:OPEN,note:"The arrow was already on the image."},
  "o45:t0":{name:"Pelvis X-ray",art:()=>photo("hips-1",750,242,"Pelvis X-ray"),from:OPEN},
  "o01:t0":{name:"12-lead ECG",art:()=>twelve("inferior"),from:DRAWN,wide:true},
  "o22:t0":{name:"12-lead ECG",art:()=>twelve("lateral"),from:DRAWN,wide:true},
  "o23:t1":{name:"12-lead ECG",art:()=>twelve("uwave"),from:DRAWN,wide:true},
  "o01:t2":chest,"o22:t4":chest,
  "o16:t0":{name:"Chest X-ray",art:()=>photo("chest-2",750,840,"Chest X-ray"),from:OPEN,note:"The circle and arrow were already on the film."},
  "o06:t2":{name:"Ultrasound, right upper abdomen",art:()=>photo("scan-1",750,558,"Ultrasound, right upper abdomen"),from:OPEN,note:"The arrows were already on the image. She has the most pain when the probe presses on this spot."},
  "o09:t0":{name:"Dating ultrasound",art:()=>photo("scan-2",1000,768,"Dating ultrasound"),from:OPEN,note:"A flicker of the heartbeat is seen on the live scan."},
  "o12:t2":{name:"Blood film, red cells",art:()=>photo("film-1",900,900,"Blood film, red cells"),from:OPEN},
  "o21:t0":{name:"Knee X-ray, standing",art:()=>photo("knee-1",605,747,"Knee X-ray, standing"),from:OPEN},
  "o31:t2":{name:"Abdominal X-ray, upright",art:()=>photo("abdomen-1",654,750,"Abdominal X-ray, upright"),from:OPEN},
  "o24:t0":{name:"Capnography",art:capno,from:DRAWN,note:"After the simulated attempt. A pulse is present, and the monitor was checked before.",wide:true},
  "o27:rhythm0":{name:"Monitor",art:()=>strip("slowwide"),from:DRAWN,text:"Monitor: organized slow wide-complex rhythm, 36/min.",wide:true},
  "o27:rhythm1":{name:"Monitor",art:()=>strip("organized"),from:DRAWN,text:"Monitor: organized rhythm, 48/min;",wide:true},
  "o27:rhythm2":{name:"Monitor",art:()=>strip("sinus"),from:DRAWN,text:"Monitor: organized sinus rhythm, 96/min;",wide:true},
  "m41:1":{name:"12-lead ECG",art:()=>twelve("inferior64"),from:DRAWN,wide:true,text:MEQ_EXAM.m41[1].results[0][1]},
  "m31:2":{name:"Monitor",art:()=>strip("vf"),from:DRAWN,wide:true}
 };
 for(const [old,id] of Object.entries(FullRealismMEQ.revised))if(FullRealismMEQ.modernIds.includes(id))for(const [key,value] of Object.entries(MAP))if(key.startsWith(old+":"))MAP[id+key.slice(old.length)]=value;
 // file, picture, authors, DOI, CC BY version, what was changed
 const CREDITS=[
  ["chest-1", "Chest X-ray", "Schuelke S, et al. 2025", "10.7759/cureus.81080", "4.0", "Resized."],
  ["chest-2", "Chest X-ray", "Gullapalli D, et al. 2023", "10.7759/cureus.44288", "3.0", "Resized. That patient had blastomycosis, which can look like tuberculosis on a film."],
  ["scan-1", "Gallbladder ultrasound", "Arora GS, Kalra S. 2023", "10.7759/cureus.42220", "3.0", "Resized."],
  ["scan-2", "Dating ultrasound", "Elzarka M, Dalmia R. 2026", "10.7759/cureus.119399", "4.0", "Resized."],
  ["knee-1", "Knee X-ray", "Sekhon AS, et al. 2026", "10.7759/cureus.118709", "4.0", "Cropped to one knee."],
  ["film-1", "Blood film", "Al Amri T, et al. 2024", "10.7759/cureus.62175", "4.0", "Cropped and enlarged."],
  ["abdomen-1", "Abdominal X-ray", "Marzouk M, et al. 2022", "10.7759/cureus.23237", "3.0", "Cropped."],
  ["chest-3", "Chest X-ray, o42", "Manasrah N, et al. 2021", "10.7759/cureus.13205", "3.0", "Resized."],
  ["head-1", "CT brain", "Alomar Y, et al. 2026", "10.7759/cureus.117936", "4.0", "Resized. That patient's bleed did not come from an aneurysm."],
  ["hips-1", "Pelvis X-ray", "Kale A, et al. 2024", "10.7759/cureus.54763", "4.0", "Cropped."]
 ];
 const credits=()=>'<details class="credits"><summary>Picture credits</summary><p>Photographs are from case reports in Cureus, used under Creative Commons Attribution. They show other patients, chosen to match each station. ECG and monitor traces are drawn for this app.</p><ul>'+CREDITS.map(([,name,who,doi,v,change])=>'<li>'+name+': '+who+', <a href="https://doi.org/'+doi+'" target="_blank" rel="noopener">'+doi+'</a>, <a href="https://creativecommons.org/licenses/by/'+v+'/" target="_blank" rel="noopener">CC BY '+v+'</a>. '+change+'</li>').join("")+'</ul></details>';
 const drawn={},art=key=>drawn[key]??=MAP[key].art();
 const source=key=>MAP[key].text||actors[key.split(":")[0]]?.tests?.[Number(key.split(":t")[1])]?.t||"";
 const card=(key,report="")=>{const p=MAP[key];return '<figure class="result-card'+(p.wide?" result-wide":"")+'"><div class="result-art">'+art(key)+'<button data-action="enlarge" data-key="'+key+'" aria-label="Enlarge '+esc(p.name)+'"></button></div><figcaption><strong>'+esc(p.name)+'</strong>'+(p.note?'<span>'+esc(p.note)+'</span>':'')+' <small>'+p.from+' Tap to enlarge.</small></figcaption>'+(report?'<details><summary>Show the report</summary><p>'+esc(report)+'</p></details>':'')+'</figure>';};
 // Pictures for one reply of the examiner. A finding is only swapped when its own text is really in the reply.
 function split(c,ask,text){
  const found=[];if(ask?.role!=="candidate")return {text,found};
  for(const f of ask.facts||[]){const key=c.id+":"+f,t=MAP[key]&&source(key);if(t&&text.includes(t)){text=text.replace(t,"");found.push([key,t]);}}
  text=text.replace(/^[ \t]*\n+|\n+[ \t]*$/g,"").replace(/\n{2,}/g,"\n").trim();
  return {text:text&&text[0].toUpperCase()+text.slice(1),found};
 }
 function enlarge(key){
  if(!MAP[key]||!document.body?.append)return;close();
  const d=document.createElement("dialog");d.className="picture-view";d.setAttribute("aria-label",MAP[key].name);
  d.innerHTML='<div class="picture-bar"><strong>'+esc(MAP[key].name)+'</strong><button class="secondary" data-action="enlarge-close">Close</button></div><div class="picture-scroll'+(MAP[key].wide?" picture-wide":"")+'" tabindex="0" role="region" aria-label="Picture, scroll to see all of it">'+art(key)+'</div>';
  // The big copy needs its own pattern names.
  d.innerHTML=d.innerHTML.replace(/(id="|url\(#)((?:ecg|strip)-)/g,"$1big-$2");
  d.addEventListener("close",()=>d.remove());d.addEventListener("click",e=>{if(e.target===d)d.close();});document.body.append(d);d.showModal();
 }
 const close=()=>document.querySelector("dialog.picture-view")?.close();
 return {MAP,CREDITS,credits,split,card,enlarge,close,source,volt,ECG,STRIP};
})();
