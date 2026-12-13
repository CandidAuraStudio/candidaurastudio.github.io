/* HeartClear v310 contract + SW VM verification:
 * - Network-first app shell caching in sw.js (APP_CACHE='heartclear-v310', MEDIA_CACHE='heartclear-media-v1' untouched)
 * - Explicit SKIP_WAITING activation & non-intrusive "Update Available — Tap to Refresh" banner in index.html
 * - Interactive breathwork pacing ring, presets + custom cadence, Web Audio harmonic chimes
 * - Local-first Daily Reflection & Streak card with JSON export/import backup
 * - Zero tracked video binaries in Git
 * Run: node human-practice-prototype/tests/hc-v310-pwa-breath-reflection-contract.cjs
 */
'use strict';
const assert=require('node:assert/strict');
const cp=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const repoRoot=path.resolve(__dirname,'../..');
const appRoot=path.resolve(__dirname,'..');
const indexPath=path.join(appRoot,'index.html');
const swPath=path.join(appRoot,'sw.js');
const homeVisiblePath=path.join(appRoot,'hc-home-visible-v268.js');

const indexHtml=fs.readFileSync(indexPath,'utf8');
const swJs=fs.readFileSync(swPath,'utf8');
const homeVisibleJs=fs.readFileSync(homeVisiblePath,'utf8');

// 1. Parse all inline <script> blocks in index.html and sw.js / hc-home-visible-v268.js for syntax validity.
new vm.Script(swJs,{filename:'sw.js'});
new vm.Script(homeVisibleJs,{filename:'hc-home-visible-v268.js'});
let inlineScriptCount=0;
for(const match of indexHtml.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)){
  inlineScriptCount++;
  new vm.Script(match[1],{filename:`index.html#script-${inlineScriptCount}`});
}
assert(inlineScriptCount>=3,'Expected inline scripts in index.html');

// 2. Version & SW source contract checks.
const appCacheMatch=swJs.match(/const APP_CACHE='(heartclear-v3[12]\d[^']*)';/);
assert(appCacheMatch,'sw.js must set APP_CACHE to a fresh heartclear-v322* key');
const activeAppCache=appCacheMatch[1];
assert(swJs.includes("const MEDIA_CACHE='heartclear-media-v1';"),'sw.js must preserve MEDIA_CACHE heartclear-media-v1');
assert(swJs.includes("if(request.destination==='video')return;"),'sw.js must keep video destination passthrough');
assert(swJs.includes("event.data.type==='SKIP_WAITING'"),'sw.js must handle explicit SKIP_WAITING messages');
assert(swJs.includes('isCoreAppShellRequest'),'sw.js must define isCoreAppShellRequest');
assert(swJs.includes('./hc-home-visible-v268.js?v=322'),'sw.js precache must track hc-home-visible-v268.js?v=322');
const installBlock=swJs.slice(swJs.indexOf("self.addEventListener('install'"),swJs.indexOf("self.addEventListener('message'"));
assert(installBlock.includes('self.skipWaiting('),'sw.js install must call self.skipWaiting() immediately to clear stale caches');

assert(indexHtml.includes('HeartClear · HC v322'),'index.html must display HC v322 stamp');
assert(indexHtml.includes("register('./sw.js?v=322')"),'index.html must register ./sw.js?v=322');
assert(indexHtml.includes('./hc-home-visible-v268.js?v=322'),'index.html must load ./hc-home-visible-v268.js?v=322');
assert(homeVisibleJs.includes('HeartClear · HC v322'),'hc-home-visible-v268.js must stamp HC v322');

// 3. Update banner markers in index.html.
for(const marker of [
  'id="updateBanner"',
  'Update Available — Tap to Refresh',
  'id="hcUpdateRefreshBtn"',
  'id="hcUpdateDismissBtn"',
  "postMessage({type:'SKIP_WAITING'})",
  'window.hcSwUpdate=',
  "addEventListener('updatefound'",
  "addEventListener('controllerchange'"
]){
  assert(indexHtml.includes(marker),'index.html missing update banner marker: '+marker);
}

// 4. Breathwork pacing ring & harmonic chimes markers in index.html.
for(const marker of [
  'id="hcOpenBreathPacerBtn"',
  'id="hcBreathRingWrap"',
  'id="hcBreathRingSvg"',
  'id="hcBreathRingProgress"',
  'id="hcTimerPhaseSec"',
  'id="hcTimerCadenceSummary"',
  'id="hcBreathPresets"',
  'data-cadence="4,4,4,4"',
  'data-cadence="4,7,8,0"',
  'data-cadence="5.5,0,5.5,0"',
  'data-cadence="custom"',
  'id="hcTimerCustomRow"',
  'id="hcCustomInhale"',
  'id="hcCustomHoldIn"',
  'id="hcCustomExhale"',
  'id="hcCustomHoldOut"',
  'id="hcTimerPhaseChime"',
  'function hcPhaseChime(',
  'function hcOpenBreathPacer(',
  'window.hcBreathPacer='
]){
  assert(indexHtml.includes(marker),'index.html missing breathwork marker: '+marker);
}

// 5. Daily Reflection & Streak markers in index.html.
for(const marker of [
  'id="hcDailyReflectionCard"',
  'id="hcReflectionStreak"',
  'id="hcReflectionTotal"',
  'id="hcReflectionMoods"',
  'id="hcReflectionNote"',
  'id="hcReflectionSaveBtn"',
  'id="hcReflectionExportBtn"',
  'id="hcReflectionImportBtn"',
  'id="hcReflectionImportFile"',
  'id="hcReflectionRecentList"',
  "const HC_REFLECTION_LOG_KEY='heartclearDailyReflectionV1';",
  'window.hcDailyReflection='
]){
  assert(indexHtml.includes(marker),'index.html missing daily reflection marker: '+marker);
}

// 6. Zero tracked video binaries in Git.
const trackedFiles=cp.execFileSync('git',['ls-files'],{cwd:repoRoot,encoding:'utf8'}).split(/\r?\n/).filter(Boolean);
const trackedVideos=trackedFiles.filter(f=>/\.(mp4|webm|mov|m4v|mkv|avi)$/i.test(f));
assert.deepEqual(trackedVideos,[],'Git must contain zero tracked video binaries');

// 7. Exercise sw.js in a minimal Cache API + lifecycle harness.
(async()=>{
  const scope='https://heartclear.test/human-practice-prototype/';
  const abs=req=>new URL(typeof req==='string'?req:req.url,scope).href;
  const stores=new Map();
  const caches={
    async open(name){
      if(!stores.has(name))stores.set(name,new Map());
      const rows=stores.get(name);
      return {
        async add(request){
          const res=await network(request);
          if(!res.ok)throw new Error('Failed to precache '+abs(request));
          await this.put(request,res);
        },
        async put(request,response){rows.set(abs(request),response.clone())},
        async match(request){return rows.get(abs(request))?.clone()}
      };
    },
    async keys(){return [...stores.keys()]},
    async delete(name){return stores.delete(name)},
    async match(request){
      for(const name of stores.keys()){
        const hit=await (await this.open(name)).match(request);
        if(hit)return hit;
      }
      return undefined;
    }
  };

  let online=true;
  let shellRev=1;
  let skipWaitingCalls=0;
  let lastFetchOptions=null;

  async function network(request,options){
    lastFetchOptions=options||null;
    if(!online)throw new Error('Offline');
    const href=abs(request);
    const parsed=new URL(href);
    const rel=parsed.pathname.replace('/human-practice-prototype/','');
    if(rel==='index.html'||rel===''){
      return new Response(`<!doctype html><title>HeartClear rev ${shellRev}</title>`,{status:200,headers:{'Content-Type':'text/html'}});
    }
    if(rel==='hc-home-visible-v268.js'){
      return new Response(`/* shell rev ${shellRev} */`,{status:200,headers:{'Content-Type':'application/javascript'}});
    }
    if(rel==='media/sample.mp3'){
      return new Response('MP3DATA',{status:200,headers:{'Content-Type':'audio/mpeg'}});
    }
    const disk=path.join(appRoot,rel);
    if(fs.existsSync(disk)&&fs.statSync(disk).isFile()){
      return new Response(fs.readFileSync(disk),{status:200});
    }
    return new Response('',{status:404});
  }

  class ScopedRequest extends Request{
    constructor(input,options){
      super(typeof input==='string'?abs(input):input,options);
    }
  }

  const handlers={};
  vm.runInNewContext(swJs,{
    self:{
      registration:{scope},
      addEventListener:(ev,fn)=>{handlers[ev]=fn},
      skipWaiting:async()=>{skipWaitingCalls++},
      clients:{claim:async()=>{}}
    },
    caches,
    fetch:network,
    Request:ScopedRequest,
    Response,
    Headers,
    URL,
    console
  });

  const runLifecycle=async name=>{let p;handlers[name]({waitUntil:pr=>{p=pr}});await p};
  const runNavigate=async pathname=>{let p;handlers.fetch({request:{method:'GET',mode:'navigate',url:abs(pathname)},respondWith:pr=>{p=pr}});return p};
  const runAsset=async(pathname,destination='')=>{
    let p=null;
    const req=new ScopedRequest(pathname);
    Object.defineProperty(req,'destination',{value:destination});
    handlers.fetch({request:req,respondWith:pr=>{p=pr}});
    return p;
  };

  // Seed preserved media cache and older app caches to confirm cleanup + preservation.
  const media=await caches.open('heartclear-media-v1');
  await media.put('./media/saved-private.mp3',new Response('saved-offline-audio'));
  const oldApp=await caches.open('heartclear-v310');
  await oldApp.put('./index.html',new Response('stale-v310'));

  // Install calls skipWaiting() immediately so browsers never stay stuck on v310.
  await runLifecycle('install');
  assert.equal(skipWaitingCalls,1,'install must invoke self.skipWaiting() immediately');

  // Unrelated message must NOT call skipWaiting(); SKIP_WAITING must still call it.
  handlers.message({data:{type:'NOOP'}});
  assert.equal(skipWaitingCalls,1,'unrelated message must not trigger skipWaiting');
  handlers.message({data:{type:'SKIP_WAITING'}});
  assert.equal(skipWaitingCalls,2,'SKIP_WAITING message must invoke self.skipWaiting()');

  // Activate removes old heartclear-v310 but keeps heartclear-media-v1 intact.
  await runLifecycle('activate');
  assert(!stores.has('heartclear-v310'),'activate must prune older heartclear-* app cache');
  assert.equal(await (await media.match('./media/saved-private.mp3')).text(),'saved-offline-audio','heartclear-media-v1 must stay untouched');

  // Network-first for index.html updates APP_CACHE online and serves fresh HTML offline.
  shellRev=2;
  const liveNav=await runNavigate('./index.html');
  assert.equal(await liveNav.text(),'<!doctype html><title>HeartClear rev 2</title>','navigate must prefer fresh network response');
  assert.equal(lastFetchOptions?.cache,'no-store','navigate must request cache: no-store');

  // Network-first for core app-shell JS updates APP_CACHE online and serves updated JS offline.
  const liveJs=await runAsset('./hc-home-visible-v268.js?v=322','script');
  assert.equal(await liveJs.text(),'/* shell rev 2 */','core app-shell JS must prefer network response');
  assert.equal(lastFetchOptions?.cache,'no-store','core app-shell asset must use cache: no-store');

  // Media binaries must NOT be written into APP_CACHE.
  const liveMedia=await runAsset('./media/sample.mp3','audio');
  assert.equal(await liveMedia.text(),'MP3DATA');
  const appStore=stores.get(activeAppCache);
  assert(!appStore.has(abs('./media/sample.mp3')),'media/ binary must never be written into APP_CACHE');

  // Video destination must pass straight through without respondWith.
  const videoRes=await runAsset('https://cdn.example.test/reel.mp4','video');
  assert.equal(videoRes,null,'video destination must bypass SW respondWith');

  // Go offline: both index.html and core app-shell JS must fall back to the freshly updated APP_CACHE.
  online=false;
  const offlineNav=await runNavigate('./index.html');
  assert.equal(await offlineNav.text(),'<!doctype html><title>HeartClear rev 2</title>','offline navigate must serve latest cached index.html');
  const offlineJs=await runAsset('./hc-home-visible-v268.js?v=322','script');
  assert.equal(await offlineJs.text(),'/* shell rev 2 */','offline core asset must serve latest cached shell script');

  console.log('PASS: HC v310 contract & SW VM checks verified (network-first shell, SKIP_WAITING, breathwork ring, Daily Reflection, 0 video binaries)');
})().catch(err=>{
  console.error('FAIL:',err);
  process.exit(1);
});
