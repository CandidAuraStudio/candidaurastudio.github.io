/* HeartClear v319 — Shadows of Truth · English Audiobook Contract Verification
 * Verifies:
 *  1. hc-shadows-audiobook-en.json schema, all 60 chapters (Act One 1-20, Act Two 21-32, Act Three 33-60),
 *     valid durationSec, lufsMeasured around -18 LUFS, audioUrl, and status: "ready".
 *  2. Every referenced MP3 exists in media/audiobook/shadows-of-truth-en/, is non-empty (< 100 MB each),
 *     total folder size stays within GitHub Pages limits, and ID3v2 header is present.
 *  3. hc-audiobook-v319.js syntax, hc-audiobook-v319.css brace balance & warm palette (zero cool blue/cyan).
 *  4. index.html & sw.js registration (APP_CACHE='heartclear-v319-audiobook', MEDIA_CACHE untouched,
 *     manifest/css/js precached, media/ excluded from APP_CACHE).
 *  5. Zero service_role keys and hc-reels-direct-sources-v1.json untouched.
 * Run: node human-practice-prototype/tests/hc-audiobook-v319-contract.cjs
 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const appRoot = path.resolve(__dirname, '..');
const readApp = rel => fs.readFileSync(path.join(appRoot, rel), 'utf8');

const manifest = JSON.parse(readApp('hc-shadows-audiobook-en.json'));
const abJs = readApp('hc-audiobook-v319.js');
const abCss = readApp('hc-audiobook-v319.css');
const indexHtml = readApp('index.html');
const swJs = readApp('sw.js');
const reelsManifest = JSON.parse(readApp('hc-reels-direct-sources-v1.json'));

// 1. JS syntax & CSS brace balance.
new vm.Script(abJs, { filename: 'hc-audiobook-v319.js' });
let depth = 0;
for (const ch of abCss) {
  if (ch === '{') depth++;
  if (ch === '}') depth--;
  assert(depth >= 0, 'Unbalanced closing brace in hc-audiobook-v319.css');
}
assert.equal(depth, 0, 'Unclosed CSS block in hc-audiobook-v319.css');

// 2. Warm palette check (zero cool blue/cyan literals).
function isLegacyCool(r, g, b) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn), delta = max - min;
  let h = 0;
  if (delta) {
    if (max === rn) h = 60 * (((gn - bn) / delta) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / delta + 2);
    else h = 60 * ((rn - gn) / delta + 4);
  }
  if (h < 0) h += 360;
  const s = max === 0 ? 0 : delta / max;
  return h >= 175 && h <= 260 && s >= 0.04 && (Math.max(r, g, b) - Math.min(r, g, b)) >= 8;
}
for (const [name, src] of [['hc-audiobook-v319.css', abCss], ['hc-audiobook-v319.js', abJs]]) {
  for (const m of src.matchAll(/#([0-9a-f]{6})\b/ig)) {
    const n = parseInt(m[1], 16);
    assert.equal(isLegacyCool((n >> 16) & 255, (n >> 8) & 255, n & 255), false, `${name} contains cool hex #${m[1]}`);
  }
  for (const m of src.matchAll(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/ig)) {
    assert.equal(isLegacyCool(+m[1], +m[2], +m[3]), false, `${name} contains cool rgb ${m[0]}`);
  }
}

// 3. Manifest & all 60 mastered MP3 chapters verification.
assert.equal(manifest.bookId, 'shadows-of-truth-en');
assert.equal(manifest.language, 'en');
assert.equal(manifest.totalChapters, 60);
assert.equal(manifest.chapters.length, 60);
assert.equal(manifest.acts.length, 3);

let totalBytes = 0;
const actCounts = { 1: 0, 2: 0, 3: 0 };
for (let i = 0; i < 60; i++) {
  const ch = manifest.chapters[i];
  const expectedNum = i + 1;
  assert.equal(ch.chapterNumber, expectedNum, `Chapter index ${i} must have chapterNumber ${expectedNum}`);
  assert.equal(ch.status, 'ready', `Chapter ${expectedNum} status must be ready`);
  assert.ok(typeof ch.title === 'string' && ch.title.length > 0, `Chapter ${expectedNum} must have non-empty title`);
  assert.ok(typeof ch.act === 'string' && ch.act.startsWith('Act '), `Chapter ${expectedNum} must have Act name`);
  assert.ok(ch.durationSec >= 120 && ch.durationSec <= 1500, `Chapter ${expectedNum} duration out of range: ${ch.durationSec}`);
  assert.ok(ch.lufsMeasured >= -20.5 && ch.lufsMeasured <= -15.5, `Chapter ${expectedNum} LUFS out of broadcast audiobook range: ${ch.lufsMeasured}`);
  assert.match(ch.audioUrl, /^\.\/media\/audiobook\/shadows-of-truth-en\/ch-\d{2}-[a-z0-9-]+\.mp3$/);

  const expectedAct = expectedNum <= 20 ? 1 : (expectedNum <= 32 ? 2 : 3);
  assert.equal(ch.actNumber, expectedAct, `Chapter ${expectedNum} actNumber mismatch`);
  actCounts[expectedAct]++;

  const diskPath = path.join(appRoot, ch.audioUrl.slice(2));
  assert.ok(fs.existsSync(diskPath), `Missing mastered MP3 on disk: ${ch.audioUrl}`);
  const stat = fs.statSync(diskPath);
  assert.ok(stat.size >= 500 * 1024, `Mastered MP3 too small (${stat.size} bytes): ${ch.audioUrl}`);
  assert.ok(stat.size < 95 * 1024 * 1024, `Mastered MP3 exceeds GitHub single-file limit: ${ch.audioUrl}`);
  totalBytes += stat.size;

  // Verify ID3v2.3 header bytes ("ID3" + major version 3)
  const fd = fs.openSync(diskPath, 'r');
  const head = Buffer.alloc(5);
  fs.readSync(fd, head, 0, 5, 0);
  fs.closeSync(fd);
  assert.equal(head.subarray(0, 3).toString('ascii'), 'ID3', `Missing ID3 tag on ${ch.audioUrl}`);
  assert.equal(head[3], 3, `Expected ID3v2.3 (major=3) on ${ch.audioUrl}, got ${head[3]}`);
}

assert.equal(actCounts[1], 20, 'Act One must have 20 chapters');
assert.equal(actCounts[2], 12, 'Act Two must have 12 chapters');
assert.equal(actCounts[3], 28, 'Act Three must have 28 chapters');
assert.equal(manifest.chapters[0].audioUrl, './media/audiobook/shadows-of-truth-en/ch-01-the-boy-who-was-already-watching.mp3');
assert.equal(manifest.chapters[59].audioUrl, './media/audiobook/shadows-of-truth-en/ch-60-explained-in-detail.mp3');
assert.ok(totalBytes < 450 * 1024 * 1024, `Total audiobook folder size too large for GitHub Pages: ${(totalBytes / 1048576).toFixed(1)} MB`);

// 4. Required markers in hc-audiobook-v319.js, index.html, sw.js.
for (const marker of [
  'hc_sot_en_progress_v1',
  'hcAudiobookFullScreen',
  'hcLibraryShadowsAudiobook',
  'hcListeningShadowsAudiobook',
  'audio_play',
  'audio_complete',
  '0.85',
  '1.25',
  '1.5',
  '-15',
  '30',
  'End of chapter',
  'Played ✓'
]) {
  assert(abJs.includes(marker), `hc-audiobook-v319.js missing expected marker: ${marker}`);
}

assert(indexHtml.includes('./hc-audiobook-v319.css?v=319'), 'index.html must load ./hc-audiobook-v319.css?v=319');
assert(indexHtml.includes('./hc-audiobook-v319.js?v=319'), 'index.html must load ./hc-audiobook-v319.js?v=319');
assert(/const APP_CACHE='heartclear-v3(19-audiobook|20-direct-[a-z]+)';/.test(swJs), 'sw.js must set APP_CACHE to heartclear-v319+');
assert(swJs.includes("const MEDIA_CACHE='heartclear-media-v1';"), 'sw.js must preserve MEDIA_CACHE');
assert(swJs.includes('./hc-audiobook-v319.css?v=319'), 'sw.js must precache ./hc-audiobook-v319.css?v=319');
assert(swJs.includes('./hc-audiobook-v319.js?v=319'), 'sw.js must precache ./hc-audiobook-v319.js?v=319');
assert(swJs.includes('./hc-shadows-audiobook-en.json?v=319'), 'sw.js must precache ./hc-shadows-audiobook-en.json?v=319');
assert(!swJs.includes('media/audiobook/'), 'sw.js must NEVER precache heavy MP3 binaries');

// 5. Reels manifest untouched + no service_role keys in new files.
assert.equal(reelsManifest.schema, 2);
assert.deepEqual(reelsManifest.items, []);
assert.equal(/service_role/i.test(abJs + abCss + JSON.stringify(manifest)), false, 'No service_role tokens allowed');

console.log(`PASS: HC v319 English Audiobook contract verified — 60/60 ID3v2.3 MP3 chapters (${(totalBytes / 1048576).toFixed(1)} MB total), 3 Acts (20/12/28), warm palette, APP_CACHE='heartclear-v319-audiobook', untouched Reels manifest.`);
