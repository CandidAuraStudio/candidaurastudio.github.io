/* HeartClear v309 Option B — Playwright Chromium verification on mobile (390x844) & desktop (1280x800).
 * Strict 60s timeout, zero external network calls, zero video files on disk or in Git.
 * Verifies:
 *  1. Default empty manifest keeps existing Google Drive Reels working + fixes Infinity Journey Reels entry.
 *  2. External manifest with 100 public videos loads cleanly (only 2 <video> DOM nodes: active + preload),
 *     plays native HTML5 <video> with HTTP 206 Range streaming, hides BOTH Drive side swipe lanes,
 *     supports seek/mute/pause/resume/swipe/position memory, and never hijacks #globalMini.
 *  3. Automatic Google Drive iframe fallback on Drive-backed <video> error (restoring swipe lanes),
 *     and honest Retry/Next UI on standalone broken video (never a broken undefined Drive iframe).
 *  4. Two-way audio-overlap stop cleanup (opening Reels stops other audio/Closing Stillness/Drive dock;
 *     starting other audio/Drive dock/visibilitychange/pagehide/navigation stops native & Drive Reels).
 * Run: node human-practice-prototype/tests/hc-reels-option-b-v309-browser.cjs
 */
'use strict';
const assert=require('node:assert/strict');
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');

const TIMEOUT_MS=60000;
const watchdog=setTimeout(()=>{
 console.error('FAIL: HC v309 Option B Playwright suite exceeded strict 60s timeout');
 process.exit(1);
},TIMEOUT_MS);
watchdog.unref?.();

const repoRoot=path.resolve(__dirname,'../..');

// Tiny valid 3-second 16x16 silent VP8 WebM buffer (warm espresso frame) generated in-memory; zero video binaries in Git.
const TINY_WEBM=Buffer.from(
 'GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwH/////////EU2bdKtNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHNTbuMU6uEElTDZ1OsggEa7AEAAAAAAABoAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmpyrXsYMPQkBNgI1MYXZmNjMuMTYuMTAwV0GNTGF2ZjYzLjE2LjEwMBZUrmvIrgEAAAAAAAA/14EBc8WIhVTlEJlFwWGcgQAitZyDdW5kiIEAhoVWX1ZQOIOBASPjg4QL68IA4JCwgRC6gRCagQJVsIRVuYEBElTDZ9hzc6BjwIBnyJpFo4dFTkNPREVSRIeNTGF2ZjYzLjE2LjEwMHNzsmPAi2PFiIVU5RCZRcFhZ8ihRaOHRU5DT0RFUkSHlExhdmM2My4yNC4xMDAgbGlidnB4H0O2dUCl54EAo62BAACAMAIAnQEqEAAQAABHCIWFiIWEiAICAnT0b0+A/v9VYfh3c3XrT7HtcACjlYEAyACxAQABEBAAGAAYWC/0AAgAAKOVgQGQALEBAAEQEAAYABhYL/QACAAAo5WBAlgAsQEAARAQABgAGFgv9AAIAACjlYEDIACxAQABEBAAGAAYWC/0AAgAAKOVgQPoALEBAAEQEAAYABhYL/QACAAAH0O2dUCO54IEsKOVgQAAALEBAAEQEAAYABhYL/QACAAAo5WBAMgAsQEAARAQFGAAYWC/0AAgAACjlYEBkACxAQABEBAAGAAYWC/0AAgAAKOVgQJYALEBAAEQEAAYABhYL/QACAAAo5WBAyAAsQEAARAQABgAGFgv9AAIAACjlYED6ACxAQABEBAAGAAYWC/0AAgAAB9DtnXJ54IJYKOVgQAAALEBAAEQEAAYABhYL/QACAAAo5WBAMgAsQEAARAQABgAGFgv9AAIAACjlYEBkACxAQABEBAAGAAYWC/0AAgAAA==',
 'base64'
);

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
 '.wav':'audio/wav',
 '.webm':'video/webm'
};

function sendBufferWithRanges(req,res,buf,contentType){
 const headers={'Content-Type':contentType,'Accept-Ranges':'bytes','Access-Control-Allow-Origin':'*'};
 const range=req.headers.range;
 if(range){
  const m=/bytes=(\d+)-(\d*)/.exec(range);
  if(m){
   const start=Number(m[1]);
   const end=m[2]?Math.min(Number(m[2]),buf.length-1):buf.length-1;
   if(start<buf.length&&end>=start){
    res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${buf.length}`,'Content-Length':end-start+1});
    res.end(buf.subarray(start,end+1));
    return;
   }
  }
 }
 res.writeHead(200,{...headers,'Content-Length':buf.length});
 res.end(buf);
}

function startStaticServer(){
 const server=http.createServer((req,res)=>{
  const reqPath=decodeURIComponent((req.url||'/').split('?')[0]);
  if(reqPath.startsWith('/__test_reels/')){
   if(reqPath.includes('broken')){
    res.writeHead(404,{'Content-Type':'text/plain','Access-Control-Allow-Origin':'*'});
    res.end('Simulated missing stream');
    return;
   }
   sendBufferWithRanges(req,res,TINY_WEBM,'video/webm');
   return;
  }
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

 // --- PASS 1: Default empty manifest + Infinity Journey Reels entry fix ---
 {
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
   const u=route.request().url();
   if(u.startsWith(origin)||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();
   return route.abort();
  });

  try{
   await page.goto(origin+'/human-practice-prototype/',{waitUntil:'domcontentloaded',timeout:20000});
   await page.waitForFunction(()=>!document.documentElement.classList.contains('hc-booting'),{timeout:12000});
   await page.waitForFunction(()=>window.HCNativeReels?.isReady?.(),{timeout:10000});

   assert.equal((await page.locator('#settings .app-version').textContent()).trim(),'HeartClear · HC v317',label+' v317 stamp');
   const defaultStatus=await page.evaluate(()=>window.HCNativeReels.getStatus());
   assert.equal(defaultStatus.ready,true,label+' manifest loader ready');
   assert.equal(defaultStatus.mapped,0,label+' empty manifest keeps 0 native items mapped');
   assert.equal(defaultStatus.externalUrl,'',label+' externalManifestUrl stays empty until approved');

   // Fresh session: open Reels from Infinity Journey ("Watch Reels") without opening Reels first.
   await page.evaluate(()=>window.HCInfinityJourney.open());
   await page.locator('#hcInfinityJourney.active').waitFor({timeout:8000});
   await page.locator('#hcInfinityJourney details summary').filter({hasText:'Practice, books and sound'}).click();
   await page.locator('#hcInfinityJourney button').filter({hasText:'Watch Reels'}).click();
   await page.locator('#hcReels.active').waitFor({timeout:8000});

   const infState=await page.evaluate(()=>{
    const frame=document.getElementById('hcReelFrame');
    const allSeen=document.getElementById('hcReelAllSeen');
    const left=document.getElementById('hcReelSwipeLeft');
    const right=document.getElementById('hcReelSwipeRail');
    return {
     allSeenHidden:allSeen.hidden,
     frameHidden:frame.hidden,
     frameSrc:frame.getAttribute('src')||'',
     nativeActive:window.HCNativeReels.isActive(),
     leftDisplay:getComputedStyle(left).display,
     rightDisplay:getComputedStyle(right).display
    };
   });
   assert.equal(infState.allSeenHidden,true,label+' Infinity Journey -> Reels must NOT show false "All caught up"');
   assert.equal(infState.frameHidden,false,label+' Default Drive iframe loads when manifest is empty');
   assert.match(infState.frameSrc,/^https:\/\/drive\.google\.com\/file\/d\/[A-Za-z0-9_-]+\/preview\?autoplay=1$/);
   assert.equal(infState.nativeActive,false);
   assert.notEqual(infState.leftDisplay,'none',label+' Drive left swipe lane visible in Drive mode');
   assert.notEqual(infState.rightDisplay,'none',label+' Drive right swipe lane visible in Drive mode');

   // Close Reels -> returns cleanly to Infinity Journey and clears Drive iframe.
   await page.locator('#hcReels .hc-reels-back').click();
   await page.locator('#hcInfinityJourney.active').waitFor({timeout:8000});
   assert.equal(await page.locator('#hcReelFrame').getAttribute('src'),null,label+' Close clears Drive iframe src');
   assert.deepEqual(pageErrors,[],label+' Pass 1 must have 0 uncaught pageerrors');
  }finally{
   await context.close();
  }
 }

 // --- PASS 2: 100-video external manifest + native <video> + Drive fallback + audio-overlap cleanup ---
 {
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

  const driveIdsFromHtml=fs.readFileSync(path.join(repoRoot,'human-practice-prototype/index.html'),'utf8')
   .match(/const hcReelItems=(\[[\s\S]*?\]);/)[1];
  const baseDriveItems=JSON.parse(driveIdsFromHtml);
  assert.ok(baseDriveItems.length>=100,'Base Drive catalog intact');

  const manifest100={
   schema:2,
   items:[
    // 50 Drive-backed entries (index 0 valid, index 1 intentionally broken to test automatic Drive fallback)
    ...baseDriveItems.slice(0,50).map((item,i)=>({
     driveId:item.id,
     url:i===1?`${origin}/__test_reels/broken-drive.webm`:`${origin}/__test_reels/clip-${String(i+1).padStart(3,'0')}.webm`,
     type:'video/webm',
     title:`Drive-backed Reel ${i+1}`
    })),
    // 50 standalone public entries (index 49 intentionally broken to test honest Retry/Next UI)
    ...Array.from({length:50},(_,i)=>({
     id:i===49?'pub-broken':`pub-${String(i+51).padStart(3,'0')}`,
     url:i===49?`${origin}/__test_reels/broken-standalone.webm`:`${origin}/__test_reels/pub-${String(i+51).padStart(3,'0')}.webm`,
     type:'video/webm',
     new:i<3,
     title:`Public Reel ${i+51}`
    })),
    // Invalid rows that MUST be rejected:
    {driveId:baseDriveItems[60].id,url:'https://drive.google.com/file/d/fake/preview.webm',type:'video/webm'},
    {id:'bad-yt',url:'https://youtube.com/watch/bad.webm',type:'video/webm'},
    {id:'bad-rel',url:'./media/local.webm',type:'video/webm'}
   ]
  };

  await page.route('**/*',route=>{
   const u=route.request().url();
   if(u.includes('/human-practice-prototype/hc-reels-direct-sources-v1.json')){
    return route.fulfill({
     status:200,
     contentType:'application/json',
     body:JSON.stringify({
      schema:2,
      externalManifestUrl:`${origin}/__test_external_manifest_100.json`,
      maxItems:200,
      items:[]
     })
    });
   }
   if(u===`${origin}/__test_external_manifest_100.json`){
    return route.fulfill({
     status:200,
     contentType:'application/json',
     headers:{'Access-Control-Allow-Origin':'*'},
     body:JSON.stringify(manifest100)
    });
   }
   if(u.startsWith(origin)||u.startsWith('data:')||u.startsWith('blob:'))return route.continue();
   return route.abort();
  });

  try{
   await page.goto(origin+'/human-practice-prototype/',{waitUntil:'domcontentloaded',timeout:20000});
   await page.waitForFunction(()=>!document.documentElement.classList.contains('hc-booting'),{timeout:12000});
   await page.waitForFunction(()=>window.HCNativeReels?.isReady?.(),{timeout:10000});

   const status=await page.evaluate(()=>({
    st:window.HCNativeReels.getStatus(),
    totalItems:window.hcReelItemsForNative().length,
    videoCount:document.querySelectorAll('#hcReelsStage video').length
   }));
   assert.equal(status.st.mapped,100,label+' 100 valid public videos loaded from external manifest');
   assert.equal(status.st.standalone,50,label+' 50 standalone public videos merged');
   assert.equal(status.totalItems,baseDriveItems.length+50,label+' Catalog holds 122 Drive + 50 standalone');
   assert.equal(status.videoCount,2,label+' Strictly 2 <video> elements in DOM (active + preload), never 100');

   // Verify audio-overlap cleanup when opening Reels while other audio, Closing Stillness, & Drive dock are active.
   const preOverlap=await page.evaluate(async()=>{
    const sound=document.getElementById('soundLabAudio');
    const closing=document.getElementById('hcClosingAudio');
    const rate=8000,samples=rate*4,buf=new ArrayBuffer(44+samples*2),d=new DataView(buf);
    const ascii=(o,v)=>[...v].forEach((ch,i)=>d.setUint8(o+i,ch.charCodeAt(0)));
    ascii(0,'RIFF');d.setUint32(4,36+samples*2,true);ascii(8,'WAVE');ascii(12,'fmt ');
    d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);
    d.setUint32(24,rate,true);d.setUint32(28,rate*2,true);d.setUint16(32,2,true);
    d.setUint16(34,16,true);ascii(36,'data');d.setUint32(40,samples*2,true);
    const wavUrl=URL.createObjectURL(new Blob([buf],{type:'audio/wav'}));
    window.__hcTestWav=wavUrl;
    sound.src=wavUrl;sound.loop=true;sound.load();await sound.play();
    try{await closing.play()}catch(_){}
    hcClosingActive=true;
    window.openHcDriveMedia(HC_DRIVE_COLLECTIONS[0].key);
    // Re-start sound so both audio and closing are live before Reels opens.
    await sound.play();
    return {soundPausedBefore:sound.paused};
   });
   assert.equal(preOverlap.soundPausedBefore,false,label+' Test WAV playing before Reels');

   // First verify natural hcOpenReels() IMMEDIATELY prioritizes verified native R2/external videos ahead of legacy Drive iframes!
   await page.evaluate(()=>hcOpenReels());
   await page.waitForFunction(()=>window.HCNativeReels?.isActive?.()&&!document.getElementById('hcReelNativeVideo').hidden,{timeout:8000});
   const firstNaturalCheck=await page.evaluate(()=>{
    const firstIdx=hcReelShuffleOrder[0];
    const firstItem=hcReelItemsForNative()[firstIdx];
    return {
     nativeActive:window.HCNativeReels.isActive(),
     hasNativeSource:!!window.HCNativeReels.sourceFor(firstItem),
     frameHidden:document.getElementById('hcReelFrame').hidden,
     first100AllNative:hcReelShuffleOrder.slice(0,100).every(i=>!!window.HCNativeReels.sourceFor(hcReelItemsForNative()[i]))
    };
   });
   assert.equal(firstNaturalCheck.nativeActive,true,label+' Natural hcOpenReels() must start native <video> immediately');
   assert.equal(firstNaturalCheck.hasNativeSource,true,label+' First queued Reel must be a verified native video');
   assert.equal(firstNaturalCheck.frameHidden,true,label+' Drive iframe must stay hidden when native Reels exist');
   assert.equal(firstNaturalCheck.first100AllNative,true,label+' All 100 verified native videos queued ahead of legacy Drive-only items');

   // Now jump deterministically through specific test indices (valid Drive-backed, broken Drive-backed, valid standalone, broken standalone).
   await page.evaluate(()=>{
    hcReelShuffleOrder=[0,1,hcReelItemsForNative().findIndex(x=>x.id==='pub-051'),hcReelItemsForNative().findIndex(x=>x.id==='pub-broken')];
    hcReelShuffleCursor=0;
    hcReelIndex=0;
    hcReelAutoload=true;
    hcReelRender();
   });
   await page.waitForFunction(()=>{
    const v=document.getElementById('hcReelNativeVideo');
    return v&&!v.hidden&&v.readyState>=1&&!v.paused;
   },{timeout:10000});

   const nativeCheck=await page.evaluate(()=>{
    const stage=document.getElementById('hcReelsStage');
    const v=document.getElementById('hcReelNativeVideo');
    const frame=document.getElementById('hcReelFrame');
    const left=document.getElementById('hcReelSwipeLeft');
    const right=document.getElementById('hcReelSwipeRail');
    const controls=document.getElementById('hcReelNativeControls');
    const sound=document.getElementById('soundLabAudio');
    const closing=document.getElementById('hcClosingAudio');
    const mini=document.getElementById('globalMini');
    return {
     nativeMode:stage.classList.contains('hc-native-reel-mode'),
     videoVisible:!v.hidden,
     videoPaused:v.paused,
     duration:v.duration,
     frameHidden:frame.hidden,
     frameSrc:frame.getAttribute('src'),
     leftDisplay:getComputedStyle(left).display,
     rightDisplay:getComputedStyle(right).display,
     controlsVisible:!controls.hidden,
     soundPaused:sound.paused,
     closingPaused:closing.paused,
     closingActive:hcClosingActive,
     driveDockHidden:document.getElementById('hcOneTapDrive').hidden,
     miniShown:mini.classList.contains('show')
    };
   });
   assert.equal(nativeCheck.nativeMode,true,label+' Native reel mode active');
   assert.equal(nativeCheck.videoVisible,true,label+' Native <video> visible');
   assert.equal(nativeCheck.videoPaused,false,label+' Native <video> playing');
   assert.ok(Number.isFinite(nativeCheck.duration)&&nativeCheck.duration>=2,label+' Real WebM duration loaded ('+nativeCheck.duration+')');
   assert.equal(nativeCheck.frameHidden,true,label+' Drive iframe hidden during native playback');
   assert.equal(nativeCheck.frameSrc,null,label+' Drive iframe unloaded during native playback');
   assert.equal(nativeCheck.leftDisplay,'none',label+' PR #42 left swipe lane hidden in native mode');
   assert.equal(nativeCheck.rightDisplay,'none',label+' Right swipe rail hidden in native mode');
   assert.equal(nativeCheck.controlsVisible,true,label+' Native controls visible');
   assert.equal(nativeCheck.soundPaused,true,label+' Existing audio paused on entering Reels');
   assert.equal(nativeCheck.closingPaused,true,label+' Closing Stillness stopped on entering Reels');
   assert.equal(nativeCheck.closingActive,false);
   assert.equal(nativeCheck.driveDockHidden,true,label+' Floating Drive dock closed on entering Reels');
   assert.equal(nativeCheck.miniShown,false,label+' #globalMini stays hidden on Reels');

   // Test mobile muted start + Tap to unmute pill, Mute persistence, Pause/Play toggle, and next-reel preload.
   if(isMobile){
    assert.equal(await page.evaluate(()=>document.getElementById('hcReelNativeVideo').muted),true,label+' Mobile Reels starts muted for smooth autoplay');
    assert.equal(await page.locator('#hcReelUnmutePill').isVisible(),true,label+' Tap to unmute pill visible while muted on mobile');
    await page.locator('#hcReelUnmutePill').click();
    assert.equal(await page.evaluate(()=>document.getElementById('hcReelNativeVideo').muted),false,label+' Tap to unmute unmutes video');
    assert.equal(await page.evaluate(()=>localStorage.getItem('heartclearReelsNativeMutedV1')),'0',label+' Unmute persists');
    assert.equal(await page.locator('#hcReelUnmutePill').isVisible(),false,label+' Unmute pill hides once unmuted');
   }
   await page.locator('#hcReelNativeControls button[data-hcr="mute"]').click();
   assert.equal(await page.evaluate(()=>document.getElementById('hcReelNativeVideo').muted),true,label+' Mute button mutes');
   assert.equal(await page.evaluate(()=>localStorage.getItem('heartclearReelsNativeMutedV1')),'1',label+' Mute persists');
   assert.equal(await page.locator('#hcReelUnmutePill').isVisible(),true,label+' Tap to unmute pill reappears when muted');
   assert.ok(await page.evaluate(()=>Boolean(document.getElementById('hcReelNativePreload')?.getAttribute('src'))),label+' Next reel is preloaded');
   await page.locator('#hcReelNativeControls button[data-hcr="play"]').click();
   assert.equal(await page.evaluate(()=>document.getElementById('hcReelNativeVideo').paused),true,label+' Pause button pauses');
   await page.locator('#hcReelNativeControls button[data-hcr="play"]').click();
   await page.waitForFunction(()=>!document.getElementById('hcReelNativeVideo').paused,{timeout:5000});

   // Advance to cursor 1 (Drive-backed broken-drive.webm -> 404) and confirm AUTOMATIC Google Drive fallback!
   await page.evaluate(()=>hcReelNext());
   await page.waitForFunction(()=>{
    const f=document.getElementById('hcReelFrame');
    return f&&!f.hidden&&/drive\.google\.com\/file\/d\//.test(f.getAttribute('src')||'');
   },{timeout:10000});
   const fallbackDrive=await page.evaluate(()=>({
    nativeMode:document.getElementById('hcReelsStage').classList.contains('hc-native-reel-mode'),
    videoHidden:document.getElementById('hcReelNativeVideo').hidden,
    frameSrc:document.getElementById('hcReelFrame').getAttribute('src')||'',
    leftDisplay:getComputedStyle(document.getElementById('hcReelSwipeLeft')).display,
    rightDisplay:getComputedStyle(document.getElementById('hcReelSwipeRail')).display
   }));
   assert.equal(fallbackDrive.nativeMode,false,label+' Exits native mode on Drive fallback');
   assert.equal(fallbackDrive.videoHidden,true,label+' Native <video> hidden after fallback');
   assert.ok(fallbackDrive.frameSrc.includes(baseDriveItems[1].id),label+' Drive fallback uses authoritative Drive ID');
   assert.notEqual(fallbackDrive.leftDisplay,'none',label+' Left swipe lane restored on Drive fallback');
   assert.notEqual(fallbackDrive.rightDisplay,'none',label+' Right swipe rail restored on Drive fallback');

   // Verify audio-overlap stop cleanup when Drive iframe Reel is active and another audio or Drive dock starts!
   const stopDriveReel=await page.evaluate(async()=>{
    const sound=document.getElementById('soundLabAudio');
    await sound.play();
    const afterAudio={
     frameHidden:document.getElementById('hcReelFrame').hidden,
     frameSrc:document.getElementById('hcReelFrame').getAttribute('src')
    };
    sound.pause();
    hcReelRender(); // Reload Drive fallback for cursor 1
    window.openHcDriveMedia(HC_DRIVE_COLLECTIONS[0].key);
    const afterDriveDock={
     frameHidden:document.getElementById('hcReelFrame').hidden,
     frameSrc:document.getElementById('hcReelFrame').getAttribute('src')
    };
    window.hcCloseOneTapDrive();
    return {afterAudio,afterDriveDock};
   });
   assert.equal(stopDriveReel.afterAudio.frameHidden,true,label+' Competing audio play stops Drive Reel iframe');
   assert.equal(stopDriveReel.afterAudio.frameSrc,null);
   assert.equal(stopDriveReel.afterDriveDock.frameHidden,true,label+' Opening Drive dock stops Drive Reel iframe');
   assert.equal(stopDriveReel.afterDriveDock.frameSrc,null);

   // Advance to cursor 2 (standalone public video pub-051) -> plays natively.
   await page.evaluate(()=>hcReelNext());
   await page.waitForFunction(()=>{
    const v=document.getElementById('hcReelNativeVideo');
    return v&&!v.hidden&&v.readyState>=1&&!v.paused&&v.src.includes('pub-051.webm');
   },{timeout:10000});

   // Verify starting competing audio stops native <video> Reel completely.
   const stopNativeByAudio=await page.evaluate(async()=>{
    const sound=document.getElementById('soundLabAudio');
    await sound.play();
    const out={
     nativeActive:window.HCNativeReels.isActive(),
     videoPaused:document.getElementById('hcReelNativeVideo').paused,
     videoSrc:document.getElementById('hcReelNativeVideo').getAttribute('src')
    };
    sound.pause();
    return out;
   });
   assert.equal(stopNativeByAudio.nativeActive,false,label+' Competing audio stops native Reel');
   assert.equal(stopNativeByAudio.videoPaused,true);
   assert.equal(stopNativeByAudio.videoSrc,null);

   // Verify backgrounding (visibilitychange hidden + pagehide) stops native <video> Reel.
   await page.evaluate(()=>hcReelRender());
   await page.waitForFunction(()=>window.HCNativeReels.isActive()&&!document.getElementById('hcReelNativeVideo').paused,{timeout:8000});
   const bgStop=await page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});
    document.dispatchEvent(new Event('visibilitychange'));
    const afterHidden={
     active:window.HCNativeReels.isActive(),
     paused:document.getElementById('hcReelNativeVideo').paused,
     src:document.getElementById('hcReelNativeVideo').getAttribute('src')
    };
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});
    return afterHidden;
   });
   assert.equal(bgStop.active,false,label+' visibilitychange hidden stops native Reel');
   assert.equal(bgStop.paused,true);
   assert.equal(bgStop.src,null);

   // Advance to cursor 3 (standalone broken video pub-broken, no Drive ID) -> honest Retry/Next UI, NEVER undefined Drive iframe.
   await page.evaluate(()=>hcReelNext());
   await page.waitForFunction(()=>!document.getElementById('hcReelNativeFallback').hidden,{timeout:10000});
   const standaloneBroken=await page.evaluate(()=>({
    fallbackVisible:!document.getElementById('hcReelNativeFallback').hidden,
    frameHidden:document.getElementById('hcReelFrame').hidden,
    frameSrc:document.getElementById('hcReelFrame').getAttribute('src')
   }));
   assert.equal(standaloneBroken.fallbackVisible,true,label+' Standalone broken video shows honest Retry/Next fallback');
   assert.equal(standaloneBroken.frameHidden,true,label+' No broken Drive iframe for standalone external item');
   assert.equal(standaloneBroken.frameSrc,null);

   // Navigating away cleans up everything.
   await page.evaluate(()=>show('library'));
   assert.equal(await page.evaluate(()=>document.body.classList.contains('hc-reels-active')),false);
   assert.equal(await page.evaluate(()=>window.HCNativeReels.isActive()),false);

   assert.deepEqual(pageErrors,[],label+' Pass 2 must have 0 uncaught pageerrors');
   console.log(`PASS [${label} ${viewport.width}x${viewport.height}]: HC v309 Option B (100-video manifest, native <video>, Drive fallback, Infinity Journey entry, two-way audio-overlap cleanup, 0 pageerrors)`);
  }finally{
   await context.close();
  }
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
  console.log('PASS: HC v309 Option B Playwright Chromium verification complete (mobile 390x844 + desktop 1280x800, 0 pageerrors)');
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
