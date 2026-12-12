/* HeartClear v309 Option B: External Manifest (100+ public videos), Native <video> + Drive fallback,
 * Infinity Journey Reels entry fix, Audio-Overlap Stop Cleanup, and Zero Video Binaries in Git.
 * Run: node human-practice-prototype/tests/hc-reels-option-b-v309-contract.cjs
 */
'use strict';
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const root=path.resolve(__dirname,'..');
const repoRoot=path.resolve(root,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');

const html=read('index.html');
const sw=read('sw.js');
const nativeJs=read('hc-reels-native-v309.js');
const nativeCss=read('hc-reels-native-v309.css');
const minimalCss=read('hc-reels-minimal-v248.css');
const infinityJs=read('hc-infinity-journey-v211.js');
const playbackJs=read('hc-playback-one-tap-v174.js');
const omMiniJs=read('hc-om-mini-v252.js');
const homeVisibleJs=read('hc-home-visible-v268.js');
const manifestRaw=read('hc-reels-direct-sources-v1.json');
const manifest=JSON.parse(manifestRaw);
const gitignore=fs.readFileSync(path.join(repoRoot,'.gitignore'),'utf8');
const onboardingDoc=read('HC_REELS_NATIVE_ONBOARDING.md');

// 1. Parse all modified/added JS modules and inline index.html scripts cleanly.
for(const [name,src] of [
 ['hc-reels-native-v309.js',nativeJs],
 ['hc-infinity-journey-v211.js',infinityJs],
 ['hc-playback-one-tap-v174.js',playbackJs],
 ['hc-om-mini-v252.js',omMiniJs],
 ['hc-home-visible-v268.js',homeVisibleJs],
 ['sw.js',sw]
]){
 assert.doesNotThrow(()=>new vm.Script(src,{filename:name}),name+' must parse cleanly');
}
let inlineScripts=0;
for(const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)){
 if(match[1].trim()){
  assert.doesNotThrow(()=>new vm.Script(match[1]),'inline script #'+(inlineScripts+1)+' must parse');
  inlineScripts++;
 }
}
assert.ok(inlineScripts>=3,'Expected inline scripts in index.html');

// 2. CSS brace balance and warm theme check (zero blue/cyan literals in new Reels files).
let braces=0;
for(const ch of nativeCss){if(ch==='{')braces++;if(ch==='}')braces--}
assert.equal(braces,0,'hc-reels-native-v309.css braces must balance');
function isLegacyCool(r,g,b){
 const rn=r/255,gn=g/255,bn=b/255;
 const max=Math.max(rn,gn,bn),min=Math.min(rn,gn,bn),delta=max-min;
 let h=0;
 if(delta){
  if(max===rn)h=60*(((gn-bn)/delta)%6);
  else if(max===gn)h=60*((bn-rn)/delta+2);
  else h=60*((rn-gn)/delta+4);
 }
 if(h<0)h+=360;
 const s=max===0?0:delta/max;
 return h>=175&&h<=260&&s>=0.04&&(Math.max(r,g,b)-Math.min(r,g,b))>=8;
}
for(const [name,src] of [['hc-reels-native-v309.css',nativeCss],['hc-reels-native-v309.js',nativeJs]]){
 for(const m of src.matchAll(/#([0-9a-f]{6})\b/ig)){
  const n=parseInt(m[1],16);
  assert.equal(isLegacyCool((n>>16)&255,(n>>8)&255,n&255),false,name+' must not contain cool blue/cyan #'+m[1]);
 }
 for(const m of src.matchAll(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/ig)){
  assert.equal(isLegacyCool(+m[1],+m[2],+m[3]),false,name+' must not contain cool blue/cyan '+m[0]);
 }
}

// 3. Shipped external manifest config: schema 2, verified R2 externalManifestUrl, empty inline items (no local binaries).
assert.equal(manifest.schema,2,'Manifest uses schema v2');
assert.equal(
 manifest.externalManifestUrl,
 'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/reels-manifest.json',
 'externalManifestUrl must point to verified Cloudflare R2 manifest'
);
assert.match(manifest.externalManifestUrl,/^https:\/\/[a-z0-9.-]+\/reels-manifest\.json$/);
assert.deepEqual(manifest.items,[],'inline items must stay empty (video list lives in external R2 manifest)');
assert.ok(manifest.maxItems>=100,'Manifest maxItems supports at least 100 public videos');
assert.match(onboardingDoc,/externalManifestUrl/);
assert.match(onboardingDoc,/100/);

// 4. Keep video binaries strictly out of Git.
for(const pattern of ['*.mp4','*.webm','*.mov','*.m4v','*.mkv','*.avi']){
 assert.ok(gitignore.includes(pattern),'.gitignore must ignore '+pattern);
}
const tracked=execFileSync('git',['ls-files'],{cwd:repoRoot,encoding:'utf8'}).split(/\r?\n/).filter(Boolean);
const trackedVideos=tracked.filter(f=>/\.(mp4|webm|mov|m4v|mkv|avi)$/i.test(f));
assert.deepEqual(trackedVideos,[],'Git repository must contain zero tracked video binaries');
const walk=(dir)=>{
 const found=[];
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const full=path.join(dir,entry.name);
  if(entry.isDirectory())found.push(...walk(full));
  else if(/\.(mp4|webm|mov|m4v|mkv|avi)$/i.test(entry.name))found.push(full);
 }
 return found;
};
assert.deepEqual(walk(root),[],'human-practice-prototype/ must contain zero video binaries on disk');

// 5. Shell v310, SW precache, video streaming passthrough, and preserved caches/subsystems.
assert.match(html,/navigator\.serviceWorker\.register\('\.\/sw\.js\?v=310'\)/);
assert.match(html,/HeartClear · HC v310/);
assert.match(homeVisibleJs,/HeartClear · HC v310/);
assert.match(sw,/const APP_CACHE='heartclear-v310';/);
assert.match(sw,/const MEDIA_CACHE='heartclear-media-v1';/,'MEDIA_CACHE must stay untouched');
assert.match(sw,/if\(request\.destination==='video'\)return;/,'SW must let video Range streams pass natively');
for(const asset of [
 'hc-reels-minimal-v248.css?v=304',
 'hc-reels-native-v309.css?v=309',
 'hc-reels-native-v309.js?v=309',
 'hc-reels-direct-sources-v1.json?v=309',
 'hc-playback-one-tap-v174.js?v=309',
 'hc-infinity-journey-v211.js?v=309',
 'hc-om-mini-v252.js?v=309',
 'hc-home-visible-v268.js?v=310'
]){
 if(!asset.endsWith('.json?v=309')){
  assert.ok(html.includes('./'+asset),'index.html must load ./'+asset);
 }
 assert.ok(sw.includes("'./"+asset+"'"),'sw.js must precache ./'+asset);
}
// Protected subsystems remain intact.
assert.ok(html.includes('./hc-private-audio-v306.js?v=306'));
assert.ok(sw.includes("'./hc-private-audio-v306.js?v=306'"));
assert.ok(sw.includes("'./human-knowledge/ali-letter-31.html'"));
assert.ok(sw.includes("'./hc-kitchen-akmal-guides-v300.js?v=304'"));

// 6. Native Reels CSS hides BOTH Drive side swipe lanes (#hcReelSwipeLeft + #hcReelSwipeRail).
assert.match(nativeCss,/#hcReels\.active \.hc-reels-stage\.hc-native-reel-mode #hcReelSwipeLeft/);
assert.match(nativeCss,/#hcReels\.active \.hc-reels-stage\.hc-native-reel-mode #hcReelSwipeRail/);
assert.match(minimalCss,/#hcReels\.active #hcReelSwipeLeft/,'Existing Drive wide-swipe CSS preserved');

// 7. Infinity Journey entry fix & audio-overlap cleanup contracts.
assert.match(infinityJs,/else if\(name==='reels'\)\{if\(typeof window\.hcOpenReels==='function'\)window\.hcOpenReels\(\);else if\(typeof show==='function'\)show\('hcReels'\);\}/,'Infinity Journey must open Reels via hcOpenReels()');
assert.match(html,/const isNative=i=>Boolean\(window\.HCNativeReels\?\.sourceFor\?\.\(hcReelItems\[i\]\)\);/,'hcReelShuffle must prioritize verified native Reels ahead of legacy Drive iframes');
assert.match(html,/const order=\[\.\.\.nativeNew,\.\.\.nativeOther,\.\.\.driveNew,\.\.\.driveOther\];/,'Native Reels ordered first in shuffle queue');
assert.match(html,/afterMapped>beforeMapped/,'Cold-start manifest readiness reshuffles for both Drive-backed and standalone entries');
assert.match(html,/window\.hcRegisterExternalReelItems=function/);
assert.match(html,/function hcReelStop\(\)\{[\s\S]{0,220}window\.HCNativeReels\?\.stop\(\);[\s\S]{0,160}about:blank/);
assert.match(html,/if\(!hcReelShuffleInitialized&&hcReelItems\.length\)/,'Defense-in-depth queue initialization in hcReelRender');
assert.match(html,/async function hcMixToggle\(\)\{[\s\S]{0,160}hcReelStop\(\)/,'Nature Mixer stops Reels before playing');
assert.match(html,/window\.hcReelItemsForNative=\(\)=>hcReelItems/);
assert.match(html,/window\.hcReelNativeNext=\(\)=>hcReelNext\(\)/);
assert.match(html,/window\.hcReelNativePrevious=\(\)=>hcReelPrevious\(\)/);
assert.match(playbackJs,/if\(target\.id==='hcReelNativePreload'\)return;/);
assert.match(playbackJs,/if\(target\.id==='hcReelNativeVideo'\)\{[\s\S]{0,120}closeDrive\(\);[\s\S]{0,120}pauseNative\(target\);/);
assert.match(playbackJs,/window\.hcReelStop==='function'[\s\S]{0,120}window\.hcReelStop\(\)/,'Playback coordinator stops Reels on Drive or competing audio play');
assert.match(omMiniJs,/window\.hcStopOmAudioMini=/,'OM mini exposes stop hook for Reels cleanup');

// 8. Unit test manifest validator with 100 public videos + malicious/invalid URL rejections in a VM sandbox.
(async()=>{
 const makeEl=(tag='div',id='')=>{
  const attrs=new Map(),classes=new Set(),listeners=new Map();
  const el={
   tagName:tag.toUpperCase(),id,hidden:false,muted:false,paused:true,currentTime:0,duration:0,src:'',
   innerHTML:'',textContent:'',value:'0',className:'',
   setAttribute(k,v){attrs.set(k,String(v));if(k==='id')el.id=String(v)},
   getAttribute(k){if(k==='src')return el.src||null;return attrs.has(k)?attrs.get(k):null},
   removeAttribute(k){attrs.delete(k);if(k==='src')el.src=''},
   addEventListener(type,fn){listeners.set(type,fn)},
   append(...nodes){nodes.forEach(n=>{if(n&&n.id)byId.set(n.id,n)})},
   querySelector(sel){
    if(sel==='[data-hcr=play]')return playBtn;
    if(sel==='[data-hcr=mute]')return muteBtn;
    return null;
   },
   classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c)},
   pause(){el.paused=true},
   load(){},
   play(){el.paused=false;return Promise.resolve()}
  };
  if(id)byId.set(id,el);
  return el;
 };
 const byId=new Map();
 const playBtn=makeEl('button'),muteBtn=makeEl('button');
 const stage=makeEl('div','hcReelsStage');
 const frame=makeEl('iframe','hcReelFrame');
 makeEl('section','hcReels');
 makeEl('input','hcReelNativeSeek');
 makeEl('output','hcReelNativeTime');
 makeEl('span','hcReelNativeMessage');
 makeEl('p','hcReelNativeFallbackText');

 const driveCatalog=Array.from({length:122},(_,i)=>({id:'1DriveReelIdValid'+String(i+1).padStart(4,'0')}));
 const external100=[
  ...Array.from({length:50},(_,i)=>({
   driveId:driveCatalog[i].id,
   url:'https://cdn.example.org/reels/clip-'+String(i+1).padStart(3,'0')+'.mp4?v=1',
   type:'video/mp4',
   title:'Drive-backed '+String(i+1)
  })),
  ...Array.from({length:50},(_,i)=>({
   id:'pub-'+String(i+51).padStart(3,'0'),
   url:'https://cdn.example.org/reels/pub-'+String(i+51).padStart(3,'0')+'.webm',
   type:'video/webm',
   new:i<5,
   title:'Public '+String(i+51)
  })),
  // Invalid rows that MUST be rejected:
  {driveId:driveCatalog[60].id,url:'https://drive.google.com/file/d/abc/preview.mp4',type:'video/mp4'},
  {driveId:driveCatalog[61].id,url:'https://drive.usercontent.google.com/download/x.mp4',type:'video/mp4'},
  {id:'bad-yt',url:'https://youtube.com/watch/x.mp4',type:'video/mp4'},
  {id:'bad-http',url:'http://public.example.org/insecure.mp4',type:'video/mp4'},
  {id:'bad-rel',url:'./media/local.mp4',type:'video/mp4'},
  {id:'bad-ext',url:'https://cdn.example.org/reels/clip.mov',type:'video/mp4'},
  {id:'bad-mime',url:'https://cdn.example.org/reels/clip.webm',type:'video/mp4'},
  // Duplicate row that MUST be deduplicated:
  {id:'pub-051',url:'https://cdn.example.org/reels/dup.webm',type:'video/webm'}
 ];

 let registeredStandalone=[];
 const storage=new Map();
 const win={
  hcReelItemsForNative:()=>driveCatalog,
  hcRegisterExternalReelItems:rows=>{registeredStandalone=rows;return driveCatalog.length+rows.length},
  addEventListener(){},
  localStorage:{
   getItem:k=>storage.has(k)?storage.get(k):null,
   setItem:(k,v)=>storage.set(k,String(v)),
   removeItem:k=>storage.delete(k)
  },
  location:{href:'https://candidaurastudio.github.io/human-practice-prototype/'}
 };
 win.window=win;
 const ctx={
  window:win,
  document:{
   hidden:false,
   getElementById:id=>byId.get(id)||null,
   createElement:tag=>makeEl(tag),
   addEventListener(){}
  },
  navigator:{connection:{saveData:false}},
  localStorage:win.localStorage,
  location:win.location,
  URL,
  AbortController,
  setTimeout,
  clearTimeout,
  fetch:async(url)=>{
   if(String(url).startsWith('./hc-reels-direct-sources-v1.json')){
    return {ok:true,status:200,json:async()=>({schema:2,externalManifestUrl:'https://cdn.example.org/reels/manifest.json',maxItems:200,items:[]})};
   }
   if(String(url)==='https://cdn.example.org/reels/manifest.json'){
    return {ok:true,status:200,json:async()=>({schema:2,items:external100})};
   }
   throw new Error('Unexpected fetch '+url);
  }
 };
 vm.createContext(ctx);
 vm.runInContext(nativeJs,ctx);
 await win.HCNativeReels.whenReady(2000);
 const st=win.HCNativeReels.getStatus();
 assert.equal(st.ready,true,'Manifest loader becomes ready');
 assert.equal(st.mapped,100,'Exactly 100 valid public videos accepted (all 7 invalid & 1 duplicate rejected)');
 assert.equal(st.standalone,50,'50 standalone public videos registered beyond Drive catalog');
 assert.equal(registeredStandalone.length,50,'hcRegisterExternalReelItems received 50 standalone entries');
 assert.ok(win.HCNativeReels.sourceFor(driveCatalog[0])?.url.endsWith('clip-001.mp4?v=1'));
 assert.ok(win.HCNativeReels.sourceFor({id:'pub-100'})?.url.endsWith('pub-100.webm'));
 assert.equal(win.HCNativeReels.sourceFor(driveCatalog[60]),null,'Rejected Drive URL stays null');
 console.log('PASS: HC v309 Option B contract (100-video external manifest validation, native player + Drive fallback, Infinity Journey entry fix, audio-overlap stop cleanup, SW video passthrough, zero video binaries in Git)');
})().catch(err=>{
 console.error('FAIL:',err.stack||err);
 process.exit(1);
});
