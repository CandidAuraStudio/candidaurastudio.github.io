/* HeartClear Android/PWA cold-reload resume regression: no outside audio playback. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const BASE='http://127.0.0.1:8765/human-practice-prototype/';
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const test=async(kind,snapshot,expected)=>{
  const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true});
  await context.addInitScript(()=>{
   try{localStorage.setItem('sb-usowucqnxbzwleoyngty-auth-token',JSON.stringify({
    access_token:'hc-test-session-token',refresh_token:'hc-test-refresh-token',expires_at:2100000000,
    user:{id:'test-friend-v311',email:'friend@heartclear.test',user_metadata:{full_name:'Friend'}}
   }));}catch(_){}
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  // The external audio/verse servers must not affect an offline-safe resume test.
  await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8765/')?route.continue():route.abort());
  await page.goto(BASE,{waitUntil:'domcontentloaded',timeout:30000});
  const keys=kind==='genesis'?['hcGenesisRestorePaused','hcGenesisPlaybackSnapshot']:['hcQuranMeaningRestorePaused','hcQuranMeaningPlaybackSnapshot'];
  await page.waitForFunction(([restore,get])=>typeof window[restore]==='function'&&typeof window[get]==='function',keys);
  const before=await page.evaluate(({keys,snapshot})=>{
   const success=window[keys[0]](snapshot);
   const id=keys[0].includes('Genesis')?'hcGenesisAudio':'hcQuranMeaningAudio';
   const el=document.getElementById(id);
   Object.defineProperty(el,'paused',{configurable:true,get:()=>false});
   Object.defineProperty(el,'currentTime',{configurable:true,get:()=>snapshot.seconds});
   hcCaptureReturnState(true);
   const stored=JSON.parse(localStorage.getItem('heartclearReturnStateV1')||'null');
   return {success,stored,snapshot:window[keys[1]](),featuredBefore:document.getElementById('hcqSelect')?.value};
  },{keys,snapshot});
  assert.equal(before.success,true,kind+' initial setup');
  assert.equal(before.stored.kind,kind,kind+' state kind');
  assert.equal(before.stored.screen,'home',kind+' should restore on Home');
  assert.equal(before.snapshot.seconds,snapshot.seconds,kind+' listening position');
  await page.reload({waitUntil:'domcontentloaded'});
  const after=await page.evaluate(kind=>{
   const el=document.getElementById(kind==='genesis'?'hcGenesisAudio':'hcQuranMeaningAudio');
   return {
    src:el.getAttribute('src'),paused:el.paused,chapter:document.getElementById('hcGenChapter')?.textContent,
    surah:document.getElementById('hcqName')?.textContent,
    featuredAfter:document.getElementById('hcqSelect')?.value,
    verse:document.getElementById('hcqVerseNumber')?.textContent,
    cardAction:document.getElementById(kind==='genesis'?'hcGenPlayLabel':'hcqAction')?.textContent,
    home:document.getElementById('home')?.classList.contains('active'),
    mini:document.getElementById('globalMini')?.classList.contains('show')
   };
  },kind);
  assert.equal(after.paused,true,kind+' must never autoplay on reload');
  // Simulate metadata becoming ready after a network-delayed source.
  // The real browser will apply the same saved offset at loadedmetadata.
  const offset=await page.evaluate(kind=>{
   const el=document.getElementById(kind==='genesis'?'hcGenesisAudio':'hcQuranMeaningAudio');
   let position=Number(el.currentTime)||0;
   Object.defineProperty(el,'duration',{configurable:true,get:()=>600});
   Object.defineProperty(el,'currentTime',{configurable:true,get:()=>position,set:value=>{position=Number(value)}});
   el.dispatchEvent(new Event('loadedmetadata'));
   return position;
  },kind);
  assert.ok(Math.abs(offset-snapshot.seconds)<0.5,kind+' must restore the exact playback second');
  assert.equal(after.home,true,'Home should remain available');
  assert.ok(after.mini,kind+' resumed track should have a mini-player');
  assert.match(after.src||'',expected.src);
  if(kind==='genesis'){
   assert.match(after.cardAction||'',/Resume/i);
   assert.equal(after.chapter,'37 / 50');
  }else{
   assert.notEqual(after.featuredAfter,before.featuredBefore,
     'Fresh Surah suggestion must change on every browser refresh');
   assert.match(after.verse||'',/Verse 7 \/ 109/);
   // The paused listening session is restored in the mini-player independently
   // from the new recommendation. It must not replace the fresh Surah card.
   if(Number(after.featuredAfter)!==snapshot.surah)
    assert.doesNotMatch(after.cardAction||'',/Resume/i);
  }
  assert.deepEqual(errors,[],'JavaScript errors: '+errors.join('; '));
  console.log('PASS: '+kind+' restored exact chapter/verse and paused mini-player');
  await context.close();
 };
 const testGita=async()=>{
  const context=await browser.newContext({viewport:{width:393,height:852},isMobile:true,hasTouch:true});
  await context.addInitScript(()=>{
   try{localStorage.setItem('sb-usowucqnxbzwleoyngty-auth-token',JSON.stringify({
    access_token:'hc-test-session-token',refresh_token:'hc-test-refresh-token',expires_at:2100000000,
    user:{id:'test-friend-v311',email:'friend@heartclear.test',user_metadata:{full_name:'Friend'}}
   }));}catch(_){}
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',route=>route.request().url().startsWith('http://127.0.0.1:8765/')?route.continue():route.abort());
  await page.goto(BASE,{waitUntil:'domcontentloaded',timeout:30000});
  await page.waitForFunction(()=>typeof window.hcGitaHomeToggle==='function'&&!!document.querySelector('#hcGitaOriginalPanel audio'));
  const installMock=()=>page.evaluate(()=>{
   const audio=document.querySelector('#hcGitaOriginalPanel audio');
   let position=0,paused=true;
   Object.defineProperty(audio,'duration',{configurable:true,get:()=>600});
   Object.defineProperty(audio,'currentTime',{configurable:true,get:()=>position,set:value=>{position=Number(value)}});
   Object.defineProperty(audio,'paused',{configurable:true,get:()=>paused});
   audio.load=function(){
    if(this.getAttribute('src'))queueMicrotask(()=>this.dispatchEvent(new Event('loadedmetadata')));
   };
   audio.play=function(){paused=false;this.dispatchEvent(new Event('play'));return Promise.resolve()};
   audio.pause=function(){paused=true;this.dispatchEvent(new Event('pause'))};
  });
  await installMock();
  const before=await page.evaluate(()=>{
   const audio=document.querySelector('#hcGitaOriginalPanel audio');
   const fresh={src:audio.getAttribute('src'),paused:audio.paused};
   window.hcGitaHomeToggle(5,'en');
   return fresh;
  });
  assert.equal(before.src,null,'Gita must not load a stream automatically');
  assert.equal(before.paused,true,'Gita must remain paused after opening the app');
  await page.waitForTimeout(30);
  await page.evaluate(()=>{
   const audio=document.querySelector('#hcGitaOriginalPanel audio');
   audio.currentTime=123.5;
   audio.dispatchEvent(new Event('timeupdate'));
   audio.pause();
  });
  const saved=await page.evaluate(()=>localStorage.getItem('hcGitaVoicePositionV1:en:5'));
  assert.ok(Math.abs(Number(saved)-123.5)<0.5,'Gita position must be saved per language and chapter');
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof window.hcGitaHomeToggle==='function'&&!!document.querySelector('#hcGitaOriginalPanel audio'));
  await installMock();
  const reopened=await page.evaluate(()=>{
   const audio=document.querySelector('#hcGitaOriginalPanel audio');
   return {src:audio.getAttribute('src'),paused:audio.paused};
  });
  assert.equal(reopened.src,null,'Reopening must not start Gita audio automatically');
  assert.equal(reopened.paused,true,'Reopening must remain paused until the user presses Play');
  await page.evaluate(()=>window.hcGitaHomeToggle(5,'en'));
  await page.waitForFunction(()=>Number(document.querySelector('#hcGitaOriginalPanel audio')?.currentTime)>100);
  const restored=await page.evaluate(()=>{
   const audio=document.querySelector('#hcGitaOriginalPanel audio');
   return {position:audio.currentTime,paused:audio.paused,chapter:localStorage.getItem('hcGitaVoiceChapter')};
  });
  assert.ok(Math.abs(restored.position-123.5)<0.5,'Gita must restore the saved playback second');
  assert.equal(restored.paused,false,'Playback should start only after the explicit Play action');
  assert.equal(restored.chapter,'5','Gita chapter selection must persist');
  assert.deepEqual(errors,[],'Gita JavaScript errors: '+errors.join('; '));
  console.log('PASS: Gita saves and restores chapter position without autoplay on app reopen');
  await context.close();
 };
 try{
  await test('genesis',{chapter:37,language:'en',seconds:43},{src:/02_GEN_37\.mp3/});
  await test('quran-meaning',{surah:10,language:'ta',verse:7,seconds:15},{src:/010007\.mp3/});
  await testGita();
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
