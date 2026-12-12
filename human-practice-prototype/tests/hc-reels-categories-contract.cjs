/* HeartClear Reels two-stream category filter & attribution badges contract test.
 * Verifies:
 *  - hc-reels-direct-sources-v1.json stays untouched (externalManifestUrl: "", items: [])
 *  - All 122 existing Google Drive Reels remain intact
 *  - Category pill toggle (All, My Talks & Reflections [my-talks], Awareness Reels [awareness])
 *  - Subtle attribution badges ("Akmal • Reflection" vs "Awareness") with graceful defaults
 *  - Warm HeartClear palette (zero cool blue/cyan literals), balanced CSS, valid JS syntax
 *  - VM unit test of manifest category normalization & Drive-backed override propagation
 * Run: node human-practice-prototype/tests/hc-reels-categories-contract.cjs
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
const nativeJs=read('hc-reels-native-v309.js');
const nativeCss=read('hc-reels-native-v309.css');
const manifestRaw=read('hc-reels-direct-sources-v1.json');
const manifest=JSON.parse(manifestRaw);

// 1. Keep hc-reels-direct-sources-v1.json untouched while audit runs.
assert.equal(manifest.schema,2,'Manifest schema must remain 2');
assert.equal(manifest.externalManifestUrl,'','externalManifestUrl must remain empty');
assert.deepEqual(manifest.items,[],'items must remain empty');

// 2. Keep all 122 existing Google Drive Reels intact.
const driveMatch=html.match(/const hcReelItems=(\[[\s\S]*?\]);/);
assert.ok(driveMatch,'hcReelItems array must exist in index.html');
const baseDriveItems=JSON.parse(driveMatch[1]);
assert.equal(baseDriveItems.length,122,'All 122 existing Drive Reels must stay intact');
assert.equal(new Set(baseDriveItems.map(x=>x.id)).size,122,'All 122 Drive Reel IDs must remain unique');

// 3. Parse JS & check CSS brace balance and warm palette compliance.
assert.doesNotThrow(()=>new vm.Script(nativeJs,{filename:'hc-reels-native-v309.js'}));
let inlineCount=0;
for(const match of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)){
  if(match[1].trim()){
    assert.doesNotThrow(()=>new vm.Script(match[1],{filename:'index.html#script-'+(++inlineCount)}));
  }
}
assert.ok(inlineCount>=3,'Expected inline scripts in index.html');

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
    assert.equal(isLegacyCool((n>>16)&255,(n>>8)&255,n&255),false,name+' must not contain cool color #'+m[1]);
  }
  for(const m of src.matchAll(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/ig)){
    assert.equal(isLegacyCool(+m[1],+m[2],+m[3]),false,name+' must not contain cool color '+m[0]);
  }
}

// 4. HTML & CSS contract markers for category pills & subtle attribution badges.
for(const marker of [
  'id="hcReelCategories"',
  'data-reel-category="all"',
  'data-reel-category="my-talks"',
  'data-reel-category="awareness"',
  '>All</button>',
  '>My Talks &amp; Reflections</button>',
  '>Awareness Reels</button>',
  'id="hcReelAttribution"',
  'id="hcReelAttributionLabel"',
  "Akmal • Reflection",
  "Awareness",
  'id="hcReelReplayBtn"',
  'id="hcReelShowAllBtn"',
  'function hcSetReelCategory(',
  'function hcReelNormalizeCategory(',
  'function hcReelCategoryOf(',
  'function hcUpdateReelsAttribution(',
  'window.hcReelsCategory='
]){
  assert.ok(html.includes(marker),'index.html missing Reels category/attribution marker: '+marker);
}

for(const cssMarker of [
  '.hc-reel-cat-bar',
  '.hc-reel-cat-pill',
  '.hc-reel-cat-pill[aria-pressed="true"]',
  '.hc-reel-attribution',
  '.hc-reel-attribution[data-reel-category="my-talks"]',
  '.hc-reels-stage.hc-native-reel-mode .hc-reel-attribution'
]){
  assert.ok(nativeCss.includes(cssMarker),'hc-reels-native-v309.css missing selector: '+cssMarker);
}

// 5. Zero video binaries tracked in Git or on disk.
const tracked=execFileSync('git',['ls-files'],{cwd:repoRoot,encoding:'utf8'}).split(/\r?\n/).filter(Boolean);
assert.deepEqual(tracked.filter(f=>/\.(mp4|webm|mov|m4v|mkv|avi)$/i.test(f)),[],'Zero video binaries tracked in Git');

// 6. VM unit test of category parsing, graceful defaults, and Drive-backed override propagation.
(async()=>{
  const byId=new Map();
  const makeEl=(tag='div',id='')=>{
    const attrs=new Map(),classes=new Set();
    const el={
      tagName:tag.toUpperCase(),id,hidden:false,muted:false,paused:true,currentTime:0,duration:0,src:'',
      innerHTML:'',textContent:'',value:'0',className:'',
      setAttribute(k,v){attrs.set(k,String(v));if(k==='id')el.id=String(v)},
      getAttribute(k){if(k==='src')return el.src||null;return attrs.has(k)?attrs.get(k):null},
      removeAttribute(k){attrs.delete(k);if(k==='src')el.src=''},
      addEventListener(){},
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
  const playBtn=makeEl('button'),muteBtn=makeEl('button');
  makeEl('div','hcReelsStage');
  makeEl('iframe','hcReelFrame');
  makeEl('section','hcReels');
  makeEl('input','hcReelNativeSeek');
  makeEl('output','hcReelNativeTime');
  makeEl('span','hcReelNativeMessage');
  makeEl('p','hcReelNativeFallbackText');

  const driveCatalog=baseDriveItems.slice(0,5).map(x=>({id:x.id}));
  const mockManifestItems=[
    {driveId:driveCatalog[0].id,url:'https://cdn.example.org/r/d1.mp4',type:'video/mp4',category:'my-talks',title:'Drive Talk 1'},
    {driveId:driveCatalog[1].id,url:'https://cdn.example.org/r/d2.mp4',type:'video/mp4',category:'awareness',title:'Drive Awareness 2'},
    {driveId:driveCatalog[2].id,url:'https://cdn.example.org/r/d3.mp4',type:'video/mp4',title:'Drive Unspecified 3'},
    {id:'talk-01',url:'https://cdn.example.org/r/t1.mp4',type:'video/mp4',category:'  My-Talks  ',title:'Standalone Talk 1'},
    {id:'aware-01',url:'https://cdn.example.org/r/a1.webm',type:'video/webm',category:'Awareness',title:'Standalone Awareness 1'},
    {id:'legacy-01',url:'https://cdn.example.org/r/l1.mp4',type:'video/mp4',title:'No Category Provided'},
    {id:'unknown-01',url:'https://cdn.example.org/r/u1.mp4',type:'video/mp4',category:'unrecognized',title:'Unknown Category'}
  ];

  let capturedStandalone=[],capturedDriveOverrides=[];
  const storage=new Map();
  const win={
    hcReelItemsForNative:()=>driveCatalog,
    hcRegisterExternalReelItems:(rows,driveMeta)=>{
      capturedStandalone=rows;
      capturedDriveOverrides=driveMeta||[];
      return driveCatalog.length+rows.length;
    },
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
        return {ok:true,status:200,json:async()=>({schema:2,externalManifestUrl:'https://cdn.example.org/r/manifest.json',maxItems:200,items:[]})};
      }
      if(String(url)==='https://cdn.example.org/r/manifest.json'){
        return {ok:true,status:200,json:async()=>({schema:2,items:mockManifestItems})};
      }
      throw new Error('Unexpected fetch '+url);
    }
  };
  vm.createContext(ctx);
  vm.runInContext(nativeJs,ctx);
  await win.HCNativeReels.whenReady(2000);

  assert.equal(win.HCNativeReels.getStatus().mapped,7,'All 7 mock rows accepted');
  assert.equal(capturedDriveOverrides.length,3,'3 Drive-backed override records forwarded');
  assert.equal(capturedDriveOverrides.find(x=>x.id===driveCatalog[0].id)?.category,'my-talks','Drive-backed my-talks category preserved');
  assert.equal(capturedDriveOverrides.find(x=>x.id===driveCatalog[1].id)?.category,'awareness','Drive-backed awareness category preserved');
  assert.equal(capturedDriveOverrides.find(x=>x.id===driveCatalog[2].id)?.category,'awareness','Drive-backed omitted category defaults gracefully to awareness');

  assert.equal(capturedStandalone.length,4,'4 standalone items registered');
  assert.equal(capturedStandalone.find(x=>x.id==='talk-01')?.category,'my-talks','Mixed-case padded my-talks normalizes to my-talks');
  assert.equal(capturedStandalone.find(x=>x.id==='aware-01')?.category,'awareness','Mixed-case Awareness normalizes to awareness');
  assert.equal(capturedStandalone.find(x=>x.id==='legacy-01')?.category,'awareness','Omitted category defaults gracefully to awareness');
  assert.equal(capturedStandalone.find(x=>x.id==='unknown-01')?.category,'awareness','Unknown category defaults gracefully to awareness');

  console.log('PASS: HeartClear Reels two-stream category & attribution contract (untouched manifest, 122 Drive Reels intact, warm theme, category normalization & graceful defaults)');
})().catch(err=>{
  console.error('FAIL:',err.stack||err);
  process.exit(1);
});
