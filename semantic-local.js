/* Opt-in enhancement. Never holds the start of a timed station or falls back to paid services. */
const SemanticLocal=(()=>{
 let status="off",detail="",worker=null,next=1,requests=new Map(),initTimer=null;
 const listeners=new Set();
 const update=()=>{for(const fn of listeners)try{fn()}catch{}};
 function stop(message){status="error";detail=message;clearTimeout(initTimer);worker?.terminate();worker=null;for(let p of requests.values())p(null);requests.clear();update();}
 function enable(){
   if(status==="loading"||status==="ready")return;
   if(!window.Worker){stop("This browser does not support the optional model. Enhanced scripted recognition remains available.");return;}
   status="loading";detail="Downloading the optional language model (~118 MB). You can use scripted recognition meanwhile.";update();
   try{
     worker=new Worker("semantic-worker.js",{type:"module"});
     worker.onmessage=({data})=>{
       if(data.type==="progress"){detail="Downloading model assets · "+Math.round(data.progress||0)+"%";update();}
       if(data.type==="ready"){clearTimeout(initTimer);status="ready";detail="Local semantic fallback ready. No inference charges.";update();}
       if(data.type==="error")stop("Model could not load in this browser. Enhanced scripted mode is still active.");
       if(data.type==="result"){const resolve=requests.get(data.request);if(resolve){requests.delete(data.request);resolve(data.result||null);}}
     };
     worker.onerror=()=>stop("Optional language model is unavailable on this connection. Scripted mode remains active.");
     worker.postMessage({type:"init"});
     initTimer=setTimeout(()=>{if(status==="loading")stop("Model setup timed out. You can retry later; practice is still available.");},180000);
   }catch{stop("Optional language model is unavailable. Scripted mode remains active.");}
 }
 function match(station,examples,query){
   if(status!=="ready"||!worker)return Promise.resolve(null);
   let request=next++;
   return new Promise(resolve=>{let timer=setTimeout(()=>{requests.delete(request);resolve(null);},2200);
     requests.set(request,v=>{clearTimeout(timer);resolve(v)});worker.postMessage({type:"match",station,examples,query,request});
   });
 }
 // Allow the user to warm a station's embeddings during untimed reading time.
 function warm(station,examples){if(status==="ready"&&worker){match(station,examples,"hello").catch(()=>{});}}
 return {enable,ready:()=>status==="ready",state:()=>({status,detail}),subscribe:fn=>{listeners.add(fn);return()=>listeners.delete(fn)},match,warm};
})();
