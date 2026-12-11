/* HeartClear v299: private native ambient-audio import and existing playback. */
'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');

function silentWav(seconds=12){
 const rate=8000,samples=seconds*rate,bytes=44+samples*2;
 const buffer=Buffer.alloc(bytes);
 buffer.write('RIFF',0);buffer.writeUInt32LE(bytes-8,4);
 buffer.write('WAVE',8);buffer.write('fmt ',12);
 buffer.writeUInt32LE(16,16);buffer.writeUInt16LE(1,20);
 buffer.writeUInt16LE(1,22);buffer.writeUInt32LE(rate,24);
 buffer.writeUInt32LE(rate*2,28);buffer.writeUInt16LE(2,32);
 buffer.writeUInt16LE(16,34);buffer.write('data',36);
 buffer.writeUInt32LE(samples*2,40);
 return buffer;
}
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 try{
  for(const width of [393]){
   const context=await browser.newContext({viewport:{width,height:860},serviceWorkers:'block',reducedMotion:'reduce'});
   const page=await context.newPage();
   page.setDefaultTimeout(15000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   console.log('STEP '+width+': opening HeartClear');
   await page.goto('http://127.0.0.1:8765/human-practice-prototype/',{waitUntil:'commit',timeout:10000});
   console.log('STEP '+width+': document response received');
   await page.waitForSelector('#hcListening',{state:'attached',timeout:20000});
   console.log('STEP '+width+': All Listening mounted');
   await page.waitForFunction(()=>window.hcLocalListeningAudio&&!window.hcLocalListeningAudio.isLoading(),{timeout:20000});
   console.log('STEP '+width+': local library ready');
   await page.evaluate(()=>{
     document.querySelectorAll('.screen').forEach(screen=>screen.classList.remove('active'));
     document.getElementById('hcListening').classList.add('active');
   });
   console.log('STEP '+width+': All Listening test screen activated');
   console.log('STEP '+width+': selecting existing Islamic filter');
   await page.locator('#hclTabs button[data-category="islamic"]').click();
   console.log('STEP '+width+': existing filter selected');
   assert.equal(await page.locator('#hclResults [data-record="local-islamSufiDrum"]').count(),0,'Unavailable original must remain hidden');
   console.log('STEP '+width+': unavailable row hidden');
   assert.equal(await page.locator('#hclTabs button[data-category="private"]').count(),1,'Private Audio category is present');
   assert.equal(await page.locator('#hclAddAudio').isVisible(),true,'Audio import button is available');
   assert.equal(await page.locator('#hclAddFolder').isVisible(),true,'Folder import button is available');

   console.log('STEP '+width+': file chooser controls verified');
   const wav=silentWav();
   console.log('STEP '+width+': preparing browser-native WAV File');
   await page.locator('#hclAudioFiles').evaluate((input,bytes)=>{
     const transfer=new DataTransfer();
     transfer.items.add(new File([new Uint8Array(bytes)],'soft-rain.wav',{type:'audio/wav'}));
     input.files=transfer.files;
     input.dispatchEvent(new Event('change',{bubbles:true}));
   },Array.from(wav));
   console.log('STEP '+width+': browser change event dispatched');
   await page.waitForTimeout(1500);
   const importState=await page.evaluate(()=>({items:window.hcLocalListeningAudio?.listUserItems?.().length||0,status:document.getElementById('hclStatus')?.textContent||'',loading:window.hcLocalListeningAudio?.isLoading?.(),fileCount:document.getElementById('hclAudioFiles')?.files?.length||0}));
   console.log('STEP '+width+': import state '+JSON.stringify(importState));
   assert.equal(importState.items,1,'Private audio should be saved in IndexedDB: '+JSON.stringify(importState));
   const item=await page.evaluate(()=>window.hcLocalListeningAudio.listUserItems()[0]);
   assert.equal(item.fileName,'soft-rain.wav');
   assert.equal(item.format,'WAV');
   await page.locator('#hclTabs button[data-category="private"]').click();
   const row=page.locator('#hclResults [data-record^="private-"]').first();
   await row.waitFor();
   assert.equal(await row.locator('.hcl-record-action').innerText(),'Play');
   await row.click();
   await page.waitForFunction(()=>!document.getElementById('soundLabAudio')?.paused);
   const played=await page.evaluate(async key=>{
     const a=document.getElementById('soundLabAudio');
     const bytes=Array.from(new Uint8Array(await (await fetch(a.currentSrc)).arrayBuffer()));
     return {src:a.getAttribute('src'),playing:!a.paused,active:getActiveMediaState()?.key,
       fileBytes:bytes,mini:document.getElementById('globalMini')?.classList.contains('show'),key};
   },item.key);
   assert.match(played.src,/^blob:/);
   assert.equal(played.playing,true);
   assert.equal(played.active,'soundlab','Existing Sound Lab player is reused');
   assert.deepEqual(Buffer.from(played.fileBytes),wav,'Original audio bytes are preserved without conversion');
   assert.equal(played.mini,true,'Existing mini-player is visible');

   const blocked=await page.evaluate(async bytes=>{
     const file=new File([new Uint8Array(bytes)],'session.mp3',{type:'audio/mpeg'});
     Object.defineProperty(file,'webkitRelativePath',{value:'Sandy Meditation/session.mp3'});
     return window.hcLocalListeningAudio.importFiles([file]);
   },Array.from(wav));
   assert.equal(blocked.added,0,'Sandy collection material cannot be added to ambient playback');
   assert.match(blocked.rejected[0],/guided breathing material/i);
   const video=await page.evaluate(async bytes=>{
     const file=new File([new Uint8Array(bytes)],'ambient-video.mp4',{type:'video/mp4'});
     return window.hcLocalListeningAudio.importFiles([file]);
   },Array.from(wav));
   assert.equal(video.added,0,'Video containers must never be treated as audio');
   assert.match(video.rejected[0],/video file/i);
   assert.equal((await page.evaluate(()=>window.hcLocalListeningAudio.listUserItems().length)),1,'Rejected sources are not stored');

   await page.evaluate(()=>{
     document.querySelectorAll('.screen').forEach(screen=>screen.classList.remove('active'));
     document.getElementById('home').classList.add('active');
   });
   assert.equal(await page.locator('#globalMini').evaluate(el=>el.classList.contains('show')),true);
   await page.evaluate(()=>{
     const a=document.getElementById('soundLabAudio');
     a.currentTime=6;a.dispatchEvent(new Event('timeupdate'));a.pause();
   });
   await page.waitForFunction(key=>Number(localStorage.getItem('heartclearLocalListeningPositionV1:'+key))>=5,item.key);
   await page.reload({waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>window.hcLocalListeningAudio&&!window.hcLocalListeningAudio.isLoading());
   await page.waitForFunction(key=>window.hcLocalListeningAudio?.has(key),item.key);
   await page.evaluate(()=>{
     document.querySelectorAll('.screen').forEach(screen=>screen.classList.remove('active'));
     document.getElementById('hcListening').classList.add('active');
   });
   await page.locator('#hclTabs button[data-category="private"]').click();
   await page.locator('#hclResults [data-record^="private-"]').first().click();
   await page.waitForFunction(()=>document.getElementById('soundLabAudio')?.currentTime>=5);
   assert.deepEqual(errors,[],'No browser exceptions during import/playback/resume');
   console.log('PASS private ambient WAV import, byte preservation, Sandy/video rejection, existing mini-player and resume at '+width+'px');
   await context.close();
  }
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1;});
