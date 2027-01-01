
(()=>{"use strict";
const status=document.getElementById("pwaStatus"),progress=document.getElementById("pwaProgress"),retry=document.getElementById("pwaRetry"),install=document.getElementById("pwaInstall"),check=document.getElementById("pwaCheck"),apply=document.getElementById("pwaApply"),banner=document.getElementById("toolboxUpdateBanner"),updateStatus=document.getElementById("pwaUpdateStatus");
let promptEvent=null,registration=null,applying=false,watched=new WeakSet(),controlled=!!navigator.serviceWorker?.controller;
function failed(message){status.textContent=message;retry.hidden=false}
function ready(){status.textContent="Offline ready — all application resources are cached. You can now disconnect.";progress.value=100;retry.hidden=true}
function offer(){apply.hidden=false;banner.hidden=false;updateStatus.textContent="New version ready. Save your current work, then apply the update."}
function watch(worker){if(!worker||watched.has(worker))return;watched.add(worker);worker.addEventListener("statechange",()=>{if(worker.state==="installed"&&navigator.serviceWorker.controller)offer();if(worker.state==="redundant"&&registration?.installing!==worker)updateStatus.textContent="Update download was interrupted. You can check again later."})}
function applyUpdate(){if(!confirm("Save or download any work in progress before updating. Reload Toolbox now?"))return;if(!registration?.waiting){location.reload();return}applying=true;registration.waiting.postMessage({type:"activate-update"})}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptEvent=e;install.hidden=false});
install.onclick=async()=>{if(promptEvent){await promptEvent.prompt();promptEvent=null;install.hidden=true}};
window.addEventListener("appinstalled",()=>install.hidden=true);
document.getElementById("toolboxUpdateLater").onclick=()=>banner.hidden=true;
document.getElementById("toolboxUpdateNow").onclick=apply.onclick=applyUpdate;
navigator.serviceWorker?.addEventListener("controllerchange",()=>{if(applying){location.reload();return}if(controlled){offer();updateStatus.textContent="A newer version is active. Save work and reopen to see the changes."}else controlled=true});
navigator.serviceWorker?.addEventListener("message",e=>{const d=e.data;if(d.type==="ready"){ready()}else if(d.type==="progress"){if(d.updating&&controlled)updateStatus.textContent="Downloading update: "+d.done+" of "+d.total+" resources.";else{progress.value=Math.round(d.done/d.total*100);status.textContent="Preparing offline tools: "+d.done+" of "+d.total+" resources cached. Keep the app open."}}else if(d.type==="update-ready"){if(registration?.waiting)offer()}else if(d.type==="missing"){progress.value=Math.round(d.done/d.total*100);failed("Some offline resources are missing. Reconnect and retry offline setup.")}else if(d.type==="failed"){if(controlled)updateStatus.textContent="A download failed. Retry when connected.";else failed("Download interrupted. Reconnect and retry offline setup.")}});
async function setup(repair=false){
 retry.hidden=true;if(!("serviceWorker" in navigator)){failed("Offline installation needs HTTPS in a supported browser.");return}
 status.textContent="Checking offline resources. First setup may download around 95 MB.";
 try{registration=await navigator.serviceWorker.register("./sw.js");registration.addEventListener("updatefound",()=>watch(registration.installing));watch(registration.installing);if(registration.waiting)offer();if(registration.active)registration.active.postMessage({type:repair?"repair":"status"});else navigator.serviceWorker.ready.then(reg=>reg.active?.postMessage({type:"status"}));registration.update().catch(()=>{})}catch(e){failed("Offline setup could not start. Reconnect and retry.")}
}
async function checkUpdate(){if(!registration||!navigator.onLine){updateStatus.textContent="Connect to the internet to check for updates.";return}check.disabled=true;updateStatus.textContent="Checking for updates…";try{await registration.update();watch(registration.installing);if(registration.waiting)offer();else if(registration.installing)updateStatus.textContent="Downloading update…";else updateStatus.textContent="You have the latest available version."}catch{updateStatus.textContent="Could not check for updates. Try again later."}finally{check.disabled=false}}
check.onclick=checkUpdate;retry.onclick=()=>setup(true);window.addEventListener("online",()=>registration?.update().catch(()=>{}));document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&navigator.onLine)registration?.update().catch(()=>{})});setup();
})();
