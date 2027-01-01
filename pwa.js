
(()=>{"use strict";
const status=document.getElementById("pwaStatus"),progress=document.getElementById("pwaProgress"),retry=document.getElementById("pwaRetry"),install=document.getElementById("pwaInstall");
let promptEvent=null;
function failed(message){status.textContent=message;retry.hidden=false;}
function ready(){status.textContent="Offline ready — all application resources are cached. You can now disconnect.";progress.value=100;retry.hidden=true;}
window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();promptEvent=event;install.hidden=false});
install.addEventListener("click",async()=>{if(!promptEvent)return;await promptEvent.prompt();promptEvent=null;install.hidden=true});
window.addEventListener("appinstalled",()=>{install.hidden=true;});
async function setup(repair=false){
  retry.hidden=true;
  if(!("serviceWorker" in navigator)){failed("Offline installation needs HTTPS in a supported browser. Open this link in Safari or Chrome.");return;}
  status.textContent="Downloading offline resources (about 95 MB before network compression). Keep the app open and connected.";
  try{const registration=await navigator.serviceWorker.register("./sw.js");await registration.update().catch(()=>{});
    const active=registration.active;
    if(active)active.postMessage({type:repair?"repair":"status"});
    else navigator.serviceWorker.ready.then(reg=>reg.active?.postMessage({type:"status"}));
  }catch(error){failed("Offline setup could not start. Check your connection or use Safari/Chrome, then retry.");}
}
navigator.serviceWorker?.addEventListener("message",event=>{const data=event.data;if(data.type==="ready")ready();else if(data.type==="progress"){progress.value=Math.round(data.done/data.total*100);status.textContent="Preparing offline tools: "+data.done+" of "+data.total+" resources cached. Keep the app open.";}else if(data.type==="missing"){progress.value=Math.round(data.done/data.total*100);failed("Some offline resources are missing. Reconnect and retry offline setup.");}else if(data.type==="failed")failed("Download interrupted. Reconnect and retry offline setup.");});
retry.onclick=()=>setup(true);setup();
})();
