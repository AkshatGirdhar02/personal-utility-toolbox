/* Toolbox 2.2 — local identity and curated offline assistant. */
(()=>{
"use strict";
const $=id=>document.getElementById(id),nav=[...document.querySelectorAll('nav button[data-section]')],byId=new Map(nav.map(x=>[x.dataset.section,x])),special=new Set(["home","settings","installguide","report","feedback"]);
const name=id=>byId.get(id)?.lastChild.textContent.trim()||id;
const activeTool=()=>location.hash.slice(1)||"home",reduced=matchMedia("(prefers-reduced-motion: reduce)");
const storage="toolbox-local-alias-v1",seenKey="toolbox-alias-offered-v1";
let alias="",offered=false;
try{const saved=localStorage.getItem(storage);if(saved&&/^[A-Za-z]+ [A-Za-z]+ [A-Za-z]+$/.test(saved)&&saved.length<70)alias=saved;offered=localStorage.getItem(seenKey)==="yes"}catch{}
const A="Velvet Cosmic Witty Lucky Turbo Neon Breezy Stellar Mighty Dapper Clever Sunny Swift Lunar Golden Silver Amber Electric Wild Gentle Bold Jazzy Frosty Dashing Zippy Radiant Jolly Noble Snappy Dreamy Cozy Glowing Emerald Sapphire Coral Indigo Violet Crimson Teal Whispering Sparkling".split(" ");
const B="Comet Biscuit Falcon Panda Pixel Rocket Orbit Phoenix Muffin Lantern Maple Cactus Meteor Gecko Otter Quokka Koala Moonbeam Stardust Nimbus Raven Glider Waffle Kestrel Skylark Dolphin Bolt Sparrow Acorn Aurora Firefly Finch Badger Cupcake Turtle Clover Mochi Pigeon Walnut Jellybean".split(" ");
const C="Captain Guardian Knight Wizard Ranger Ninja Pilot Sentinel Scout Voyager Champion Detective Maestro Hero Explorer Keeper Ace Maverick Baron Defender Artisan Navigator Adventurer Sorcerer Commander Sprinter Inventor Shield Trailblazer Mentor Astronaut Tinkerer Nomad Sage Virtuoso Pathfinder Rider Whiz Dreamer Legend".split(" ");
const lines=["Consulting the council of capes…","Polishing your legendary entrance…","Checking the secret hero handbook…","Finding just the right dash of cosmic sparkle…","Assembling a nickname with extraordinary vibes…","A tiny team of pixels is on the case…","Negotiating with the stars…","Picking a name worthy of your next adventure…","Sharpening your superpower: getting things done…","Searching the universe for your alter ego…","Making room for one more everyday hero…","Defining maximum awesome, minimum effort…"];
const celebrations=["Your superpower? Making everyday tasks look easy.","The legend is officially local. Go make things happen.","Your origin story starts with one handy tool.","No cape required. You already have the essentials.","A hero for the little things that make a big difference.","Your secret identity is ready for action."];
function random(n){try{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n}catch{return Math.floor(Math.random()*n)}}
function select(arr){return arr[random(arr.length)]}
function renderAlias(){for(const id of ["drawerUsername","settingsUsername"])$(id).textContent=alias||(id==="drawerUsername"?"Choose your alias":"No alias yet");$("assistantHomeGreeting").textContent=alias?"Need a hand, "+alias.split(" ")[0]+"?":"Need a hand?";for(const id of ["drawerAvatar","settingsAvatar"]){$(id).textContent=alias?["✦","⚡","✧","◈","☄","★"][alias.length%6]:"✦"}}
function markOffered(){offered=true;try{localStorage.setItem(seenKey,"yes")}catch{}}
function saveAlias(value){alias=value;markOffered();try{localStorage.setItem(storage,alias)}catch{}renderAlias()}
renderAlias();
let modal=null,modalFocus=null,locks=[],previousOverflow="";
function openModal(id,focus){if(modal||!$("tourLayer").hidden)return false;modalFocus=document.activeElement;if($("utilityDrawer").classList.contains("open"))$("menuClose").click();modal=$(id);modal.hidden=false;locks=[...document.querySelectorAll("#mainContent,.mobile-rail")].map(n=>[n,n.inert]);locks.forEach(([n])=>n.inert=true);previousOverflow=document.body.style.overflow;document.body.style.overflow="hidden";$(focus).focus({preventScroll:true});return true}
function closeModal(){if(!modal)return;modal.hidden=true;modal=null;locks.forEach(([n,v])=>n.inert=v);locks=[];document.body.style.overflow=previousOverflow;if(modalFocus?.isConnected&&modalFocus.offsetParent&&!modalFocus.closest("[inert]"))modalFocus.focus({preventScroll:true});else $("menuToggle").focus({preventScroll:true});modalFocus=null}
let pendingAlias="",generation=0,used=new Set(),waitTimer=0,stepTimer=0;
function identityStage(stage){for(const [k,id] of Object.entries({intro:"identityIntro",working:"identityWorking",reveal:"identityReveal"}))$(id).hidden=k!==stage;const dialog=$("identityLayer").querySelector("[role=dialog]");dialog.setAttribute("aria-labelledby",stage==="intro"?"identityTitle":stage==="reveal"?"identityName":"identityLine")}
function showIdentity(){if(!openModal("identityLayer","identityPick"))return;identityStage("intro");$("identityTitle").textContent=alias?"Ready for a new alter ego?":"A little hero energy.";$("identitySkip").textContent=alias?"Keep my alias":"Skip for now";$("identityPick").focus({preventScroll:true})}
function stopReveal(){generation++;clearTimeout(waitTimer);clearInterval(stepTimer)}
function dismissIdentity(){stopReveal();markOffered();closeModal()}
function generate(){stopReveal();const token=generation;let candidate;do{candidate=select(A)+" "+select(B)+" "+select(C)}while(used.has(candidate)||candidate===alias);used.add(candidate);pendingAlias=candidate;identityStage("working");$("identitySkip").focus({preventScroll:true});let i=random(lines.length);$("identityLine").textContent=lines[i];if(!reduced.matches)stepTimer=setInterval(()=>{$("identityLine").textContent=lines[(++i)%lines.length]},760);waitTimer=setTimeout(()=>{if(token!==generation||modal!==$("identityLayer"))return;clearInterval(stepTimer);$("identityName").textContent=pendingAlias;$("identityCelebration").textContent=select(celebrations);identityStage("reveal");$("identityAccept").focus({preventScroll:true})},reduced.matches?30:2450)}
$("identityPick").onclick=generate;$("identityReroll").onclick=generate;$("identitySkip").onclick=dismissIdentity;$("identityAccept").onclick=()=>{if(!pendingAlias)return;saveAlias(pendingAlias);dismissIdentity()};for(const id of ["drawerProfile","settingsProfile"])$(id).onclick=showIdentity;
function maybeOffer(){if(!alias&&!offered&&!location.hash&&$("brandLaunch").hidden&&!modal&&$("tourLayer").hidden&&!$("utilityDrawer").classList.contains("open"))showIdentity()}
if(!alias&&!offered&&!location.hash){if($("brandLaunch").hidden)setTimeout(maybeOffer,90);else{const observer=new MutationObserver(()=>{if($("brandLaunch").hidden){observer.disconnect();maybeOffer()}});observer.observe($("brandLaunch"),{attributes:true,attributeFilter:["hidden"]})}}
$("drawerPrivacy").onclick=()=>openModal("privacyLayer","privacyClose");$("privacyClose").onclick=closeModal;
/* One entry for each utility. The guide is small, deterministic, and deliberately
   does not answer questions outside this app. No inference service or telemetry. */
const guide={
pdf:["merge join combine split extract pages pdf range","Choose Extract pages for a page range like 1-3, 7, or Merge to combine PDFs in the order you choose. Download the new PDF; the originals remain unchanged."],
pdfcompress:["compress shrink reduce pdf size smaller mb kb","Choose a PDF and compression mode. Structural compression preserves content; raster compression may reduce quality, selectable text and links. Review the output size and download."],
pdforganize:["reorder rotate delete duplicate blank page sort pdf","Select a PDF, choose pages to move, rotate, duplicate, remove or add blank pages, then save the new PDF. Preview changes before exporting."],
pdfannotate:["edit annotate highlight add remove text draw signature pdf redact","Open a PDF, select a page and annotation tool, then add text, highlights, shapes or marks. The text-removal option rasterizes the export, so original selectable text is lost. It is not a full editable PDF typesetting engine."],
imagespdf:["image photo jpg jpeg png to pdf photos combine","Add images, arrange them in the desired order, choose page settings, and generate a PDF."],
pdfimages:["pdf to image jpg jpeg png convert pages pictures","Select a PDF and choose image settings. Render its pages and save the image archive."],
pdfword:["pdf to word docx edit resume layout convert","Select your PDF and choose a conversion mode. Editable output reconstructs text and layout approximately; visual output preserves page appearance but is not fully editable. Review the generated Word file."],
wordpdf:["word docx to pdf convert document","Choose a supported DOCX file, select conversion settings and export a PDF. Complex fonts, embedded objects and pagination may differ from Word."],
pdfprotect:["password protect lock encrypt pdf","Select a PDF, enter and confirm a password, then save the encrypted copy. Keep the password somewhere safe; Toolbox does not recover forgotten passwords."],
pdfunlock:["password remove unlock decrypt pdf known password","Choose a PDF you are authorized to unlock, enter its existing password, and download the unlocked copy. It does not bypass an unknown password."],
pdfwatermark:["add text watermark stamp pdf","Choose the PDF, enter watermark text and adjust appearance/placement. Export a separate marked copy."],
pdfsign:["sign signature pdf handwritten","Open a PDF and use its signature annotation controls. Add a drawn or typed signature and save. This is a visible signature, not a certificate-based digital signature."],
pdfnumbers:["page numbers pagination numbered pdf","Choose a PDF, set starting number and number position, and export the numbered copy."],
scan:["scan document camera crop receipt paper genius scan","Capture or select a photo, adjust the orange crop handles and enhancement settings, add pages, then export a PDF. Camera support depends on the browser and permission."],
extracttext:["ocr extract text image pdf scanned recognize copy","Choose an image or PDF and extract text. Scanned content uses OCR; accuracy depends on image quality and language support."],
pptpdf:["ppt pptx powerpoint slides to pdf convert","Choose a PPTX, convert its slides to PDF, then preview and save. Complex animations, effects and fonts may differ from PowerPoint."],
pptword:["ppt pptx powerpoint slides to word docx","Choose a PPTX and select editable text or visual output, then download a DOCX. A visual copy is less editable."],
pptimages:["ppt pptx powerpoint slides to images png","Choose a PPTX, render slide images, and save the ZIP archive."],
ppttext:["ppt pptx powerpoint text notes extract speaker","Choose a PPTX to extract available slide text and notes into a text file."],
pptmedia:["ppt pptx powerpoint media pictures extract embedded","Select a PPTX and export its embedded media files in a ZIP."],
pptorganize:["ppt pptx powerpoint reorder slides organize remove","Select PPTX, reorder or remove slides, review the order, then export a new presentation."],
imagesppt:["image photos jpg png to ppt pptx powerpoint","Select images and create a PPTX with images arranged as slides."],
pdfppt:["pdf to ppt pptx powerpoint slides convert","Choose PDF and generate a presentation with rendered page images. The slide content is not individually editable."],
image:["resize image photo dimensions pixels width height batch","Add photos, set maximum width and height and choose output format. Resize while maintaining aspect ratio and download results."],
imgcompress:["compress image photo jpg jpeg size target kb mb reduce smaller","Choose an image and set a target file size. Generate the closest feasible result and check the actual size; tiny targets may require lower dimensions or quality."],
imgconvert:["convert image photo png jpeg jpg webp format","Choose images and desired output format, convert locally, then download results. JPEG has no transparency."],
passport:["passport photo id size white background print","Choose a photo, set the required dimensions and adjust its crop/appearance. Check the issuing authority's requirements before submitting."],
background:["remove change background white transparent photo portrait person","Choose a photo and try automatic foreground segmentation or refine manually, then select transparent or a solid colour background. Review edges and save the result; segmentation can miss hair or complex edges."],
stitch:["stitch screenshot concatenate long scrolling images","Select screenshots or photos, arrange them and choose stitching settings. Review the combined result and export."],
colors:["color colour picker hex rgb image palette","Choose a photo and tap a pixel to read its colour values. Use the preview to select the exact region."],
heic:["heic heif iphone to jpg jpeg convert","Choose HEIC/HEIF files and convert to JPEG. Initial offline setup includes the required decoder."],
gif:["animated gif frames images create","Select images, arrange frames and set animation timing, then create and download a GIF."],
watermark:["remove watermark image erase repair object","Use only images you own or have permission to modify. Select the marked area and apply the repair option; detailed backgrounds may not reconstruct perfectly."],
photoredact:["redact blur black sensitive photo face number private","Select an image and mark regions to redact. Review the flattened output before sharing, especially any remaining sensitive pixels or metadata."],
collage:["collage combine photos grid layout","Add photos, choose grid and output size, then generate and save a combined image."],
metaclean:["remove exif metadata gps location image privacy","Select a supported photo and create a re-encoded copy without its original EXIF/GPS metadata. Inspect the result before sharing."],
qr:["generate create qr link wifi vcard contact text","Select QR content type, enter the data, generate and save the code. Avoid putting secrets or private information in public codes."],
qrscan:["scan read decode qr image camera payment upi gpay phonepe","Upload a QR image or use the camera when available, review the decoded content, then choose a safe action. For UPI, verify the recipient in your payment app; Toolbox cannot process or guarantee payments. If a payment link fails, scan the original code directly in the payment app."],
barcode:["generate scan barcode code128 ean product","Choose generation or scanning, select the supported type or input image, and preview the result."],
video43:["convert video mp4 webm format media","Choose a video and supported output format, then convert and save. Large videos require time and memory; keep Toolbox open."],
audiotrim:["trim audio cut sound clip wav","Choose audio, set start and end positions, preview and export a WAV clip."],
audio43:["convert audio mp3 wav format sound","Choose an audio or supported media file, select the output format, and convert locally."],
speech43:["speech to text transcribe audio offline voice transcript","Select a supported audio file and run offline transcription. Review and correct the output; language, accents and noise affect accuracy."],
subtitle43:["generate subtitles srt video captions transcript","Select supported media and generate subtitles locally. Check recognition accuracy and timing before exporting."],
crypto43:["encrypt decrypt file secure password aes","Choose encryption or decryption, select the file and enter the password. Keep encrypted files and their passwords safe; no password recovery is provided."],
zip43:["zip unzip archive compress extract files","Choose Create or Extract, select files or an archive, and save the result. Review filenames and contents before using them."],
password43:["generate secure random password strong","Select password length and character options, generate and copy. Keep passwords in a trusted password manager."],
disk:["duplicate find disk analyze largest files space delete","Select a folder or files. Scan for exact byte duplicates and largest files; choose what to remove, keeping at least one copy. Deletion requires supported folder access and confirmation."],
rename:["batch rename file filename regex numbering","Select files or a folder, add rules, then review the old and new names. Resolve collisions before applying. Direct folder changes require supported browser access."],
texttools:["text toolkit word count uppercase lowercase clean case","Paste text and choose the transformation or counting action you need; copy the result."],
unitconvert:["convert unit distance temperature kg lb cm inches measurement","Choose a measurement category and source/target units, enter the value and read the conversion."],
datecalc:["date difference days age add subtract calendar","Choose the dates or date operation, enter the required values and calculate."],
jsonformat:["json formatter pretty validate minify","Paste JSON, then format, validate or minify. It stays on the device."],
percentcalc:["percentage discount gst tax calculate increase decrease","Enter amounts and percentage or GST values for the desired calculation."],
billsplit:["split bill tip expenses friends","Enter total, tip and number of people to calculate shares."],
csvjson:["csv to json json to csv table convert","Choose conversion direction, paste or load data, and convert. Check the result against your expected columns."],
checksum:["checksum sha256 hash verify integrity file","Choose a file to calculate its hash; compare with a trusted expected value. Matching hashes indicate matching bytes, not whether a file is safe."],
timestamp:["unix epoch timestamp date time convert","Enter a timestamp or date/time and convert; verify time zone and seconds versus milliseconds."],
speakertone:["speaker water eject sound water moisture phone","The tool plays a short speaker test tone only. It cannot verify or remove moisture from charging ports. Stop if uncomfortable; avoid high volume and follow the device manufacturer's drying guidance."],
screentest:["screen dead pixel display colour test","Start a full-screen solid-colour test and cycle colours to inspect pixels. It cannot repair a display."],
touchtest:["touchscreen multitouch touch test coverage","Start the touch tester and trace around the grid with your fingers. It reports touches, not hardware repair."],
textdiff:["compare text difference lines changes","Paste the two text versions and compare; review highlighted additions and removals."],
focustimer:["focus timer pomodoro work break countdown","Choose a preset or custom minutes, start, pause or reset. Browser background restrictions may affect notifications."],
randompick:["random number picker names coin flip choose lottery","Choose numbers, names or coin flip, set options, then generate a random result. It is for everyday selections, not security-critical randomness."]
};
const tools=[...byId.keys()].filter(x=>!special.has(x));
const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const stop=new Set("a an the i my me how do can to for with use need want please tool it is in of and from what should".split(" "));
const synonyms={"photos":"photo","pictures":"image","picture":"image","files":"file","pages":"page","slides":"slide","images":"image","convert":"convert","converted":"convert","compression":"compress","compressor":"compress","smaller":"compress","scanning":"scan","scanned":"scan","merging":"merge","merger":"merge","splitter":"split","resizing":"resize","backgrounds":"background","passwords":"password"};
const tokenize=s=>normalize(s).split(" ").filter(x=>x&&!stop.has(x)).map(x=>synonyms[x]||x);
let lastTool=null;
function choose(q){
 const n=normalize(q),terms=tokenize(q),current=activeTool();
 const exact=tools.find(id=>normalize(name(id))===n);if(exact)return [exact];
 const direction=[[/\b(pdf)\s+(?:file\s+)?(?:to|into)\s+(?:word|docx)\b/,"pdfword"],[/\b(?:word|docx)\s+(?:to|into)\s+pdf\b/,"wordpdf"],[/\b(?:pptx?|powerpoint)\s+(?:to|into)\s+pdf\b/,"pptpdf"],[/\bpdf\s+(?:to|into)\s+(?:pptx?|powerpoint)\b/,"pdfppt"],[/\b(?:pptx?|powerpoint)\s+(?:to|into)\s+(?:word|docx)\b/,"pptword"],[/\bpdf\s+(?:to|into)\s+(?:images?|png|jpe?g)\b/,"pdfimages"],[/\b(?:images?|photos?|jpe?gs?|pngs?)\s+(?:to|into)\s+pdf\b/,"imagespdf"],[/\b(?:images?|photos?|jpe?gs?|pngs?)\s+(?:to|into)\s+(?:pptx?|powerpoint)\b/,"imagesppt"]];
 for(const [r,id] of direction)if(r.test(n))return [id];
 if(/^(how (do i |to )?(use|start|do)( it| this)?|what (does it do|next)|help|how it works|steps)$/.test(n)){const id=lastTool||(guide[current]?current:null);if(id)return [id]}
 const scored=tools.map(id=>{const title=normalize(name(id)),t=new Set(tokenize(title)),a=new Set(tokenize(guide[id]?.[0]||""));let score=0;for(const term of new Set(terms)){if(t.has(term))score+=4;else if(a.has(term))score+=2}if(title.length>4&&n.includes(title))score+=12;if(id===current&&score>0)score+=.5;return {id,score}}).filter(v=>v.score>0).sort((a,b)=>b.score-a.score);
 if(!scored.length||scored[0].score<2)return [];
 return scored.filter(v=>v.score>=Math.max(2,scored[0].score*.72)).slice(0,3).map(v=>v.id)
}
const FAQs=[
 [/\b(install|installation|home screen|download app|add to home)\b/,"For iPhone, open Toolbox in Safari and add it to the Home Screen as a web app. On Android, use Chrome's Install app or Add to Home screen option. Open the installed app online once and wait for Offline ready.",["installguide"]],
 [/\b(update|version|release|offline ready|offline setup|cache)\b/,"Use Home → Updates to check for a new version or prepare offline resources. Wait for Offline ready. Cached, verified media engines are reused across releases. Keep the app open while preparing.",["home"]],
 [/\b(privacy|upload(?:ed|ing|s)?|internet|online|offline|stored|storage|where.*files|data safe)\b/,"Toolbox processes regular utility files locally. Offline use requires the initial resource setup, and some device features depend on browser support. Feedback and issue forms need internet. Your alias and preferences are stored in this browser; this assistant never uploads your questions.",[]],
 [/\b(feedback|suggestion|feature request|idea)\b/,"You can share a rating or suggest improvements through the separate feedback form. Internet is required; you don't need an account.",["feedback"]],
 [/\b(bug|report (an )?issue|not working|broken|problem)\b/,"Try reopening the tool, check supported file formats and offline readiness, and retry with a small file. If it still fails, send an issue report with the tool name, steps and optional evidence. Avoid sharing sensitive files.",["report"]],
 [/\b(username|alias|profile|nickname|account)\b/,"Your optional alias is only a playful device-local nickname, not a global account or login. You can choose a new one in Appearance & about. No account is needed to use the tools.",["settings"]],
 [/\b(dark mode|night mode|light mode|theme|appearance|tour|walkthrough)\b/,"Open Appearance & about to select Light, Night or System mode. The guided Quick tour can be replayed there anytime.",["settings"]],
 [/\b(who (made|developed|created)|developer|author)\b/,"Personal Utility Toolbox was developed by Akshat Girdhar.",["settings"]],
 [/\b(download count|how many downloads|unique installs)\b/,"Archive downloads are download events, not unique people. The count is in Appearance & about. Toolbox does not track worldwide unique installs.",["settings"]]
];
function answer(q){const n=normalize(q);if(/\b(download count|how many downloads|unique installs)\b/.test(n))return {text:FAQs.at(-1)[1],ids:["settings"]};if(/\b(?:upload(?:ed|ing|s)?|privacy|private data|where (?:are |is )?(?:my )?(?:files|data) (?:stored|saved)|data safe)\b/.test(n))return {text:FAQs[2][1],ids:[]};const ids=choose(q);
 // Explicit utility phrases beat general FAQ words (e.g. offline speech to text).
 const explicit=ids.length&&((normalize(name(ids[0])).split(" ").length>=2&&n.includes(normalize(name(ids[0]))))||(/\b(speech|transcribe|subtitle|encrypt|decrypt|password|pdf|image|photo|qr|barcode|video|audio|pptx?|word|screen|file|zip|text|json|csv|timer|watermark|speaker)\b/.test(n)&&ids.length&&tokenize(q).length>=2));
 if(!explicit)for(const [r,text,links] of FAQs)if(r.test(n))return {text,ids:links};
 if(ids.length){lastTool=ids[0];return {text:name(ids[0])+"\n"+(guide[ids[0]]?.[1]||"Open the tool and follow the controls shown on its page.")+(ids.length>1?"\n\nOther tools that may help:":""),ids}}
 for(const [r,text,links] of FAQs)if(r.test(n))return {text,ids:links};
 if(/^(hi|hello|hey|thanks|thank you)$/.test(n))return {text:"Hello"+(alias?", "+alias:"")+"! Tell me what you want to do—compress a file, scan a QR, convert a document, or explore a tool.",ids:[]};
 return {text:"I can help with all "+tools.length+" Toolbox utilities, installation, privacy and updates. I don't know answers outside Toolbox. Try describing the task, for example “make a photo smaller” or “merge PDFs”.",ids:[]}
}
const log=$("assistantMessages"),suggestions=$("assistantSuggestions"),input=$("assistantInput");
function navigate(id){closeModal();byId.get(id)?.click()}
function append(text,kind,ids=[]){const node=document.createElement("div");node.className="assistant-message"+(kind==="user"?" user":"");node.textContent=text;for(const id of ids){if(!byId.has(id))continue;const b=document.createElement("button");b.type="button";b.className="assistant-tool-link";b.textContent="Open "+name(id)+" →";b.onclick=()=>navigate(id);node.append(b)}log.append(node);while(log.children.length>40)log.firstElementChild.remove();log.scrollTop=log.scrollHeight}
function greet(){append("Hey"+(alias?", "+alias:"")+"! ✧\nI'm your offline guide to "+tools.length+" tools. Tell me what you want to get done.","assistant")}
function ask(q){q=q.trim().slice(0,300);if(!q)return;append(q,"user");const r=answer(q);append(r.text,"assistant",r.ids);input.value=""}
function setSuggestions(){const current=activeTool(),questions=guide[current]?["How do I use "+name(current)+"?","Do my files get uploaded?","How do I report an issue?"]:["Make a photo smaller","Merge PDFs","Scan a payment QR","How do I install the app?"];suggestions.replaceChildren(...questions.map(q=>{const b=document.createElement("button");b.type="button";b.textContent=q;b.onclick=()=>ask(q);return b}))}
function showAssistant(){if(!openModal("assistantLayer","assistantClose"))return;if(!log.children.length)greet();setSuggestions();log.scrollTop=log.scrollHeight}
for(const id of ["drawerAssistant","homeAssistant","settingsAssistant","topAssistant"])$(id).onclick=showAssistant;
$("assistantClose").onclick=closeModal;$("assistantClear").onclick=()=>{log.replaceChildren();lastTool=null;greet()};$("assistantForm").onsubmit=e=>{e.preventDefault();ask(input.value)};
$("assistantLayer").addEventListener("click",e=>{if(e.target===$("assistantLayer"))closeModal()});$("privacyLayer").addEventListener("click",e=>{if(e.target===$("privacyLayer"))closeModal()});
document.addEventListener("keydown",e=>{if(!modal)return;if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();modal===$("identityLayer")?dismissIdentity():closeModal()}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();e.stopImmediatePropagation()}else if(e.key==="Tab"){const items=[...modal.querySelectorAll("button:not([disabled]),input:not([disabled])")].filter(x=>x.offsetParent!==null);if(!items.length)return;if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus()}}},true);
})();
