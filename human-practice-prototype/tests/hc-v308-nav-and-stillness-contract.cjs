/* HeartClear v308: Closing Stillness + 6-Tab Navigation & Back contract.
   Run: node human-practice-prototype/tests/hc-v308-nav-and-stillness-contract.cjs */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const root=path.resolve(__dirname,'..');
const repoRoot=path.resolve(root,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');

const html=read('index.html');
const sw=read('sw.js');
const flow=read('hc-flow-v220.js');
const cinema=read('hc-cinema-v239.js');
const bubble=read('hc-bubble-v207.js');
const hub=read('hc-listening-hub-v254.js');
const homeVisible=read('hc-home-visible-v268.js');
const spec=fs.readFileSync(path.join(repoRoot,'HEARTCLEAR_MASTER_SPEC.md'),'utf8');

// 1. Parse all modified JS modules cleanly.
for(const [name,src] of [
 ['hc-flow-v220.js',flow],
 ['hc-cinema-v239.js',cinema],
 ['hc-bubble-v207.js',bubble],
 ['hc-listening-hub-v254.js',hub],
 ['hc-home-visible-v268.js',homeVisible],
 ['sw.js',sw]
]){
 assert.doesNotThrow(()=>new vm.Script(src,{filename:name}),name+' must parse cleanly');
}

// 2. Shell, SW precache, version stamps, and preserved caches alignment (HC v309).
assert.match(html,/navigator\.serviceWorker\.register\('\.\/sw\.js\?v=309'\)/,'SW registered at v309');
assert.match(html,/HeartClear · HC v309/,'Settings stamp synced to v309');
assert.match(homeVisible,/HeartClear · HC v309/,'Runtime Home stamp synced to v309');
assert.match(sw,/const APP_CACHE='heartclear-v309';/,'APP_CACHE synced to heartclear-v309');
assert.match(sw,/const MEDIA_CACHE='heartclear-media-v1';/,'MEDIA_CACHE must stay untouched');
assert.match(spec,/heartclear-v309/,'Master spec documents HC v309');
for(const asset of ['hc-bubble-v207.js?v=308','hc-flow-v220.js?v=308','hc-cinema-v239.js?v=308','hc-listening-hub-v254.js?v=308','hc-home-visible-v268.js?v=309']){
 assert(html.includes('./'+asset),'index.html loads ./'+asset);
 assert(sw.includes("'./"+asset+"'"),'sw.js precaches ./'+asset);
}
// Preserved untouched subsystems remain registered & precached.
assert(html.includes('./hc-private-audio-v306.js?v=306'));
assert(sw.includes("'./hc-private-audio-v306.js?v=306'"));
assert(sw.includes("'./human-knowledge/ali-letter-31.html'"));
assert(sw.includes("'./hc-kitchen-akmal-guides-v300.js?v=304'"));

// 3. Locked 6-tab bottom dock order & single source of truth.
assert.doesNotMatch(html,/hcReelsBottomTabGuard/,'Competing nav guard must not exist');
assert.match(flow,/hcFlowDockHome[\s\S]{0,120}hcFlowDockListen[\s\S]{0,120}hcCinemaReels[\s\S]{0,120}hcCinemaExplore[\s\S]{0,120}hcCinemaLibrary[\s\S]{0,120}hcCinemaSettings/);
assert.match(cinema,/dock\.append\(byId\('hcFlowDockHome'\),byId\('hcFlowDockListen'\),reels,explore,library,settings\)/);
assert.match(cinema,/'hcListening','soundHub','soundLab'/,'Cinema active tab covers All Listening and Sounds');
assert.match(cinema,/'settings','history'/,'Cinema active tab covers Settings and History');

// 4. Back stack unwinding, transient screen filtering, overlay cleanup & Closing Stillness stop hooks.
assert.match(flow,/const transientScreens=new Set\(\['hcReels','completion','aftercare','intro','prep','hcDriveMedia','omVideo','quietTimer'\]\)/);
assert.match(flow,/const existing=history\.indexOf\(after\);\s*if\(existing>=0\)\{history\.length=existing;return\}/,'Back stack must unwind ancestor routes to avoid loops');
assert.match(flow,/if\(!explore\.hidden\)closeExplore\(false\);/,'Navigating screens must close Explore overlay');
assert.match(flow,/hcStopClosingStillness/,'Opening Explore / backing out of completion must stop Closing Stillness');
assert.match(flow,/if\(prev!=='home'&&typeof window\.show==='function'\)window\.show\('home'\)/,'Home feature focus must activate #home from other tabs');
assert.match(bubble,/function enterDetail\(kind\)/,'Home detail routes must activate #home from other tabs');
assert.match(bubble,/if\(!search\.hidden\)closeSearch\(\)/,'Screen navigation must close Search overlay');
assert.match(bubble,/if\(id!=='home'&&home\.classList\.contains\('hc-bubble-detail'\)\)setMode\('classic',false\)/,'Leaving Home clears detail classes');
assert.match(bubble,/hcStopClosingStillness/,'Opening Search must stop Closing Stillness');
assert.match(hub,/hcStopClosingStillness/,'Opening All Listening must stop Closing Stillness');
assert.match(hub,/closeExplore\(false\)/,'Opening All Listening closes Explore overlay');
assert.match(html,/let hcReelsReturnScreen='home';/,'Reels tracks non-transient return screen');

console.log('PASS: HC v308 6-tab navigation, Back-stack unwinding, overlay cleanup, Closing Stillness hooks, and shell/SW sync contract');
