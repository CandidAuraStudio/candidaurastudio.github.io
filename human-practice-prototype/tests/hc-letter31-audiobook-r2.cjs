'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'human-knowledge/ali-letter-31.html'), 'utf8');
const uploader = fs.readFileSync(path.join(root, 'scripts/upload_letter31_audio_r2.sh'), 'utf8');

const englishUrl = 'https://pub-c3d247a37d0849739b34019b16e6492a.r2.dev/audiobooks/letter-to-son-en.mp3';
const tamilUrl = 'https://pub-c3d247a37d0849739b34019b16e6492a.r2.dev/audiobooks/letter-to-son-ta.mp3';

assert.match(html, /id="tabAudio"[^>]*>Audiobook<\/button>/, 'Letter 31 must expose an Audiobook tab');
assert.match(html, /id="sectionAudio"[^>]*aria-labelledby="tabAudio"/, 'Audiobook tab must control the audio panel');
assert.match(html, /tabAudio:'sectionAudio'/, 'Audiobook tab must participate in the reader tab controller');
assert.match(html, /A Letter to a Son/, 'English narration must use the complete Letter 31 title');
assert.ok(html.includes(englishUrl), 'English player must use the verified public R2 domain and agreed key');
assert.ok(html.includes(tamilUrl), 'Tamil player must use the verified public R2 domain and agreed key');
assert.match(html, /id="letter31AudioEnglish" controls preload="metadata"/, 'English player must have native controls and metadata-only preload');
assert.match(html, /id="letter31AudioTamil" controls preload="metadata"/, 'Tamil player must have native controls and metadata-only preload');
assert.match(html, /Complete English narration · 40:21/, 'English duration must match the supplied recording metadata');
assert.doesNotMatch(html, /<audio[^>]*\bautoplay\b/i, 'Letter 31 narration must never autoplay');

assert.match(uploader, /BUCKET="heartclear-audio"/, 'Uploader must target the existing HeartClear R2 bucket');
assert.ok(uploader.includes('ENGLISH_KEY="audiobooks/letter-to-son-en.mp3"'));
assert.match(uploader, /wrangler r2 object put/, 'Uploader must use the existing Wrangler R2 object-put workflow');
assert.match(uploader, /--content-type "audio\/mpeg"/, 'MP3 objects must be uploaded with the correct MIME type');
assert.match(uploader, /--cache-control "\$CACHE_CONTROL"/, 'Uploaded media must use immutable media caching');
assert.match(uploader, /curl --fail --silent --show-error --head/, 'Uploader must verify public reachability after upload');

console.log('Letter 31 audiobook contract passed: English + Tamil tabs, titles, R2 keys, controls, durations, no autoplay, upload and public URL checks.');
