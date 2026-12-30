// Cache only the original local application assets. Do not cache external models or private PDFs.
const CACHE="nl3-sprint-pilot-20261230-v26-osce-depth";
const ASSETS=["./","./index.html","./manifest.webmanifest","./style.css","./osce.css","./desktop.css","./study-benchmark.css","./data.js","./simdata.js","./pilot-meq.js","./expansion-meq.js","./batch1-meq.js","./batch2-meq.js","./batch3-meq.js","./batch4-meq.js","./realism-meq.js","./full-realism-meq.js","./paper-editions.js","./patient-language.js","./clinical-profiles.js","./pilot-osce.js","./expansion-osce.js","./batch1-osce.js","./batch2-osce.js","./batch3-osce.js","./batch4-osce.js","./batch5-osce.js","./full-realism-osce.js","./clinical-engine.js","./semantic-local.js","./semantic-worker.js","./strict-rubric.js","./osce-depth-content.js","./osce-depth-marks.js","./osce-depth.js","./study-benchmark.js","./study-benchmark-view.js","./history-data.js","./council-data.js","./history-model.js","./history-view.js","./app.js","./study-upgrade.js","./expansion-map.js","./expansion-planner.js","./osce-phrases.js","./result-pictures.js","./exam-day.js","./osce-view.js","./app-view.js","./meq-view.js","./sim.js","./navigation.js","./register-offline.js","./icons/icon-180.png","./icons/icon-192.png","./icons/icon-512.png","./fonts/k2d-thai-500-normal.woff2","./fonts/k2d-thai-700-normal.woff2","./fonts/k2d-latin-500-normal.woff2","./fonts/k2d-latin-700-normal.woff2","./fonts/chakra-petch-thai-700-normal.woff2","./fonts/chakra-petch-latin-700-normal.woff2","./media/chest-1.jpg","./media/chest-2.jpg","./media/scan-1.jpg","./media/scan-2.jpg","./media/film-1.jpg","./media/knee-1.jpg","./media/abdomen-1.jpg"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("nl3-sprint-pilot-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=="GET"||url.origin!==self.location.origin||!url.pathname.startsWith(new URL("./",self.location.href).pathname))return;
 // Keep a controlled session on one version of the app shell; new worker activates after old tabs close.
 if(req.mode==="navigate"){e.respondWith(caches.open(CACHE).then(c=>c.match("./index.html")).then(r=>r||fetch(req)));return;}
 if(!ASSETS.some(p=>new URL(p,self.location.href).href===url.href))return;
 e.respondWith(caches.open(CACHE).then(c=>c.match(req)).then(r=>r||fetch(req)));
});
