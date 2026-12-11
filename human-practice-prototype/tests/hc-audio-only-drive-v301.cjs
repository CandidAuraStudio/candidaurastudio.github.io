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
test('all six owner-supplied breathwork recordings are visible for audio-only review',()=>{
 const ids=[
  '17te3Zv0HblXhmSBWuBknyf4Lp8DsjfKl',
  '1Sk1zzpCcNvJ9tS7YgoLzIzENQ-J7yPk8',
  '15bNBXKo8Jirf1v4thoA4vc7Dfqirm3bD',
  '1Nii8-WXhiUfUU8T4yQtPrxL1ZSLnHITb',
  '1pZ0q75WOiPkOxNSoNQVqqFj9Ehkk2hYV',
  '1fPW6jZcgOcZFi0ZnDIfvCzIUepydS5V7'
 ];
 for(const id of ids)assert.ok(hub.includes(id),'Missing archived Drive ID '+id);
 assert.equal((hub.match(/audio-only review/g)||[]).length>=6,true);
 assert.ok(!audio.includes("if(item.section==='meditation')continue;"));
 assert.ok(hub.includes("audioReview?'audio-review':'audio'"));
 assert.ok(audio.includes('hclBreath0:600')&&audio.includes('hclBreath5:3600'));
});
test('service worker caches the v301 audio-only app module',()=>{
 assert.match(sw,/heartclear-v301/);
 assert.match(sw,/hc-audio-only-drive-v301\.js\?v=301/);
});
