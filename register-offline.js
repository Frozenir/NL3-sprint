// If a file did not arrive, say so instead of loading forever.
window.addEventListener?.("load",()=>{const t=document.getElementById("bootText");if(t)t.textContent="NL3 Sprint did not load. Check your connection and reload the page.";});
// Ask the browser not to clear saved progress when space runs low. Chrome and Safari decide without a prompt.
if(typeof state!=="undefined"&&state.simHistory?.length&&!/firefox/i.test(navigator.userAgent))navigator.storage?.persist?.().catch(()=>{});
if(location.protocol==="https:"||location.hostname==="localhost"||location.hostname==="127.0.0.1"){
 if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});
}
