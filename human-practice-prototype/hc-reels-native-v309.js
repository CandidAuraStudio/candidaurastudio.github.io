/* HeartClear native Reels Option B player & external manifest loader (v309).
 * Supports external public HTTPS manifests (100+ public MP4/WebM videos) with zero video
 * binaries in Git. Original Google Drive embeds remain the authoritative automatic fallback.
 * Uses 1 active <video> + 1 muted metadata-only preload <video> in DOM regardless of catalog size.
 */
(function(){
'use strict';
if(window.HCNativeReels)return;
const stage=document.getElementById('hcReelsStage'),frame=document.getElementById('hcReelFrame');
if(!stage||!frame)return;

const MANIFEST_CONFIG_URL='./hc-reels-direct-sources-v1.json?v=309';
const PROGRESS_KEY='heartclearReelsNativePositionsV1';
const MUTE_KEY='heartclearReelsNativeMutedV1';
const MANIFEST_CACHE_KEY='heartclearReelsManifestCacheV1';
const REMOTE_TIMEOUT_MS=5000;
const DEFAULT_MAX_ITEMS=200;
const FORBIDDEN_HOST_RE=/(^|\.)drive\.google\.com$|(^|\.)drive\.usercontent\.google\.com$|(^|\.)youtube\.com$|(^|\.)youtu\.be$/i;
const DRIVE_ID_RE=/^[A-Za-z0-9_-]{10,128}$/;
const SAFE_ID_RE=/^[A-Za-z0-9._:-]{2,128}$/;

const sources=new Map();
const rejected=new Set();
let active=null,playToken=0,lastSwipe=0,lastWheel=0,touchStart=null,lastSavedAt=0;
let ready=false,externalUrl='',maxItems=DEFAULT_MAX_ITEMS,standaloneCount=0;
let fallbackRetry=null,fallbackNext=null;

const video=document.createElement('video');
video.id='hcReelNativeVideo';
video.setAttribute('playsinline','');
video.setAttribute('webkit-playsinline','');
video.setAttribute('aria-label','HeartClear video reel');
video.preload='metadata';
video.hidden=true;

const preload=document.createElement('video');
preload.id='hcReelNativePreload';
preload.preload='metadata';
preload.muted=true;
preload.hidden=true;
preload.setAttribute('playsinline','');
preload.setAttribute('aria-hidden','true');

const controls=document.createElement('div');
controls.id='hcReelNativeControls';
controls.className='hc-native-reel-controls';
controls.hidden=true;
controls.setAttribute('role','group');
controls.setAttribute('aria-label','Reel playback');
controls.innerHTML=
 '<div class="hc-native-reel-seek"><input id="hcReelNativeSeek" type="range" min="0" max="100" step=".1" value="0" aria-label="Seek within current reel"><output id="hcReelNativeTime">0:00 / 0:00</output></div>'+
 '<div class="hc-native-reel-actions">'+
  '<button type="button" data-hcr="back" aria-label="Go back 10 seconds">−10</button>'+
  '<button type="button" data-hcr="play" aria-label="Play video">▶</button>'+
  '<button type="button" data-hcr="forward" aria-label="Go forward 10 seconds">+10</button>'+
  '<button type="button" data-hcr="mute" aria-label="Mute">♫</button>'+
  '<button type="button" data-hcr="fullscreen" aria-label="Fullscreen">⛶</button>'+
 '</div>'+
 '<span id="hcReelNativeMessage" class="hc-native-reel-message" role="status" aria-live="polite"></span>';

const fallbackCard=document.createElement('div');
fallbackCard.id='hcReelNativeFallback';
fallbackCard.className='hc-native-reel-fallback';
fallbackCard.hidden=true;
fallbackCard.setAttribute('role','status');
fallbackCard.innerHTML=
 '<p id="hcReelNativeFallbackText">This video could not be loaded right now.</p>'+
 '<div class="hc-native-reel-fallback-actions">'+
  '<button type="button" data-hcrf="retry">Try again</button>'+
  '<button type="button" data-hcrf="next">Next reel</button>'+
 '</div>';

stage.append(video,preload,controls,fallbackCard);

const $=id=>document.getElementById(id);
const playButton=controls.querySelector('[data-hcr=play]');
const muteButton=controls.querySelector('[data-hcr=mute]');
const seek=$('hcReelNativeSeek');
const label=$('hcReelNativeTime');
const message=$('hcReelNativeMessage');
const fallbackText=$('hcReelNativeFallbackText');

let muted=false;
try{muted=localStorage.getItem(MUTE_KEY)==='1'}catch(_){}

function reelsScreenActive(){
 return !!document.getElementById('hcReels')?.classList.contains('active');
}
function format(t){
 const s=Math.max(0,Math.floor(Number(t)||0));
 return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
}
function positions(){
 try{
  const data=JSON.parse(localStorage.getItem(PROGRESS_KEY)||'{}');
  return data&&typeof data==='object'&&!Array.isArray(data)?data:{};
 }catch(_){return {}}
}
function remember(done=false){
 if(!active)return;
 const time=Number(video.currentTime),items=positions();
 if(done)delete items[active.id];
 else if(Number.isFinite(time)&&time>=1)items[active.id]=Math.floor(time);
 try{localStorage.setItem(PROGRESS_KEY,JSON.stringify(items))}catch(_){}
}
function status(text){if(message)message.textContent=text||''}
function hideUnavailable(){
 fallbackCard.hidden=true;
 fallbackRetry=null;
 fallbackNext=null;
}
function showUnavailable(item,onRetry,onNext){
 stop();
 hideUnavailable();
 fallbackRetry=typeof onRetry==='function'?onRetry:null;
 fallbackNext=typeof onNext==='function'?onNext:null;
 if(fallbackText){
  const labelText=item?.title?'“'+String(item.title).slice(0,80)+'” could not be loaded.':'This video could not be loaded right now.';
  fallbackText.textContent=labelText+' Check your connection or swipe to the next reel.';
 }
 const poster=document.getElementById('hcReelPoster');
 if(poster)poster.hidden=true;
 fallbackCard.hidden=false;
}
fallbackCard.addEventListener('click',event=>{
 const btn=event.target.closest('button[data-hcrf]');
 if(!btn)return;
 const action=btn.dataset.hcrf;
 const retryFn=fallbackRetry,nextFn=fallbackNext;
 hideUnavailable();
 if(action==='retry'&&retryFn)retryFn();
 else if(action==='next'&&nextFn)nextFn();
});

function update(){
 if(!active)return;
 playButton.textContent=video.paused?'▶':'Ⅱ';
 playButton.setAttribute('aria-label',video.paused?'Play video':'Pause video');
 muteButton.textContent=video.muted?'♫̸':'♫';
 muteButton.setAttribute('aria-label',video.muted?'Unmute video':'Mute video');
 const duration=Number.isFinite(video.duration)?video.duration:0;
 seek.value=duration>0?String(Math.min(100,100*(video.currentTime||0)/duration)):'0';
 label.textContent=format(video.currentTime)+' / '+format(duration);
}

function play(expectedToken){
 if(!active)return;
 const token=typeof expectedToken==='number'?expectedToken:playToken;
 try{if(typeof window.hcPauseOtherAudioForReels==='function')window.hcPauseOtherAudioForReels()}catch(_){}
 let p=null;
 try{p=video.play()}catch(_){p=Promise.reject(new Error('Play blocked'))}
 if(p&&typeof p.then==='function'){
  p.then(()=>{
   if(token!==playToken||!active||document.hidden||!reelsScreenActive()){
    try{video.pause()}catch(_){}
    return;
   }
   status('');
   update();
  }).catch(()=>{
   if(token!==playToken||!active)return;
   status('Tap Play to start video.');
   update();
  });
 }
}
function pause(){if(active)video.pause()}
function toggle(){
 if(!active)return;
 if(Date.now()-lastSwipe<350)return;
 if(video.paused)play(playToken);else pause();
}
function advanceTime(delta){
 if(!active||!Number.isFinite(video.duration)||video.duration<=0)return;
 video.currentTime=Math.max(0,Math.min(video.duration,(video.currentTime||0)+delta));
 remember();update();
}
function fullscreen(){
 if(!active)return;
 if(document.fullscreenElement){document.exitFullscreen?.().catch(()=>{});return}
 stage.requestFullscreen?.().catch(()=>status('Fullscreen is unavailable here.'));
}

controls.addEventListener('click',event=>{
 const button=event.target.closest('button[data-hcr]');
 if(!button)return;
 switch(button.dataset.hcr){
  case 'back':advanceTime(-10);break;
  case 'forward':advanceTime(10);break;
  case 'play':toggle();break;
  case 'mute':
   video.muted=!video.muted;muted=video.muted;
   try{localStorage.setItem(MUTE_KEY,muted?'1':'0')}catch(_){}
   update();break;
  case 'fullscreen':fullscreen();break;
 }
});
seek.addEventListener('input',()=>{
 if(!active||!Number.isFinite(video.duration)||video.duration<=0)return;
 video.currentTime=Math.max(0,Math.min(video.duration,Number(seek.value)*video.duration/100));
 remember();update();
});
video.addEventListener('click',toggle);
video.addEventListener('play',update);
video.addEventListener('pause',()=>{remember();update()});
video.addEventListener('loadedmetadata',()=>{
 if(!active||active.token!==playToken)return;
 const s=Number(positions()[active.id])||0;
 if(s>0&&Number.isFinite(video.duration)&&s<video.duration-2){
  try{video.currentTime=s}catch(_){}
 }
 update();
});
video.addEventListener('timeupdate',()=>{
 update();
 if(!active)return;
 const now=Date.now();if(now-lastSavedAt<5000)return;
 lastSavedAt=now;remember();
});
video.addEventListener('ended',()=>{
 if(!active||active.token!==playToken)return;
 const cb=active.onEnded;
 remember(true);
 if(typeof cb==='function')cb();
});
video.addEventListener('error',()=>{
 if(!active||active.token!==playToken)return;
 const failed=active;
 rejected.add(failed.id);
 stop();
 if(typeof failed.onError==='function')failed.onError(failed.item);
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&active){remember();if(!video.paused)video.pause()}
});
window.addEventListener('pagehide',()=>{if(active)remember()});

function isAllowedProtocol(url){
 if(url.protocol==='https:')return true;
 return url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname);
}
function validateManifestUrl(raw){
 if(typeof raw!=='string')return '';
 const trimmed=raw.trim();
 if(!trimmed||!/^https?:\/\//i.test(trimmed))return '';
 try{
  const url=new URL(trimmed);
  if(!isAllowedProtocol(url))return '';
  if(FORBIDDEN_HOST_RE.test(url.hostname))return '';
  return url.href;
 }catch(_){return ''}
}
function validatePosterUrl(raw){
 if(typeof raw!=='string')return '';
 const trimmed=raw.trim();
 if(!trimmed||!/^https?:\/\//i.test(trimmed))return '';
 try{
  const url=new URL(trimmed);
  if(!isAllowedProtocol(url))return '';
  if(FORBIDDEN_HOST_RE.test(url.hostname))return '';
  return url.href;
 }catch(_){return ''}
}
function normalizeCategory(raw){
 const val=typeof raw==='string'?raw.trim().toLowerCase():'';
 return val==='my-talks'?'my-talks':'awareness';
}
function validateRow(row,approvedDriveIds){
 if(!row||typeof row!=='object')return null;
 const type=typeof row.type==='string'?row.type.trim().toLowerCase():'';
 if(type!=='video/mp4'&&type!=='video/webm')return null;
 const rawUrl=typeof row.url==='string'?row.url.trim():'';
 // Video binaries must be hosted externally via explicit HTTPS (or localhost in automated tests).
 if(!/^https?:\/\//i.test(rawUrl))return null;
 let url=null;
 try{url=new URL(rawUrl)}catch(_){return null}
 if(!isAllowedProtocol(url))return null;
 if(FORBIDDEN_HOST_RE.test(url.hostname))return null;
 if(type==='video/mp4'&&!/\.mp4$/i.test(url.pathname))return null;
 if(type==='video/webm'&&!/\.webm$/i.test(url.pathname))return null;

 const rawDriveId=typeof row.driveId==='string'?row.driveId.trim():'';
 const driveId=rawDriveId&&DRIVE_ID_RE.test(rawDriveId)?rawDriveId:'';
 const hasApprovedDrive=!!(driveId&&approvedDriveIds&&approvedDriveIds.has(driveId));

 const rawId=typeof row.id==='string'?row.id.trim():'';
 const explicitId=rawId&&SAFE_ID_RE.test(rawId)?rawId:'';

 const id=hasApprovedDrive?driveId:(explicitId||driveId);
 if(!id)return null;

 return {
  id,
  driveId:driveId||null,
  matchedDrive:hasApprovedDrive,
  category:normalizeCategory(row.category),
  url:url.href,
  type,
  poster:validatePosterUrl(row.poster),
  title:typeof row.title==='string'?row.title.trim().slice(0,120):'',
  caption:typeof row.caption==='string'?row.caption.trim().slice(0,220):'',
  new:Boolean(row.new)
 };
}

function applyManifestItems(rawItems,limit){
 const cap=Math.max(1,Math.min(500,Number(limit)||DEFAULT_MAX_ITEMS));
 maxItems=cap;
 const driveIds=new Set((window.hcReelItemsForNative?.()||[]).filter(x=>x&&!x.externalOnly&&typeof x.id==='string').map(x=>x.id));
 const seen=new Set();
 const standalone=[];
 const driveOverrides=[];
 sources.clear();
 for(const row of (Array.isArray(rawItems)?rawItems:[])){
  if(seen.size>=cap)break;
  const parsed=validateRow(row,driveIds);
  if(!parsed||seen.has(parsed.id))continue;
  seen.add(parsed.id);
  sources.set(parsed.id,parsed);
  if(parsed.matchedDrive){
   driveOverrides.push({
    id:parsed.id,
    category:parsed.category,
    title:parsed.title,
    caption:parsed.caption
   });
  }else{
   standalone.push({
    id:parsed.id,
    driveId:parsed.driveId,
    externalOnly:!parsed.driveId,
    category:parsed.category,
    title:parsed.title,
    caption:parsed.caption,
    new:parsed.new,
    short:String(standalone.length+1).padStart(2,'0')
   });
  }
 }
 standaloneCount=standalone.length;
 if(typeof window.hcRegisterExternalReelItems==='function'){
  window.hcRegisterExternalReelItems(standalone,driveOverrides);
 }
 return seen.size;
}

function readCachedManifest(){
 try{
  const cached=JSON.parse(localStorage.getItem(MANIFEST_CACHE_KEY)||'null');
  if(cached&&typeof cached==='object'&&Array.isArray(cached.items)&&cached.items.length){
   return cached;
  }
 }catch(_){}
 return null;
}
function writeCachedManifest(url,items,limit){
 try{
  if(!url&&(!Array.isArray(items)||!items.length)){
   localStorage.removeItem(MANIFEST_CACHE_KEY);
   return;
  }
  localStorage.setItem(MANIFEST_CACHE_KEY,JSON.stringify({
   schema:2,
   externalManifestUrl:url||'',
   maxItems:limit||DEFAULT_MAX_ITEMS,
   updatedAt:Date.now(),
   items:Array.isArray(items)?items.slice(0,limit||DEFAULT_MAX_ITEMS):[]
  }));
 }catch(_){}
}

async function fetchJsonWithTimeout(url,timeoutMs){
 const ctrl=typeof AbortController==='function'?new AbortController():null;
 const timer=ctrl?setTimeout(()=>ctrl.abort(),timeoutMs):0;
 try{
  const res=await fetch(url,{
   cache:'no-store',
   headers:{Accept:'application/json'},
   signal:ctrl?.signal
  });
  if(!res.ok)throw new Error('HTTP '+res.status);
  return await res.json();
 }finally{
  if(timer)clearTimeout(timer);
 }
}

const readyPromise=(async()=>{
 // Hydrate cached external snapshot if available; will be reconciled with fresh config below.
 const cached=readCachedManifest();
 try{
  const config=await fetchJsonWithTimeout(MANIFEST_CONFIG_URL,REMOTE_TIMEOUT_MS);
  if(!config||(config.schema!==1&&config.schema!==2))return;
  const limit=Math.max(1,Math.min(500,Number(config.maxItems)||DEFAULT_MAX_ITEMS));
  const localItems=Array.isArray(config.items)?config.items:[];
  const remoteUrl=validateManifestUrl(config.externalManifestUrl);
  externalUrl=remoteUrl;

  if(remoteUrl){
   try{
    const remote=await fetchJsonWithTimeout(remoteUrl,REMOTE_TIMEOUT_MS);
    const remoteItems=Array.isArray(remote?.items)?remote.items:(Array.isArray(remote)?remote:[]);
    const combined=[...remoteItems,...localItems];
    applyManifestItems(combined,limit);
    writeCachedManifest(remoteUrl,combined,limit);
    return;
   }catch(_){
    // Remote external manifest temporarily unreachable: reuse cached snapshot for the same URL or local items.
    if(cached&&cached.externalManifestUrl===remoteUrl&&Array.isArray(cached.items)){
     applyManifestItems([...cached.items,...localItems],limit);
     return;
    }
    applyManifestItems(localItems,limit);
    return;
   }
  }

  applyManifestItems(localItems,limit);
  writeCachedManifest('',localItems,limit);
 }catch(_){
  if(cached&&Array.isArray(cached.items))applyManifestItems(cached.items,cached.maxItems||DEFAULT_MAX_ITEMS);
 }finally{
  ready=true;
 }
})();

function whenReady(timeoutMs=1500){
 if(ready)return Promise.resolve(true);
 return Promise.race([
  readyPromise.then(()=>true),
  new Promise(resolve=>setTimeout(()=>resolve(ready),Math.max(50,Number(timeoutMs)||1500)))
 ]);
}
function sourceFor(item){
 if(!item)return null;
 const key=item.id||item.driveId;
 if(!key||rejected.has(key))return null;
 return sources.get(key)||(item.driveId&&!rejected.has(item.driveId)?sources.get(item.driveId):null)||null;
}
function preloadNext(item){
 preload.pause();preload.removeAttribute('src');preload.load();
 if(navigator.connection?.saveData)return;
 const next=sourceFor(item);
 if(next){preload.src=next.url;preload.preload='metadata';preload.load()}
}
function start(item,nextItem,onEnded,onError){
 const source=sourceFor(item);
 if(!source)return false;
 stop();
 hideUnavailable();
 const token=++playToken;
 active={id:item.id||source.id,item,token,onEnded,onError};
 video.hidden=false;
 controls.hidden=false;
 stage.classList.add('hc-native-reel-mode');
 video.muted=muted;
 video.preload='auto';
 if(source.poster)video.poster=source.poster;else video.removeAttribute('poster');
 video.src=source.url;
 video.load();
 preloadNext(nextItem);
 status('');
 update();
 play(token);
 return true;
}
function stop(){
 playToken++;
 if(active)remember();
 active=null;
 hideUnavailable();
 video.pause();video.removeAttribute('src');video.removeAttribute('poster');video.load();video.hidden=true;
 preload.pause();preload.removeAttribute('src');preload.load();
 controls.hidden=true;
 stage.classList.remove('hc-native-reel-mode');
 touchStart=null;
}
function clearRejected(id){
 if(id)rejected.delete(id);
 else rejected.clear();
}
function handleSwipe(direction){
 if(!active)return;
 const now=Date.now();if(now-lastSwipe<420)return;
 lastSwipe=now;
 if(direction>0)window.hcReelNativeNext?.();
 else window.hcReelNativePrevious?.();
}
function gestureExcluded(target){
 return !!target?.closest?.('#hcReelNativeControls, #hcReelNativeFallback, #hcReelSwipeRail, #hcReelSwipeLeft, #hcReelCategories, .hc-reels-head, .hc-reel-attribution, button, input, a');
}
stage.addEventListener('touchstart',event=>{
 if(!active||event.touches.length!==1||gestureExcluded(event.target)){touchStart=null;return}
 const t=event.touches[0];touchStart={x:t.clientX,y:t.clientY,at:Date.now()};
},{passive:true,capture:true});
stage.addEventListener('touchmove',event=>{
 if(!active||!touchStart||event.touches.length!==1)return;
 const t=event.touches[0],dy=t.clientY-touchStart.y,dx=t.clientX-touchStart.x;
 if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)*1.15)event.preventDefault();
},{passive:false,capture:true});
stage.addEventListener('touchend',event=>{
 if(!active||!touchStart||!event.changedTouches.length)return;
 const t=event.changedTouches[0],dy=t.clientY-touchStart.y,dx=t.clientX-touchStart.x;
 const elapsed=Date.now()-touchStart.at;touchStart=null;
 if(elapsed>1600||Math.abs(dy)<55||Math.abs(dy)<Math.abs(dx)*1.25)return;
 handleSwipe(dy<0?1:-1);
},{passive:true,capture:true});
stage.addEventListener('touchcancel',()=>{touchStart=null},{passive:true});
stage.addEventListener('wheel',event=>{
 if(!active||gestureExcluded(event.target)||Math.abs(event.deltaY)<25)return;
 event.preventDefault();
 const now=Date.now();if(now-lastWheel<520)return;
 lastWheel=now;handleSwipe(event.deltaY>0?1:-1);
},{passive:false});

window.HCNativeReels={
 start,
 stop,
 isActive:()=>!!active,
 isReady:()=>ready,
 whenReady,
 sourceFor,
 showUnavailable,
 clearRejected,
 validateRow,
 getStatus:()=>({
  ready,
  mapped:sources.size,
  standalone:standaloneCount,
  externalUrl,
  maxItems,
  rejected:rejected.size
 })
};
})();
