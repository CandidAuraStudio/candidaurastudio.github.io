/* HeartClear current mobile navigation & Closing Stillness QA (v308).
   Tests real visible six-tab dock, active indicators, Back/overlay cleanup,
   preserved history, and Closing Stillness stop-on-exit behavior. */
'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');

const MAX_RUNTIME_MS=55000;
const timer=setTimeout(()=>{
 console.error('FAIL: heartclear-navigation-qa timed out after '+MAX_RUNTIME_MS+'ms');
 process.exit(1);
},MAX_RUNTIME_MS);
timer.unref?.();

(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  const url=process.env.HEARTCLEAR_QA_URL||'http://127.0.0.1:8765/human-practice-prototype/';
  const origin=new URL(url).origin;
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block',reducedMotion:'reduce'});
  const page=await context.newPage();
  page.setDefaultTimeout(15000);
  const errors=[];
  page.on('pageerror',e=>{if(e.message!=='writeEmbed is not defined')errors.push(e.message)});
  page.on('dialog',d=>d.dismiss());
  await page.route('**/*',route=>{
   const reqUrl=route.request().url();
   if(reqUrl.startsWith(origin)||reqUrl.startsWith('data:')||reqUrl.startsWith('blob:'))return route.continue();
   return route.abort();
  });

  await page.goto(url,{waitUntil:'domcontentloaded',timeout:25000});
  await page.waitForFunction(()=>!document.documentElement.classList.contains('hc-booting'),{timeout:15000});
  await page.waitForSelector('#home.active',{timeout:15000});

  const ids=await page.evaluate(()=>{
   const counts=new Map();
   for(const el of document.querySelectorAll('[id]'))counts.set(el.id,(counts.get(el.id)||0)+1);
   return [...counts].filter(([,n])=>n>1);
  });
  assert.deepEqual(ids,[],'No duplicate DOM IDs');

  const missing=await page.evaluate(()=>{
   const found=[];
   for(const element of document.querySelectorAll('[onclick],[onchange]')){
    for(const key of ['onclick','onchange']){
     const expression=element.getAttribute(key)||'';
     const m=expression.match(/^\s*(?:return\s+)?([A-Za-z_$][\w$]*)\s*\(/);
     if(m&&m[1]!=='if'&&typeof window[m[1]]!=='function')found.push(key+': '+m[1]);
    }
   }
   return [...new Set(found)];
  });
  assert.deepEqual(missing,[],'No broken legacy inline handlers');

  const dock=page.locator('#hcFlowDock');
  const idsOrdered=['hcFlowDockHome','hcFlowDockListen','hcCinemaReels','hcCinemaExplore','hcCinemaLibrary','hcCinemaSettings'];
  for(const id of idsOrdered)assert.equal(await page.locator('#'+id).count(),1,'Dock action mounted '+id);
  assert.equal(await dock.locator('button').count(),6,'Exactly six navigational actions');
  assert.deepEqual(await dock.locator(':scope > button').evaluateAll(nodes=>nodes.map(node=>node.id)),idsOrdered,'Reels must be third in the exact locked six-tab order');
  assert.equal(await page.locator('#hcFlowDockSearch').count(),0,'Search must not replace Reels in dock');

  const check=async id=>assert.equal(await page.locator('#'+id).evaluate(el=>el.classList.contains('active')),true,'Active screen '+id);
  const checkCurrent=async btnId=>assert.equal(await page.locator('#'+btnId).getAttribute('aria-current'),'page','Dock aria-current on '+btnId);

  assert.equal(await page.locator('#hcTopSettingsAction').isVisible(),false,'Old top Settings control is not an active navigation affordance');

  // 1. All 6 dock tabs switch cleanly with accurate aria-current and locked dock order.
  await page.locator('#hcFlowDockListen').click();await check('hcListening');await checkCurrent('hcFlowDockListen');
  await page.locator('#hcCinemaLibrary').click();await check('library');await checkCurrent('hcCinemaLibrary');
  await page.locator('#hcCinemaSettings').click();await check('settings');await checkCurrent('hcCinemaSettings');

  // 2. Settings -> History -> inline Back -> top Back returns to Home without a Settings/History loop.
  await page.locator('#settings button[onclick="show(\'history\')"]').click();
  await check('history');await checkCurrent('hcCinemaSettings');
  await page.locator('#history button[onclick="hcBackFromHistory()"]').click();
  await check('settings');
  await page.locator('#hcFlowBack').click();
  await check('library');
  await page.locator('#hcFlowBack').click();
  await check('hcListening');
  await page.locator('#hcFlowBack').click();
  await check('home');await checkCurrent('hcFlowDockHome');

  // 3. Reels opened from Library returns cleanly to Library on Close.
  await page.locator('#hcCinemaLibrary').click();await check('library');
  await page.locator('#hcCinemaReels').click();await check('hcReels');
  await page.locator('#hcReels .hc-reels-back').click();await check('library');

  // 4. Explore opened from Library -> Recipes activates Home detail, and Back returns cleanly to Library with no stuck classes.
  await page.locator('#hcCinemaExplore').click();
  assert.equal(await page.locator('#hcFlowExplore').isVisible(),true,'Explore opens as a real overlay');
  assert.ok(await page.locator('#hcFlowExploreGrid button').count()>=15,'Explore destinations reachable');
  await page.locator('#hcFlowExploreGrid button').filter({hasText:'Recipes'}).first().click();
  await check('home');
  assert.equal(await page.locator('#home').evaluate(el=>el.classList.contains('hc-bubble-detail')),true,'Recipes detail active');
  await page.locator('#hcFlowBack').click();
  await check('library');
  assert.equal(await page.locator('#home').evaluate(el=>el.classList.contains('hc-bubble-detail')),false,'No stuck Home detail class after Back');
  assert.equal(await page.evaluate(()=>document.body.classList.contains('hc-bubble-detail-on')),false,'No stuck body detail class');

  // 5. Explore Close restores underlying screen and clears modal-open body class.
  await page.locator('#hcFlowDockHome').click();await check('home');
  await page.locator('#hcCinemaExplore').click();
  assert.equal(await page.locator('#hcFlowExplore').isVisible(),true);
  await page.locator('#hcFlowExploreClose').click();
  assert.equal(await page.locator('#hcFlowExplore').evaluate(el=>el.hidden),true);
  assert.equal(await page.evaluate(()=>document.body.classList.contains('hc-flow-modal-open')),false);
  await check('home');

  // 6. Switching into Settings must not change saved listening positions.
  await page.evaluate(()=>{window.__hcTestHistory=localStorage.getItem('clearWithinHistory')});
  await page.locator('#hcCinemaSettings').click();await check('settings');
  await page.locator('#hcFlowDockHome').click();await check('home');
  assert.equal(await page.evaluate(()=>localStorage.getItem('clearWithinHistory')===window.__hcTestHistory),true,'History unchanged by navigating');

  // 7. Closing Stillness Skip/Finish and stop-on-exit cleanup (view exit, overlay exit, backgrounding).
  const closingCheck=await page.evaluate(async()=>{
   localStorage.setItem('heartclearClosingAutoplay','0');
   show('completion');
   const el=document.getElementById('hcClosingAudio');
   const status=document.getElementById('hcClosingSoundStatus');
   const btn=document.getElementById('hcClosingFinishBtn');
   const optInDefaultStopped=el.paused;
   // Simulate active playback and test Skip/Finish button.
   let pauses=0;
   const origPause=el.pause.bind(el);
   el.pause=()=>{pauses++;return origPause()};
   Object.defineProperty(el,'paused',{configurable:true,get:()=>el.__fakePaused??true});
   el.__fakePaused=false;
   try{el.currentTime=25}catch(_){}
   hcClosingActive=true;
   btn.click();
   const afterSkip={paused:pauses>0,status:status.textContent,active:hcClosingActive};
   // Test leaving completion via show('settings') stops closing stillness.
   el.__fakePaused=false;hcClosingActive=true;pauses=0;
   show('settings');
   const afterNav={paused:pauses>0,active:hcClosingActive,miniKey:getActiveMediaState()?.key||null};
   // Test opening Explore overlay from completion stops closing stillness.
   show('completion');
   el.__fakePaused=false;hcClosingActive=true;pauses=0;
   hcFlow.openExplore();
   const afterOverlay={paused:pauses>0,active:hcClosingActive,exploreOpen:!document.getElementById('hcFlowExplore').hidden};
   hcFlow.closeExplore(false);
   // Test pagehide stops closing stillness.
   el.__fakePaused=false;hcClosingActive=true;pauses=0;
   window.dispatchEvent(new Event('pagehide'));
   const afterPagehide={paused:pauses>0,active:hcClosingActive};
   show('home');
   return {optInDefaultStopped,afterSkip,afterNav,afterOverlay,afterPagehide};
  });
  assert.equal(closingCheck.optInDefaultStopped,true);
  assert.equal(closingCheck.afterSkip.paused,true);
  assert.match(closingCheck.afterSkip.status,/Closing sound finished/);
  assert.equal(closingCheck.afterSkip.active,false);
  assert.equal(closingCheck.afterNav.paused,true);
  assert.equal(closingCheck.afterNav.active,false);
  assert.notEqual(closingCheck.afterNav.miniKey,'extra-hcClosingAudio','Closing stillness must never hijack global mini-player');
  assert.equal(closingCheck.afterOverlay.paused,true);
  assert.equal(closingCheck.afterOverlay.active,false);
  assert.equal(closingCheck.afterPagehide.paused,true);
  assert.equal(closingCheck.afterPagehide.active,false);

  assert.deepEqual(errors,[],'No first party JS errors during navigation');
  console.log('PASS: 6-tab dock order, Back unwinding, Reels/Explore/Home detail routing, Closing Stillness stop-on-exit, unique IDs, and preserved history');
 }finally{
  clearTimeout(timer);
  await browser.close();
 }
})().then(()=>process.exit(0)).catch(e=>{clearTimeout(timer);console.error(e.stack||e);process.exit(1)});
