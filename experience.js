(()=>{
"use strict";
const $=id=>document.getElementById(id),nav=[...document.querySelectorAll('nav button[data-section]')],byId=new Map(nav.map(b=>[b.dataset.section,b])),name=id=>byId.get(id)?.lastChild.textContent.trim(),valid=id=>byId.has(id),special=new Set(["home","settings","report"]);
let active="home",currentRail="home",routing=false,toastTimer;
function toast(msg){$("appToast").textContent=msg;$("appToast").hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("appToast").hidden=true,3500)}
function rail(id){currentRail=id;document.querySelectorAll('[data-rail]').forEach(b=>{if(b.dataset.rail===id)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")})}
function navigate(id){if(valid(id))byId.get(id).click()}
function routeFromHash(){const id=location.hash.slice(1);routing=true;navigate(valid(id)?id:"home");routing=false}
function recent(){let ids=[];try{ids=JSON.parse(localStorage.getItem("toolbox-recent")||"[]")}catch{}const id=Array.isArray(ids)&&ids.find(x=>valid(x)&&!special.has(x));$("resumePanel").hidden=!id;if(id){$("resumeName").textContent=name(id);$("resumeTool").onclick=()=>navigate(id)}}
nav.forEach(b=>b.addEventListener("click",()=>{active=b.dataset.section;const hash=active==="home"?"":"#"+active;if(!routing&&location.hash!==hash)history.pushState(null,"",location.pathname+location.search+hash);rail(active==="settings"?"settings":active==="home"?"home":"");if(active==="home")recent()}));
window.addEventListener("popstate",routeFromHash);window.addEventListener("hashchange",()=>{if((location.hash.slice(1)||"home")!==active)routeFromHash()});
function explore(mode){navigate("home");document.querySelector('[data-home-mode="'+mode+'"]').click();$("homeSearch").scrollIntoView({block:"center",behavior:"smooth"});rail(mode==="favorites"?"favorites":"search");if(mode!=="favorites")$("homeSearch").focus({preventScroll:true})}
document.querySelectorAll('[data-rail]').forEach(b=>b.onclick=()=>{const id=b.dataset.rail;if(id==="search"||id==="favorites")explore(id==="search"?"all":"favorites");else navigate(id)});
document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"&&!e.altKey){e.preventDefault();explore("all")}});
$("settingsUpdates").onclick=()=>{navigate("home");$("jumpUpdates").click()};
$("settingsReleases").onclick=()=>{const panel=$("releasePanel");panel.hidden=!panel.hidden;$("settingsReleases").setAttribute("aria-expanded",String(!panel.hidden));if(!panel.hidden)panel.scrollIntoView({block:"start",behavior:"smooth"})};
for(const id of ["releaseDownload","releaseBrowser"])$(id).addEventListener("click",e=>{
 if(!navigator.onLine){e.preventDefault();$("releaseStatus").textContent="Connect to the internet to open release packages.";return}
 $("releaseStatus").textContent=id==="releaseDownload"?"Download requested. Your browser will show download progress; no need to refresh Toolbox.":"Opening GitHub in your browser. If it takes time, return here and try again.";
});
async function shareTool(){const url=new URL(location.href);url.hash=active;url.search="";try{if(navigator.share){await navigator.share({title:name(active)+" · Toolbox",url:url.href})}else{await navigator.clipboard.writeText(url.href);toast("Tool link copied")}}catch(e){if(e.name!=="AbortError"){toast("Could not copy automatically. Share this page's URL.")}}}
$("shareCurrent").onclick=shareTool;
const chips=$("categoryChips"),select=$("homeCategory"),choices=[...select.options].map(o=>o.value);
choices.forEach((cat,i)=>{const b=document.createElement("button");b.type="button";b.textContent=i===0?"All categories":cat;b.setAttribute("aria-pressed",String(i===0));b.onclick=()=>{document.querySelector('[data-home-mode="all"]').click();select.value=cat;select.dispatchEvent(new Event("change"));rail("search");sync()};chips.append(b)});
function sync(){[...chips.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(select.value===choices[i])))}
select.addEventListener("change",sync);$("homeSearch").addEventListener("input",sync);document.querySelectorAll("[data-home-mode]").forEach(b=>b.addEventListener("click",sync));
const descriptions={pdf:"Combine, split or extract pages",pdfcompress:"Reduce document size",image:"Resize multiple photos",imgcompress:"Shrink to a target file size",qr:"Links, Wi-Fi, contact and more",scan:"Capture and clean documents",pdfword:"Convert to an editable document",unitconvert:"Convert everyday measurements",qrscan:"Decode an image or camera code",background:"Change or remove a photo background",texttools:"Count, clean and transform text",percentcalc:"Discounts, tax and percentage changes",billsplit:"Split expenses including tips",csvjson:"Convert CSV tables and JSON",checksum:"Verify file integrity with SHA-256",timestamp:"Convert Unix timestamps and dates"};
function enrich(){for(const card of $("homeTools").querySelectorAll(".home-tool")){const title=card.querySelector("strong")?.textContent,id=nav.find(b=>name(b.dataset.section)===title)?.dataset.section;if(!id||!descriptions[id]||card.querySelector(".home-description"))continue;const el=document.createElement("span");el.className="home-description";el.textContent=descriptions[id];card.querySelector(".home-tool-open>span:last-child").append(el)}}
new MutationObserver(enrich).observe($("homeTools"),{childList:true});enrich();
// Give actual asynchronous utility button actions a busy indication without altering their guards,
 // confirmation dialogs, disabled state, or result handling. No speculative spinner for idle controls.
for(const section of document.querySelectorAll("section.section")){
 if(special.has(section.id))continue;
 for(const button of section.querySelectorAll("button")){
  const handler=button.onclick;if(typeof handler!=="function"||handler.constructor.name!=="AsyncFunction")continue;
  let pending=false;
  button.onclick=function(event){
   if(pending)return;pending=true;button.classList.add("is-working");button.setAttribute("aria-busy","true");
   let result;try{result=handler.call(this,event)}catch(error){pending=false;button.classList.remove("is-working");button.removeAttribute("aria-busy");throw error}
   return Promise.resolve(result).catch(error=>{toast("Could not finish: "+(error?.message||"Unexpected error"))}).finally(()=>{pending=false;button.classList.remove("is-working");button.removeAttribute("aria-busy")});
  };
 }
}
routeFromHash();recent();
})();
