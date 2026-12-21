/* HeartClear v330 — Unified HeartClear + Music (single login), PWA auto-update, gold icon/manifest/profile, VaultPlay list-first dark + green theme, full Quran/Bible/Gita scriptures, live R2 reels & SW contract.
 * Run: node human-practice-prototype/tests/hc-unified-warm-theme-v299.cjs
 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const repoRoot = path.resolve(root, '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');

const css = read('hc-app.css');
const js = read('hc-app.js');
const html = read('index.html');
const sw = read('sw.js');
const manifest = read('manifest.webmanifest');
const manifestJson = read('manifest.json');
const launcherHtml = fs.readFileSync(path.join(repoRoot, 'launcher.html'), 'utf8');
const catalog = JSON.parse(read('hc-content-catalog.json'));
const watchCatalog = JSON.parse(read('watch-catalog.json'));

// 1. Validate VaultPlay dark + green palette tokens in hc-app.css
assert.match(css, /--vp-bg:\s*#0A0C0E/i, 'Base background must be #0A0C0E');
assert.match(css, /--vp-surface:\s*#121518/i, 'Surface must be #121518');
assert.match(css, /--vp-elevated:\s*#1A1F24/i, 'Elevated surface must be #1A1F24');
assert.match(css, /--vp-border:\s*rgba\(255,\s*255,\s*255,\s*0\.08\)/i, 'Subtle border must be rgba(255,255,255,0.08)');
assert.match(css, /--vp-border-solid:\s*#242B32/i, 'Solid border token must be #242B32');
assert.match(css, /--vp-accent:\s*#1DB954/i, 'Primary accent must be #1DB954');
assert.match(css, /--vp-accent-hover:\s*#1ED760/i, 'Accent hover must be #1ED760');
assert.match(css, /--vp-text:\s*#FFFFFF/i, 'Primary text must be #FFFFFF');
assert.match(css, /--vp-text-secondary:\s*#A7B0B8/i, 'Secondary text must be #A7B0B8');
assert.match(css, /--vp-text-muted:\s*#6E7882/i, 'Muted text must be #6E7882');

// 2. Ensure legacy warm parchment tokens are completely removed from active shell
const legacyWarmTokens = ['#100e0b', '#211b15', '#2a241d', '#d8b477', '#f5f1e8', '#cbbba6'];
for (const [name, content] of [['index.html', html], ['hc-app.css', css], ['hc-app.js', js], ['manifest.webmanifest', manifest]]) {
  for (const hex of legacyWarmTokens) {
    assert.equal(content.toLowerCase().includes(hex), false, `${name} still contains legacy warm token ${hex}`);
  }
}

// 3. Manifest & PWA icon alignment (gold infinity-heart icons + maskable + apple-touch-icon)
assert.match(manifest, /"name":\s*"HeartClear"/);
assert.match(manifest, /"short_name":\s*"HeartClear"/);
assert.match(manifest, /"background_color":\s*"#0A0C0E"/i);
assert.match(manifest, /"theme_color":\s*"#0A0C0E"/i);
assert.match(manifest, /"src": "\.\/icon-maskable-512\.png\?v=330"/);
assert.match(manifest, /"purpose":\s*"maskable"/);
assert.equal(manifest.trim(), manifestJson.trim(), 'manifest.json and manifest.webmanifest must stay in sync');
assert.ok(fs.existsSync(path.join(root, 'apple-touch-icon.png')), 'apple-touch-icon.png must exist');
assert.ok(fs.existsSync(path.join(root, 'icon-maskable-512.png')), 'icon-maskable-512.png must exist');
assert.match(html, /href="\.\/apple-touch-icon\.png\?v=330"/, 'index.html must reference versioned apple-touch-icon.png');
assert.match(html, /apple-mobile-web-app-title"\s+content="HeartClear"/);

// 4. Consolidated runtime bundle & unified HeartClear + Music connection (no localhost or owner/play gate)
assert.match(html, /href="\.\/hc-app\.css\?v=330"/, 'index.html must load hc-app.css?v=330');
assert.match(html, /src="\.\/hc-app\.js\?v=330"/, 'index.html must load hc-app.js?v=330');
assert.doesNotMatch(html, /hc-[a-z0-9-]+-v\d+\.(js|css)\b/i, 'index.html must not load superseded hc-*-v* modules');
assert.doesNotMatch(sw, /hc-[a-z0-9-]+-v\d+\.(js|css)\b/i, 'sw.js must not precache superseded hc-*-v* modules');
assert.match(html, /href="\.\.\/launcher\.html"/, 'index.html must include Back to Portal link to ../launcher.html');
assert.match(launcherHtml, /music:\s*"\.\/human-practice-prototype\/index\.html#music"/, 'launcher.html Music bubble must link to unified worldwide #music URL');
assert.doesNotMatch(launcherHtml, /localhost:5173/, 'launcher.html must not point Music to localhost:5173');
assert.doesNotMatch(js, /\bowner\b.*\bplay\b/i, 'No secondary owner/play Music login gate may exist');
assert.match(html, /id="vpLoginGate"/, 'Single unified login screen must exist in index.html');
assert.match(html, /data-nav="music"/, 'Music section nav item must exist in index.html');

// 5. Service Worker auto-update & cache alignment
const shell = html.match(/navigator\.serviceWorker\.register\('\.\/sw\.js\?v=(\d+)',\s*\{\s*updateViaCache:\s*'none'\s*\}\)/);
assert.ok(shell, 'Versioned service worker registration with updateViaCache: "none" must exist');
assert.equal(shell[1], '330', 'App shell version must be 330');
assert.match(html, /controllerchange/, 'index.html must handle controllerchange for PWA auto-update');
assert.match(html, /HeartClear · HC v330/);
assert.match(sw, /const APP_CACHE='heartclear-v330-vaultplay'/);
assert.match(sw, /const MEDIA_CACHE='heartclear-media-v1'/, 'Saved media cache must remain unchanged');
assert.match(sw, /self\.skipWaiting\(\)/, 'SW must call skipWaiting()');
assert.match(sw, /self\.clients\.claim\(\)/, 'SW must call clients.claim()');
assert.match(sw, /'\.\/hc-app\.css\?v=330'/);
assert.match(sw, /'\.\/hc-app\.js\?v=330'/);
assert.match(sw, /'\.\/hc-content-catalog\.json\?v=330'/);
assert.match(sw, /'\.\/hc-scriptures-data\.json\?v=330'/);
assert.match(sw, /'\.\/watch-catalog\.json\?v=330'/);
assert.match(sw, /'\.\/manifest\.json\?v=330'/);
assert.match(sw, /'\.\/apple-touch-icon\.png\?v=330'/);
assert.match(sw, /'\.\/icon-maskable-512\.png\?v=330'/);
assert.match(sw, /'\.\/human-knowledge\/ali-letter-31-english\.js'/);
assert.match(sw, /'\.\/human-knowledge\/ali-letter-31-tamil\.js'/);
assert.match(html, /href="\.\/icon\.svg\?v=297"/);
assert.match(manifest, /"src": "\.\/icon\.svg\?v=297"/);
assert.match(sw, /'\.\/icon\.svg\?v=297'/);

// 6. Single-source catalog & Watch mirror integrity (including Music worldwide HTTPS tracks)
assert.equal(catalog.videos.length, 4, 'Catalog must contain all 4 Awakening R2 videos');
assert.ok(catalog.meditations.length >= 15, 'Catalog must contain all local + R2 meditations');
assert.ok(Array.isArray(catalog.music) && catalog.music.length >= 20, 'Catalog must contain >= 20 worldwide Music tracks');
for (const tr of catalog.music) {
  assert.ok(
    /^https:\/\//.test(tr.url) || /^\.\/media\//.test(tr.url),
    'Music track URL must be worldwide HTTPS or repo-hosted ./media/: ' + tr.url
  );
  assert.equal(/localhost|127\.0\.0\.1|\/Users\//i.test(tr.url), false, 'Music track must not use local Mac path: ' + tr.url);
}
assert.equal(catalog.scriptures.length, 3, 'Catalog must contain Quran, Bible, Bhagavad Gita shelves');
assert.equal(catalog.audiobooks.length, 2, 'Catalog must contain Human & Shadows of Truth audiobooks');
assert.equal(catalog.books.length, 5, 'Catalog must contain all 5 readable books/letters');
assert.equal(catalog.reels.count, 32, 'Catalog must wire all 32 verified live R2 reels');
assert.ok(Array.isArray(watchCatalog.collections) && watchCatalog.collections.length >= 7, 'watch-catalog.json must mirror audio collections');

const r2Base = 'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/awakening-videos/';
for (const file of [
  'kundalini-500-year-yoga-book.mp4',
  'awakening-mind-part-1.mp4',
  'favorite-meditation-65min.mp4',
  'awakening-long-session-98min.mp4'
]) {
  assert.ok(catalog.videos.some((v) => v.url === r2Base + file), 'Missing verified R2 video: ' + file);
}
for (const mp3 of ['kundalini-500-year-yoga-book.mp3', 'favorite-meditation-65min.mp3']) {
  assert.ok(catalog.meditations.some((m) => m.url === r2Base + mp3), 'Missing verified R2 audio: ' + mp3);
}

// 7. VaultPlay list-first UI contract (borderless list, bottom player with volume + prev/next, Play All, profile avatar)
assert.match(css, /--vp-row-hover:\s*#161A1E/i, 'Row hover token must be #161A1E');
assert.match(css, /--vp-player-bg:\s*#0E1114/i, 'Bottom player background must be #0E1114');
assert.match(html, /id="vpPlayAllBtn"/, 'Topbar must include Play All button');
assert.match(html, /id="vpProfileAvatar"/, 'Sidebar must include profile avatar');
assert.match(html, /id="vpMobileAvatar"/, 'Mobile topbar must include profile avatar');
assert.match(html, /id="vpVolume"/, 'Bottom player must include volume slider');
assert.match(html, /id="vpBtnPrev"/, 'Bottom player must include Prev control');
assert.match(html, /id="vpBtnNext"/, 'Bottom player must include Next control');

// 8. All standalone book/letter reader pages aligned to VaultPlay obsidian + green
const readerPages = [
  'human-knowledge/ali-letter-31.html',
  'books/human-when-you-are-alone.html',
  'books/human-when-you-are-alone-tamil.html',
  'books/shadows-of-truth-reader.html',
  'books/shadows-of-truth-sinhala.html'
];
for (const rp of readerPages) {
  const src = read(rp);
  assert.match(src, /<meta name="theme-color" content="#0A0C0E">/i, `${rp} theme-color must be #0A0C0E`);
  assert.match(src, /#0A0C0E/i, `${rp} must use obsidian background #0A0C0E`);
  assert.match(src, /#1DB954/i, `${rp} must use VaultPlay green accent #1DB954`);
  assert.match(src, /color-scheme:\s*dark/i, `${rp} must set color-scheme: dark`);
  for (const hex of ['#100e0b', '#211b15', '#2a241d', '#d8b477', '#d8c097', '#ffd99a']) {
    assert.equal(src.toLowerCase().includes(hex), false, `${rp} still contains legacy warm/gold token ${hex}`);
  }
}

// 9. Full Scriptures data integrity (114 Quran surahs, 50 Genesis chapters, 18 Gita chapters; Om tracks kept in Breathwork only)
const scripturesData = JSON.parse(read('hc-scriptures-data.json'));
assert.equal(scripturesData.quran.surahs.length, 114, 'hc-scriptures-data.json must include all 114 Quran surahs');
assert.equal(scripturesData.bible.chapters.length, 50, 'hc-scriptures-data.json must include all 50 Genesis chapters');
assert.equal(scripturesData.gita.chapters.length, 18, 'hc-scriptures-data.json must include all 18 Bhagavad Gita chapters');
assert.ok(scripturesData.gita.lessons.length >= 4, 'hc-scriptures-data.json must include source-backed Hindu scripture lessons');
const gitaCatalog = catalog.scriptures.find((s) => s.tradition === 'gita');
assert.equal((gitaCatalog?.tracks || []).some((t) => /om-(chanting|ambient)/i.test(t.url || t.id || '')), false, 'Om Chanting/Ambient must not be under Gita');
assert.ok(catalog.meditations.some((m) => m.id === 'med-om-chanting') && catalog.meditations.some((m) => m.id === 'med-om-ambient'), 'Om Chanting & Ambient must remain in Breathwork');

console.log('PASS: Unified HeartClear + Music (single login), gold PWA icons/manifest, SW auto-update (v330), VaultPlay dark + green palette, full Scriptures, standalone readers & live R2 reels.');
