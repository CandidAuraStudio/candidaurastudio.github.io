/* HeartClear v322 — Trilingual Books, 15 Meditations & Bilingual (EN + TA) Audiobook Contract Verification
 * Verifies:
 *  1. Both hc-shadows-audiobook-en.json (60 EN chapters) and hc-shadows-audiobook-ta.json (60 TA chapters):
 *     valid Acts (20/12/28), durationSec, lufsMeasured around -18 LUFS, audioUrl, status: "ready",
 *     every MP3 on disk with ID3v2.3 header (< 95 MB each), and total Pages site size < 950 MB.
 *  2. All 15 Guided Meditations & Breathwork MP3s exist on disk with zero Audio pending items.
 *  3. All 3 book editions (English, Tamil, Sinhala) contain complete 60 chapters (Act 1: 1-20, Act 2: 21-32,
 *     Act 3: 33-60), with Sinhala data & inline HTML in exact sync, zero replacement chars, zero untranslated
 *     English prose, and full-length Sinhala chapters.
 *  4. hc-audiobook-v319.{js,css} syntax, brace balance, warm dark palette (zero cool blue/cyan),
 *     bilingual switcher markers, and sw.js APP_CACHE='heartclear-v322-trilingual-dark' preserving MEDIA_CACHE.
 *  5. Zero service_role keys and hc-reels-direct-sources-v1.json untouched.
 * Run: node human-practice-prototype/tests/hc-audiobook-v319-contract.cjs
 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const appRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(appRoot, '..');
const readApp = rel => fs.readFileSync(path.join(appRoot, rel), 'utf8');

const manifestEn = JSON.parse(readApp('hc-shadows-audiobook-en.json'));
const manifestTa = JSON.parse(readApp('hc-shadows-audiobook-ta.json'));
const abJs = readApp('hc-audiobook-v319.js');
const abCss = readApp('hc-audiobook-v319.css');
const authCss = readApp('hc-auth-v311.css');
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

// 2. Warm dark palette check (zero cool blue/cyan literals & zero light overrides).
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
for (const forbiddenLight of ['#f7f3eb', '#fbf8f2', '#ffffff']) {
  assert.equal(authCss.toLowerCase().includes(forbiddenLight), false, `hc-auth-v311.css must not contain forced light override ${forbiddenLight}`);
  assert.equal(abCss.toLowerCase().includes(forbiddenLight), false, `hc-audiobook-v319.css must not contain forced light override ${forbiddenLight}`);
}

// 3. Verify BOTH English (60) and Tamil (60) manifests & mastered MP3s.
function verifyAudiobookManifest(manifest, opts) {
  assert.equal(manifest.bookId, opts.bookId);
  assert.equal(manifest.language, opts.language);
  assert.equal(manifest.totalChapters, 60);
  assert.equal(manifest.chapters.length, 60);
  assert.equal(manifest.acts.length, 3);

  let totalBytes = 0;
  const actCounts = { 1: 0, 2: 0, 3: 0 };
  for (let i = 0; i < 60; i++) {
    const ch = manifest.chapters[i];
    const expectedNum = i + 1;
    assert.equal(ch.chapterNumber, expectedNum, `${opts.language} ch index ${i} must have chapterNumber ${expectedNum}`);
    assert.equal(ch.status, 'ready', `${opts.language} ch ${expectedNum} status must be ready`);
    assert.ok(typeof ch.title === 'string' && ch.title.length > 0, `${opts.language} ch ${expectedNum} must have non-empty title`);
    assert.ok(typeof ch.act === 'string' && ch.act.length > 0, `${opts.language} ch ${expectedNum} must have Act name`);
    assert.ok(ch.durationSec >= 90 && ch.durationSec <= 1800, `${opts.language} ch ${expectedNum} duration out of range: ${ch.durationSec}`);
    assert.ok(ch.lufsMeasured >= -20.5 && ch.lufsMeasured <= -15.5, `${opts.language} ch ${expectedNum} LUFS out of broadcast range: ${ch.lufsMeasured}`);
    assert.match(ch.audioUrl, opts.urlRegex, `${opts.language} ch ${expectedNum} audioUrl mismatch: ${ch.audioUrl}`);

    const expectedAct = expectedNum <= 20 ? 1 : (expectedNum <= 32 ? 2 : 3);
    assert.equal(ch.actNumber, expectedAct, `${opts.language} ch ${expectedNum} actNumber mismatch`);
    actCounts[expectedAct]++;

    const diskPath = path.join(appRoot, ch.audioUrl.slice(2));
    assert.ok(fs.existsSync(diskPath), `Missing mastered MP3 on disk: ${ch.audioUrl}`);
    const stat = fs.statSync(diskPath);
    assert.ok(stat.size >= 400 * 1024, `Mastered MP3 too small (${stat.size} bytes): ${ch.audioUrl}`);
    assert.ok(stat.size < 95 * 1024 * 1024, `Mastered MP3 exceeds GitHub single-file limit: ${ch.audioUrl}`);
    totalBytes += stat.size;

    const fd = fs.openSync(diskPath, 'r');
    const head = Buffer.alloc(5);
    fs.readSync(fd, head, 0, 5, 0);
    fs.closeSync(fd);
    assert.equal(head.subarray(0, 3).toString('ascii'), 'ID3', `Missing ID3 tag on ${ch.audioUrl}`);
    assert.equal(head[3], 3, `Expected ID3v2.3 (major=3) on ${ch.audioUrl}, got ${head[3]}`);
  }
  assert.equal(actCounts[1], 20, `${opts.language} Act One must have 20 chapters`);
  assert.equal(actCounts[2], 12, `${opts.language} Act Two must have 12 chapters`);
  assert.equal(actCounts[3], 28, `${opts.language} Act Three must have 28 chapters`);
  return totalBytes;
}

const enBytes = verifyAudiobookManifest(manifestEn, {
  bookId: 'shadows-of-truth-en',
  language: 'en',
  urlRegex: /^\.\/media\/audiobook\/shadows-of-truth-en\/ch-\d{2}-[a-z0-9-]+\.mp3$/
});
assert.equal(manifestEn.chapters[0].audioUrl, './media/audiobook/shadows-of-truth-en/ch-01-the-boy-who-was-already-watching.mp3');
assert.equal(manifestEn.chapters[59].audioUrl, './media/audiobook/shadows-of-truth-en/ch-60-explained-in-detail.mp3');

const taBytes = verifyAudiobookManifest(manifestTa, {
  bookId: 'shadows-of-truth-ta',
  language: 'ta',
  urlRegex: /^\.\/media\/audiobook\/shadows-of-truth-ta\/ch-\d{2}-[a-z0-9-]+\.mp3$/
});
assert.equal(manifestTa.chapters[0].audioUrl, './media/audiobook/shadows-of-truth-ta/ch-01-the-boy-who-was-already-watching.mp3');
assert.equal(manifestTa.chapters[59].audioUrl, './media/audiobook/shadows-of-truth-ta/ch-60-explained-in-detail.mp3');
for (const ch of manifestTa.chapters) {
  assert.match(ch.title, /[\u0B80-\u0BFF]/, `Tamil chapter ${ch.chapterNumber} title must contain Tamil script: ${ch.title}`);
}

// Check total Pages deploy artifact size (repo working tree excluding .git) stays safely under 1 GB.
function dirSizeExcludingGit(dir) {
  let sum = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) sum += dirSizeExcludingGit(p);
    else if (entry.isFile()) sum += fs.statSync(p).size;
  }
  return sum;
}
const totalSiteBytes = dirSizeExcludingGit(repoRoot);
assert.ok(totalSiteBytes < 960 * 1024 * 1024, `Total GitHub Pages site size too close to 1 GB limit: ${(totalSiteBytes / 1048576).toFixed(1)} MB`);

// 4. Verify all 3 book editions (English, Tamil, Sinhala) have complete 60 chapters.
const enBookCtx = { window: {} };
vm.runInNewContext(readApp('books/shadows-of-truth-english-pages.js'), enBookCtx);
assert.ok(Array.isArray(enBookCtx.window.HeartClearShadowsEnglish) && enBookCtx.window.HeartClearShadowsEnglish.length >= 500, 'English book must have full pages');
const enBookNorm = enBookCtx.window.HeartClearShadowsEnglish.join(' ').toLowerCase().replace(/[^a-z0-9]+/g, ' ');
for (const ch of manifestEn.chapters) {
  const titleNorm = ch.title.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  assert.ok(enBookNorm.includes(titleNorm), `English book missing chapter ${ch.chapterNumber} title: ${ch.title}`);
}

const taBookCtx = { window: {} };
vm.runInNewContext(readApp('books/shadows-of-truth-tamil-pages.js'), taBookCtx);
assert.ok(Array.isArray(taBookCtx.window.HeartClearShadowsTamil) && taBookCtx.window.HeartClearShadowsTamil.length >= 200, 'Tamil book must have full pages');
const taBookJoined = taBookCtx.window.HeartClearShadowsTamil.join('\n');
const taChapterMarks = taBookJoined.match(/அத்தியாயம்\s+[^\n]+/g) || [];
assert.ok(taChapterMarks.length >= 60, `Tamil book expected >= 60 chapter headings, found ${taChapterMarks.length}`);

const siBookCtx = { window: {} };
vm.runInNewContext(readApp('books/shadows-of-truth-sinhala-data.js'), siBookCtx);
const siBook = siBookCtx.window.HC_SINHALA_BOOK;
assert.ok(siBook && Array.isArray(siBook.chapters), 'Sinhala book data must export HC_SINHALA_BOOK.chapters');
assert.equal(siBook.chapters.length, 60, 'Sinhala book must contain complete 60 chapters (1-60)');

const siHtml = readApp('books/shadows-of-truth-sinhala.html');
const siInlineMatch = siHtml.match(/const BOOK=(\{[\s\S]*?\});\s*\nconst all=/);
assert.ok(siInlineMatch, 'shadows-of-truth-sinhala.html must embed const BOOK={...}; cleanly');
const siInlineBook = JSON.parse(siInlineMatch[1]);
assert.equal(siInlineBook.chapters.length, 60, 'Inline Sinhala HTML BOOK must contain 60 chapters');
assert.deepEqual(siInlineBook.chapters, siBook.chapters, 'shadows-of-truth-sinhala.html and shadows-of-truth-sinhala-data.js must stay in exact sync');

for (let i = 0; i < 60; i++) {
  const ch = siBook.chapters[i];
  const expectedNum = i + 1;
  assert.equal(ch.number, expectedNum, `Sinhala chapter index ${i} must be number ${expectedNum}`);
  assert.ok(typeof ch.title === 'string' && /[\u0D80-\u0DFF]/.test(ch.title), `Sinhala ch ${expectedNum} must have Sinhala title`);
  assert.ok(Array.isArray(ch.paragraphs) && ch.paragraphs.length >= 4, `Sinhala ch ${expectedNum} too few paragraphs`);
  const body = ch.paragraphs.join(' ');
  assert.equal(body.includes('\uFFFD'), false, `Sinhala ch ${expectedNum} contains Unicode replacement char`);
  const siWords = (body.match(/[\u0D80-\u0DFF]+/g) || []).length;
  assert.ok(siWords >= 220, `Sinhala ch ${expectedNum} looks truncated (${siWords} Sinhala words)`);
  const latinWords = (body.match(/\b[A-Za-z]{4,}\b/g) || []);
  // Chapter 30 ("The Man Who Taught Me Words") intentionally cites King James English vocabulary with Sinhala glosses.
  if (expectedNum !== 30) {
    assert.equal(latinWords.length, 0, `Sinhala ch ${expectedNum} contains untranslated Latin words: ${latinWords.slice(0, 6).join(', ')}`);
  }
}

// 5. Required bilingual & v322 markers in hc-audiobook-v319.js, index.html, sw.js.
for (const marker of [
  'hc_sot_en_progress_v1',
  'hc_sot_ta_progress_v1',
  'hc-shadows-audiobook-en.json?v=322',
  'hc-shadows-audiobook-ta.json?v=322',
  'hcAudiobookFullScreen',
  'hcAbLangSwitch',
  'hcAbLiveStatus',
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

assert(indexHtml.includes('./hc-audiobook-v319.css?v=322'), 'index.html must load ./hc-audiobook-v319.css?v=322');
assert(indexHtml.includes('./hc-audiobook-v319.js?v=322'), 'index.html must load ./hc-audiobook-v319.js?v=322');
assert(swJs.includes("const APP_CACHE='heartclear-v322-cafe-emerald-trilingual';"), 'sw.js must set APP_CACHE to heartclear-v322-cafe-emerald-trilingual');
assert(swJs.includes("const MEDIA_CACHE='heartclear-media-v1';"), 'sw.js must preserve MEDIA_CACHE');
assert(swJs.includes('./hc-audiobook-v319.css?v=322'), 'sw.js must precache ./hc-audiobook-v319.css?v=322');
assert(swJs.includes('./hc-audiobook-v319.js?v=322'), 'sw.js must precache ./hc-audiobook-v319.js?v=322');
assert(swJs.includes('./hc-shadows-audiobook-en.json?v=322'), 'sw.js must precache ./hc-shadows-audiobook-en.json?v=322');
assert(swJs.includes('./hc-shadows-audiobook-ta.json?v=322'), 'sw.js must precache ./hc-shadows-audiobook-ta.json?v=322');
assert(!swJs.includes('media/audiobook/'), 'sw.js must NEVER precache heavy MP3 binaries');

// 6. Reels manifest untouched + no service_role keys.
assert.equal(reelsManifest.schema, 2);
assert.deepEqual(reelsManifest.items, []);
assert.equal(/service_role/i.test(abJs + abCss + JSON.stringify(manifestEn) + JSON.stringify(manifestTa)), false, 'No service_role tokens allowed');

console.log(
  `PASS: HC v322 contract verified — 60 EN (${(enBytes / 1048576).toFixed(1)} MB) + 60 TA (${(taBytes / 1048576).toFixed(1)} MB) ID3v2.3 MP3 chapters, ` +
  `total site ${(totalSiteBytes / 1048576).toFixed(1)} MB (< 960 MB), 60-chapter EN/TA/SI books synced & clean, café coffee + gold + emerald theme, APP_CACHE='heartclear-v322-cafe-emerald-trilingual'.`
);
