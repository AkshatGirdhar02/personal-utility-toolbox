
(()=>{"use strict";
const status=document.getElementById("pwaStatus"),progress=document.getElementById("pwaProgress"),retry=document.getElementById("pwaRetry"),install=document.getElementById("pwaInstall"),check=document.getElementById("pwaCheck"),apply=document.getElementById("pwaApply"),banner=document.getElementById("toolboxUpdateBanner"),updateStatus=document.getElementById("pwaUpdateStatus");
const APP_VERSION="3.1.4";
let lastCheck=0,checking=false;
let promptEvent=window.toolboxEarlyInstallPrompt||null,registration=null,applying=false,watched=new WeakSet(),controlled=!!navigator.serviceWorker?.controller;
function failed(message){status.textContent=message;retry.hidden=false}
function ready(version){if(version&&!version.startsWith(APP_VERSION+"-")){status.textContent="An earlier offline copy is available. Preparing the current version in the background.";progress.value=100;retry.hidden=true;return}status.textContent="Offline ready — all application resources are cached. You can now disconnect.";progress.value=100;retry.hidden=true}
function offer(){if(!inApp()){apply.hidden=true;banner.hidden=true;updateStatus.textContent="The website loads the latest available version on your next online visit. Your current work stays open.";return}apply.hidden=false;banner.hidden=false;updateStatus.textContent="New version ready. Save your current work, then apply the update."}
function watch(worker){if(!worker||watched.has(worker))return;watched.add(worker);worker.addEventListener("statechange",()=>{if(worker.state==="installed"&&navigator.serviceWorker.controller)offer();if(worker.state==="redundant"&&registration?.installing!==worker)updateStatus.textContent="Update download was interrupted. You can check again later."})}
function applyUpdate(){if(!confirm("Save or download any work in progress before updating. Reload Toolbox now?"))return;if(!registration?.waiting){location.reload();return}applying=true;registration.waiting.postMessage({type:"activate-update"})}
// Installation is independent of offline resource preparation. Native prompts are optional.
const $=id=>document.getElementById(id),installHero=$("installHero"),installSettings=$("installSettings"),guide=$("pwaInstallGuide"),installState=$("pwaInstallState"),closeGuide=$("pwaInstallClose");
const standaloneMode=matchMedia("(display-mode: standalone)"),minimalMode=matchMedia("(display-mode: minimal-ui)"),overlayMode=matchMedia("(display-mode: window-controls-overlay)");
const ua=navigator.userAgent||"",isIOS=/iPad|iPhone|iPod/i.test(ua)||(/Macintosh|MacIntel/i.test(ua+" "+navigator.platform)&&navigator.maxTouchPoints>1),isAndroid=/Android/i.test(ua);
const installKey="toolbox-install-observed-v1";let observed=false,relatedInstalled=false,relatedPending=false;try{observed=localStorage.getItem(installKey)==="1"}catch{};let confirmedInstalled=false,promptInFlight=false,accepted=false,hideInstall=false;try{hideInstall=localStorage.getItem("toolbox-install-dismissed")==="1"}catch{}
const inApp=()=>navigator.standalone===true||standaloneMode.matches||minimalMode.matches||overlayMode.matches;
function rememberInstall(){observed=true;try{localStorage.setItem(installKey,"1")}catch{}}
function dismissGuide(){guide.hidden=true;install.setAttribute("aria-expanded","false")}
function syncInstall(){
 if(inApp()||confirmedInstalled)rememberInstall();const installed=inApp()||confirmedInstalled||relatedInstalled||observed;$("guideInstallNow").hidden=installed||hideInstall;$("guideInstallNow").disabled=promptInFlight||relatedPending;$("guideRestorePrompts").hidden=inApp()||confirmedInstalled||relatedInstalled||(!observed&&!hideInstall);
 [install,installHero,installSettings].forEach(b=>{if(b){b.hidden=installed||hideInstall;b.disabled=promptInFlight||relatedPending}});$("pwaHideInstall").hidden=installed||hideInstall;
 if(hideInstall&&!installed){dismissGuide();installState.textContent="Install prompts hidden on this browser. Open Toolbox from your Home Screen. You can show installation help in Settings.";return}
 if(installed){dismissGuide();installState.textContent=inApp()?"✓ Toolbox is running as an installed app.":(confirmedInstalled||relatedInstalled)?"✓ Toolbox was installed. Open it from your home screen or launcher.":"Toolbox was previously opened or installed in this browser. Check your existing icon before installing again. If removed, restore installation prompts in the guide.";return;}
 installState.textContent=accepted?"Installation was accepted. Look for Toolbox on your home screen or launcher.":isIOS?"Safari browser mode. If Toolbox is already on your Home Screen, open its icon instead. Tap Install app for the steps.":promptEvent?"Ready to install. Tap Install app to open your browser's installation prompt.":"Tap Install app for the installation steps on this device.";
}
function steps(title,subtitle,items,tip){
 $("pwaInstallTitle").textContent=title;$("pwaInstallSubtitle").textContent=subtitle;$("pwaInstallSteps").replaceChildren(...items.map(str=>{const li=document.createElement("li");li.textContent=str;return li}));$("pwaInstallTip").textContent=tip;guide.hidden=false;install.setAttribute("aria-expanded","true");
}
function showInstallGuide(){
 if(isIOS)steps("Install on iPhone or iPad","Safari installation guide",["Open Toolbox in Safari (not inside another app's browser).","Tap Share (the square with an upward arrow). If hidden, open the Page Menu or More menu, then Share.","Scroll down and tap Add to Home Screen. If available, turn on Open as Web App.","Tap Add. Open the new Toolbox icon from your Home Screen."],"If you see Safari's address bar when opening the Home Screen icon, it may be a shortcut. Re-add it with Open as Web App enabled (where offered). If Add to Home Screen is missing, use Edit Actions.");
 else if(isAndroid)steps("Install on Android","Chrome installation guide",["Open this Toolbox link in Chrome.","Tap the three-dot menu beside the address bar.","Choose Install app, Install and create shortcut, or Add to Home screen. Select Install if offered.","Confirm, then launch Toolbox from your home screen or app drawer."],"If the app is already installed, use its existing icon. If only a shortcut is offered, Chrome may not yet have made a native installation available.");
 else steps("Install Toolbox on this device","Browser installation guide",["Open Toolbox in Chrome or Edge, or Safari on your Apple device.","Look for an install icon in the address bar or an Install app / Apps option in the browser menu.","Confirm the installation or add the website to your home screen if that is the available option."],"If you are using a private window or an in-app browser, open the link in your regular browser. Some browsers only support shortcuts.");
 guide.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"nearest"});
}
function routeInstall(){if($("updates").hidden){document.querySelector('nav button[data-section="updates"]').click();}$("pwaSetup").scrollIntoView({behavior:"smooth",block:"start"});requestInstall()}
async function requestInstall(){
 if(inApp()||confirmedInstalled||relatedInstalled||observed||hideInstall||promptInFlight||relatedPending){syncInstall();return;}
 const nativePrompt=promptEvent;
 if(!nativePrompt){showInstallGuide();return;}
 if(!confirm("Before installing: check your Home Screen or app drawer for Toolbox. If it is already there, cancel and open that icon. Install a new copy only if it is not already installed."))return;
 promptEvent=null;window.toolboxEarlyInstallPrompt=null;promptInFlight=true;dismissGuide();syncInstall();
 try{const result=await nativePrompt.prompt();const choice=result?.outcome?result:await nativePrompt.userChoice;if(choice?.outcome==="accepted"){accepted=true;rememberInstall();syncInstall()}else showInstallGuide()}
 catch{showInstallGuide()}finally{promptInFlight=false;syncInstall()}
}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();if(!inApp()&&!confirmedInstalled&&!relatedInstalled){promptEvent=e;accepted=false;syncInstall()}});
window.addEventListener("appinstalled",()=>{confirmedInstalled=true;promptEvent=null;window.toolboxEarlyInstallPrompt=null;syncInstall()});
for(const media of [standaloneMode,minimalMode,overlayMode]){if(media.addEventListener)media.addEventListener("change",syncInstall);else media.addListener?.(syncInstall)}
install.onclick=requestInstall;installHero.onclick=routeInstall;installSettings.onclick=routeInstall;closeGuide.onclick=()=>{dismissGuide();install.focus({preventScroll:true})};$("pwaHideInstall").onclick=()=>{hideInstall=true;try{localStorage.setItem("toolbox-install-dismissed","1")}catch{}syncInstall()};function navigateHome(){document.querySelector('nav button[data-section="home"]').click()}
function openFullGuide(){document.querySelector('nav button[data-section="installguide"]').click();refreshGuideStatus()}
for(const id of ["installHelp","homeInstallGuide","setupInstallGuide"])$(id).onclick=openFullGuide;
$("guideInstallNow").onclick=routeInstall;
$("guideRestorePrompts").onclick=()=>{if(inApp()||confirmedInstalled||relatedInstalled)return;hideInstall=false;observed=false;accepted=false;try{localStorage.removeItem(installKey);localStorage.removeItem("toolbox-install-dismissed")}catch{}syncInstall();refreshGuideStatus()};
$("guideAndroidJump").onclick=()=>$("guideAndroid").scrollIntoView({block:"start",behavior:"smooth"});
$("guideIOSJump").onclick=()=>$("guideIOS").scrollIntoView({block:"start",behavior:"smooth"});
$("guideOffline").onclick=()=>{document.querySelector('nav button[data-section="updates"]').click()};
$("guideCopyLink").onclick=async()=>{const url=new URL("./",location.href).href;try{await navigator.clipboard.writeText(url);$("guideCopyStatus").textContent="Website link copied."}catch{$("guideCopyStatus").textContent=url}};
window.addEventListener("storage",e=>{if(e.key===installKey){observed=e.newValue==="1";syncInstall();refreshGuideStatus()}});
function refreshGuideStatus(){$("guideCurrentStatus").textContent=(inApp()?"Running as an installed app. ":(confirmedInstalled||relatedInstalled)?"Installation confirmed. Launch the home-screen icon. ":observed?"Previously installed or launched here. Check your existing icon. ":"Running in browser mode. ")+status.textContent}
// Positive same-scope browser detection works even when browser storage has no prior marker.
async function detectRelatedInstall(){
 if(inApp()||typeof navigator.getInstalledRelatedApps!=="function"||relatedPending)return;
 relatedPending=true;syncInstall();
 try{
  const apps=await Promise.race([navigator.getInstalledRelatedApps(),new Promise(resolve=>setTimeout(()=>resolve(null),2000))]);
  const manifestURL="https://akshatgirdhar02.github.io/personal-utility-toolbox/manifest.webmanifest",appID=new URL("./",manifestURL).href;
  if(Array.isArray(apps)){
   relatedInstalled=apps.some(a=>a?.platform==="webapp"&&(a.url===manifestURL||a.id===appID));
   if(relatedInstalled){rememberInstall();dismissGuide();}
  }
 }catch{/* Unsupported, policy blocked or unavailable. Do not infer absence. */}
 finally{relatedPending=false;syncInstall();refreshGuideStatus()}
}
window.addEventListener("pageshow",detectRelatedInstall);window.addEventListener("focus",detectRelatedInstall);detectRelatedInstall();
new MutationObserver(refreshGuideStatus).observe(status,{childList:true,subtree:true,characterData:true});syncInstall();refreshGuideStatus();
document.getElementById("toolboxUpdateLater").onclick=()=>banner.hidden=true;
document.getElementById("toolboxUpdateNow").onclick=apply.onclick=applyUpdate;
navigator.serviceWorker?.addEventListener("controllerchange",()=>{if(applying){location.reload();return}if(controlled){offer();if(inApp())updateStatus.textContent="A newer version is active. Save work and reopen to see the changes."}else controlled=true});
navigator.serviceWorker?.addEventListener("message",e=>{const d=e.data;if(d.type==="ready"){ready(d.version)}else if(d.type==="downloading"){const resource=d.resource==="ffmpeg-core.wasm"?"media converter engine (about 31 MB)":d.resource==="libheif-bundle.mjs"?"HEIC converter engine":d.resource==="ffmpeg-core.js"?"media converter loader":"application resources";const msg="Downloading "+resource+" · "+d.done+" of "+d.total+" resources cached. Please keep the app open.";if(d.updating&&controlled)updateStatus.textContent=msg;else status.textContent=msg}else if(d.type==="progress"){if(d.updating&&controlled)updateStatus.textContent="Downloading update: "+d.done+" of "+d.total+" resources.";else{progress.value=Math.round(d.done/d.total*100);status.textContent="Preparing offline tools: "+d.done+" of "+d.total+" resources cached. Keep the app open."}}else if(d.type==="update-ready"){if(registration?.waiting)offer()}else if(d.type==="missing"){progress.value=Math.round(d.done/d.total*100);failed("Some offline resources are missing. Reconnect and retry offline setup.")}else if(d.type==="failed"){const m=String(d.message||"").match(/Could not download ([^:]+):/),label=m?m[1].slice(0,90):"an application resource";if(controlled)updateStatus.textContent="Could not download "+label+". Your current version is still usable; check again later.";else failed("Could not download "+label+". Retry to continue from the resources already cached.")}});
async function setup(repair=false){
 retry.hidden=true;if(!("serviceWorker" in navigator)){failed("Offline installation needs HTTPS in a supported browser.");return}
 if(!status.textContent.startsWith("Offline ready"))status.textContent="Checking offline resources. First setup may download around 95 MB.";
 try{registration=await navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"});registration.addEventListener("updatefound",()=>watch(registration.installing));watch(registration.installing);if(registration.waiting)offer();if(registration.active)registration.active.postMessage({type:repair?"repair":"status"});else navigator.serviceWorker.ready.then(reg=>reg.active?.postMessage({type:"status"}));}catch(e){failed("Offline setup could not start. Reconnect and retry.")}
}
async function checkUpdate(manual=true){
 if(!registration||!navigator.onLine){if(manual)updateStatus.textContent="Connect to the internet to check for updates.";return}
 if(registration.waiting){offer();return}
 if(registration.installing){watch(registration.installing);if(manual)updateStatus.textContent="Offline resources are being prepared. You can keep using Toolbox.";return}
 if(checking||(!manual&&Date.now()-lastCheck<15*60*1000))return;
 checking=true;lastCheck=Date.now();check.disabled=true;check.classList.add("is-working");check.setAttribute("aria-busy","true");
 if(manual)updateStatus.textContent="Checking for updates…";
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),8000);
 try{
  const r=await fetch(new URL("release-version.txt",location.href),{cache:"no-store",signal:ctl.signal});
  if(!r.ok)throw Error("Version check failed");
  const latest=(await r.text()).trim();if(!/^\d+\.\d+\.\d+$/.test(latest))throw Error("Invalid version");
  if(latest===APP_VERSION){if(manual)updateStatus.textContent="You have the latest available version ("+APP_VERSION+").";return}
  updateStatus.textContent=inApp()?"Version "+latest+" is available. Preparing changed app files…":"Version "+latest+" is available on your next online visit. Preparing the offline copy in the background.";if(inApp())window.toolboxVersionAlert?.(latest);
  await registration.update();watch(registration.installing);
  if(registration.waiting)offer();else if(registration.installing)updateStatus.textContent=inApp()?"Preparing update… You can keep using Toolbox.":"Preparing the new offline copy. Your current work stays open.";else updateStatus.textContent=inApp()?"The new version is not ready on this server yet. Try again shortly.":"Reopen the website online to load the latest available release.";
 }catch{if(manual)updateStatus.textContent="Could not confirm the latest version. Your current app is still usable. Try again later."}
 finally{clearTimeout(timer);checking=false;check.disabled=false;check.classList.remove("is-working");check.removeAttribute("aria-busy")}
}
check.onclick=()=>checkUpdate(true);retry.onclick=()=>setup(true);
window.addEventListener("online",()=>checkUpdate(false));document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&navigator.onLine)checkUpdate(false)});setup().then(()=>{if(navigator.onLine)checkUpdate(false)});
})();
