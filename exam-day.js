/* The exam-day room, for timed OSCE stations: bells, a sticker for the examiner and the walk to the next station.
 * Bells follow the CMA instructions of 25 June 2023: one short bell at 9 minutes, three long bells when time is up. */
const examDay=s=>s?.kind==="OSCE"&&!s.guided;
const Bells=(()=>{
 let ac=null;
 const on=()=>state.bells!==false;
 // Browsers only allow sound after a tap, so this is called from taps in a timed station.
 function wake(){const A=window.AudioContext||window.webkitAudioContext;if(!on()||!A)return null;try{ac??=new A();if(ac.state==="suspended")ac.resume();}catch(e){ac=null;}return ac;}
 // An electric bell: a hammer striking about 22 times a second on a gong with a few uneven partials.
 function one(at,length){
  const out=ac.createGain(),strike=ac.createGain(),lfo=ac.createOscillator(),depth=ac.createGain();
  out.gain.setValueAtTime(0,at);out.gain.linearRampToValueAtTime(.5,at+.01);out.gain.setValueAtTime(.5,at+length);out.gain.exponentialRampToValueAtTime(.0001,at+length+.5);
  lfo.type="sawtooth";lfo.frequency.value=-22;depth.gain.setValueAtTime(.45,at);depth.gain.linearRampToValueAtTime(0,at+length+.05);strike.gain.value=.55;
  lfo.connect(depth).connect(strike.gain);strike.connect(out).connect(ac.destination);lfo.start(at);lfo.stop(at+length+.6);
  for(const [hz,v] of [[1180,.5],[1876,.32],[2690,.2],[3920,.08]]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=hz;g.gain.value=v;o.connect(g).connect(strike);o.start(at);o.stop(at+length+.6);}
 }
 function ring(kind){
  if(!wake())return;const play=()=>{const t=ac.currentTime+.05;if(kind==="end")[0,2,4].forEach(d=>one(t+d,1.4));else one(t,kind==="warn"?.35:.9);};
  if(ac.state==="running")play();else ac.resume?.().then(play).catch(()=>{});
 }
 return {on,wake,ring};
})();
const bellSwitch=()=>'<label class="toggle"><input type="checkbox" data-setting="bells" '+(Bells.on()?'checked':'')+'><span><strong>Bells</strong><br>One when you start, a short one at 9 minutes, three long ones when time is up.</span></label>';
const pictureSwitch=()=>'<label class="toggle"><input type="checkbox" data-setting="pictures" '+(picturesOn()?'checked':'')+'><span><strong>Results as pictures</strong><br>You read the ECG, X-ray or scan yourself. Turn this off to get written results.</span></label>';
const sticker=(n,extra="")=>'<span class="sticker '+extra+'" aria-hidden="true">'+n+'</span>';

// Shown once, straight after a timed station. It lives in memory only: after a reload the next door is shown.
let corridor=null;
function leaveRoom(s,timeUp){
 corridor=null;ResultPictures.close();if(!examDay(s))return;
 if(s.phase==="between"||timeUp)corridor={uid:s.uid,done:s.completed.length,timeUp};
}
const inCorridor=s=>!!corridor&&corridor.uid===s?.uid&&corridor.done===s.completed.length&&["between","review"].includes(s.phase);
function corridorView(s){
 const n=s.queue.length,at=corridor.done,end=at>=n;
 return '<div class="room door corridor"><header class="band door-band"><div class="band-top"><p>Station '+at+' of '+n+'</p><button class="room-link" data-sim-action="leave">Leave</button></div><h1>'+(corridor.timeUp?"Time is up":"You are out")+'</h1><p role="status">'+(corridor.timeUp?"Three long bells. Stop and leave the room. Nothing you say now counts.":"You finished early. The clock starts again when you go in.")+'</p></header>'+storageStatus()+
  '<main class="door-body"><h2>'+(end?n>1?"That was the last station":"Your marks are ready":"Follow the line to station "+(at+1))+'</h2><ol class="route" aria-label="Your stations">'+s.queue.map((_,i)=>'<li class="'+(i<at?"past":i===at?"next":"")+'"><span class="route-stop">'+(i<at?sticker(i+1):i+1)+'</span><span>Station '+(i+1)+'<span class="route-note">'+(i<at?"Sticker given":i===at?"Next":"")+'</span></span></li>').join("")+'</ol></main>'+
  '<footer class="door-foot"><button class="room-primary wide" data-sim-action="walk">'+(end?"See my marks":"Walk to station "+(at+1))+'</button></footer></div>';
}
// The sticker travels from your sheet to the examiner where the browser can animate it. Everywhere else the room just opens.
function withMotion(change){
 if(!document.startViewTransition||window.matchMedia?.("(prefers-reduced-motion:reduce)").matches){change();return;}
 document.startViewTransition(change);
}
document.addEventListener("change",e=>{const k=e.target?.dataset?.setting;if(k==="bells"||k==="pictures"){state[k]=e.target.checked;save();if(k==="bells"&&e.target.checked)Bells.ring("warn");}});
document.addEventListener("click",e=>{
 const a=e.target.closest?.("[data-action]")?.dataset;if(a?.action==="enlarge")ResultPictures.enlarge(a.key);else if(a?.action==="enlarge-close")ResultPictures.close();
 if(state.simSession?.phase==="running"&&examDay(state.simSession))Bells.wake();
});
