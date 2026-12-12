/* HeartClear v308 — Playwright Chromium verification on 390x844 (mobile) & 1280x800 (desktop).
   Strict 60-second timeout, aborts external CDNs, closes browser + server in finally, exits cleanly.
   Verifies Closing Stillness stop-on-exit (Skip/Finish, Done, Practice again, nav, Explore overlay,
   backgrounding via visibilitychange/pagehide, audio overlap guard) and 6-tab navigation / Back
   across viewports with 0 uncaught pageerrors.
   Run: node human-practice-prototype/tests/hc-v308-stillness-and-nav-browser.cjs */
'use strict';
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');

const TIMEOUT_MS=60000;
const watchdog=setTimeout(()=>{
 console.error('FAIL: Playwright verification exceeded strict 60s timeout');
 process.exit(1);
},TIMEOUT_MS);
watchdog.unref?.();

const repoRoot=path.resolve(__dirname,'../..');
const MIME={
 '.html':'text/html; charset=utf-8',
 '.js':'application/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8',
 '.svg':'image/svg+xml',
 '.png':'image/png',
 '.jpg':'image/jpeg',
 '.jpeg':'image/jpeg',
 '.webmanifest':'application/manifest+json',
 '.json':'application/json; charset=utf-8',
 '.mp3':'audio/mpeg',
 '.m4a':'audio/mp4',
 '.ogg':'audio/ogg',
 '.wav':'audio/wav'
};

function startStaticServer(){
 const server=http.createServer((req,res)=>{
  const reqPath=decodeURIComponent((req.url||'/').split('?')[0]);
  let filePath=path.join(repoRoot,reqPath);
  if(reqPath.endsWith('/'))filePath=path.join(filePath,'index.html');
  if(!filePath.startsWith(repoRoot)){res.writeHead(403);res.end();return}
  fs.stat(filePath,(err,stat)=>{
   if(err||!stat.isFile()){res.writeHead(404);res.end('Not found');return}
   const ext=path.extname(filePath).toLowerCase();
   const headers={'Content-Type':MIME[ext]||'application/octet-stream','Accept-Ranges':'bytes'};
   const range=req.headers.range;
   if(range){
    const m=/bytes=(\d+)-(\d*)/.exec(range);
    if(m){
     const start=Number(m[1]);
     const end=m[2]?Math.min(Number(m[2]),stat.size-1):stat.size-1;
     if(start<stat.size&&end>=start){
      res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${stat.size}`,'Content-Length':end-start+1});
      fs.createReadStream(filePath,{start,end}).pipe(res);
      return;
     }
    }
   }
   res.writeHead(200,{...headers,'Content-Length':stat.size});
   fs.createReadStream(filePath).pipe(res);
  });
 });
 return new Promise((resolve,reject)=>{
  server.once('error',reject);
  server.listen(0,'127.0.0.1',()=>resolve(server));
 });
}

async function runViewportChecks(browser,origin,label,viewport){
 const isMobile=viewport.width<700;
 const context=await browser.newContext({
  viewport,isMobile,hasTouch:isMobile,serviceWorkers:'block',reducedMotion:'reduce'
 });
 await context.addInitScript(()=>{
  try{localStorage.setItem('sb-usowucqnxbzwleoyngty-auth-token',JSON.stringify({
   access_token:'hc-test-session-token',refresh_token:'hc-test-refresh-token',expires_at:2100000000,
   user:{id:'test-friend-v311',email:'friend@heartclear.test',user_metadata:{full_name:'Friend'}}
  }));}catch(_){}
 });
 const page=await context.newPage();
 page.setDefaultTimeout(12000);
 const pageErrors=[];
 page.on('pageerror',err=>pageErrors.push(err.stack||err.message));
 page.on('dialog',d=>d.dismiss());

 await page.route('**/*',route=>{
  const reqUrl=route.request().url();
  if(reqUrl.startsWith(origin)||reqUrl.startsWith('data:')||reqUrl.startsWith('blob:'))return route.continue();
  return route.abort();
 });

 try{
  await page.goto(origin+'/human-practice-prototype/',{waitUntil:'domcontentloaded',timeout:20000});
  await page.waitForFunction(()=>!document.documentElement.classList.contains('hc-booting'),{timeout:12000});
  await page.locator('#home.active').waitFor({timeout:12000});

  // 1. Version stamp & locked 6-tab bottom dock order + geometry.
  assert.equal((await page.locator('#settings .app-version').textContent()).trim(),'HeartClear · HC v310',label+' version stamp');
  const expectedOrder=['hcFlowDockHome','hcFlowDockListen','hcCinemaReels','hcCinemaExplore','hcCinemaLibrary','hcCinemaSettings'];
  const actualOrder=await page.locator('#hcFlowDock > button').evaluateAll(nodes=>nodes.map(n=>n.id));
  assert.deepEqual(actualOrder,expectedOrder,label+' locked 6-tab dock order');
  const dockBox=await page.locator('#hcFlowDock').boundingBox();
  assert.ok(dockBox&&dockBox.x>=-1&&dockBox.x+dockBox.width<=viewport.width+2,label+' dock fits viewport');

  const isActive=id=>page.locator('#'+id).evaluate(el=>el.classList.contains('active'));
  const currentTab=()=>page.locator('#hcFlowDock button[aria-current="page"]').evaluateAll(nodes=>nodes.map(n=>n.id));

  assert.deepEqual(await currentTab(),['hcFlowDockHome'],label+' Home highlighted');

  // 2. 6-tab switching + Back stack unwinding (zero Settings<->History loop, zero Collection<->Library loop).
  await page.locator('#hcFlowDockListen').click();
  assert.equal(await isActive('hcListening'),true,label+' Listen active');
  assert.deepEqual(await currentTab(),['hcFlowDockListen'],label+' Listen aria-current');

  await page.locator('#hcCinemaLibrary').click();
  assert.equal(await isActive('library'),true,label+' Library active');
  assert.deepEqual(await currentTab(),['hcCinemaLibrary'],label+' Library aria-current');

  // Library -> Collection -> inline ‹ Library -> top Back returns to Listen (not back into Collection).
  await page.evaluate(()=>openCollection('audio'));
  assert.equal(await isActive('collection'),true,label+' Collection active');
  await page.locator('#collection .collection-back').first().click();
  assert.equal(await isActive('library'),true,label+' Inline Back to Library');
  await page.locator('#hcFlowBack').click();
  assert.equal(await isActive('hcListening'),true,label+' Top Back unwinds to Listen without re-entering Collection');

  // Settings -> History -> inline Back -> top Back unwinds cleanly to Listen -> Home.
  await page.locator('#hcCinemaSettings').click();
  assert.equal(await isActive('settings'),true,label+' Settings active');
  assert.deepEqual(await currentTab(),['hcCinemaSettings'],label+' Settings aria-current');
  await page.locator('#settings button[onclick="show(\'history\')"]').click();
  assert.equal(await isActive('history'),true,label+' History active');
  assert.deepEqual(await currentTab(),['hcCinemaSettings'],label+' History maps to Settings tab');
  await page.locator('#history button[onclick="hcBackFromHistory()"]').click();
  assert.equal(await isActive('settings'),true,label+' Back from History lands on Settings');
  await page.locator('#hcFlowBack').click();
  assert.equal(await isActive('hcListening'),true,label+' Back from Settings does NOT loop back to History');
  await page.locator('#hcFlowBack').click();
  assert.equal(await isActive('home'),true,label+' Back reaches Home');

  // 3. Reels opened from Settings returns to Settings on Close (and stops any media/no stuck reels class).
  await page.locator('#hcCinemaSettings').click();
  assert.equal(await isActive('settings'),true);
  await page.locator('#hcCinemaReels').click();
  assert.equal(await isActive('hcReels'),true,label+' Reels active');
  assert.equal(await page.evaluate(()=>document.body.classList.contains('hc-reels-active')),true);
  await page.locator('#hcReels .hc-reels-back').click();
  assert.equal(await isActive('settings'),true,label+' Close Reels returns to Settings');
  assert.equal(await page.evaluate(()=>document.body.classList.contains('hc-reels-active')),false);

  // 4. Explore overlay from Settings -> Recipes / Bible / Traditional Kitchen activates Home detail cleanly, Back returns to Settings.
  await page.locator('#hcCinemaExplore').click();
  assert.equal(await page.locator('#hcFlowExplore').isVisible(),true,label+' Explore visible');
  assert.equal(await page.locator('#hcCinemaExplore').getAttribute('aria-expanded'),'true');
  await page.locator('#hcFlowExploreGrid button').filter({hasText:'Recipes'}).first().click();
  assert.equal(await isActive('home'),true,label+' Recipes activates #home');
  assert.equal(await page.locator('#home').evaluate(el=>el.classList.contains('hc-bubble-detail')&&el.dataset.hcbDetail==='recipes'),true);
  assert.equal(await page.locator('#hcFlowExplore').evaluate(el=>el.hidden),true,label+' Explore closed after choosing');
  await page.locator('#hcFlowBack').click();
  assert.equal(await isActive('settings'),true,label+' Back from Recipes returns to Settings');
  assert.equal(await page.locator('#home').evaluate(el=>el.classList.contains('hc-bubble-detail')),false);
  assert.equal(await page.evaluate(()=>document.body.classList.contains('hc-bubble-detail-on')),false);

  // Explore -> Escape closes overlay cleanly.
  await page.locator('#hcCinemaExplore').click();
  assert.equal(await page.locator('#hcFlowExplore').isVisible(),true);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#hcFlowExplore').evaluate(el=>el.hidden),true,label+' Escape closes Explore');
  assert.equal(await page.locator('#hcCinemaExplore').getAttribute('aria-expanded'),'false');
  assert.equal(await page.evaluate(()=>document.body.classList.contains('hc-flow-modal-open')),false);

  // 5. Real Closing Stillness MP3 + stop-on-exit verification (opt-in off, opt-in on, Skip/Finish,
  // Done, Practice again, Back out of completion, Explore overlay, visibilitychange hidden, pagehide,
  // and no audio overlap with other players or globalMini hijack).
  await page.locator('#hcFlowDockHome').click();
  assert.equal(await isActive('home'),true);

  const stillness=await page.evaluate(async()=>{
   const el=document.getElementById('hcClosingAudio');
   const status=document.getElementById('hcClosingSoundStatus');
   const skipBtn=document.getElementById('hcClosingFinishBtn');
   const other=document.getElementById('soundLabAudio');
   const result={};

   // Ensure local MP3 metadata loads from local static server.
   if(el.readyState<1){
    await new Promise(resolve=>{
     const done=()=>resolve();
     el.addEventListener('loadedmetadata',done,{once:true});
     el.addEventListener('error',done,{once:true});
     el.load();
     setTimeout(done,3000);
    });
   }
   result.mp3Duration=Number.isFinite(el.duration)?Math.round(el.duration):0;

   // A. Opt-in OFF by default: completeSession(true) must NOT start closing stillness.
   localStorage.removeItem('heartclearClosingAutoplay');
   hcClosingAutoplayFallback=false;
   show('practices');
   show('player');
   completeSession(true);
   result.offByDefaultPaused=el.paused;
   result.skipBtnVisible=!!skipBtn&&skipBtn.offsetHeight>0;

   // B. Opt-in ON: completeSession(true) attempts play; simulate active playback & verify Skip/Finish.
   show('home');
   hcToggleClosingAutoplay();
   result.optInStored=localStorage.getItem('heartclearClosingAutoplay');
   show('practices');
   show('player');
   completeSession(true);
   try{await el.play()}catch(_){}
   try{el.currentTime=12}catch(_){}
   hcClosingActive=true;
   skipBtn.click();
   result.afterSkip={paused:el.paused,time:el.currentTime,active:hcClosingActive,status:status.textContent};

   // C. Leaving #completion via Done stops closing stillness and returns Home.
   try{await el.play()}catch(_){}
   try{el.currentTime=8}catch(_){}
   hcClosingActive=true;
   doneCompletion();
   result.afterDone={screen:document.querySelector('.screen.active')?.id,paused:el.paused,time:el.currentTime,active:hcClosingActive};

   // D. Leaving #completion via Practice again stops closing stillness.
   show('completion');
   try{await el.play()}catch(_){}
   try{el.currentTime=9}catch(_){}
   hcClosingActive=true;
   repeatPractice();
   result.afterRepeat={screen:document.querySelector('.screen.active')?.id,paused:el.paused,time:el.currentTime,active:hcClosingActive};

   // E. Top Back (#hcFlowBack) from #completion skips cleared #player, lands on practices/home, stops closing stillness.
   show('home');show('practices');show('player');show('completion');
   try{await el.play()}catch(_){}
   try{el.currentTime=7}catch(_){}
   hcClosingActive=true;
   document.getElementById('hcFlowBack').click();
   result.afterBackFromCompletion={screen:document.querySelector('.screen.active')?.id,paused:el.paused,time:el.currentTime,active:hcClosingActive};

   // F. Opening Explore overlay from #completion stops closing stillness immediately.
   show('completion');
   try{await el.play()}catch(_){}
   try{el.currentTime=6}catch(_){}
   hcClosingActive=true;
   document.getElementById('hcCinemaExplore').click();
   result.afterExploreOverlay={exploreOpen:!document.getElementById('hcFlowExplore').hidden,paused:el.paused,time:el.currentTime,active:hcClosingActive};
   document.getElementById('hcFlowExploreClose').click();

   // G. Backgrounding (visibilitychange hidden + pagehide) stops closing stillness.
   try{await el.play()}catch(_){}
   try{el.currentTime=5}catch(_){}
   hcClosingActive=true;
   Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});
   document.dispatchEvent(new Event('visibilitychange'));
   result.afterHidden={paused:el.paused,time:el.currentTime,active:hcClosingActive};
   Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});

   try{await el.play()}catch(_){}
   try{el.currentTime=4}catch(_){}
   hcClosingActive=true;
   window.dispatchEvent(new Event('pagehide'));
   result.afterPagehide={paused:el.paused,time:el.currentTime,active:hcClosingActive};

   // H. Audio overlap guard + zero globalMini hijack.
   hcClosingActive=true;
   other.dispatchEvent(new Event('play'));
   result.afterOtherPlayerPlay={paused:el.paused,time:el.currentTime,active:hcClosingActive};
   result.miniNotHijacked=getActiveMediaState()?.key!=='extra-hcClosingAudio';

   // Restore opt-in OFF and return Home cleanly.
   hcToggleClosingAutoplay();
   show('home');
   return result;
  });

  assert.ok(stillness.mp3Duration>=115,label+' local 2-min stillness MP3 loaded ('+stillness.mp3Duration+'s)');
  assert.equal(stillness.offByDefaultPaused,true,label+' opt-in off by default');
  assert.equal(stillness.skipBtnVisible,true,label+' Skip/Finish button visible');
  assert.equal(stillness.optInStored,'1',label+' opt-in persists');
  assert.equal(stillness.afterSkip.paused,true,label+' Skip pauses audio');
  assert.equal(stillness.afterSkip.time,0,label+' Skip resets position');
  assert.equal(stillness.afterSkip.active,false,label+' Skip clears active state');
  assert.match(stillness.afterSkip.status,/Closing sound finished/,label+' Skip updates status');
  assert.equal(stillness.afterDone.screen,'home');
  assert.equal(stillness.afterDone.paused,true);
  assert.equal(stillness.afterDone.time,0);
  assert.equal(stillness.afterDone.active,false);
  assert.equal(stillness.afterRepeat.screen,'player');
  assert.equal(stillness.afterRepeat.paused,true);
  assert.equal(stillness.afterRepeat.time,0);
  assert.equal(stillness.afterRepeat.active,false);
  assert.equal(stillness.afterBackFromCompletion.screen,'practices',label+' Back from completion skips cleared player');
  assert.equal(stillness.afterBackFromCompletion.paused,true);
  assert.equal(stillness.afterBackFromCompletion.active,false);
  assert.equal(stillness.afterExploreOverlay.exploreOpen,true);
  assert.equal(stillness.afterExploreOverlay.paused,true);
  assert.equal(stillness.afterExploreOverlay.active,false);
  assert.equal(stillness.afterHidden.paused,true);
  assert.equal(stillness.afterHidden.time,0);
  assert.equal(stillness.afterHidden.active,false);
  assert.equal(stillness.afterPagehide.paused,true);
  assert.equal(stillness.afterPagehide.time,0);
  assert.equal(stillness.afterPagehide.active,false);
  assert.equal(stillness.afterOtherPlayerPlay.paused,true);
  assert.equal(stillness.afterOtherPlayerPlay.active,false);
  assert.equal(stillness.miniNotHijacked,true);

  assert.deepEqual(pageErrors,[],label+' must have 0 uncaught pageerrors');
  console.log('PASS ['+label+' '+viewport.width+'x'+viewport.height+']: HC v308 6-tab nav, Back unwinding, overlays, Closing Stillness stop-on-exit (MP3 '+stillness.mp3Duration+'s), 0 pageerrors');
 }finally{
  await context.close();
 }
}

(async()=>{
 let server=null,browser=null;
 try{
  server=await startStaticServer();
  const origin='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
  await runViewportChecks(browser,origin,'mobile',{width:390,height:844});
  await runViewportChecks(browser,origin,'desktop',{width:1280,height:800});
  console.log('PASS: HC v308 Playwright Chromium verification complete (mobile 390x844 + desktop 1280x800, 0 pageerrors)');
 }finally{
  clearTimeout(watchdog);
  if(browser)await browser.close().catch(()=>{});
  if(server)await new Promise(resolve=>server.close(resolve));
 }
})().then(()=>process.exit(0)).catch(err=>{
 clearTimeout(watchdog);
 console.error('FAIL:',err.stack||err);
 process.exit(1);
});
