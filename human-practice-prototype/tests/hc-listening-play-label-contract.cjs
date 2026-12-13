/* HeartClear v293: unavailable recordings must not appear as Add Audio.
 * Existing native MP3/WAV in IndexedDB remain playable through Sound Lab.
 * The original Drive media archive and saved progress remain unchanged.
 */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const hub=read('hc-listening-hub-v254.js');
const local=read('hc-listening-local-audio-v290.js');
const html=read('index.html');
const sw=read('sw.js');
const home=read('hc-home-visible-v268.js');
const compact=read('hc-home-player-compact-v303.css');

assert.doesNotThrow(()=>new vm.Script(hub));
assert.doesNotThrow(()=>new vm.Script(local));
assert.match(hub,/if\(!saved\)return;/,'Unplayable catalogue items must be suppressed');
assert.doesNotMatch(hub,/Add audio|Add private MP3\/WAV|add private MP3\/WAV once/,'No upload prompts in Listening');
assert.match(hub,/hcLocalListeningAudio\.chooseOrPlay\(item\.key\)/,'Saved recordings retain one tap');
assert.match(local,/hcQuickPlaySound\(nativeKey\)/,'Existing Sound Lab player retained');
assert.match(local,/indexedDB\.open\(DB_NAME,1\)/,'Device-saved audio is still restored');
assert.match(local,/window\.hcLocalListeningAudio=/,'Local saved audio API retained');
assert.doesNotMatch(local,/input\.click\(|document\.createElement\('input'\)|input\.addEventListener/,'No file picker from Listening');
assert.match(local,/if\(!has\(key\)\)\{say\('This recording is not available as audio yet\.'\);return false;\}/);
assert.doesNotMatch(local,/localStorage\.clear\(|caches\.delete\(|indexedDB\.deleteDatabase/);
assert.match(html,/const HC_DRIVE_COLLECTIONS=/,'Archive of original media identifiers unchanged');
assert.match(html,/if\(!window\.hcLocalListeningAudio\?\.has\(item\.key\)\)return;/,'Mini library hides unplayable items');
assert.doesNotMatch(html,/Add your MP3\/WAV once/,'No mini-library upload prompt');
assert.doesNotMatch(html,/else openHcDriveMedia\(item\.key\);/,'No misleading video substitution');
assert.match(html,/hc-listening-local-audio-v290\.js\?v=293/);
assert.match(html,/hc-listening-hub-v254\.js\?v=322/);
assert.match(hub,/min-width|hcl-record-action/,'Listening rows keep the action pill');
assert.match(hub,/'Open':'Play'/,'Listening pills keep full Open / Play labels');
assert.match(html,/hc-home-player-compact-v303\.css\?v=303/);
assert.match(compact,/grid-template-columns:minmax\(65px,1fr\) 40px 48px 40px 40px/,'Home mini-player stays compact and horizontal on desktop');
assert.match(compact,/width:min\(440px/,'Home player has a laptop-friendly maximum width');
const SW_REGISTER_PREFIX="navigator.serviceWorker.register('./sw.js?v=";
const registrationIndex=html.indexOf(SW_REGISTER_PREFIX);
assert.ok(registrationIndex>=0,'A versioned service worker must be registered');
const shellVersion=html.slice(registrationIndex+SW_REGISTER_PREFIX.length).split("'")[0];
assert.ok(/^\d+$/.test(shellVersion),'The service-worker version must be numeric');
assert.ok(sw.includes("const APP_CACHE='heartclear-v"+shellVersion+"'")||sw.includes("const APP_CACHE='heartclear-v"+shellVersion+"-"));
assert.ok(html.includes('HeartClear · HC v'+shellVersion),'Settings must display the active shell version');
assert.match(sw,/const MEDIA_CACHE='heartclear-media-v1'/);
assert.match(sw,/hc-listening-local-audio-v290\.js\?v=293/);
// Settings shell version was checked against the registered service worker above.
console.log('PASS unavailable Listening tiles hidden, no audio picker, saved audio retained, PWA cache aligned');
