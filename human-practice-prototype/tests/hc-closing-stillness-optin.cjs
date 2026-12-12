/* HeartClear: opt-in closing stillness audio, Skip/Finish, stop-on-exit & backgrounding (v308).
   Run: node human-practice-prototype/tests/hc-closing-stillness-optin.cjs */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const html=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8');
const sw=fs.readFileSync(path.resolve(__dirname,'../sw.js'),'utf8');
const appVersion=html.match(/serviceWorker\.register\('\.\/sw\.js\?v=(\d+)'\)/)?.[1];
assert.ok(appVersion,'Versioned HeartClear service worker must be registered');
assert.equal(appVersion,'308','App shell must be synchronized to v308');
assert.match(sw,new RegExp("const APP_CACHE='heartclear-v"+appVersion+"'"));
assert.match(sw,/const MEDIA_CACHE='heartclear-media-v1'/);
assert.match(html,/HeartClear · HC v308/);
assert.equal((html.match(/id="hcClosingAutoplaySwitch"/g)||[]).length,1);
assert.equal((html.match(/id="hcClosingAudio"/g)||[]).length,1);
assert.match(html,/id="hcClosingAutoplaySwitch" role="switch" aria-checked="false"/);
assert.match(html,/id="hcClosingAudio"[^>]+src="\.\/media\/HeartClear_DeepSleep_Stillness_2min_PREVIEW\.mp3"/);
assert.match(html,/id="hcClosingSoundStatus" role="status" aria-live="polite"/);
assert.match(html,/id="hcClosingFinishBtn" onclick="hcFinishClosingSound\(\)"/);
assert.match(html,/3- and 5-minute versions are awaiting audio approval/);
assert.match(html,/function doneCompletion\(\)\{\s*hcFinishClosingSound\(true\)/);
assert.match(html,/function repeatPractice\(\)\{\s*hcFinishClosingSound\(true\)/);
assert.match(html,/function finish\(\)\{[\s\S]{0,160}hcStopClosingStillness\(true\)/);
assert.match(html,/function show\(id\)\{[\s\S]{0,220}hcStopClosingStillness\(true\)/);
assert.match(html,/function hcPauseOtherAudioForReels\(\)\{[\s\S]{0,320}hcStopClosingStillness\(true\)/);
assert.match(html,/window\.addEventListener\('pagehide',\(\)=>\{[\s\S]{0,160}hcStopClosingStillness\(true\)/);
assert.match(html,/document\.addEventListener\('visibilitychange',\(\)=>\{\s*if\(document\.hidden\)\{[\s\S]{0,160}hcStopClosingStillness\(true\)/);
assert.match(html,/el\.id==='hcClosingAudio'/, 'Closing stillness must not hijack universal mini-player');

const completeStart=html.indexOf('function completeSession(completed=false){');
const completeEnd=html.indexOf('function friendlyDuration(',completeStart);
assert(completeStart>0&&completeEnd>completeStart);
const complete=html.slice(completeStart,completeEnd);
assert.match(complete,/show\('completion'\);\s*if\(completed\)hcTryAutoplayClosingSound\(\);/);

const begin=html.indexOf('let hcClosingAutoplayFallback=false;'),end=html.indexOf('function toggleReduceMotion(){',begin);
assert(begin>0&&end>begin);
const fragment=html.slice(begin,end);

async function verify(){
 const data=new Map(),updates=[];
 let played=0,otherPaused=0,clearedTimers=[];
 let completionActive=true,exploreHidden=true,searchHidden=true,docHidden=false;
 const playerListeners=new Map();
 const docListeners=new Map();
 let resolveDeferredPlay=null;
 const otherPlayer={
  id:'soundLabAudio',tagName:'AUDIO',paused:false,
  pause(){this.paused=true;otherPaused++}
 };
 const player={
  id:'hcClosingAudio',tagName:'AUDIO',currentTime:18,paused:true,pauseCount:0,
  pause(){this.paused=true;this.pauseCount++},
  play(){
   played++;
   this.paused=false;
   if(resolveDeferredPlay==='defer'){
    return new Promise(resolve=>{resolveDeferredPlay=resolve});
   }
   return Promise.resolve();
  },
  addEventListener(type,fn){playerListeners.set(type,fn)}
 };
 const switcher={setAttribute:(k,v)=>updates.push([k,v]),classList:{toggle(){}}};
 const status={textContent:''};
 const completion={classList:{contains:name=>name==='active'&&completionActive}};
 const explore={get hidden(){return exploreHidden}};
 const search={get hidden(){return searchHidden}};
 const objects={
  hcClosingAudio:player,
  hcClosingAutoplaySwitch:switcher,
  hcClosingSoundStatus:status,
  completion,
  hcFlowExplore:explore,
  hcBubbleSearchPanel:search
 };
 const context={
  localStorage:{getItem:key=>data.has(key)?data.get(key):null,setItem:(key,v)=>data.set(key,v)},
  clearTimeout:id=>clearedTimers.push(id),
  document:{
   get hidden(){return docHidden},
   getElementById:key=>objects[key]||null,
   querySelectorAll:()=>[player,otherPlayer],
   addEventListener:(type,fn)=>docListeners.set(type,fn)
  }
 };
 vm.createContext(context);
 vm.runInContext(fragment,context);

 // 1. Opt-in gating off by default.
 assert.equal(vm.runInContext('hcClosingAutoplayEnabled()',context),false,'Off by default');
 vm.runInContext('hcTryAutoplayClosingSound()',context);
 assert.equal(played,0,'Never automatically play without explicit opt-in');

 // 2. Opt-in toggle persists and plays on active completion while pausing other audio.
 vm.runInContext('hcToggleClosingAutoplay()',context);
 assert.equal(data.get('heartclearClosingAutoplay'),'1');
 assert(updates.some(pair=>pair[0]==='aria-checked'&&pair[1]==='true'));
 vm.runInContext('hcTryAutoplayClosingSound()',context);
 await Promise.resolve();
 assert.equal(played,1);
 assert.equal(player.currentTime,0);
 assert.equal(otherPaused,1,'Other active player must be paused to avoid overlap');
 assert.equal(status.textContent,'Closing stillness is playing.');

 // 3. Skip / Finish pauses, resets position, clears any timer, and sets completion message.
 player.currentTime=48;
 vm.runInContext('hcClosingTimer=42;hcFinishClosingSound()',context);
 assert.equal(player.paused,true,'Skip must pause the closing preview');
 assert.equal(player.currentTime,0,'Skip must reset preview to 0');
 assert.deepEqual(clearedTimers,[42],'Skip must clear any closing stillness timer');
 assert.match(status.textContent,/Closing sound finished/);

 // 4. Silent stop on exit (Done/Repeat/nav/background) clears audio + status cleanly.
 player.paused=false;player.currentTime=31;status.textContent='Closing stillness is playing.';
 vm.runInContext('hcStopClosingStillness(true)',context);
 assert.equal(player.paused,true);
 assert.equal(player.currentTime,0);
 assert.equal(status.textContent,'');

 // 5. Never autoplay when completion is inactive, Explore overlay is open, or page is hidden.
 completionActive=false;
 vm.runInContext('hcTryAutoplayClosingSound()',context);
 assert.equal(played,1,'Must not autoplay off #completion');
 completionActive=true;exploreHidden=false;
 vm.runInContext('hcTryAutoplayClosingSound()',context);
 assert.equal(played,1,'Must not autoplay behind Explore overlay');
 exploreHidden=true;docHidden=true;
 vm.runInContext('hcTryAutoplayClosingSound()',context);
 assert.equal(played,1,'Must not autoplay when backgrounded');
 docHidden=false;

 // 6. Async play() race: exiting before play() resolves immediately stops & never shows playing.
 resolveDeferredPlay='defer';
 vm.runInContext('hcTryAutoplayClosingSound()',context);
 assert.equal(played,2);
 const finishPending=resolveDeferredPlay;resolveDeferredPlay=null;
 vm.runInContext('hcStopClosingStillness(true)',context);
 const pausesBeforeResolve=player.pauseCount;
 finishPending();
 await Promise.resolve();
 assert.equal(player.paused,true,'Stale play resolution must leave closing audio paused');
 assert.ok(player.pauseCount>pausesBeforeResolve,'Stale play resolution must immediately pause');
 assert.equal(status.textContent,'','Stale play resolution must not restore playing status');

 // 7. Starting another player via capture play event stops closing stillness immediately.
 player.paused=false;player.currentTime=15;
 vm.runInContext('hcClosingActive=true;',context);
 docListeners.get('play')({target:otherPlayer});
 assert.equal(player.paused,true,'Another player starting must stop closing stillness');
 assert.equal(player.currentTime,0);

 // 8. Ended and error events update state cleanly.
 player.currentTime=120;
 playerListeners.get('ended')();
 assert.equal(player.currentTime,0);
 assert.match(status.textContent,/Closing sound finished/);
 playerListeners.get('error')();
 assert.match(status.textContent,/could not be loaded/);

 // 9. Toggling opt-in off disables autoplay again.
 vm.runInContext('hcToggleClosingAutoplay()',context);
 assert.equal(data.get('heartclearClosingAutoplay'),'0');
 vm.runInContext('hcTryAutoplayClosingSound()',context);
 assert.equal(played,2,'Playback stays opt-in');
}
verify().then(()=>console.log('PASS: HC v308 closing stillness opt-in, Skip/Finish, stop-on-exit, backgrounding, race guard, and zero-overlap contract')).catch(e=>{console.error(e);process.exitCode=1});
