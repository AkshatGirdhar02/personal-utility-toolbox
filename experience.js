(()=>{
"use strict";
const $=id=>document.getElementById(id),nav=[...document.querySelectorAll('nav button[data-section]')],byId=new Map(nav.map(b=>[b.dataset.section,b])),name=id=>byId.get(id)?.lastChild.textContent.trim(),valid=id=>byId.has(id),special=new Set(["home","settings","report","installguide","feedback","workflows","learning","activity","presets","updates","privacycenter","about","store","myutilities","accessibility"]);
let active="home",currentRail="home",routing=false,toastTimer;
function toast(msg){$("appToast").textContent=msg;$("appToast").hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("appToast").hidden=true,3500)}
document.addEventListener("toolbox:workspace-toast",e=>toast(e.detail));
function rail(id){currentRail=id;document.querySelectorAll('[data-rail]').forEach(b=>{if(b.dataset.rail===id)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")})}
function navigate(id){if(valid(id))byId.get(id).click()}
function routeFromHash(){const id=location.hash.slice(1);routing=true;navigate(valid(id)?id:"home");routing=false}
function recent(){let ids=[];try{ids=JSON.parse(localStorage.getItem("toolbox-recent")||"[]")}catch{}ids=Array.isArray(ids)?ids.filter(x=>valid(x)&&!special.has(x)).slice(0,4):[];const id=ids[0];$("resumePanel").hidden=!id;$("recentShortcuts").replaceChildren();if(id){$("resumeName").textContent=name(id);$("resumeTool").onclick=()=>navigate(id);for(const item of ids.slice(1)){const b=document.createElement("button");b.type="button";b.textContent=name(item);b.onclick=()=>navigate(item);$("recentShortcuts").append(b)}}}

nav.forEach(b=>b.addEventListener("click",()=>{active=b.dataset.section;const hash=active==="home"?"":"#"+active;if(!routing&&location.hash!==hash)history.pushState(null,"",location.pathname+location.search+hash);rail(active==="settings"?"settings":active==="home"?"home":active==="store"?"search":active==="myutilities"?"favorites":"");if(active==="home")recent()}));
window.addEventListener("popstate",routeFromHash);window.addEventListener("hashchange",()=>{if((location.hash.slice(1)||"home")!==active)routeFromHash()});
function explore(mode){navigate("home");document.querySelector('[data-home-mode="'+mode+'"]').click();$("homeSearch").scrollIntoView({block:"center",behavior:"smooth"});rail(mode==="favorites"?"favorites":"search");if(mode!=="favorites")$("homeSearch").focus({preventScroll:true})}
document.querySelectorAll('[data-rail]').forEach(b=>b.onclick=()=>{const id=b.dataset.rail;if(id==="search")navigate("store");else if(id==="favorites")navigate("myutilities");else navigate(id)});
function quickFind(){ $("menuToggle").click();requestAnimationFrame(()=>$("menuSearch").focus()) }
$("quickFindTool").onclick=quickFind;document.addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"&&!e.altKey){e.preventDefault();quickFind()}});$("clearToolHistory").addEventListener("click",recent);
$("settingsUpdates").onclick=()=>{navigate("updates")};
// Only the number is presented in About. Fetch on manual refresh, never at startup.
let countBusy=false,countAt=0;
async function loadDownloads(force=false){
 if(countBusy||(!force&&Date.now()-countAt<15*60*1000))return;
 if(!navigator.onLine){$("downloadStatus").textContent="Offline · connect to refresh. Counts ZIP archive download events, including repeat downloads, not unique installations.";return}
 countBusy=true;const button=$("refreshDownloads");button.disabled=true;button.classList.add("is-working");button.setAttribute("aria-busy","true");$("downloadStatus").textContent="Loading download count…";
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
 try{let total=0,complete=false;for(let page=1;page<=5;page++){const res=await fetch("https://api.github.com/repos/AkshatGirdhar02/personal-utility-toolbox/releases?per_page=100&page="+page,{credentials:"omit",cache:"no-store",signal:controller.signal});if(!res.ok)throw Error("Count unavailable");const data=await res.json();if(!Array.isArray(data))throw Error("Invalid count");for(const r of data)for(const a of r.assets||[])if(/^Toolbox-.*\.zip$/i.test(a.name)&&Number.isSafeInteger(a.download_count))total+=a.download_count;if(data.length<100){complete=true;break}}if(!complete)throw Error("Count incomplete");$("downloadCount").textContent=total.toLocaleString();$("downloadStatus").textContent="ZIP archive download events, including repeat downloads. Not unique people or installed apps.";countAt=Date.now()}catch{$("downloadStatus").textContent="Could not refresh count. Try again later."}finally{clearTimeout(timer);countBusy=false;button.disabled=false;button.classList.remove("is-working");button.removeAttribute("aria-busy")}
}
$("refreshDownloads").onclick=()=>loadDownloads(true);
async function shareTool(){const url=new URL(location.href);url.hash=active;url.search="";try{if(navigator.share){await navigator.share({title:name(active)+" · Toolbox",url:url.href})}else{await navigator.clipboard.writeText(url.href);toast("Tool link copied")}}catch(e){if(e.name!=="AbortError"){toast("Could not copy automatically. Share this page's URL.")}}}
$("shareCurrent").onclick=shareTool;
const chips=$("categoryChips"),select=$("homeCategory"),choices=[...select.options].map(o=>o.value);
choices.forEach((cat,i)=>{const b=document.createElement("button");b.type="button";b.textContent=i===0?"All categories":cat;b.setAttribute("aria-pressed",String(i===0));b.onclick=()=>{if(!$("homeSearch").value.trim())document.querySelector('[data-home-mode="all"]').click();select.value=cat;select.dispatchEvent(new Event("change"));rail("search");sync()};chips.append(b)});
function sync(){select.closest(".field").classList.add("category-select-enhanced");document.querySelector(".home-discovery").classList.toggle("searching",!!$("homeSearch").value.trim());[...chips.children].forEach((b,i)=>b.setAttribute("aria-pressed",String(select.value===choices[i])))}
select.addEventListener("change",sync);$("homeSearch").addEventListener("input",sync);document.querySelectorAll("[data-home-mode]").forEach(b=>b.addEventListener("click",sync));sync();$("clearHomeSearch").addEventListener("click",sync);
const descriptions={focustimer:"Focus and break countdowns",randompick:"Numbers, names and coin flips",pdf:"Combine, split or extract pages",pdfcompress:"Reduce document size",image:"Resize multiple photos",imgcompress:"Shrink to a target file size",qr:"Links, Wi-Fi, contact and more",scan:"Capture and clean documents",pdfword:"Convert to an editable document",unitconvert:"Convert everyday measurements",qrscan:"Decode an image or camera code",background:"Change or remove a photo background",texttools:"Count, clean and transform text",percentcalc:"Discounts, tax and percentage changes",billsplit:"Split expenses including tips",csvjson:"Convert CSV tables and JSON",checksum:"Verify file integrity with SHA-256",timestamp:"Convert Unix timestamps and dates",speakertone:"Short speaker test tone",textdiff:"Highlight changed lines",collage:"Arrange your photos in a grid",audiotrim:"Cut a sound clip and export WAV",screentest:"Check pixels with solid colours",touchtest:"Check touch response and coverage",pdfnumbers:"Add page numbers to a PDF",metaclean:"Create a copy without original EXIF/GPS"};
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

/* 2.0 — section discovery and release information; no analytics or remote requests. */
(()=>{
"use strict";
const $=id=>document.getElementById(id),groups=[...document.querySelectorAll("nav .nav-group")],nav=[...document.querySelectorAll("nav button[data-section]")],map=new Map(nav.map(b=>[b.dataset.section,b])),special=new Set(["home","settings","report","installguide","feedback","workflows","learning","activity","presets","updates","privacycenter","about","store","myutilities","accessibility"]);
const categoryInfo={
 "PDF & documents":["▱","blue","PDFs", "Edit and convert"],
 "Presentations":["▤","amber","Slides","PowerPoint tools"],
 "Images & photos":["▧","pink","Photos","Create and edit"],
 "Codes":["▦","violet","Codes","Create and scan"],
 "Audio & video":["♫","violet","Media","Convert and trim"],
 "File management":["▰","slate","Files","Organize and secure"],
 "Quick essentials":["◷","green","Essentials","Quick calculators and more"]
};
function go(id){map.get(id)?.click()}
function showNew(){document.querySelector('[data-home-mode="new"]').click();$("homeResultsCount").scrollIntoView({block:"nearest",behavior:"smooth"})}
$("showNewTools").onclick=showNew;
for(const group of groups){const label=group.querySelector(".navlabel").textContent.trim(),info=categoryInfo[label];if(!info)continue;const count=group.querySelectorAll("button[data-section]").length;
const tile=document.createElement("button");tile.type="button";tile.className="collection-tile";tile.dataset.tint=info[1];tile.setAttribute("aria-label","Explore "+label+", "+count+" tools");const icon=document.createElement("span");icon.className="collection-icon";icon.setAttribute("aria-hidden","true");icon.textContent=info[0];const title=document.createElement("span"),strong=document.createElement("strong"),small=document.createElement("small");strong.textContent=label;small.textContent=count+" tools";title.append(strong,small);tile.append(icon,title);tile.onclick=()=>{const chip=[...$("categoryChips").children].find(b=>b.textContent===label);chip?.click();$("homeResultsCount").scrollIntoView({block:"nearest",behavior:"smooth"})};$("collectionGrid").append(tile);
const jump=document.createElement("button");jump.type="button";jump.textContent=info[2];jump.setAttribute("aria-label","Jump to "+label);jump.onclick=()=>group.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});$("drawerJump").append(jump)}
$("menuSearch").addEventListener("input",()=>{$("drawerJump").hidden=!!$("menuSearch").value.trim()});
$("drawerWhatsNew").onclick=()=>{go("updates");$("releaseNotes").open=true;$("releaseNotes").scrollIntoView({block:"center",behavior:"smooth"})};
const related={screentest:["touchtest"],touchtest:["screentest"],speakertone:[],tvcast:[],pdfprotect:[],pdfunlock:["pdfcompress","pdfannotate"],pdfsign:["pdfprotect"],pdfannotate:["pdfsign","pdfprotect"],pdforganize:["pdfnumbers","pdfcompress"],pdfnumbers:["pdfprotect","pdfcompress"],extracttext:["pdfword"],pdfwatermark:["pdfprotect"],pdfimages:["imgconvert","image"],imagespdf:["pdfcompress","pdfprotect"],pptpdf:["pdfcompress","pdfprotect"],pptword:["wordpdf"],pptimages:["image","imgcompress"],ppttext:["texttools"],pptmedia:["imgconvert","audio43"],pptorganize:["pptpdf"],imagesppt:["pptorganize","pptpdf"],pdfppt:["pptorganize"],imgconvert:["imgcompress","image"],passport:["imgcompress","background"],background:["passport","imgcompress"],watermark:["imgconvert"],photoredact:["metaclean"],metaclean:["imgcompress"],stitch:["imgcompress","imagespdf"],colors:[],heic:["imgcompress","image"],gif:["video43"],collage:["imgcompress"],barcode:["qr","qrscan"],video43:["audio43","subtitle43"],audio43:["audiotrim","speech43"],speech43:["texttools","subtitle43"],subtitle43:["video43"],crypto43:[],zip43:["checksum"],password43:["pdfprotect","crypto43"],disk:["rename","checksum"],rename:["zip43"],texttools:["textdiff"],unitconvert:[],datecalc:["timestamp"],jsonformat:["csvjson"],percentcalc:["billsplit"],billsplit:["percentcalc"],csvjson:["jsonformat"],checksum:[],timestamp:["datecalc"],textdiff:["texttools"],resume:["pdfword","wordpdf"],pdf:["pdfcompress","pdforganize","pdfword"],pdfcompress:["pdf","pdfnumbers","pdfimages"],image:["imgcompress","imgconvert","collage"],imgcompress:["image","imgconvert","metaclean"],scan:["imagespdf","extracttext","pdfcompress"],qr:["qrscan","barcode"],qrscan:["qr","barcode"],pdfword:["wordpdf","pdfannotate"],wordpdf:["pdfword","pdfcompress"],audiotrim:["audio43","subtitle43"],focustimer:["datecalc","randompick"],randompick:["focustimer","billsplit"]};
for(const b of nav){const id=b.dataset.section;if(special.has(id))continue;const section=$(id);if(!section)continue;const ids=related[id]||[];if(!ids.length)continue;const panel=document.createElement("div");panel.className="related-tools";const h=document.createElement("h3");h.textContent="You might also need";const row=document.createElement("div");row.className="row";for(const dest of ids){const target=map.get(dest);if(!target)continue;const button=document.createElement("button");button.type="button";button.textContent=target.lastChild.textContent.trim()+" →";button.onclick=()=>go(dest);row.append(button)}panel.append(h,row);section.append(panel)}
const motion=matchMedia("(prefers-reduced-motion: reduce)"),checkbox=$("launchMotion"),launch=window.toolboxLaunch;let enabled=launch.enabled(),hiddenAt=0;checkbox.checked=enabled;
function status(){checkbox.disabled=motion.matches;for(const id of ["launchPreview","launchPreviewWeb"])$(id).disabled=motion.matches||!enabled;$("launchMotionStatus").textContent=motion.matches?"Reduced motion is enabled on your device.":enabled?"Enabled · "+(launch.current()==="app"?"installed app reveal":"quick website welcome")+" on this device.":"Disabled · no launch animation on reopen; previews are off."}
checkbox.onchange=()=>{enabled=checkbox.checked;try{localStorage.setItem("toolbox-launch-motion",enabled?"on":"off")}catch{}if(!enabled)launch.stop();status()};
$("launchPreview").onclick=()=>launch.play("app");$("launchPreviewWeb").onclick=()=>launch.play("web");
document.addEventListener("visibilitychange",()=>{if(document.hidden){hiddenAt=Date.now();return}const idle=hiddenAt&&Date.now()-hiddenAt>=30000;hiddenAt=0;if(idle&&launch.current()==="app"&&!location.hash&&$("tourLayer").hidden&&$("identityLayer").hidden&&$("assistantLayer").hidden&&$("privacyLayer").hidden&&$("studioLayer").hidden&&!$("utilityDrawer").classList.contains("open"))launch.play("app")});
function motionChanged(){if(motion.matches)launch.stop();status()}
if(motion.addEventListener)motion.addEventListener("change",motionChanged);else motion.addListener(motionChanged);status();


})();

/* 2.1 — local, optional onboarding and daily discovery. */
(()=>{
"use strict";
const $=id=>document.getElementById(id),nav=[...document.querySelectorAll("nav button[data-section]")],map=new Map(nav.map(b=>[b.dataset.section,b])),go=id=>map.get(id)?.click(),title=id=>map.get(id)?.lastChild.textContent.trim(),motion=matchMedia("(prefers-reduced-motion: reduce)");
const welcome=$("tourWelcome"),layer=$("tourLayer"),dialog=$("tourDialog"),spot=$("tourSpotlight"),key="toolbox-tour-v1";
let seen=false;try{seen=localStorage.getItem(key)==="seen"}catch{}welcome.hidden=seen;
const steps=[
 ["#menuToggle","Everything in one place","Open the menu for your selected utilities, the Utility store, settings and help."],
 ["#topAssistant","Meet your Toolbox Assistant","Tap Ask in the top bar or bottom navigation. Describe one or more tasks, ask for instructions or get direct links to matching tools."],
 ["#homeSearch","Find anything quickly","Search by a task or tool name, such as compress PDF or resize a photo."],
 ["#storeHomeLaunch","Make Toolbox yours","Browse the Utility store, read details and add utilities to My utilities. You can use any tool without adding it."],
 ['[data-home-mode="favorites"]',"Keep your favorites close","Add tools from the Utility store to My utilities; stars remain separate favorites."],
 ["#dailyDiscovery","Discover something useful","A different tool is suggested every day. Tap Another to explore more, even offline."],
 ["#homeLearningLab","Learning Lab","Practice interactive examples without your own files; browse guides for all 66 utilities."],["#homeLearningLab","Your first task","Create a real sample QR code here, then add its utility to your collection."],
 ["#homeWorkflow","Smart workflows","Run connected operations, or build and save a custom workflow."],
 ["#menuToggle","Stay up to date","Open App & updates in the menu to check versions and optional alerts."],
 ["#menuToggle","Help shape Toolbox","Open the menu to share feedback or report an issue."]
];
let step=-1,prior=null,locked=[],positionRaf=0;
function remember(){seen=true;welcome.hidden=true;try{localStorage.setItem(key,"seen")}catch{}}
function target(){const selector=steps[step]?.[0]||"#menuToggle";if(selector==="#topAssistant"&&$("railAssistant").offsetParent)return $("railAssistant");return document.querySelector(selector)}
function place(){
 if(step<0)return;
 const w=window.innerWidth,h=window.innerHeight,r=target()?.getBoundingClientRect(),pad=7;
 const x=r?Math.max(pad,r.left-pad):w/2-12,y=r?Math.max(pad,r.top-pad):h/2-12;
 const right=r?Math.min(w-pad,r.right+pad):w/2+12,bottom=r?Math.min(h-pad,r.bottom+pad):h/2+12;
 Object.assign(spot.style,{left:x+"px",top:y+"px",width:Math.max(0,right-x)+"px",height:Math.max(0,bottom-y)+"px"});
 dialog.style.maxHeight=Math.max(100,h-24)+"px";
 const dw=dialog.offsetWidth,dh=dialog.offsetHeight,below=h-bottom-18,above=y-18;
 let top=below>=dh?bottom+12:above>=dh?y-dh-12:Math.max(12,Math.min(h-dh-12,below>=above?bottom+12:y-dh-12));
 dialog.style.top=top+"px";dialog.style.left=Math.max(12,Math.min(w-dw-12,(x+right-dw)/2))+"px";
}
function schedule(){cancelAnimationFrame(positionRaf);positionRaf=requestAnimationFrame(place)}
function show(i){
 step=i;$("tourStepCount").textContent="Step "+(i+1)+" of "+steps.length;$("tourTitle").textContent=steps[i][1];$("tourDescription").textContent=steps[i][2];
 $("tourProgress").replaceChildren(...steps.map((_,j)=>{const s=document.createElement("i");if(j<=i)s.className="done";return s}));
 $("tourBack").disabled=i===0;$("tourNext").textContent=i===steps.length-1?"Finish ✓":"Next →";window.toolboxTourTask?.(steps[i][1]==="Your first task",dialog);
 target()?.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});place();schedule();$("tourNext").focus({preventScroll:true});
}
function start(){
 if(step>=0)return;prior=document.activeElement;go("home");$("homeSearch").value="";$("homeSearch").dispatchEvent(new Event("input"));document.querySelector('[data-home-mode="suggested"]')?.click();
 welcome.hidden=true;layer.hidden=false;locked=[...document.querySelectorAll("#mainContent,.mobile-rail")].map(node=>[node,node.inert]);locked.forEach(([node])=>node.inert=true);show(0);
}
function finish(){
 if(step<0)return;step=-1;window.toolboxTourTask?.(false,dialog);layer.hidden=true;cancelAnimationFrame(positionRaf);locked.forEach(([node,inert])=>node.inert=inert);locked=[];remember();
 if(prior?.offsetParent&&!prior.closest("[inert]"))prior.focus({preventScroll:true});else $("menuToggle").focus({preventScroll:true});prior=null;
}
for(const id of ["tourStart","tourStartSettings","drawerTour"])$(id).onclick=start;
$("tourSkipWelcome").onclick=remember;$("tourSkip").onclick=finish;$("tourBack").onclick=()=>{if(step>0)show(step-1)};$("tourNext").onclick=()=>{if(step===steps.length-1)finish();else show(step+1)};
window.addEventListener("resize",()=>{if(step>=0)target()?.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});schedule()});window.addEventListener("scroll",schedule,true);
window.visualViewport?.addEventListener("resize",schedule);
document.addEventListener("keydown",e=>{if(step<0)return;if(e.key==="Escape"){e.preventDefault();finish()}else if(e.key==="Tab"){const nodes=[...dialog.querySelectorAll("button:not([disabled])")];if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();nodes.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===nodes.at(-1)){e.preventDefault();nodes[0].focus()}}});
window.addEventListener("popstate",()=>{if(location.hash&&location.hash!=="#home")finish()});
const picks=[["scan","Turn a paper document into a clean digital copy."],["imgcompress","Shrink a photo to a size that is easier to share."],["pdfnumbers","Add page numbers to a file before sharing."],["qr","Make a QR for a link, Wi-Fi or contact."],["metaclean","Create photos without original location metadata."],["focustimer","Make time for a focused work session."],["collage","Combine several photos in a single grid."],["pdfword","Convert a PDF to an editable Word document."],["unitconvert","Convert measurements without leaving Toolbox."],["checksum","Check whether two file copies match."],["textdiff","Spot changed lines in two pieces of text."],["randompick","Pick a name or a random number."]].filter(([id])=>map.has(id));
let offset=0,lastDay=-1;
function daily(animate=false){const d=new Date(),day=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);if(day!==lastDay){lastDay=day;offset=0}const [id,reason]=picks[(day+offset)%picks.length];$("dailyToolName").textContent=title(id);$("dailyToolDescription").textContent=reason;$("dailyToolIcon").textContent=map.get(id).querySelector(".glyph").textContent;$("dailyToolOpen").onclick=()=>go(id);if(animate&&!motion.matches){$("dailyDiscovery").classList.remove("is-changing");void $("dailyDiscovery").offsetWidth;$("dailyDiscovery").classList.add("is-changing")}}
$("dailyToolNext").onclick=()=>{offset++;daily(true)};daily();document.addEventListener("visibilitychange",()=>{if(!document.hidden)daily()});
for(const id of ["homeFeedback","aboutFeedback","reportToFeedback"])$(id).onclick=()=>go("feedback");$("feedbackToReport").onclick=()=>go("report");
const installed=matchMedia("(display-mode: standalone)"),fullscreen=matchMedia("(display-mode: fullscreen)"),minimal=matchMedia("(display-mode: minimal-ui)");
function mode(){$("aboutInstallMode").textContent=installed.matches||fullscreen.matches||minimal.matches||navigator.standalone===true?"Installed app mode":"Browser mode"}
for(const m of [installed,fullscreen,minimal])if(m.addEventListener)m.addEventListener("change",mode);else m.addListener(mode);window.addEventListener("appinstalled",mode);mode();
})();
