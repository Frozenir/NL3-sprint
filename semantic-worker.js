/* Optional multilingual E5 embeddings, executed only in the user's browser.
   Model assets are downloaded from Hugging Face; questions are not sent to an inference server. */
let pipe=null, cache=new Map();
const send=(type,data={})=>self.postMessage({type,...data});
self.onmessage=async({data})=>{
 try{
  if(data.type==="init"){
    const {pipeline,env}=await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.3/dist/transformers.min.js");
    env.allowLocalModels=false;env.useBrowserCache=true;
    if(env.backends?.onnx?.wasm)env.backends.onnx.wasm.numThreads=1;
    pipe=await pipeline("feature-extraction","Xenova/multilingual-e5-small",{device:"wasm",dtype:"q8",progress_callback:p=>{if(p.status==="progress")send("progress",{file:p.file,progress:p.progress});}});
    send("ready");
  }
  if(data.type==="match"&&pipe){
   let bank=cache.get(data.station);
   if(!bank){
    // Batch 12 examples to keep memory bounded, compute normalized representations once.
    bank=[];for(let i=0;i<data.examples.length;i+=12){const rows=data.examples.slice(i,i+12);const out=await pipe(rows.map(x=>"query: "+x.text),{pooling:"mean",normalize:true});const vectors=out.tolist();for(let j=0;j<rows.length;j++)bank.push({id:rows[j].id,vector:vectors[j]});}
    cache.set(data.station,bank);
   }
   const out=await pipe("query: "+data.query,{pooling:"mean",normalize:true});const v=out.tolist()[0];
   let best={};for(let item of bank){let dot=0;for(let i=0;i<v.length;i++)dot+=v[i]*item.vector[i];best[item.id]=Math.max(best[item.id]??-1,dot);}
   const ranked=Object.entries(best).sort((a,b)=>b[1]-a[1]);
   send("result",{request:data.request,result:ranked.length?{id:ranked[0][0],score:ranked[0][1],margin:ranked[0][1]-(ranked[1]?.[1]??0)}:null});
  }
 }catch(e){send(data.type==="init"?"error":"result",{request:data.request,error:String(e?.message||e),result:null});}
};
