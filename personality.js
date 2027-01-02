/* Toolbox 2.2 — local identity and curated offline assistant. */
(()=>{
"use strict";
const $=id=>document.getElementById(id),nav=[...document.querySelectorAll('nav button[data-section]')],byId=new Map(nav.map(x=>[x.dataset.section,x])),special=new Set(["home","settings","installguide","report","feedback","workflows","learning","activity","presets","updates","privacycenter","about","store","myutilities","accessibility"]);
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
function renderAlias(){for(const id of ["drawerUsername","settingsUsername"])$(id).textContent=alias||(id==="drawerUsername"?"Choose your alias":"No alias yet");$("assistantHomeGreeting").textContent=alias?"Need a hand, "+alias.split(" ")[0]+"?":"Need a hand?";for(const id of ["drawerAvatar","settingsAvatar"]){$(id).textContent=alias?["✦","⚡","✧","◈","☄","★"][alias.length%6]:"✦"}document.dispatchEvent(new Event("toolbox:alias-change"))}
function markOffered(){offered=true;try{localStorage.setItem(seenKey,"yes")}catch{}}
function saveAlias(value){alias=value;markOffered();try{localStorage.setItem(storage,alias)}catch{}renderAlias()}
renderAlias();
let modal=null,modalFocus=null,locks=[],previousOverflow="";
function openModal(id,focus){if(modal||!$("tourLayer").hidden)return false;modalFocus=document.activeElement;if($("utilityDrawer").classList.contains("open"))$("menuClose").click();modal=$(id);modal.hidden=false;locks=[...document.querySelectorAll("#mainContent,.mobile-rail")].map(n=>[n,n.inert]);locks.forEach(([n])=>n.inert=true);previousOverflow=document.body.style.overflow;document.body.style.overflow="hidden";$(focus).focus({preventScroll:true});return true}
function closeModal(){if(!modal)return;const wasStudio=modal.id==="studioLayer";if(modal.id==="assistantLayer")cancelVoice();modal.hidden=true;modal=null;if(wasStudio)document.dispatchEvent(new Event("toolbox:studio-close"));locks.forEach(([n,v])=>n.inert=v);locks=[];document.body.style.overflow=previousOverflow;if(modalFocus?.isConnected&&modalFocus.offsetParent&&!modalFocus.closest("[inert]"))modalFocus.focus({preventScroll:true});else $("menuToggle").focus({preventScroll:true});modalFocus=null}
let pendingAlias="",generation=0,used=new Set(),waitTimer=0,stepTimer=0;
function identityStage(stage){for(const [k,id] of Object.entries({intro:"identityIntro",working:"identityWorking",reveal:"identityReveal"}))$(id).hidden=k!==stage;const dialog=$("identityLayer").querySelector("[role=dialog]");dialog.setAttribute("aria-labelledby",stage==="intro"?"identityTitle":stage==="reveal"?"identityName":"identityLine")}
function showIdentity(){if(!openModal("identityLayer","identityPick"))return;identityStage("intro");$("identityTitle").textContent=alias?"Ready for a new alter ego?":"A little hero energy.";$("identitySkip").textContent=alias?"Keep my alias":"Skip for now";$("identityPick").focus({preventScroll:true})}
function stopReveal(){generation++;clearTimeout(waitTimer);clearInterval(stepTimer)}
function dismissIdentity(){stopReveal();markOffered();closeModal();delete document.documentElement.dataset.welcomePending}
function generate(){stopReveal();const token=generation;let candidate;do{candidate=select(A)+" "+select(B)+" "+select(C)}while(used.has(candidate)||candidate===alias);used.add(candidate);pendingAlias=candidate;identityStage("working");$("identitySkip").focus({preventScroll:true});let i=random(lines.length);$("identityLine").textContent=lines[i];if(!reduced.matches)stepTimer=setInterval(()=>{$("identityLine").textContent=lines[(++i)%lines.length]},760);waitTimer=setTimeout(()=>{if(token!==generation||modal!==$("identityLayer"))return;clearInterval(stepTimer);$("identityName").textContent=pendingAlias;$("identityCelebration").textContent=select(celebrations);identityStage("reveal");$("identityAccept").focus({preventScroll:true})},reduced.matches?30:2450)}
$("identityPick").onclick=generate;$("identityReroll").onclick=generate;$("identitySkip").onclick=dismissIdentity;$("identityAccept").onclick=()=>{if(!pendingAlias)return;saveAlias(pendingAlias);dismissIdentity();document.dispatchEvent(new Event("toolbox:identity-selected"))};for(const id of ["drawerProfile","settingsProfile"])$(id).onclick=showIdentity;
function maybeOffer(){if(window.toolboxLaunch?.current()==="app"&&!alias&&!offered&&!location.hash&&$("brandLaunch").hidden&&!modal&&$("tourLayer").hidden&&!$("utilityDrawer").classList.contains("open"))showIdentity();else if(!$("brandLaunch").hidden)return;else delete document.documentElement.dataset.welcomePending}
if(window.toolboxLaunch?.current()==="app"&&!alias&&!offered&&!location.hash){if($("brandLaunch").hidden)maybeOffer();else{const observer=new MutationObserver(()=>{if($("brandLaunch").hidden){observer.disconnect();maybeOffer()}});observer.observe($("brandLaunch"),{attributes:true,attributeFilter:["hidden"]})}}
$("drawerPrivacy").onclick=()=>openModal("privacyLayer","privacyClose");$("privacyClose").onclick=closeModal;
/* One entry for each utility. The guide is small, deterministic, and deliberately
   does not answer questions outside this app. No inference service or telemetry. */
const guide={
resume:["resume cv ats job description keyword enhance improve career","Import a PDF, DOCX or TXT, or paste resume text. Paste an optional job description, analyze, review the advisory checks, approve suggested text edits and export an editable DOCX. No real ATS ranking or AI model is used; never add skills or metrics you cannot verify."],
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
tvcast:["cast phone tv television airplay chromecast smart view screen mirror mirroring wireless display","For full-phone mirroring, connect phone and compatible TV to the same Wi-Fi, then use Android Cast/Smart View or iPhone Control Centre → Screen Mirroring. For individual audio/video, open this tool and try the browser’s native remote-media picker. Not every browser, TV or local file supports it."],
randompick:["random number picker names coin flip choose lottery","Choose numbers, names or coin flip, set options, then generate a random result. It is for everyday selections, not security-critical randomness."]
};
const tools=[...byId.keys()].filter(x=>!special.has(x));
const normalize=s=>window.toolboxNormalize(s);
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
 [/\b(update|version|release|offline ready|offline setup|cache)\b/,"Use Home → Updates to check for a new version or prepare offline resources. Wait for Offline ready. Cached, verified media engines are reused across releases. Keep the app open while preparing.",["updates"]],
 [/\b(privacy|upload(?:ed|ing|s)?|internet|online|offline|stored|storage|where.*files|data safe)\b/,"Toolbox processes regular utility files locally. Offline use requires the initial resource setup, and some device features depend on browser support. Feedback and issue forms need internet. Your alias and preferences are stored in this browser; this assistant never uploads your questions.",[]],
 [/\b(feedback|suggestion|feature request|idea)\b/,"You can share a rating or suggest improvements through the separate feedback form. Internet is required; you don't need an account.",["feedback"]],
 [/\b(bug|report (an )?issue|not working|broken|problem)\b/,"Try reopening the tool, check supported file formats and offline readiness, and retry with a small file. If it still fails, send an issue report with the tool name, steps and optional evidence. Avoid sharing sensitive files.",["report"]],
 [/\b(username|alias|profile|nickname|account)\b/,"Your optional alias is only a playful device-local nickname, not a global account or login. You can choose a new one in Appearance & about. No account is needed to use the tools.",["settings"]],
 [/\b(dark mode|night mode|light mode|theme|appearance|tour|walkthrough)\b/,"Open Appearance & about to select Light, Night or System mode. The guided Quick tour can be replayed there anytime.",["settings"]],
 [/\b(who (made|developed|created)|developer|author)\b/,"Personal Utility Toolbox was developed by Akshat Girdhar. Open About Toolbox to find the verified LinkedIn profile.",["about"]],
 [/\b(download count|how many downloads|unique installs)\b/,"Archive downloads are download events, not unique people. The count is in Appearance & about. Toolbox does not track worldwide unique installs.",["settings"]]
];
// Independent intents are collected, rather than returning at the first match.
const extras=[
 [/\b(?:pin(?:ned|ning)?|shortcuts?)\b/,"Pin up to six tools from Appearance & about or use the home shortcut editor; reorder or remove them anytime.",["settings"]],
 [/\b(?:milestones?|badges?|achievements?|discovery progress)\b/,"My Activity separates visits from completed operations. Milestones unlock only when a verified result is generated, not just by opening a tool. Tracking is optional and local.",["activity"]],
 [/\b(?:avatar|accent|personalize|customize|customise|home cards?)\b/,"Customize your avatar, accent and home cards in Appearance & about. Your preferences stay here.",["settings"]],
 [/\b(?:launch|splash|logo animation|animation)\b/,"Enable or disable the launch animation in Appearance & about. Preview it there, or reopen Home after closing the app. Reduced motion takes priority.",["settings"]],
 [/\b(?:smart files?|file recommendation|which tool|sample lab|learning lab|demo|practice)\b/,"Smart files recommends tools from filename and type; the Learning Lab offers practice samples. Find both on Home.",["home"]],
 [/\b(?:assistant|chatbot)\b/,"Ask is your built-in offline guide. Ask about several Toolbox tasks together; no account or online AI is needed. It does not answer general questions.",[]]
];
const direct=[
 [/\b(?:watermark)\b.*\bpdf\b|\bpdf\b.*\bwatermark\b/,"pdfwatermark"],
 [/\b(?:sign|signature)\b.*\bpdf\b|\bpdf\b.*\b(?:sign|signature)\b/,"pdfsign"],
 [/\b(?:cast|mirror|mirroring|airplay|chromecast|smart view|wireless display)\b/,"tvcast"],
 [/\b(?:scan|read|decode|payment|upi|gpay|phonepe)\b.*\bqr\b|\bqr\b.*\b(?:scan|read|decode|payment)\b/,"qrscan"],
 [/\b(?:create|make|generate)\b.*\bqr\b|\bqr\b.*\b(?:creator|generator)\b/,"qr"],
 [/\b(?:compress|shrink|reduce|smaller)\b.*\bpdfs?\b|\bpdfs?\b.*\b(?:compress|shrink|reduce|smaller)\b/,"pdfcompress"],
 [/\b(?:merge|join|combine|split|extract pages?)\b.*\bpdfs?\b|\bpdfs?\b.*\b(?:merge|join|combine|split)\b/,"pdf"],
 [/\b(?:resize|dimensions|width|height)\b.*\b(?:images?|photos?|jpe?gs?|pngs?)\b/,"image"],
 [/\b(?:compress|shrink|reduce|smaller)\b.*\b(?:images?|photos?|jpe?gs?|pngs?)\b|\b(?:images?|photos?|jpe?gs?|pngs?)\b.*\b(?:compress|shrink|reduce|smaller)\b/,"imgcompress"],
 [/\b(?:remove|change|replace)\b.*\bbackground\b/,"background"],
 [/\b(?:unlock|remove password|decrypt)\b.*\bpdf\b/,"pdfunlock"],
 [/\b(?:protect|lock|encrypt|add password)\b.*\bpdf\b/,"pdfprotect"]
];
function toolResult(id){lastTool=id;return {text:name(id)+"\n"+(guide[id]?.[1]||"Open the tool and follow its controls."),ids:[id]}}
function answerSingle(q){const n=normalize(q);if(!n)return null;
 const exact=tools.find(id=>normalize(name(id))===n);if(exact)return toolResult(exact);
 const routes=[
 [/\b(?:learning (?:lab|assistant|center|centre)|learn(?:ing)? (?:tools|utilities)|practice lab|sample lab)\b/, "Learning Lab is where you can practise every utility. Tap Open Learning Lab below, search for a tool, then choose its guide or practice challenge. You can add the utility to your collection when ready.", "learning"],
 [/\b(?:utility store|tool store|app store|browse utilities|open (?:the )?store|go to (?:the )?store|add (?:a |an )?(?:tool|utility)|remove (?:a |an )?(?:tool|utility))\b/, "In Utility store, browse or search all 66 tools, discover curated collections, compare similar utilities, view screenshots and community ratings, then tap Add only for tools you want. Remove only removes the collection entry, not files or the offline engine.", "store"],
 [/\b(?:my utilities|my tools|my collection|hamburger|pin to menu)\b/, "My utilities contains only tools you explicitly add. If you upgraded from 3.0, confirm which previous suggestions you want to keep. Open an added tool’s listing and switch on Show in hamburger menu if desired. You can search every tool.", "myutilities"],
 [/\b(?:accessibility|font size|text size|high contrast|reduce motion)\b/, "Open Accessibility to choose text size, contrast and reduced motion. Changes apply on this device.", "accessibility"],
 [/\b(?:smart action|smart files?|file recommendation|which tool)\b/, "Choose a file in the Smart action center on Home. Toolbox recommends compatible tools and can load selected files into supported tools with your approval.", "home"],
 [/\b(?:workflow builder|smart workflows?|connect tools)\b/, "Open Smart workflows to choose a recipe or arrange compatible PDF or image operations in sequence, then run and review the result.", "workflows"]];
 routes.push([/\b(?:open settings|go to settings|settings page)\b/,"Open Settings to manage preferences and notifications.","settings"],[/\b(?:about toolbox|about the app|who made)\b/,"Open About Toolbox for product and developer details.","about"],[/\b(?:notifications?|alerts?|push)\b/,"Open Settings to manage installed-app notification preferences. Delivery depends on browser permissions and platform support.","settings"],[/\b(?:collections?|bundles?|community reviews?|ratings?|compare utilities|utility comparison|recommendations?|discover tools)\b/,"Open the Utility store to browse collections, compare tools, see approved community reviews and discover useful tools without adding them automatically.","store"],[/\b(?:presets?|saved settings)\b/,"Open Saved presets to manage reusable tool settings.","presets"],[/\b(?:activity|milestones?|achievements?|usage stats)\b/,"Open My activity to review completed tasks and local milestones.","activity"],[/\b(?:updates?|release notes?|version)\b/,"Open App & updates to check or apply a release after saving your work.","updates"],[/\b(?:privacy|storage|delete data|clear data)\b/,"Open Privacy & storage to review or remove local data.","privacycenter"],[/\b(?:workflow recipes?|workflow collections?)\b/,"Open Smart workflows to load a reusable recipe.","workflows"],[/\b(?:learning guide|practice|sample demo|how to learn|tutorials for all)\b/,"Open Learning Lab and choose a utility to begin a guided tutorial or practice.","learning"]);
 const routed=routes.filter(([r])=>r.test(n));
 const results=routed.map(([,text,id])=>({text,ids:[id]}));
 const f=[...FAQs,...extras];
 // Specific help requests outrank weak keyword matches.
 const checks=[
 /\b(?:install|installation|home screen|download app|add to home)\b/,
 /\b(?:update|updates|version|release|offline ready|offline setup|cache)\b/,
 /\b(?:privacy|private data|upload(?:ed|ing|s)?|where.*(?:files|data)|stored|storage|data safe|internet|online|offline)\b/,
 /\b(?:feedback|ratings?|suggestions?|feature requests?|suggest|ideas?)\b/,
 /\b(?:bugs?|issues?|errors?|not working|broken|problems?)\b/,
 /\b(?:username|alias|profile|nickname|account)\b/,
 /\b(?:dark mode|night mode|light mode|theme|appearance|tour|walkthrough|tutorial)\b/,
 f[7][0],f[8][0],...extras.map(x=>x[0])];
 for(let i=0;i<f.length;i++)if(checks[i].test(n)){
   if((routed.some(x=>x[2]==="learning")&&(i===6||i===13||i===14))||(i===1&&routed.some(x=>x[2]==="updates"))||(i===7&&routed.length)||(i===13&&routed.some(x=>x[2]==="learning"||x[2]==="home"))||(i===14&&routed.some(x=>x[2]==="learning")))continue;
   // Offline speech etc. are utility phrases, not a request about network access.
   if(i===2&&/\b(?:offline speech|offline transcription|offline converter)\b/.test(n)&&!/(?:work|require|need|without|internet|privacy|upload)/.test(n))continue;
   results.push({text:f[i][1],ids:f[i][2]});
 }
 const specifics=direct.filter(([r])=>r.test(n)),specific=specifics[0];
 const ids=specific?[specific[1]]:choose(q);
 const strong=ids.length&&(specific||n.includes(normalize(name(ids[0])))||/\b(?:pdf|pdfs|photo|photos|image|images|qr|pptx?|word|audio|video|barcode|zip|json|csv|speech|subtitle|watermark|timestamp|checksum|timer|speaker|heic|password)\b/.test(n)&&tokenize(q).length>=2);
 if(specifics.length>1)for(const [,id] of specifics.slice(1))results.push(toolResult(id));
 if(strong&&(!routed.length||specific||n.includes(normalize(name(ids[0]))))&&!(results.length&&/\b(?:upload|privacy|stored|data safe)\b/.test(n)&&!specific))results.unshift(toolResult(ids[0]));
 if(results.length)return results;
 if(ids.length&&tokenize(q).some(t=>!["what","where","who","capital","country","hello","thanks"].includes(t))&&(!/\b(?:capital|weather|news|president)\b/.test(n)))return [toolResult(ids[0])];
 if(/^(hi|hello|hey|thanks|thank you)$/.test(n))return [{text:"Hey"+(alias?", "+alias:"")+"! Ask about any Toolbox utility or combine a few questions.",ids:[]}];
 return null
}
function answer(q){
 const n=normalize(q),exact=tools.find(id=>normalize(name(id))===n); if(exact)return toolResult(exact);
 // Carry shared nouns/actions across conjunctions, e.g. “merge and compress PDFs”.
 const parts=q.split(/[?;\n]+|\s+(?:and\/or|and|or|also|then)\s+|\s*&\s*/i).map(x=>x.trim()).filter(Boolean);
 const object=n.match(/\b(pdfs?|images?|photos?|qr(?: codes?)?|videos?|audio|pptx?|word|jpe?gs?|pngs?)\b/)?.[0]||"";
 const action=n.match(/\b(merge|compress|resize|scan|create|convert|split|unlock|protect)\b/)?.[0]||"";
 const results=[];
 for(let part of parts){const pn=normalize(part);
  if(object&&/^(?:how to |how do i |can i )?(merge|compress|resize|scan|create|split|unlock|protect|convert)(?: it| them)?$/.test(pn))part+=" "+object;
  else if(action&&/^(pdfs?|images?|photos?|qr(?: codes?)?|videos?|audio|pptx?|word|jpe?gs?|pngs?)$/.test(pn)&&pn!==object)part=action+" "+part;
  if(/^(?:word|docx|pptx?|powerpoint|images?|png|jpe?g)$/.test(pn)&&/\bpdf (?:to|into)\b/.test(n))part="pdf to "+pn;
  const r=answerSingle(part);if(r)results.push(...(Array.isArray(r)?r:[r]));
 }
 // When conjunctions are part of a tool name or no segment makes sense, try the whole phrase.
 if(!results.length){const r=answerSingle(q);if(r)results.push(...(Array.isArray(r)?r:[r]))}
 const unique=[...new Map(results.map(r=>[r.text,r])).values()];
 if(unique.length)return {text:unique.map((r,i)=>unique.length>1?(i+1)+". "+r.text:r.text).join("\n\n"),ids:[...new Set(unique.flatMap(r=>r.ids))]};
 return {text:"I can help with all "+tools.length+" Toolbox utilities, installation, privacy and updates. I don't know answers outside Toolbox. Try describing the task, for example “make a photo smaller” or “merge PDFs”.",ids:[]}
}
window.toolboxAnswer=answer;
const log=$("assistantMessages"),suggestions=$("assistantSuggestions"),input=$("assistantInput");
function navigate(id){closeModal();byId.get(id)?.click()}
window.toolboxGuide=id=>guide[id]?.[1]||"";
const sampleFor={qr:"qr",qrscan:"qr",pdf:"pdf",image:"image",imgcompress:"imgcompress",jsonformat:"jsonformat",texttools:"texttools",pdfnumbers:"pdfnumbers"};
function append(text,kind,ids=[]){const node=document.createElement("div");node.className="assistant-message"+(kind==="user"?" user":"");node.textContent=text;for(const id of ids){if(!byId.has(id))continue;const b=document.createElement("button");b.type="button";b.className="assistant-tool-link";b.textContent="Open "+name(id)+" →";b.onclick=()=>navigate(id);node.append(b);if(guide[id]){const lesson=document.createElement("button");lesson.type="button";lesson.className="assistant-tool-link";lesson.textContent="Learn "+name(id)+" →";lesson.onclick=()=>{closeModal();window.toolboxTutorial?.(id)};node.append(lesson)}}if(kind==="assistant")for(const lesson of new Set(ids.map(id=>sampleFor[id]).filter(Boolean))){const b=document.createElement("button");b.type="button";b.className="assistant-tool-link assistant-sample-link";b.textContent="✧ Try "+({qr:"QR",pdf:"PDF merge",image:"image resize",imgcompress:"compression",jsonformat:"JSON",texttools:"text",pdfnumbers:"page numbering"}[lesson])+" sample →";b.onclick=()=>openStudio("demo",lesson);node.append(b)}log.append(node);while(log.children.length>40)log.firstElementChild.remove();log.scrollTop=log.scrollHeight}
function greet(){append("Hey"+(alias?", "+alias:"")+"! ✧\nI'm your offline guide to "+tools.length+" tools. Ask me about one or several tasks at once.","assistant")}
function ask(q,source="typed"){q=q.trim().slice(0,1200);if(!q)return;cancelVoice();append(q,"user");if(source==="voice"){const label=document.createElement("small");label.className="voice-origin";label.textContent="Voice question · reviewed transcript";log.lastElementChild.prepend(label)}const nextRe=/\b(next (step|operation)|what (should|can) i do next|what next|after this)\b/i;let r;if(nextRe.test(q)&&window.toolboxNext){r=window.toolboxNext(activeTool());const other=q.split(/\b(?:and|or|also)\b|[?;]/i).filter(part=>part.trim()&&!nextRe.test(part));if(other.length){const more=answer(other.join(" and "));r={text:r.text+"\n\n"+more.text,ids:[...new Set([...r.ids,...more.ids])]}}}else r=answer(q);append(r.text,"assistant",r.ids);const reply=log.lastElementChild;const copy=document.createElement("button");copy.type="button";copy.className="assistant-copy";copy.textContent="Copy answer";copy.onclick=async()=>{try{await navigator.clipboard.writeText(r.text);copy.textContent="Copied";setTimeout(()=>{if(copy.isConnected)copy.textContent="Copy answer"},1800)}catch{copy.textContent="Unable to copy — select text instead"}};reply.append(copy);input.value="";voiceDraft=false;log.scrollTop=log.scrollHeight}
// Voice questions reuse the same English-only, on-device Whisper engine as Offline speech to text.
// No browser speech recognition service, audio upload, transcription persistence or auto-send.
const mic=$("assistantMic"),voicePanel=$("assistantVoicePanel"),voiceStatus=$("assistantVoiceStatus"),voiceHint=$("assistantVoiceHint"),voiceTime=$("assistantVoiceTime"),voiceFinish=$("assistantVoiceFinish"),voiceCancel=$("assistantVoiceCancel"),voiceUpload=$("assistantVoiceUpload"),voiceFile=$("assistantVoiceFile"),send=$("assistantForm").querySelector('[type="submit"]');
let voiceState="idle",voiceDraft=false,voiceToken=0,recorder=null,stream=null,voiceTimer=0,voiceStarted=0,voiceAbort=null;
function setVoice(state,title,hint=""){voiceState=state;voicePanel.hidden=state==="idle";voicePanel.dataset.state=state;voiceStatus.textContent=title;voiceHint.textContent=hint;voiceTime.textContent="";voiceFinish.hidden=state!=="recording";voiceUpload.hidden=state!=="error"&&state!=="ready";mic.disabled=["permission","processing"].includes(state);mic.setAttribute("aria-pressed",String(state==="recording"));mic.setAttribute("aria-label",state==="recording"?"Stop recording":"Record voice question");send.disabled=["permission","recording","processing"].includes(state);voiceCancel.textContent=state==="review"?"Keep typing":"Cancel";if(state==="recording")voiceTime.textContent="0:00"}
function releaseVoice(){clearInterval(voiceTimer);voiceTimer=0;if(recorder){recorder.ondataavailable=recorder.onstop=recorder.onerror=null;try{if(recorder.state!=="inactive")recorder.stop()}catch{}recorder=null}if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}}
function cancelVoice(){voiceToken++;voiceAbort?.abort();voiceAbort=null;releaseVoice();voiceFile.value="";setVoice("idle","")}
function voiceError(message){releaseVoice();setVoice("error","Voice unavailable",message+" You can type instead or choose a short audio file.")}
async function transcribeVoice(file,token){if(token!==voiceToken)return;if(!file.size||file.size>8*1024*1024){voiceError("Choose a non-empty recording under 8 MB.");return}voiceAbort=new AbortController();setVoice("processing","Transcribing on this device…","This can take a moment. Your recording is not sent anywhere.");try{const result=await whisper43(file,t=>{if(token===voiceToken)voiceStatus.textContent=t},voiceAbort.signal,30);if(token!==voiceToken)return;const words=String(result?.result||"").trim().replace(/\[(?:BLANK_AUDIO|silence|no speech)\]/gi,"").trim();if(!words){voiceError("No clear speech was recognized. Try a quieter place.");return}input.value=(input.value.trim()?input.value.trim()+" ":"")+words;input.value=input.value.slice(0,1200);voiceDraft=true;setVoice("review","Review what I heard","Edit the question above if needed, then tap Send. Nothing is sent automatically.");input.focus({preventScroll:true})}catch(e){if(token===voiceToken)voiceError(e?.message||"Transcription failed.")}finally{if(token===voiceToken)voiceAbort=null}}
function stopRecording(){if(recorder?.state==="recording"){clearInterval(voiceTimer);recorder.stop();setVoice("processing","Finishing recording…","Your microphone is being released.")}}
async function startVoice(){if(voiceState==="recording"){stopRecording();return}if(["permission","processing"].includes(voiceState))return;cancelVoice();if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==="undefined"){voiceError("Microphone recording is not supported in this browser.");return}const token=++voiceToken;setVoice("permission","Waiting for microphone permission…","Allow access only if you want to record. English speech only.");try{const captured=await navigator.mediaDevices.getUserMedia({audio:true});if(token!==voiceToken||$("assistantLayer").hidden){captured.getTracks().forEach(t=>t.stop());return}stream=captured;const formats=["audio/webm;codecs=opus","audio/mp4","audio/ogg;codecs=opus"];const mimeType=formats.find(t=>MediaRecorder.isTypeSupported?.(t));recorder=new MediaRecorder(stream,mimeType?{mimeType}:undefined);const chunks=[];recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};recorder.onerror=()=>{if(token===voiceToken)voiceError("The recording failed.")};recorder.onstop=()=>{if(token!==voiceToken)return;const type=recorder?.mimeType||chunks[0]?.type||"audio/webm",blob=new Blob(chunks,{type});releaseVoice();transcribeVoice(blob,token)};recorder.start();voiceStarted=Date.now();setVoice("recording","Listening…","Speak in English, then tap Stop. Recording stops automatically after 25 seconds.");voiceTimer=setInterval(()=>{const secs=Math.floor((Date.now()-voiceStarted)/1000);voiceTime.textContent="0:"+String(Math.min(secs,25)).padStart(2,"0");if(secs>=25)stopRecording()},200)}catch(e){if(token===voiceToken)voiceError(e?.name==="NotAllowedError"?"Microphone permission was denied.":"Could not start the microphone.")}}
const voiceFileLink=document.createElement("button");voiceFileLink.type="button";voiceFileLink.textContent="Audio file";voiceFileLink.title="Choose a voice-question recording";voiceFileLink.onclick=()=>{if(!["permission","recording","processing"].includes(voiceState))voiceFile.click()};$("assistantDemo").before(voiceFileLink);mic.onclick=startVoice;voiceFinish.onclick=stopRecording;voiceCancel.onclick=cancelVoice;voiceUpload.onclick=()=>voiceFile.click();voiceFile.onchange=()=>{const f=voiceFile.files?.[0];if(!f)return;cancelVoice();const token=++voiceToken;transcribeVoice(f,token)};
mic.addEventListener("contextmenu",e=>{e.preventDefault();if(voiceState==="idle")setVoice("ready","Ask with your voice","Record using the microphone or select an existing English audio file (up to 30 seconds).")});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&["permission","recording","processing"].includes(voiceState))cancelVoice()});window.addEventListener("pagehide",cancelVoice);
function setSuggestions(){const current=activeTool(),questions=guide[current]?["What should I do next?","How do I use "+name(current)+"?","Do my files get uploaded?","How do I report an issue?"]:["Open Learning Lab","Open Utility store","Make a photo smaller","Merge PDFs","Feedback and report issues"];suggestions.replaceChildren(...questions.map(q=>{const b=document.createElement("button");b.type="button";b.textContent=q;b.onclick=()=>ask(q);return b}))}
function showAssistant(){if(!openModal("assistantLayer","assistantClose"))return;if(!log.children.length)greet();setSuggestions();log.scrollTop=log.scrollHeight}
for(const id of ["drawerAssistant","homeAssistant","settingsAssistant","topAssistant","railAssistant"])$(id).onclick=showAssistant;
function openStudio(mode,lesson){if(modal===$("assistantLayer"))closeModal();if(openModal("studioLayer","studioClose"))document.dispatchEvent(new CustomEvent("toolbox:studio-open",{detail:{mode,lesson}}))}
const practice=$("practiceCurrent");function updatePractice(){const id=activeTool();practice.hidden=!sampleFor[id];practice.onclick=()=>openStudio("demo",sampleFor[id])}
nav.forEach(b=>b.addEventListener("click",()=>queueMicrotask(updatePractice)));window.addEventListener("hashchange",updatePractice);updatePractice();
$("nextCurrent").onclick=()=>{showAssistant();ask("What should I do next?")};
$("drawerLab").onclick=()=>navigate("learning");
window.toolboxStudio=openStudio;window.toolboxAsk=showAssistant; $("homeSmartFiles").onclick=()=>openStudio("files");$("homeLearningLab").onclick=$("settingsLearningLab").onclick=$("assistantDemo").onclick=()=>openStudio("demo");$("studioClose").onclick=closeModal;$("studioLayer").addEventListener("click",e=>{if(e.target===$("studioLayer"))closeModal()});document.addEventListener("toolbox:studio-navigate",e=>{if(modal!==$("studioLayer"))return;closeModal();byId.get(e.detail)?.click()});
$("assistantClose").onclick=closeModal;$("assistantClear").onclick=()=>{cancelVoice();input.value="";voiceDraft=false;log.replaceChildren();lastTool=null;greet()};$("assistantForm").onsubmit=e=>{e.preventDefault();if(voiceState==="review"||voiceState==="idle")ask(input.value,voiceDraft?"voice":"typed")};
$("assistantLayer").addEventListener("click",e=>{if(e.target===$("assistantLayer"))closeModal()});$("privacyLayer").addEventListener("click",e=>{if(e.target===$("privacyLayer"))closeModal()});
document.addEventListener("keydown",e=>{if(!modal)return;if(e.key==="Escape"){e.preventDefault();e.stopImmediatePropagation();modal===$("identityLayer")?dismissIdentity():closeModal()}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){e.preventDefault();e.stopImmediatePropagation()}else if(e.key==="Tab"){const items=[...modal.querySelectorAll("button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled])")].filter(x=>x.offsetParent!==null);if(!items.length)return;if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0].focus()}}},true);
})();
