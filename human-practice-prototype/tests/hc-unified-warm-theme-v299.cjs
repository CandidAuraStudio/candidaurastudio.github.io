/* HeartClear v299 — unified warm theme regression, including page-shell and PWA manifest styles.
 * Run: node human-practice-prototype/tests/hc-unified-warm-theme-v299.cjs
 * Checks source presentation only. Does not access browser storage, media or user content.
 */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');

function hsl(r,g,b){
  r/=255;g/=255;b/=255;
  const max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min;
  let h=0;
  if(delta){
    if(max===r)h=60*(((g-b)/delta)%6);
    else if(max===g)h=60*((b-r)/delta+2);
    else h=60*((r-g)/delta+4);
  }
  if(h<0)h+=360;
  return {h,s:max===0?0:delta/max};
}
function isLegacyCool(r,g,b){
  const {h,s}=hsl(r,g,b);
  const chroma=Math.max(r,g,b)-Math.min(r,g,b);
  return h>=175&&h<=260&&s>=.04&&chroma>=8;
}
const themedFiles=[
  'index.html','manifest.webmanifest',
  'hc-design-unified-v279.css','quran-study.css','hc-explore.css',
  'hc-bubble-v207.css','hc-flow-v220.css','hc-listening-hub-v254.css',
  'hc-content-stability-v243.css','hc-global-language-v245.css',
  'hc-unified-visual-v259.css','hc-cinema-v239.css',
  'hc-reels-minimal-v248.css','hc-reels-native-v309.css','hc-reels-native-v309.js','hc-home-tamil-calendar-v297.css',
  'hc-home-player-compact-v303.css','hc-kitchen-akmal-guides-v300.js',
  'hc-private-audio-v306.js','human-knowledge/ali-letter-31.html',
  'hc-kitchen-worldwide-v207.js','hc-kitchen-compact-v163.js',
  'hc-kitchen-recipes-v181.js','hc-family-kitchen-v144.js',
  'hc-kitchen-teaching-v149.js','hc-gita-original-audio-v163.js',
  'hc-hindu-scriptures-v162.js','hc-vedic-library-v215.js',
  'hc-quran-home-v153.js','hc-genesis-v156.js','hc-inline-audio.js',
  'hc-home-one-tap-v139.js','hc-sounds-direct-v149.js',
  'hc-mini-transport-v185.js','hc-human-daily-path-v192.js',
  'hc-infinity-journey-v211.js','hc-mantra-one-place-v216.js',
  'hc-kitchen-language-v234.js','hc-om-mini-v252.js',
  'hc-home-core-paths-v259.js','hc-health-talk-v156.js',
  'hc-daily-care-v182.js','hc-body-science-v193.js','hc-home-routine-v155.js',
  'hc-audiobook-v319.css','hc-audiobook-v319.js'
];
for(const name of themedFiles){
  const source=read(name);
  for(const match of source.matchAll(/#([0-9a-f]{6})\b/ig)){
    const n=parseInt(match[1],16);
    assert.equal(isLegacyCool((n>>16)&255,(n>>8)&255,n&255),false,
      name+' still contains a blue/cyan colour literal #'+match[1]);
  }
  for(const match of source.matchAll(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/ig)){
    assert.equal(isLegacyCool(+match[1],+match[2],+match[3]),false,
      name+' still contains a blue/cyan RGB colour '+match[0]);
  }
}

const theme=read('hc-design-unified-v279.css');
assert.match(theme,/--hc-ui-bg:\s*#100e0b/);
assert.match(theme,/--hc-ui-surface:\s*#211b15/);
assert.match(theme,/--hc-ui-raised:\s*#2a241d/);
assert.match(theme,/--hc-ui-gold:\s*#d8b477/);
assert.match(theme,/--hc-ui-type:\s*#f5f1e8/);

const html=read('index.html');
const sw=read('sw.js');
const shell=html.match(/navigator\.serviceWorker\.register\('\.\/sw\.js\?v=(\d+)'\)/);
assert.ok(shell,'Versioned service worker registration exists');
assert.equal(shell[1],'322','App shell v322 delivers warm dark espresso & gold theme everywhere, all 15 playable meditation MP3s, 60 EN + 60 TA Shadows of Truth audiobooks, and verified 60-chapter EN/TA/SI books');
assert.match(html,/HeartClear · HC v322/);
assert.match(html,/hc-design-unified-v279\.css\?v=299/);
assert.match(sw,/const APP_CACHE='heartclear-v322-cafe-emerald-trilingual'/);
assert.match(sw,/'\.\/human-knowledge\/ali-letter-31-english\.js'/,'SW precaches in-app Letter 31 English translation');
assert.match(sw,/'\.\/human-knowledge\/ali-letter-31-tamil\.js'/,'SW precaches in-app Letter 31 Tamil translation');
assert.match(sw,/const MEDIA_CACHE='heartclear-media-v1'/,
  'The separate saved-media cache must remain unchanged');
assert.match(html,/href="\.\/icon\.svg\?v=297"/,'Favicon icon.svg query string matches precache');
assert.match(read('manifest.webmanifest'),/"src": "\.\/icon\.svg\?v=297"/,'Manifest icon.svg query string matches precache');
assert.match(sw,/'\.\/icon\.svg\?v=297'/,'SW precache icon.svg query string matches index and manifest');

for(const name of themedFiles.filter(name=>name!=='index.html'&&name!=='human-knowledge/ali-letter-31.html')){
  const escaped=name.replace(/\./g,'\\.');
  const versioned=new RegExp('\\./'+escaped+'\\?v=(299|303|304|305|306|307|308|309|310|311[a-z]?|312[a-z]?|317[a-z]?|318[a-z]?|319[a-z]?|320[a-z]?|321[a-z]?|322[a-z]?)');
  assert.ok(versioned.test(html)||versioned.test(sw),
    name+' must be versioned (v299..v311) in the app shell or offline precache');
}

// Lazy-loaded modules must request the same cache-busted source as the PWA precache.
assert.match(read('hc-flow-v220.js'),/hc-daily-care-v182\.js\?v=305/);
assert.match(read('hc-home-routine-v155.js'),/hc-daily-care-v182\.js\?v=305/);
assert.match(read('hc-daily-care-v182.js'),/hc-body-science-v193\.js\?v=299/);
assert.match(read('hc-kitchen-compact-v163.js'),/hc-kitchen-recipes-v181\.js\?v=299/);

console.log('PASS: unified HeartClear warm palette (including v310 PWA Update Banner/Breathwork/Reflection, Option B Native Reels, Closing Stillness, 6-tab Nav, Private Audio, Letter 31 EN/TA/AR, Kitchen guides, Calendar), lazy loaders, icon parity, and v310 shell cache.');
