/* Native TV media playback when supported. No custom receiver, server or tracking. */
(()=>{
"use strict";
const $=id=>document.getElementById(id),video=$("castVideo"),picker=$("castConnect"),status=$("castStatus"),cap=$("castCapability");
let blobURL="",source=false,availabilityId=null,epoch=0;
const remote=video.remote,hasRemote=!!remote&&typeof remote.prompt==="function",hasAirplay=typeof video.webkitShowPlaybackTargetPicker==="function";
function platform(value){$("castAndroid").hidden=value==="ios";$("castIOS").hidden=value!=="ios";document.querySelectorAll("[data-cast-platform]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.castPlatform===value)))}
document.querySelectorAll("[data-cast-platform]").forEach(b=>b.onclick=()=>platform(b.dataset.castPlatform));platform(/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1?"ios":"android");
function capability(){cap.textContent=hasRemote||hasAirplay?"Browser media picker available. Actual TV compatibility and local-file playback vary.":"This browser does not expose a remote-media picker. Use the system screen-mirroring steps above.";picker.disabled=!source||!(hasRemote||hasAirplay)}
capability();
function say(message){status.textContent=message}
function removeWatch(){if(availabilityId!==null&&remote?.cancelWatchAvailability)remote.cancelWatchAvailability(availabilityId).catch(()=>{});availabilityId=null}
function release(){epoch++;removeWatch();video.pause();video.removeAttribute("src");video.load();if(blobURL)URL.revokeObjectURL(blobURL);blobURL="";source=false;capability()}
function setMedia(url,isLocal){release();const current=epoch;source=true;video.src=url;if(isLocal)blobURL=url;video.load();capability();say(isLocal?"Local media selected. Preview it, then open the TV picker if supported. Some receivers cannot fetch local files.":"Media URL selected. Playback requires access to the URL on this device and possibly the receiver.");
 if(hasRemote&&typeof remote.watchAvailability==="function"){remote.watchAvailability(available=>{if(current!==epoch)return;cap.textContent=available?"A remote playback device is available. Choose your TV.":"No compatible remote device reported yet; you can still try the native picker or system mirroring."}).then(id=>{if(current===epoch)availabilityId=id;else remote.cancelWatchAvailability(id).catch(()=>{})}).catch(()=>{})}
}
$("castFile").onchange=()=>{const f=$("castFile").files[0];if(!f)return;if(!/^(video|audio)\//.test(f.type)&&!/[.](mp4|mov|m4v|webm|ogg|mp3|wav|m4a|aac|flac|opus|mkv|avi)$/i.test(f.name)){say("Choose a supported video or audio file.");return}$("castUrl").value="";setMedia(URL.createObjectURL(f),true)};
$("castLoadUrl").onclick=()=>{let u;try{u=new URL($("castUrl").value.trim());if(u.protocol!=="https:"||u.username||u.password)throw Error()}catch{say("Enter a valid HTTPS media URL without embedded credentials.");return}$("castFile").value="";setMedia(u.href,false)};
picker.onclick=()=>{if(!source)return;try{if(hasAirplay){video.webkitShowPlaybackTargetPicker();say("AirPlay picker requested. Select a receiver on your device; Toolbox cannot guarantee a connection.")}else if(hasRemote){say("Opening the browser's TV picker…");remote.prompt().then(()=>{say(remote.state==="connected"?"Remote playback connected. Use the video's controls to manage playback.":"Picker completed. Check the receiver or use the system mirroring steps.")}).catch(e=>say(e?.name==="NotAllowedError"||e?.name==="AbortError"?"Picker canceled or unavailable. Try the native system mirroring steps.":"Could not open the remote playback picker. Try a compatible browser or system mirroring."))}}catch{say("The browser could not open the TV picker. Try built-in screen mirroring.")}};
if(remote)for(const event of ["connecting","connect","disconnect"])remote.addEventListener(event,()=>say(event==="connect"?"Remote playback connected.":event==="connecting"?"Connecting to remote playback device…":"Remote playback disconnected."));
video.addEventListener("webkitcurrentplaybacktargetiswirelesschanged",()=>say(video.webkitCurrentPlaybackTargetIsWireless?"AirPlay playback is connected.":"AirPlay playback is local or disconnected."));
video.addEventListener("error",()=>{if(source)say("This media could not be played. Check the file format, URL and browser support. Full-screen mirroring is another option.")});
$("castClear").onclick=()=>{release();$("castFile").value="";$("castUrl").value="";say("Media cleared. Select a new file or direct HTTPS media URL.")};
})();
