/* The phone's Back button and gesture, reloads, and double taps. Loaded after every screen. */
(()=>{
 if(!window.addEventListener)return;
 const memory=new Map();let at=0,skip=false,dead=false;
 const keyOf=v=>[v.tab,v.tab==="exam"?v.ward:"",v.tab==="library"?v.note||"ward:"+(v.noteWard||""):"",v.tab==="study"&&v.study?v.study.view+":"+(["case","learn","practice"].includes(v.study.view)?v.study.selected:""):"",v.tab==="sim-record"?v.record:""].join("|");
 const look=()=>({tab,ward:caseWard,note:noteOpen,noteWard,noteFind:noteSearch,study:tab==="study"?GuidedStudy.place():null,record:simViewRecord,kind:examKind,find:caseSearch});
 const write=(how,entry)=>{try{history[how]({nl3:at,view:entry.view,prev:entry.prev},"");}catch(e){dead=true;}};
 function show(v){
  // Going back out of a station is the same as Leave: it stays open, unless it was only a door.
  if(tab==="sim"&&v.tab!=="sim"&&unopened(sim()))state.simSession=null;
  tab=v.tab;caseWard=v.ward||"";noteOpen=v.note||"";noteWard=v.noteWard||"";noteSearch=v.noteFind||"";if(v.tab==="study")GuidedStudy.restore(v.study);caseSearch=v.find||"";examKind=v.kind||examKind;if(v.tab==="sim-record")simViewRecord=v.record;
  if(tab==="quiz"&&!session||tab==="finish"&&!fin||tab==="sim-record"&&!simRecord(simViewRecord))tab="today";
  if(tab==="sim")tickExam();save();draw();
 }
 const draw=render;
 render=function(){
  const y=window.scrollY,before=memory.get(at);draw();if(dead||skip||!before)return;
  const view=look(),key=keyOf(view);if(key===keyOf(before.view)){before.view=view;return;}
  if(key===before.prev){skip=true;history.back();return;}
  // Stations, cases and reviews are left behind for good; lists keep their place for Back.
  if(["sim","quiz","finish","sim-record"].includes(before.view.tab)||before.view.study?.view==="practice"||before.view.study?.view==="finish"){before.view=view;before.y=0;write("replaceState",before);return;}
  before.y=y;const next={view,prev:keyOf(before.view),y:0};at++;memory.set(at,next);write("pushState",next);
 };
 window.addEventListener("popstate",e=>{
  if(!e.state||typeof e.state.nl3!=="number")return;
  const picture=document.querySelector("dialog.picture-view[open]");if(picture&&!skip){ResultPictures.close();skip=true;history.go(at-e.state.nl3);return;}
  at=e.state.nl3;const quiet=skip;skip=false;const entry=memory.get(at)||{view:e.state.view,prev:e.state.prev,y:0};memory.set(at,entry);
  if(!quiet)show(entry.view);else entry.view=look();
  if(entry.y)window.scrollTo(0,entry.y);
 });
 document.addEventListener("input",e=>{const now=memory.get(at);if(now&&e.target.id==="casesearch")now.view.find=caseSearch;if(now&&e.target.id==="notesearch")now.view.noteFind=noteSearch;});
 try{history.scrollRestoration="manual";}catch(e){}
 // A reload returns to the same screen, so a running station is not lost behind Today.
 const kept=history.state?.nl3!==undefined?history.state:null;at=kept?.nl3||0;memory.set(at,{view:kept?.view||look(),prev:kept?.prev,y:0});
 if(kept?.view&&keyOf(kept.view)!==keyOf(look()))show(kept.view);write("replaceState",memory.get(at));

 // The button that moves you on is often replaced by the next one in the same spot. A second quick tap must not press that too.
 const steps=new Set(["start","guided","begin","walk","seal","next-page","end-station","score","pick-review","done","history-back","rate","reveal"]);let last=-1e4;
 document.addEventListener("click",e=>{
  const d=e.target.closest?.("[data-sim-action],[data-action]")?.dataset;if(!d||!steps.has(d.simAction||d.action))return;
  if(e.timeStamp-last<450){e.stopImmediatePropagation();e.preventDefault();return;}last=e.timeStamp;
 },true);
})();
