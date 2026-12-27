'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'human-knowledge/ali-letter-31.html'), 'utf8');
const uploader = fs.readFileSync(path.join(root, 'scripts/upload_letter31_audio_r2.sh'), 'utf8');

const englishUrl = 'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/human-knowledge/letter-31/a-letter-to-a-son-english.mp3';
const tamilUrl = 'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/human-knowledge/letter-31/a-letter-to-a-son-tamil.mp3';

assert.match(html, /id="tabAudio"[^>]*>Audiobook<\/button>/, 'Letter 31 must expose an Audiobook tab');
assert.match(html, /id="sectionAudio"[^>]*aria-labelledby="tabAudio"/, 'Audiobook tab must control the audio panel');
assert.match(html, /tabAudio:'sectionAudio'/, 'Audiobook tab must participate in the reader tab controller');
assert.match(html, /A Letter to a Son — Imam Ali’s Letter 31 · English/, 'English narration must use the complete Letter 31 title');
assert.match(html, /மகனுக்கு ஒரு கடிதம் — இமாம் அலியின் கடிதம் 31 · தமிழ்/, 'Tamil narration must use the Letter 31 title');
assert.ok(html.includes(englishUrl), 'English player must use the existing public R2 domain and agreed key');
assert.ok(html.includes(tamilUrl), 'Tamil player must use the existing public R2 domain and agreed key');
assert.match(html, /id="letter31AudioEnglish" controls preload="metadata"/, 'English player must have native controls and metadata-only preload');
assert.match(html, /id="letter31AudioTamil" controls preload="metadata"/, 'Tamil player must have native controls and metadata-only preload');
assert.match(html, /Complete English narration · 25:08/, 'English duration must match the supplied recording metadata');
assert.match(html, /முழுமையான தமிழ் ஒலிவடிவ வாசிப்பு · 40:21/, 'Tamil duration must match the supplied recording metadata');
assert.doesNotMatch(html, /<audio[^>]*\bautoplay\b/i, 'Letter 31 narration must never autoplay');

assert.match(uploader, /BUCKET="heartclear-reels"/, 'Uploader must target the existing HeartClear R2 bucket');
assert.ok(uploader.includes('ENGLISH_KEY="human-knowledge/letter-31/a-letter-to-a-son-english.mp3"'));
assert.ok(uploader.includes('TAMIL_KEY="human-knowledge/letter-31/a-letter-to-a-son-tamil.mp3"'));
assert.match(uploader, /wrangler r2 object put/, 'Uploader must use the existing Wrangler R2 object-put workflow');
assert.match(uploader, /--content-type "audio\/mpeg"/, 'MP3 objects must be uploaded with the correct MIME type');
assert.match(uploader, /--cache-control "\$CACHE_CONTROL"/, 'Uploaded media must use immutable media caching');
assert.match(uploader, /curl --fail --silent --show-error --head/, 'Uploader must verify public reachability after upload');

console.log('Letter 31 audiobook contract passed: English + Tamil tabs, titles, R2 keys, controls, durations, no autoplay, upload and public URL checks.');
