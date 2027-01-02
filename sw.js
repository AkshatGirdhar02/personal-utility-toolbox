const VERSION="3.1.4-stable-assets";
const PREFIX="toolbox-personal-utility-";
const CACHE=PREFIX+VERSION;
const LEGACY="toolbox-offline-public-0ece9c50cd4a";
const FILES=["store.js?v=3.1.4","store.css?v=3.1.4","notification-badge.png?v=3.1.4","icon-192.png?v=3.1.4","notification-badge.png","index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "pwa.js?v=3.1.4", "preferences.css?v=3.1.4", "preferences.js?v=3.1.4", "dashboard.css?v=3.1.4", "dashboard.js?v=3.1.4", "everyday.js?v=3.1.4", "experience.css?v=3.1.4", "experience.js?v=3.1.4", "personality.js?v=3.1.4", "workspace.js?v=3.1.4", "tvcast.js?v=3.1.4", "workflow.js?v=3.1.4","hub.js?v=3.1.4","learning.js?v=3.1.4","resume.js?v=3.1.4", "practice.js?v=3.1.4", "practice-fixtures.js?v=3.1.4","release-summary.json", "more-tools.js?v=3.1.4", "device-tools.js?v=3.1.4", "assets/pdfModuleData-0.txt", "assets/pdfWorkerData-0.txt", "assets/ocrCoreData-0.txt", "assets/ocrWorkerData-0.txt", "assets/ocrWasmData-0.txt", "assets/ocrLangData-0.txt", "assets/ocrLangData-1.txt", "assets/bgAsset-selfie_segmentation.binarypb-0.txt", "assets/bgAsset-selfie_segmentation.tflite-0.txt", "assets/bgAsset-selfie_segmentation_landscape.tflite-0.txt", "assets/bgAsset-selfie_segmentation_solution_simd_wasm_bin.data-0.txt", "assets/bgAsset-selfie_segmentation_solution_simd_wasm_bin.js-0.txt", "assets/bgAsset-selfie_segmentation_solution_simd_wasm_bin.wasm-0.txt", "assets/bgAsset-selfie_segmentation_solution_wasm_bin.js-0.txt", "assets/bgAsset-selfie_segmentation_solution_wasm_bin.wasm-0.txt", "assets/asset43-qpdfJS-0.txt", "assets/asset43-qpdfWASM-0.txt", "assets/asset43-whIndex-0.txt", "assets/asset43-whJS-0.txt", "assets/asset43-whWASM-0.txt", "assets/asset43-whModel-0.txt", "assets/asset43-whModel-1.txt", "assets/asset43-whModel-2.txt", "assets/asset43-whModel-3.txt", "assets/asset43-whModel-4.txt", "assets/asset43-whModel-5.txt", "assets/asset43-whModel-6.txt", "assets/asset43-whModel-7.txt", "assets/asset43-whModel-8.txt", "assets/asset43-whModel-9.txt", "assets/asset43-gifJS-0.txt", "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.js", "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.wasm", "https://cdn.jsdelivr.net/npm/libheif-js@1.23.7/libheif-wasm/libheif-bundle.mjs", "presentation.js?v=3.1.4"];
const REMOTE_HASHES={"https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.js": "b266ab5b952555881dd6310663986994a182acb2b7ff25cf10a25f7a37ac2b21", "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.wasm": "9f57947a5bd530d8f00c5b3f2cb2a3492faa7e5d823315342d6a8656d0a6b7b7", "https://cdn.jsdelivr.net/npm/libheif-js@1.23.7/libheif-wasm/libheif-bundle.mjs": "14edb3c35672a4d535e53ec0335863d83f206fe7ed32ce10fdd73c397ab5fec0"};
const ASSET_HASHES={"assets/pdfModuleData-0.txt": "e5d1ea915dfaf69c7761553f1662b7a1b1473b7b9f60f2b3ae7e89c49252fb03", "assets/pdfWorkerData-0.txt": "7524ac5807b57eb39e479be78593362868cb4c53477314db5d4f1e634e28c990", "assets/ocrCoreData-0.txt": "6a210325772a33bfcaf3969198d0a030c544dbe9d75c9f3776069f7d3a4da8a0", "assets/ocrWorkerData-0.txt": "8d0607ed900b7527f900598fb4290e4affd3579c9ecf2ee82ef72f411416be9e", "assets/ocrWasmData-0.txt": "a9ec8c53ce036b2cdc4fcea66df66394bbf33935735fabab837c5da694c0a657", "assets/ocrLangData-0.txt": "5a178782813ac09aec20066d8befd5b039af52e4e9d63c956728aac66f595a8c", "assets/ocrLangData-1.txt": "de29ea0468692804b387460e95e35571aa390a853de7147177a1398624a9b3cf", "assets/bgAsset-selfie_segmentation.binarypb-0.txt": "232deb79481bb40a5166ee1ed76db05abc0a559887afde4209b75826e0f4da67", "assets/bgAsset-selfie_segmentation.tflite-0.txt": "28f9b9797cfabcc4033ecaa6422998db66a71e2858b1118f428c0dd059c5b68a", "assets/bgAsset-selfie_segmentation_landscape.tflite-0.txt": "0835c8e23be91fe2d7addc2c08e7d5328697eccac948d45a40048668fd94a50e", "assets/bgAsset-selfie_segmentation_solution_simd_wasm_bin.data-0.txt": "79e9dcf3692157322ee8d63875b4ca79e79978af3f4c212963df781ebe531558", "assets/bgAsset-selfie_segmentation_solution_simd_wasm_bin.js-0.txt": "1dc9d21fd8a6ca07c74a54a319694da7d655d6543ea8506adfd1345b857bd294", "assets/bgAsset-selfie_segmentation_solution_simd_wasm_bin.wasm-0.txt": "f9e344cded17a3ce308586d6f30f1e446aed9d133603588264eb03176a711976", "assets/bgAsset-selfie_segmentation_solution_wasm_bin.js-0.txt": "d1686dfa193e6753d1475a78490d097fe88a10b8e089768d1f9494a92da9c682", "assets/bgAsset-selfie_segmentation_solution_wasm_bin.wasm-0.txt": "475d7ade258154553744950cd375166e20d452711e0f560f5599a4b99e8fc21e", "assets/asset43-qpdfJS-0.txt": "418d6a8127540cb2a36f60efa67b47fb58336379a6d012d0c5848e7a68fee0c6", "assets/asset43-qpdfWASM-0.txt": "7c675ba8e84fefd2355c092df25c2a7f3a647e60533b683f260629242a4ff28d", "assets/asset43-whIndex-0.txt": "f947ab7e6256e7dc6b558305a859fd81eb6139c264f9999b657561bca77836b1", "assets/asset43-whJS-0.txt": "59306d6e74b409766f0f1fd8991b6d522e0a4bcb8009e8967f6dae959ef7f9aa", "assets/asset43-whWASM-0.txt": "7cf4ff5516a4b803a18f59173a4fe85bc1f7193481fc902d098065c90d67ded3", "assets/asset43-whModel-0.txt": "a134356f341fbb9e3c82c1df2dfbaf4eec611866cc0eec8702bfa3570d825997", "assets/asset43-whModel-1.txt": "5b203b32ab19d1907b7f6b1858c03887d4770d07e08c54af76c19d89e30fcc77", "assets/asset43-whModel-2.txt": "15c73b60f177eeaa36e2d12ed5794a31c5960b46c87c06351d6b01c9581a266b", "assets/asset43-whModel-3.txt": "be9640f72fa614b1e78c84311825913a695ac8d8a1a6eac82a793118bf597239", "assets/asset43-whModel-4.txt": "fa24233acb6003ee1a9ace227cdecd26f3ac05264e7d2f5ec85050b4d4ddf63b", "assets/asset43-whModel-5.txt": "73864c585875563cee62d43f57480ef19cf531c43d76eaf2ee763d5705b946ab", "assets/asset43-whModel-6.txt": "0a850035906215c7107c2c0edebc5776202fff65ad9f1b71b4873688a81e128f", "assets/asset43-whModel-7.txt": "1edf619c0a19cf289d9f3c700d26e9c7ea79ddf202d846711233aed57e4a1273", "assets/asset43-whModel-8.txt": "12656239dd049493dcf60617585df0586095edddbdab77b140d0ddafdaff4fca", "assets/asset43-whModel-9.txt": "1e18e6df7460adc5a658bc2bec8d2c709b60e5dc7b81b47ebd4103a016fccbde", "assets/asset43-gifJS-0.txt": "6108c1bc901ce8d8b5deb2abaf540402388aff79ab92a34c26534b9afe22d495"};

const URLS=FILES.map(f=>new URL(f,self.registration.scope).href);
const HASHES={...Object.fromEntries(Object.entries(REMOTE_HASHES).map(([k,v])=>[new URL(k,self.registration.scope).href,v])),...Object.fromEntries(Object.entries(ASSET_HASHES).map(([k,v])=>[new URL(k,self.registration.scope).href,v]))};
// Immutable assets are stored once, keyed by both URL and verified content hash.
const IMMUTABLE="toolbox-verified-assets-v1";
const keyFor=url=>HASHES[url]?url+(url.includes("?")?"&":"?")+"toolbox-sha256="+HASHES[url]:url;
const shellURL=new URL("index.html",self.registration.scope).href;
const versionURL=new URL("release-version.txt",self.registration.scope).href;
const owned=k=>k===LEGACY||k.startsWith(PREFIX);
async function valid(response,url){if(!response?.ok)return false;if(!HASHES[url])return true;const b=await response.clone().arrayBuffer(),d=await crypto.subtle.digest("SHA-256",b),sum=Array.from(new Uint8Array(d),v=>v.toString(16).padStart(2,"0")).join("");return sum===HASHES[url]}
const delay=ms=>new Promise(r=>setTimeout(r,ms));
async function checkedResponse(url){
 const fallback=url.startsWith("https://cdn.jsdelivr.net/npm/")?"https://unpkg.com/"+url.slice("https://cdn.jsdelivr.net/npm/".length):null;
 const candidates=fallback?[url,fallback,url]:[url,url];
 let last;
 for(let i=0;i<candidates.length;i++){try{
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),120000);
  try{const r=await fetch(candidates[i],{cache:"reload",credentials:"omit",signal:controller.signal});if(!await valid(r,url))throw Error("Download or integrity check failed");return r}finally{clearTimeout(timeout)}
 }catch(e){last=e;if(i<candidates.length-1)await delay(750*(i+1))}}
 throw Error("Could not download "+new URL(url).pathname.split("/").pop()+": "+String(last));
}
async function broadcast(message){for(const client of await self.clients.matchAll({type:"window",includeUncontrolled:true}))client.postMessage({...message,version:VERSION})}
let fillJob=null;
const inflight=new Map();
async function find(url,shell,assets){return HASHES[url]?assets.match(keyFor(url)):shell.match(url)}
async function ensure(url,shell,assets,previous){
 const target=HASHES[url]?assets:shell,key=keyFor(url);
 if(await target.match(key))return;
 if(inflight.has(url))return inflight.get(url);
 const job=(async()=>{
  let r=null;
  if(HASHES[url])for(const k of previous){const hit=await (await caches.open(k)).match(url);if(await valid(hit,url)){r=hit;break}}
  await target.put(key,r||await checkedResponse(url));
 })();
 inflight.set(url,job);
 try{await job}finally{inflight.delete(url)}
}
async function fill(shell){
 if(fillJob)return fillJob;
 fillJob=(async()=>{
  const assets=await caches.open(IMMUTABLE),previous=(await caches.keys()).filter(k=>owned(k)&&k!==CACHE);
  const missing=[];let done=0;
  for(const url of URLS){if(await find(url,shell,assets))done++;else missing.push(url)}
  const updating=!!self.registration.active;
  await broadcast({type:"progress",done,total:URLS.length,updating});
  // Cache lightweight shell first, then at most three resources concurrently.
  let cursor=0,failures=[];
  async function worker(){while(cursor<missing.length){const url=missing[cursor++];try{
   await broadcast({type:"downloading",resource:new URL(url).pathname.split("/").pop(),done,total:URLS.length,updating});
   await ensure(url,shell,assets,previous);
   await broadcast({type:"progress",done:++done,total:URLS.length,updating});
  }catch(e){failures.push(e)}}}
  await Promise.all(Array.from({length:3},worker));if(failures.length)throw failures[0];
 })();
 try{await fillJob}finally{fillJob=null}
}
self.addEventListener("install",event=>event.waitUntil((async()=>{try{await fill(await caches.open(CACHE));if(self.registration.active)await broadcast({type:"update-ready"})}catch(e){await broadcast({type:"failed",message:String(e)});throw e}})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{await self.clients.claim();for(const k of await caches.keys())if(owned(k)&&k!==CACHE)await caches.delete(k);await broadcast({type:"ready"})})()));
self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET")return;
 const url=new URL(event.request.url),root=new URL("./",self.registration.scope),nav=event.request.mode==="navigate"&&url.origin===root.origin&&(url.pathname===root.pathname||url.pathname===new URL(shellURL).pathname);
 if(nav){event.respondWith((async()=>{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
  try{const fresh=await fetch(event.request,{cache:"no-store",signal:controller.signal});if(fresh.ok&&/text\/html/i.test(fresh.headers.get("Content-Type")||""))return fresh}catch{}finally{clearTimeout(timer)}
  const shell=await caches.open(CACHE),saved=await shell.match(shellURL);
  return saved||new Response("Toolbox is unavailable. Reconnect and try again.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
 })());return}
 if(url.origin===root.origin&&url.pathname===new URL("community-reviews.json",root).pathname){event.respondWith((async()=>{const c=await caches.open(CACHE),key=new URL("community-reviews.json",root).href;try{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);try{const r=await fetch(event.request,{cache:"no-store",signal:controller.signal});if(r.ok){const data=await r.clone().json();if(data.schema===1&&Array.isArray(data.reviews)){await c.put(key,r.clone());return r}}}finally{clearTimeout(timer)}}catch{}const saved=await c.match(key);if(saved){const headers=new Headers(saved.headers);headers.set("X-Toolbox-Review-Source","cached");return new Response(saved.body,{status:200,headers})}return new Response("Unavailable",{status:503})})());return}
 if(url.origin===root.origin&&url.pathname.startsWith(new URL("gallery/",root).pathname)){event.respondWith((async()=>{const c=await caches.open(CACHE);try{const r=await fetch(event.request);if(r.ok){await c.put(event.request,r.clone());return r}}catch{}return await c.match(event.request)||new Response("Unavailable",{status:503})})());return}
 if(url.href===versionURL||url.pathname===new URL("release-summary.json",self.registration.scope).pathname||!URLS.includes(url.href))return;
 event.respondWith((async()=>{
  const shell=await caches.open(CACHE),assets=await caches.open(IMMUTABLE),key=url.href;
  const hit=await find(key,shell,assets);if(hit)return hit;
  if(HASHES[key]){await ensure(key,shell,assets,[]);return find(key,shell,assets)}
  const r=await fetch(event.request);if(r.ok)await shell.put(key,r.clone());return r;
 })());
});
self.addEventListener("message",event=>{
 const type=event.data?.type;
 if(type==="activate-update"){event.waitUntil(self.skipWaiting());return}
 if(type==="repair"){event.waitUntil((async()=>{try{await fill(await caches.open(CACHE));await broadcast({type:"ready"})}catch(e){await broadcast({type:"failed",message:String(e)})}})());return}
 if(type==="status")event.waitUntil((async()=>{const shell=await caches.open(CACHE),assets=await caches.open(IMMUTABLE);let done=0;for(const u of URLS)if(await find(u,shell,assets))done++;event.source?.postMessage({type:done===URLS.length?"ready":"missing",done,total:URLS.length,version:VERSION})})());
});

self.addEventListener("notificationclick",event=>{event.notification.close();const route=["activity","learning"].includes(event.notification.data?.route)?event.notification.data.route:"updates";event.waitUntil((async()=>{const url=new URL("./#"+route,self.registration.scope).href;const clients=await self.clients.matchAll({type:"window",includeUncontrolled:true});for(const c of clients){if(c.url.startsWith(self.registration.scope)){await c.focus();c.postMessage({type:"toolbox-notification-route",route});return}}await self.clients.openWindow(url)})())});
