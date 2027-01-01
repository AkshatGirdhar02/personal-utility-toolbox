(()=>{"use strict";
const get=id=>document.getElementById(id), root=document.documentElement, media=matchMedia("(prefers-color-scheme: dark)"), valid=["system","light","dark"];
let preference="system";try{const saved=localStorage.getItem("toolbox-theme");if(valid.includes(saved))preference=saved}catch{}
function applyTheme(){
 const dark=preference==="dark"||(preference==="system"&&media.matches);
 root.dataset.theme=dark?"dark":"light";
 document.querySelector('meta[name="theme-color"]').content=dark?"#101d26":"#146c5a";
 get("themeQuick").textContent=dark?"☀":"☾";
 get("themeQuick").setAttribute("aria-label",dark?"Switch to light mode":"Switch to night mode");
 get("themeQuick").title=get("themeQuick").getAttribute("aria-label");
 document.querySelectorAll("[data-theme-choice]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.themeChoice===preference)));
 get("themeDescription").textContent=preference==="system"?"Following your device setting.":(preference==="dark"?"Night":"Light")+" mode selected. Your preference is saved on this device when storage is available.";
}
function choose(value){if(!valid.includes(value))return;preference=value;try{localStorage.setItem("toolbox-theme",value)}catch{}applyTheme()}
document.querySelectorAll("[data-theme-choice]").forEach(b=>b.addEventListener("click",()=>choose(b.dataset.themeChoice)));
get("themeQuick").addEventListener("click",()=>choose(root.dataset.theme==="dark"?"light":"dark"));
if(media.addEventListener)media.addEventListener("change",applyTheme);else media.addListener(applyTheme);applyTheme();
get("aboutReport").onclick=()=>document.querySelector('nav button[data-section="report"]').click();
// Feedback is opt-in. Form fields and submission payloads are never retained by Toolbox.
const FORM_ID="GeLalz",APP_VERSION="1.9.0",configured=/^[A-Za-z0-9]{4,20}$/.test(FORM_ID);
let previousTool="General / app issue",loadedTool="",state="idle",timer=0,frameLoaded=false;
const open=get("reportOpen"),external=get("reportExternal"),frame=get("reportFrame"),connection=get("reportConnection"),wrap=get("reportFrameWrap"),loading=get("reportLoading"),retry=get("reportRetry"),reveal=get("reportReveal"),fresh=get("reportNew"),success=get("reportSuccess");
function reportURL(embed){const u=new URL("https://tally.so/"+(embed?"embed/":"r/")+FORM_ID);u.searchParams.set("tool",previousTool);u.searchParams.set("version",APP_VERSION);if(embed){u.searchParams.set("hideTitle","1");u.searchParams.set("alignLeft","1");u.searchParams.set("dynamicHeight","1")}return u.href}
function render(){const online=navigator.onLine,same=loadedTool===previousTool,phase=same?state:"idle";get("reportToolLabel").textContent=previousTool;connection.textContent=online?"● Online · ready to report":"Offline · reconnect to send a report";connection.classList.toggle("error",!online);open.disabled=!configured||!online||["loading","slow","ready","sent"].includes(phase);open.hidden=["ready","sent","loading","slow"].includes(phase);external.hidden=!online||!configured;external.href=reportURL(false);fresh.hidden=!online||!same||!["ready","sent"].includes(state);loading.hidden=!same||!["loading","slow"].includes(state)||!online;wrap.hidden=!same||state==="idle"||!online;wrap.classList.toggle("waiting-frame",["loading","slow"].includes(phase));wrap.setAttribute("aria-hidden",String(["loading","slow"].includes(phase)));frame.tabIndex=["loading","slow"].includes(phase)?-1:0;success.hidden=!same||state!=="sent";retry.hidden=phase!=="slow";reveal.hidden=phase!=="slow"||!frameLoaded;get("reportLoadingTitle").textContent=phase==="slow"?"Taking longer than expected":"Loading report form…";get("reportLoadingMessage").textContent=phase==="slow"?"Your connection or Tally may be slow. Wait, retry, or open the form in your browser.":"Connecting to Tally. Please wait; no need to refresh.";if(!online&&same&&state!=="idle")connection.textContent+=". Your form is kept open for when you reconnect."}
function begin(){if(!navigator.onLine){render();return}clearTimeout(timer);state="loading";loadedTool=previousTool;frameLoaded=false;frame.style.height="900px";frame.src=reportURL(true);render();timer=setTimeout(()=>{if(state==="loading"){state="slow";render()}},12000)}
function loaded(){if(state!=="loading"&&state!=="slow")return;clearTimeout(timer);state="ready";render()}
frame.addEventListener("load",()=>{if(!frame.getAttribute("src"))return;frameLoaded=true;render()});
window.addEventListener("message",e=>{if(e.origin!=="https://tally.so"||e.source!==frame.contentWindow)return;let m;try{m=typeof e.data==="string"?JSON.parse(e.data):e.data}catch{return}if(!m||typeof m!=="object"||m.payload?.formId!==FORM_ID)return;if(m.event==="Tally.FormLoaded"||m.event==="Tally.FormPageView")loaded();if(m.event==="Tally.FormSubmitted"){clearTimeout(timer);state="sent";render();success.scrollIntoView({block:"nearest"})}if(m.event==="Tally.Resize"&&Number.isFinite(m.payload?.height)){frame.style.height=Math.min(4000,Math.max(220,m.payload.height))+"px"}});
document.querySelectorAll('nav button[data-section]').forEach(b=>b.addEventListener("click",()=>{const id=b.dataset.section;if(id==="home"||id==="settings"||id==="installguide")previousTool="General / app issue";else if(id!=="report")previousTool=b.lastChild.textContent.trim();if(id==="report")render()}));
if(configured){get("reportSetup").hidden=true;get("reportProvider").hidden=false;get("reportProvider").textContent="Hosted by Tally. The selected tool and version are included with your report. Your regular utility files are not shared.";external.addEventListener("click",e=>{if(!navigator.onLine){e.preventDefault();render()}});open.onclick=()=>{if(loadedTool&&loadedTool!==previousTool&&state!=="sent"&&!confirm("Start a report for "+previousTool+"? Unsent details in the previous report will be lost."))return;begin()}}
retry.onclick=()=>{if(frameLoaded&&!confirm("Reload the report form? Unsaved details may be lost."))return;begin()};reveal.onclick=loaded;fresh.onclick=()=>{if(state!=="sent"&&!confirm("Start a fresh report? Unsaved details will be lost."))return;begin()};
window.addEventListener("online",()=>{render();if(loadedTool===previousTool&&state==="loading"&&!timer)begin()});window.addEventListener("offline",render);render();
})();
