const {chromium}=require('playwright'),{spawn}=require('child_process'),assert=require('node:assert/strict');
(async()=>{const server=spawn('python',['-m','http.server','8802','--bind','127.0.0.1'],{stdio:'ignore'});let browser;try{
 await new Promise(r=>setTimeout(r,300));browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 const url='http://127.0.0.1:8802/',manifestURL='https://akshatgirdhar02.github.io/personal-utility-toolbox/manifest.webmanifest';
 for(const mode of ['installed','unrelated','error']){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
  const p=await ctx.newPage();await p.addInitScript(({mode,manifestURL})=>{localStorage.setItem('toolbox-alias-offered-v1','yes');localStorage.setItem('toolbox-launch-motion','off');localStorage.setItem('toolbox-tour-v1','seen');Object.defineProperty(navigator,'getInstalledRelatedApps',{value:async()=>{if(mode==='error')throw Error('blocked');return [{platform:'webapp',url:mode==='installed'?manifestURL:'https://other.invalid/manifest.webmanifest'}]}})},{mode,manifestURL});
  await p.goto(url);await p.waitForFunction(()=>window.toolboxStoreDetails);await p.evaluate(()=>document.querySelector('nav [data-section=updates]').click());await p.waitForFunction(()=>!document.querySelector('#pwaInstall').disabled);
  assert.equal(await p.locator('#pwaInstall').isHidden(),mode==='installed',mode);
  if(mode==='installed')assert.equal(await p.evaluate(()=>localStorage.getItem('toolbox-install-observed-v1')),'1');
  if(mode==='unrelated'){
   const m=await (await p.request.get(url+'manifest.webmanifest')).json();assert(m.related_applications.some(a=>a.platform==='webapp'&&a.url===manifestURL));
   await p.evaluate(()=>document.querySelector('nav [data-section=store]').click());
   const c=p.locator('button.bundle-card').first();await c.scrollIntoViewIfNeeded();
   const state=()=>c.evaluate(x=>({bg:getComputedStyle(x).backgroundImage,color:getComputedStyle(x).color}));
   for(const theme of ['light','dark']){
    await p.evaluate(t=>document.documentElement.dataset.theme=t,theme);
    const check=async()=>{const s=await state();assert.match(s.bg,/linear-gradient/);assert.equal(s.color,'rgb(255, 255, 255)')};
    await check();const b=await c.boundingBox(),cdp=await ctx.newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});await p.waitForTimeout(850);await check();await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});await check();await cdp.detach();
    await c.hover();await check();await c.focus();await check();
   }
   await c.click();assert(await p.locator('dialog.store-detail').isVisible());console.log('PASS emerald contrast on touch hold, cancel, hover and focus; collection opens');
  }
  await ctx.close();
 }
 console.log('PASS related installation positive, unrelated and unavailable API');
}finally{await browser?.close();server.kill()}})().catch(e=>{console.error(e);process.exit(1)})
