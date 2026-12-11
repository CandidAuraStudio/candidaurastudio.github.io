const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const explore=fs.readFileSync(path.join(root,'hc-explore-ui.js'),'utf8');
const hub=fs.readFileSync(path.join(root,'hc-listening-hub-v254.js'),'utf8');
const audio=fs.readFileSync(path.join(root,'hc-audio-only-drive-v301.js'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
test('Mind Game is absent from the visitor-facing Explore menu',()=>{
 assert.doesNotMatch(explore,/Guess my thought/);
 assert.doesNotMatch(explore,/data-mode="game"/);
 assert.match(explore,/data-mode="health"/);
});
test('Drive recordings use the shared native audio player, not video previews',()=>{
 assert.match(index,/hc-audio-only-drive-v301\.js/);
 assert.doesNotMatch(index,/hc-om-mini-v252\.js/);
 assert.match(audio,/hcQuickPlaySound/);
 assert.match(audio,/hcDrive_/);
 assert.match(audio,/audio-only stream/i);
 assert.doesNotMatch(audio,/createElement\(['"]iframe|<iframe|drive\.google\.com\/file\/d\/.*preview/i);
 assert.match(hub,/hc-drive-audio-ready/);
 assert.ok(audio.includes("item.key==='islamHuAkmal'||item.key==='generalDuduk'"),'Drive Morning Adhkar remains a distinct audio entry');
 assert.match(hub,/record\('local-'[^\n]*'local-audio'/,'Previously saved device audio remains supported');
 assert.match(hub,/hcDrive_/);
});
test('unreviewed breathing sessions stay archived and are not directly enabled',()=>{
 assert.match(audio,/item\.section==='meditation'\)continue/);
 assert.ok(hub.includes("if(item.section==='meditation')return;"));
});
test('service worker caches the v301 audio-only app module',()=>{
 assert.match(sw,/heartclear-v301/);
 assert.match(sw,/hc-audio-only-drive-v301\.js\?v=301/);
});
