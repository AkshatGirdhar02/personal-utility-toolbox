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
// Public Tally form ID only. Never add an email address, secret or credentials here.
// The developer must publish and configure their form before enabling reporting.
const FORM_ID="";
const configured=/^[A-Za-z0-9]{4,20}$/.test(FORM_ID);
let previousTool="General",loaded=false;
const reportOpen=get("reportOpen"), reportExternal=get("reportExternal"), reportFrame=get("reportFrame"), reportConnection=get("reportConnection");
function checkConnection(){
 const online=navigator.onLine;
 reportConnection.textContent=online?"Network connection detected.":"You are offline. Connect to the internet to submit an issue.";
 reportConnection.classList.toggle("error",!online);
 reportOpen.disabled=!configured||!online;
 reportExternal.hidden=!configured||!online;
 if(!online&&loaded)reportConnection.textContent+=" The form may be interrupted. Reconnect before submitting.";
}
document.querySelectorAll('nav button[data-section]').forEach(b=>b.addEventListener("click",()=>{
 const id=b.dataset.section;
 if(!["report","settings","home"].includes(id))previousTool=b.textContent.trim().replace(/^\S+\s+/,"");
}));
function reportURL(embed){
 const url=new URL("https://tally.so/"+(embed?"embed/":"r/")+FORM_ID);
 url.searchParams.set("tool",previousTool);url.searchParams.set("version","1.2.1");
 if(embed){url.searchParams.set("alignLeft","1");url.searchParams.set("hideTitle","1")}
 return url.href;
}
if(configured){
 get("reportSetup").hidden=true;get("reportProvider").hidden=false;
 get("reportProvider").textContent="The reporting form is hosted by Tally. Only information you enter or upload there is sent to Tally and the developer. Ordinary tool files are not shared. No sign-in required.";
 reportExternal.href=reportURL(false);
 reportExternal.addEventListener("click",e=>{if(!navigator.onLine){e.preventDefault();checkConnection()}else reportExternal.href=reportURL(false)});
 reportOpen.onclick=()=>{if(!navigator.onLine){checkConnection();return}if(!loaded){reportFrame.src=reportURL(true);loaded=true}get("reportFrameWrap").hidden=false;reportOpen.textContent="Report form opened";reportFrame.scrollIntoView({block:"nearest"})};
}
window.addEventListener("online",checkConnection);window.addEventListener("offline",checkConnection);checkConnection();
})();
