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

assert.doesNotThrow(()=>new vm.Script(hub));
assert.doesNotThrow(()=>new vm.Script(local));
assert.match(hub,/if\(!saved\)return;/,'Unplayable catalogue items must be suppressed');

assert.match(hub,/hcLocalListeningAudio\.chooseOrPlay\(item\.key\)/,'Saved recordings retain one tap');
assert.match(hub,/id="hclAddAudio"/,'All Listening exposes the private audio file importer');
assert.match(hub,/id="hclAddFolder"/,'All Listening exposes folder selection');
assert.match(hub,/listUserItems/,'Imported items are included in My Audio');
assert.match(local,/USER_STORE='userAudio'/,'New private files use a separate IndexedDB object store');
assert.match(local,/SAFE_EXTENSIONS/,'Only native audio extensions are accepted');
assert.match(local,/RESTRICTED_NAME/,'Sandy and guided breathing names are filtered from ambient imports');
assert.match(local,/webkitRelativePath/,'Selected folder path is checked');
assert.match(local,/mime\.startsWith\('video\/'\)/,'Video sources are rejected rather than relabelled');
assert.match(local,/async function importFiles\(files\)/,'Audio files can be imported locally');
assert.match(local,/put\(record,record\.key\)/,'Original Blob data is stored locally');
assert.match(local,/POSITION_PREFIX='heartclearLocalListeningPositionV1:'/,'Existing saved position keys are preserved');
assert.doesNotMatch(local,/indexedDB\.deleteDatabase|caches\.delete\(/,'No saved data or cache is cleared');
assert.ok(html.includes('hc-listening-hub-v254.css?v=299'),'Listening stylesheet query is aligned');
assert.ok(sw.includes('hc-listening-hub-v254.css?v=299'),'Listening stylesheet precache is aligned');
assert.ok(html.includes('HeartClear · HC v299'),'Static Settings version matches the shell');
assert.match(local,/hcQuickPlaySound\(nativeKey\)/,'Existing Sound Lab player retained');
assert.match(local,/indexedDB\.open\(DB_NAME,2\)/,'Existing local DB upgrades in place and retains the original audio store');
assert.match(local,/window\.hcLocalListeningAudio=/,'Local saved audio API retained');

assert.match(local,/if\(!has\(key\)\)\{say\('This recording is not available as audio yet\.'\);return false;\}/);
assert.doesNotMatch(local,/localStorage\.clear\(|caches\.delete\(|indexedDB\.deleteDatabase/);
assert.match(html,/const HC_DRIVE_COLLECTIONS=/,'Archive of original media identifiers unchanged');
assert.match(html,/if\(!window\.hcLocalListeningAudio\?\.has\(item\.key\)\)return;/,'Mini library hides unplayable items');
assert.doesNotMatch(html,/Add your MP3\/WAV once/,'No mini-library upload prompt');
assert.doesNotMatch(html,/else openHcDriveMedia\(item\.key\);/,'No misleading video substitution');
assert.match(html,/hc-listening-local-audio-v290\.js\?v=299/);
assert.match(html,/hc-listening-hub-v254\.js\?v=299/);
const SW_REGISTER_PREFIX="navigator.serviceWorker.register('./sw.js?v=";
const registrationIndex=html.indexOf(SW_REGISTER_PREFIX);
assert.ok(registrationIndex>=0,'A versioned service worker must be registered');
const shellVersion=html.slice(registrationIndex+SW_REGISTER_PREFIX.length).split("'")[0];
assert.ok(/^\d+$/.test(shellVersion),'The service-worker version must be numeric');
assert.ok(sw.includes("const APP_CACHE='heartclear-v"+shellVersion+"';"));
assert.ok(html.includes('HeartClear · HC v'+shellVersion),'Settings must display the active shell version');
assert.match(sw,/const MEDIA_CACHE='heartclear-media-v1'/);
assert.match(sw,/hc-listening-local-audio-v290\.js\?v=299/);
// Settings shell version was checked against the registered service worker above.
console.log('PASS unavailable Listening tiles hidden, no audio picker, saved audio retained, PWA cache aligned');
