/* HeartClear v306 — Private On-Device Audio contract.
 * Run: node human-practice-prototype/tests/hc-private-audio-v306.cjs
 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

const mod = read('hc-private-audio-v306.js');
const hub = read('hc-listening-hub-v254.js');
const html = read('index.html');
const sw = read('sw.js');

// 1. Parse cleanly and enforce single-player & storage isolation contracts.
assert.doesNotThrow(() => new vm.Script(mod), 'hc-private-audio-v306.js must be valid JS');
assert.match(mod, /const DB_NAME='heartclear-private-audio-v1';/, 'Uses dedicated private IndexedDB');
assert.doesNotMatch(mod, /caches\.open\(['"]heartclear-media-v1['"]\)/, 'Must never open or modify heartclear-media-v1');
assert.doesNotMatch(mod, /caches\.delete\(|localStorage\.clear\(|indexedDB\.deleteDatabase\(/, 'Must never wipe shared caches/storage');
assert.doesNotMatch(mod, /new Audio\(|createElement\(['"]audio['"]\)/, 'Must NOT create a second audio player');
assert.match(mod, /hcQuickPlaySound\(nativeKey\)/, 'Must route playback through existing universal Sound Lab player');
assert.match(mod, /VIDEO_EXT=new Set\(\['\.mp4'/, 'Must reject raw video files');
assert.match(mod, /Confirm remove/, 'Must require deliberate confirmation before deleting an imported track');
assert.doesNotMatch(mod, /fetch\(|XMLHttpRequest/, 'Must never upload private audio over the network');

// 2. Shell, precache & Listening integration alignment (v307 shell, v306 private audio module).
assert.match(html, /<script src="\.\/hc-private-audio-v306\.js\?v=306"><\/script>/, 'index.html loads private audio module');
assert.match(html, /navigator\.serviceWorker\.register\('\.\/sw\.js\?v=307'\)/, 'SW registered at v307');
assert.match(html, /HeartClear · HC v307/, 'Settings stamp updated to v307');
assert.match(read('hc-home-visible-v268.js'), /HeartClear · HC v307/, 'Runtime Home module stamp updated to v307');
assert.match(sw, /const APP_CACHE='heartclear-v307';/, 'APP_CACHE updated to heartclear-v307');
assert.match(sw, /const MEDIA_CACHE='heartclear-media-v1';/, 'MEDIA_CACHE untouched');
assert.match(sw, /'\.\/hc-private-audio-v306\.js\?v=306'/, 'sw.js precaches private audio module');
assert.match(hub, /window\.hcPrivateAudio\?\.list/, 'All Listening surfaces saved private tracks without adding upload prompts');

// 3. No MP4 or newly added converted MP3 inside repo under human-practice-prototype/.
assert.equal(fs.existsSync(path.join(root, 'raw-videos')), false, 'No raw-videos folder in repo');
assert.equal(fs.existsSync(path.join(root, 'converted-mp3')), false, 'No converted-mp3 folder in repo');

console.log('PASS: HeartClear v306 private on-device IndexedDB audio contract, single-player routing, isolation, and v307 shell alignment');
