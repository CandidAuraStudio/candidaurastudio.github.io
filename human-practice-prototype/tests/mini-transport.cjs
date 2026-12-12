/* Mobile regression for the universal native-audio mini-player.
   No external audio is downloaded or played; playback state is simulated. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8');
const sw=fs.readFileSync(path.resolve(__dirname,'../sw.js'),'utf8');
const SW_REGISTER_PREFIX="navigator.serviceWorker.register('./sw.js?v=";
const registrationIndex=html.indexOf(SW_REGISTER_PREFIX);
assert.ok(registrationIndex>=0,'HeartClear must register a versioned service worker');
const shellVersion=html.slice(registrationIndex+SW_REGISTER_PREFIX.length).split("'")[0];
assert.ok(/^\d+$/.test(shellVersion),'Service worker registration must have a numeric version');
assert.ok(html.includes('HeartClear · HC v'+shellVersion),'Settings must display the active shell version');
assert.ok(sw.includes("const APP_CACHE='heartclear-v"+shellVersion+"'")||sw.includes("const APP_CACHE='heartclear-v"+shellVersion+"-"),'Service-worker shell cache must match the registration');
function assertAssetPrecached(file){
 const marker='<script src="./'+file+'?v=';
 const start=html.indexOf(marker);
 assert.ok(start>=0,file+' must be versioned in index.html');
 const version=html.slice(start+marker.length).split('"')[0];
 assert.ok(/^\d+$/.test(version),file+' must have a numeric version');
 assert.ok(sw.includes("'./"+file+"?v="+version+"'"),file+' must be precached with the same version');
}
assertAssetPrecached('hc-gita-original-audio-v163.js');
assertAssetPrecached('hc-mini-transport-v185.js');
assert.ok(sw.includes("const MEDIA_CACHE='heartclear-media-v1';"),'Personal offline media cache must remain unchanged');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true});
 await context.addInitScript(()=>{
  try{localStorage.setItem('sb-usowucqnxbzwleoyngty-auth-token',JSON.stringify({
   access_token:'hc-test-session-token',refresh_token:'hc-test-refresh-token',expires_at:2100000000,
   user:{id:'test-friend-v311',email:'friend@heartclear.test',user_metadata:{full_name:'Friend'}}
  }));}catch(_){}
 });
 const page=await context.newPage();
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base='http://127.0.0.1:8765/human-practice-prototype/';
 try{
  await page.goto(base,{waitUntil:'domcontentloaded',timeout:30000});
  await page.waitForFunction(()=>!!window.hcMiniTransport,{timeout:12000});
  const targets=['hcGenesisAudio','hcQuranMeaningAudio','soundLabAudio','bookAudioEl','fearAudio','adhkarAudio','audio'];
  await page.evaluate(targets=>{
   window.__activeTestTrack='hcGenesisAudio';
   window.__testTracks={};
   for(const id of targets){
    const el=document.getElementById(id);
    if(!el)throw Error('Native audio missing: '+id);
    const data={time:30,duration:240};
    window.__testTracks[id]=data;
    // Setting an MP3 URL is not required for this simulated transport test.
    el.setAttribute('src','./test-audio-transport-only.mp3');
    Object.defineProperty(el,'paused',{configurable:true,get:()=>window.__activeTestTrack!==id});
    Object.defineProperty(el,'currentTime',{configurable:true,get:()=>data.time,set:v=>{data.time=Number(v)}});
    Object.defineProperty(el,'duration',{configurable:true,get:()=>data.duration});
    Object.defineProperty(el,'error',{configurable:true,get:()=>null});
    Object.defineProperty(el,'fastSeek',{configurable:true,value:v=>{data.time=Number(v)}});
   }
   // This test simulates an already playing track. Real HTMLMediaElement play clears fresh-home.
   document.body.classList.remove('hc-fresh-home');
   localStorage.setItem('heartclearActiveMedia','genesis');
   renderGlobalMini();
  },targets);
  assert.equal(await page.locator('#globalMini').evaluate(el=>el.classList.contains('show')),true);
  assert.match(await page.locator('#hcMiniPrev').getAttribute('aria-label'),/Previous chapter/);
  assert.match(await page.locator('#hcMiniNext').getAttribute('aria-label'),/Next chapter/);
  const input=page.locator('#hcMiniSeekRange');
  for(const id of targets){
   await page.evaluate(id=>{
    window.__activeTestTrack=id;
    const x=window.__testTracks[id];x.time=30;
    renderGlobalMini();
   },id);
   assert.equal(await page.locator('#globalMini').evaluate(el=>el.classList.contains('show')),true,'Mini hidden: '+id);
   const miniVisible=await page.locator('#hcMiniNext').isVisible();
   if(!miniVisible){const detail=await page.evaluate(()=>{const e=document.getElementById('globalMini'),button=document.getElementById('hcMiniNext');return {screen:document.querySelector('.screen.active')?.id,body:document.body.className,miniClass:e.className,miniDisplay:getComputedStyle(e).display,miniVisibility:getComputedStyle(e).visibility,buttonDisplay:getComputedStyle(button).display,parentRect:e.getBoundingClientRect().toJSON(),buttonRect:button.getBoundingClientRect().toJSON()}});throw Error('Mini next invisible for '+id+': '+JSON.stringify(detail))}
   await page.locator('#hcMiniForward10').click();
   assert.equal(await page.evaluate(id=>window.__testTracks[id].time,id),40,'10-second forward failed: '+id);
   await page.locator('#hcMiniBack10').click();
   assert.equal(await page.evaluate(id=>window.__testTracks[id].time,id),30,'10-second rewind failed: '+id);
   await page.locator('#hcMiniRestart').click();
   assert.equal(await page.evaluate(id=>window.__testTracks[id].time,id),0,'Restart failed: '+id);
   await page.evaluate(id=>{window.__testTracks[id].time=30},id);
   await page.locator('#hcMiniVolume').evaluate(el=>{
    el.value='0.35';
    el.dispatchEvent(new Event('input',{bubbles:true}));
   });
   const volume=await page.evaluate(id=>document.getElementById(id).volume,id);
   assert.ok(Math.abs(volume-0.35)<0.02,'Volume failed: '+id);
   await input.evaluate(el=>{
    el.value='500';
    el.dispatchEvent(new Event('input',{bubbles:true}));
    el.dispatchEvent(new Event('change',{bubbles:true}));
   });
   assert.equal(await page.evaluate(id=>window.__testTracks[id].time,id),120,'Scrubber failed: '+id);
  }
  await page.locator('#hcMiniSpeed').click();
  assert.equal(await page.locator('#hcMiniSpeed').innerText(),'1.25×');
  await page.evaluate(()=>{
   window.__miniNavigation=[];
   window.hcGenesisStep=direction=>window.__miniNavigation.push(direction);
   window.__activeTestTrack='hcGenesisAudio';
   renderGlobalMini();
  });
  assert.match(await page.locator('#hcMiniPrev').getAttribute('aria-label'),/Previous chapter/);
  assert.match(await page.locator('#hcMiniNext').getAttribute('aria-label'),/Next chapter/);
  await page.locator('#hcMiniPrev').click();
  await page.locator('#hcMiniNext').click();
  assert.deepEqual(await page.evaluate(()=>window.__miniNavigation),[-1,1],
   'Previous/next must navigate chapters, not seek');
  // On Home, the bar remains fixed while the underlying page stays scrollable.
  await page.evaluate(()=>{
   window.__activeTestTrack='hcGenesisAudio';
   renderGlobalMini();window.scrollTo(0,0);
  });
  const bar=await page.locator('#globalMini').boundingBox();
  await page.mouse.move(bar.x+bar.width/2,bar.y+5);
  await page.mouse.wheel(0,675);
  await page.waitForTimeout(150);
  const scroll=await page.evaluate(()=>({y:window.scrollY,visible:document.getElementById('globalMini').classList.contains('show'),bodyClass:document.body.classList.contains('hc-mini-visible')}));
  if(!(scroll.y>90)){
    const info=await page.evaluate(()=>{
      const app=document.querySelector('.app'),home=document.getElementById('home'),bubble=document.getElementById('hcBubbleHome'),root=document.scrollingElement;
      const before=window.scrollY;
      window.scrollTo(0,300);
      return {before,after:window.scrollY,windowH:innerHeight,docH:root.scrollHeight,htmlOverflow:getComputedStyle(document.documentElement).overflowY,bodyOverflow:getComputedStyle(document.body).overflowY,appH:app?.getBoundingClientRect().height,homeH:home?.getBoundingClientRect().height,bubbleH:bubble?.getBoundingClientRect().height,active:document.querySelector('.screen.active')?.id,homeClass:home?.className,bodyClass:document.body.className};
    });
    throw Error('Page did not scroll under mini-player: '+JSON.stringify({...scroll,info}));
  }
  assert.ok(scroll.visible&&scroll.bodyClass,'Mini-player disappeared while scrolling');
  assert.deepEqual(errors,[],'First-party page errors');
  console.log('PASS: all 7 native sources support ±10-second skip, restart, volume, scrub, and speed; previous/next navigation and scrolling remain available');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
