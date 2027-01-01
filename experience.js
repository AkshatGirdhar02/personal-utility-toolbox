(()=>{
"use strict";
const $=id=>document.getElementById(id),nav=[...document.querySelectorAll('nav button[data-section]')],byId=new Map(nav.map(b=>[b.dataset.section,b])),name=id=>byId.get(id)?.lastChild.textContent.trim(),valid=id=>byId.has(id),special=new Set(["home","settings","report"]);
const PUBLIC="https://api.github.com/repos/AkshatGirdhar02/personal-utility-toolbox";
let active="home",currentRail="home",routing=false,toastTimer,statBusy=false;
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
$("settingsCommunity").onclick=()=>{navigate("home");$("community").scrollIntoView({block:"start",behavior:"smooth"})};
async function shareTool(){const url=new URL(location.href);url.hash=active;url.search="";try{if(navigator.share){await navigator.share({title:name(active)+" · Toolbox",url:url.href})}else{await navigator.clipboard.writeText(url.href);toast("Tool link copied")}}catch(e){if(e.name!=="AbortError"){toast("Could not copy automatically. Share this page's URL.")}}}
$("shareCurrent").onclick=shareTool;
const chips=$("categoryChips"),select=$("homeCategory"),choices=[...select.options].map(o=>o.value);
choices.forEach((cat,i)=>{const b=document.createElement("button");b.type="button";b.textContent=i===0?"All categories":cat;b.setAttribute("aria-pressed",String(i===0));b.onclick=()=>{document.querySelector('[data-home-mode="all"]').click();select.value=cat;select.dispatchEvent(new Event("change"));rail("search");sync()};chips.append(b)});
function sync(){[...chips.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(select.value===choices[i])))}
select.addEventListener("change",sync);$("homeSearch").addEventListener("input",sync);document.querySelectorAll("[data-home-mode]").forEach(b=>b.addEventListener("click",sync));
const descriptions={pdf:"Combine, split or extract pages",pdfcompress:"Reduce document size",image:"Resize multiple photos",imgcompress:"Shrink to a target file size",qr:"Links, Wi-Fi, contact and more",scan:"Capture and clean documents",pdfword:"Convert to an editable document",unitconvert:"Convert everyday measurements",qrscan:"Decode an image or camera code",background:"Change or remove a photo background",texttools:"Count, clean and transform text"};
function enrich(){for(const card of $("homeTools").querySelectorAll(".home-tool")){const title=card.querySelector("strong")?.textContent,id=nav.find(b=>name(b.dataset.section)===title)?.dataset.section;if(!id||!descriptions[id]||card.querySelector(".home-description"))continue;const el=document.createElement("span");el.className="home-description";el.textContent=descriptions[id];card.querySelector(".home-tool-open>span:last-child").append(el)}}
new MutationObserver(enrich).observe($("homeTools"),{childList:true});enrich();
function statsMessage(text){$("communityStatus").textContent=text}
async function loadStats(){if(statBusy)return;if(!navigator.onLine){statsMessage("Offline. Connect to refresh public statistics.");return}statBusy=true;$("loadCommunity").disabled=true;statsMessage("Loading public GitHub statistics…");const controller=new AbortController(),t=setTimeout(()=>controller.abort(),10000);try{const opts={credentials:"omit",cache:"no-store",signal:controller.signal};const [repo,releases]=await Promise.all([fetch(PUBLIC,opts),fetch(PUBLIC+"/releases?per_page=100",opts)]);if(!repo.ok||!releases.ok)throw Error("Stats unavailable");const info=await repo.json(),data=await releases.json();if(!Number.isSafeInteger(info.stargazers_count)||!Array.isArray(data))throw Error("Unexpected stats");const assets=data.flatMap(r=>Array.isArray(r.assets)?r.assets:[]).filter(a=>/^Toolbox-.*\.zip$/i.test(a.name)&&Number.isSafeInteger(a.download_count));$("githubStars").textContent=info.stargazers_count.toLocaleString();$("packageDownloads").textContent=assets.length?assets.reduce((n,a)=>n+a.download_count,0).toLocaleString():"—";statsMessage(assets.length?"GitHub release ZIP download events, not unique people or browser installs. Updated just now.":"No tracked Toolbox release ZIP is currently published. Browser installs are not measurable here.");}catch{statsMessage("Public statistics are temporarily unavailable. Try again later.")}finally{clearTimeout(t);statBusy=false;$("loadCommunity").disabled=false}}
$("loadCommunity").onclick=loadStats;
window.addEventListener("offline",()=>{if(!statBusy)statsMessage("Offline. Connect to refresh public statistics.")});
routeFromHash();recent();
})();
