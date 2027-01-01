const CACHE="toolbox-offline-public-0ece9c50cd4a";
const FILES=["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "pwa.js", "assets/pdfModuleData-0.txt", "assets/pdfWorkerData-0.txt", "assets/ocrCoreData-0.txt", "assets/ocrWorkerData-0.txt", "assets/ocrWasmData-0.txt", "assets/ocrLangData-0.txt", "assets/ocrLangData-1.txt", "assets/bgAsset-selfie_segmentation.binarypb-0.txt", "assets/bgAsset-selfie_segmentation.tflite-0.txt", "assets/bgAsset-selfie_segmentation_landscape.tflite-0.txt", "assets/bgAsset-selfie_segmentation_solution_simd_wasm_bin.data-0.txt", "assets/bgAsset-selfie_segmentation_solution_simd_wasm_bin.js-0.txt", "assets/bgAsset-selfie_segmentation_solution_simd_wasm_bin.wasm-0.txt", "assets/bgAsset-selfie_segmentation_solution_wasm_bin.js-0.txt", "assets/bgAsset-selfie_segmentation_solution_wasm_bin.wasm-0.txt", "assets/asset43-qpdfJS-0.txt", "assets/asset43-qpdfWASM-0.txt", "assets/asset43-whIndex-0.txt", "assets/asset43-whJS-0.txt", "assets/asset43-whWASM-0.txt", "assets/asset43-whModel-0.txt", "assets/asset43-whModel-1.txt", "assets/asset43-whModel-2.txt", "assets/asset43-whModel-3.txt", "assets/asset43-whModel-4.txt", "assets/asset43-whModel-5.txt", "assets/asset43-whModel-6.txt", "assets/asset43-whModel-7.txt", "assets/asset43-whModel-8.txt", "assets/asset43-whModel-9.txt", "assets/asset43-gifJS-0.txt", "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.js", "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.wasm", "https://cdn.jsdelivr.net/npm/libheif-js@1.23.7/libheif-wasm/libheif-bundle.mjs"];
const REMOTE_HASHES={"https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.js": "b266ab5b952555881dd6310663986994a182acb2b7ff25cf10a25f7a37ac2b21", "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.wasm": "9f57947a5bd530d8f00c5b3f2cb2a3492faa7e5d823315342d6a8656d0a6b7b7", "https://cdn.jsdelivr.net/npm/libheif-js@1.23.7/libheif-wasm/libheif-bundle.mjs": "14edb3c35672a4d535e53ec0335863d83f206fe7ed32ce10fdd73c397ab5fec0"};

const URLS=FILES.map(f=>new URL(f,self.registration.scope).href);
async function checkedResponse(url){
 const response=await fetch(url,{cache:"reload",credentials:"omit"});
 if(!response.ok)throw Error("Download failed: "+url);
 if(REMOTE_HASHES[url]){
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",await response.clone().arrayBuffer())),b=>b.toString(16).padStart(2,"0")).join("");
 if(digest!==REMOTE_HASHES[url])throw Error("Engine integrity check failed: "+url);
 }
 return response;
}
async function broadcast(message){for(const client of await self.clients.matchAll({type:"window",includeUncontrolled:true}))client.postMessage(message)}
self.addEventListener("install",event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  try{
    let done=0;
    for(const url of URLS){
      if(!await cache.match(url)){const response=await checkedResponse(url);await cache.put(url,response);}
      await broadcast({type:"progress",done:++done,total:URLS.length});
    }
    await self.skipWaiting();
  }catch(error){await caches.delete(CACHE);await broadcast({type:"failed",message:String(error)});throw error;}
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith("toolbox-offline-")&&key!==CACHE)await caches.delete(key);
  await self.clients.claim();await broadcast({type:"ready"});
})()));
self.addEventListener("fetch",event=>{
  if(event.request.method!=="GET")return;
  const url=new URL(event.request.url);
  const isAppNav=event.request.mode==="navigate"&&url.href.startsWith(self.registration.scope);
  if(!isAppNav&&!URLS.includes(url.href))return;
  event.respondWith((async()=>{const cache=await caches.open(CACHE);
    const key=isAppNav&&!URLS.includes(url.href)?new URL("./",self.registration.scope).href:url.href;
    const hit=await cache.match(key);if(hit)return hit;
    const response=REMOTE_HASHES[key]?await checkedResponse(key):await fetch(event.request);if(response.ok&&URLS.includes(key))await cache.put(key,response.clone());return response;
  })());
});
self.addEventListener("message",event=>{
  if(event.data?.type==="repair"){event.waitUntil((async()=>{const cache=await caches.open(CACHE);let done=0;try{for(const url of URLS){if(!await cache.match(url)){const response=await checkedResponse(url);await cache.put(url,response);}await broadcast({type:"progress",done:++done,total:URLS.length});}await broadcast({type:"ready"});}catch(e){await broadcast({type:"failed"});}})());return;}
  if(event.data?.type!=="status")return;
  event.waitUntil((async()=>{const cache=await caches.open(CACHE);let done=0;for(const url of URLS)if(await cache.match(url))done++;
    event.source?.postMessage({type:done===URLS.length?"ready":"missing",done,total:URLS.length});
  })());
});
