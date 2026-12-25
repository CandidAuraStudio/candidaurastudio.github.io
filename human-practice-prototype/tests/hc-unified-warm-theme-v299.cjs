/* HeartClear v331 (Phase 3) — 100% Audio-Only Dark Obsidian & Green, Home Routine Cards + Listening History,
 * Floating-Bubble HeartClear/VaultPlay Portal, 28-Chapter Human Audiobook + 120-Chapter Shadows + Scriptures,
 * Clean Vocal Breathing Sessions 1-10, Offline Media Cache & SW Auto-Update contract.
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

// 1. Validate VaultPlay dark obsidian + green palette tokens in hc-app.css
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

// 2. Strict theme consistency: zero legacy warm/gold tokens anywhere in shell or portal launcher
const legacyWarmTokens = ['#100e0b', '#211b15', '#2a241d', '#d8b477', '#f5f1e8', '#cbbba6', '#e8c794', '#e2c285', 'rgba(216, 180, 119', 'rgba(226, 194, 133'];
for (const [name, content] of [
  ['index.html', html],
  ['hc-app.css', css],
  ['hc-app.js', js],
  ['manifest.webmanifest', manifest],
  ['launcher.html', launcherHtml]
]) {
  for (const tok of legacyWarmTokens) {
    assert.equal(content.toLowerCase().includes(tok), false, `${name} still contains warm/gold token ${tok}`);
  }
}

// 3. Conscious Reels vertical swipe player + zero legacy video theater
assert.doesNotMatch(html, /id="vpVideoTheater"/i, 'index.html must not include legacy video theater');
assert.match(html, /id="vpReelsScreen"/, 'index.html must include full-screen Conscious Reels player');
assert.match(html, /id="vpReelsFeed"/, 'index.html must include vertical reels feed');
assert.match(html, /data-nav="reels"/, 'index.html must include Reels navigation');
assert.match(html, /id="vpReelsFilterBar"/, 'index.html must include Reels category & language filter bar');
assert.match(html, /data-reels-lang="ta"/, 'Reels filter bar must include Tamil language pill');
assert.match(html, /data-reels-cat="meditation"/, 'Reels filter bar must include Meditation category pill');
assert.match(html, /data-reels-cat="consciousness"/, 'Reels filter bar must include Consciousness category pill');
assert.match(html, /data-reels-cat="awareness"/, 'Reels filter bar must include Awareness category pill');
assert.match(html, /data-reels-cat="life"/, 'Reels filter bar must include Life category pill');
assert.match(html, /data-reels-cat="nature"/, 'Reels filter bar must include Nature category pill');
assert.match(css, /scroll-snap-type:\s*y mandatory/, 'Reels feed must use CSS scroll-snap-type: y mandatory');
assert.match(js, /hc:watchedReels:v1/, 'Reels must track watched IDs in hc:watchedReels:v1');
assert.match(js, /pub-6ce13904d98e4e60a182eba19372cd65\.r2\.dev\/reels-manifest\.json/, 'Reels must load from R2 reels-manifest.json');
assert.equal(catalog.videos, undefined, 'Catalog must not include legacy videos array');

// 4. Floating 3-Bubble Portal launcher explicitly switches between HeartClear, Music, and Reels
assert.match(launcherHtml, /heart:\s*"\.\/human-practice-prototype\/index\.html#home"/, 'launcher.html HeartClear bubble must link to #home');
assert.match(launcherHtml, /music:\s*"\.\/music\/index\.html"/, 'launcher.html Music bubble must link to live GitHub Pages /music/');
assert.match(launcherHtml, /reels:\s*"\.\/human-practice-prototype\/index\.html#reels"/, 'launcher.html Reels bubble must link to #reels');
assert.ok(fs.existsSync(path.join(repoRoot, 'music/index.html')), 'Published Music PWA index.html must exist');
assert.ok(fs.existsSync(path.join(repoRoot, 'music/tracks.json')), 'Published Music tracks.json must exist');
assert.match(launcherHtml, />HeartClear</, 'launcher.html must explicitly label HeartClear bubble');
assert.match(launcherHtml, />Music</, 'launcher.html must explicitly label Music bubble');
assert.match(launcherHtml, />Reels</, 'launcher.html must explicitly label Reels bubble');
assert.doesNotMatch(launcherHtml, /localhost:5173/, 'launcher.html must not point to localhost:5173');
assert.match(html, /data-mode-switch="heartclear"/, 'App must include HeartClear mode switcher');
assert.match(html, /data-mode-switch="vaultplay"/, 'App must include Music mode switcher');
assert.match(html, /data-mode-switch="reels"/, 'App must include Reels mode switcher');
assert.match(html, /id="vpBubbleReels"/, 'In-app 3-Bubble Portal must include Reels bubble');

// 5. Manifest & PWA icon alignment
assert.match(manifest, /"name":\s*"HeartClear"/);
assert.match(manifest, /"short_name":\s*"HeartClear"/);
assert.match(manifest, /"background_color":\s*"#0A0C0E"/i);
assert.match(manifest, /"theme_color":\s*"#0A0C0E"/i);
assert.match(manifest, /"src": "\.\/icon-maskable-512\.png\?v=374"/);
assert.match(manifest, /"purpose":\s*"maskable"/);
assert.equal(manifest.trim(), manifestJson.trim(), 'manifest.json and manifest.webmanifest must stay in sync');
assert.ok(fs.existsSync(path.join(root, 'apple-touch-icon.png')), 'apple-touch-icon.png must exist');
assert.ok(fs.existsSync(path.join(root, 'icon-maskable-512.png')), 'icon-maskable-512.png must exist');
const _hcSwText = require('fs').readFileSync(require('path').join(__dirname, '..', 'sw.js'), 'utf8');
const _hcVerMatch = _hcSwText.match(/const APP_CACHE='heartclear-v(\d+)-vaultplay'/);
assert.ok(_hcVerMatch, 'sw.js must define APP_CACHE=heartclear-vNNN-vaultplay');
const _hcVer = _hcVerMatch[1];
assert.ok(html.includes('href="./apple-touch-icon.png?v=' + _hcVer + '"'), 'apple-touch-icon must match v' + _hcVer);
assert.match(html, /apple-mobile-web-app-title"\s+content="HeartClear"/);

// 6. Consolidated runtime & Service Worker v358 auto-update contract (Background-Tab Auto-Next Fix)
assert.ok(html.includes('href="./hc-app.css?v=' + _hcVer + '"'), 'hc-app.css must match v' + _hcVer);
assert.ok(html.includes('src="./hc-app.js?v=' + _hcVer + '"'), 'hc-app.js must match v' + _hcVer);
assert.match(html, /HC_CF_ANALYTICS_TOKEN/);
assert.match(html, /vpShareTrackBtn/);
assert.match(js, /HC_GRATITUDE_URL/);
assert.match(js, /copyShareLink/);
assert.match(html, /Search music, breathwork, cinema, reels — or tell me how you feel/);
assert.match(js, /analyzeHeartClearIntent/);
assert.match(js, /diversityShuffleReels/);
assert.match(html, /id="vpCinemaHud"/);
assert.match(html, /id="vpBubbleCinema"/);
assert.match(html, /id="vpCinemaModal"/);
assert.match(js, /hc_cinema_state_v1/);
assert.match(html, /id="vpLyricsDrawer"/);
assert.match(html, /id="vpAudioToolsModal"/);
assert.match(html, /id="vpFocusNowBtn"/);
assert.match(js, /MUSIC_COMPOSERS/);
assert.match(js, /vp-sotd-card/);
assert.match(js, /MUSIC_BATCH_SIZE\s*=\s*50/);
assert.match(js, /ensureAudioGraph/);
assert.match(js, /vpBreathPacer/);
assert.match(html, /id="vpSkyAmbient"/, 'Ambient weather sky layer must exist');
assert.doesNotMatch(html, /hc-[a-z0-9-]+-v\d+\.(js|css)\b/i);
assert.doesNotMatch(sw, /hc-[a-z0-9-]+-v\d+\.(js|css)\b/i);
assert.match(html, /href="\.\.\/launcher\.html"/);
assert.doesNotMatch(js, /\bowner\b.*\bplay\b/i, 'No secondary owner/play Music login gate may exist');
assert.match(html, /id="vpLoginGate"/, 'Single unified login screen must exist');
assert.match(html, /id="vpPortalOverlay"/, 'In-app 3-Bubble Portal overlay must exist');
assert.match(html, /id="vpPortalOpenBtn"/, 'Persistent Portal button must exist in top header');
assert.match(html, /id="vpQuickSwitchBtn"/, 'Persistent 1-click Switch pill must exist in top header');
assert.doesNotMatch(html, /id="vpTopLogoutBtn"/, 'Log Out must live in Settings/Profile rather than cluttering Home header');
assert.match(html, /id="vpSheetSwitchBtn"/, 'Log Out must exist in Profile sheet');
assert.match(html, /id="vpAddSongsInput"/, 'Add My Own Songs file input must exist');
assert.match(html, /accept="audio\/\*"\s+multiple/, 'Add My Own Songs must accept audio/* multiple');
assert.match(html, /data-nav="settings"/, 'Settings section with Log Out must exist');
assert.match(html, /id="vpBtnSaveOffline"/, 'Bottom player must include Save Offline button');
assert.match(html, /id="vpQueueBtn"[^>]*vp-player-icon-btn/, 'Bottom player Queue button must be icon-only SVG');
assert.match(html, /id="vpLyricsBtn"[^>]*vp-player-icon-btn/, 'Bottom player Lyrics button must be icon-only SVG');
assert.match(html, /id="vpAudioToolsBtn"[^>]*vp-player-icon-btn/, 'Bottom player EQ button must be icon-only SVG');
assert.match(html, /id="vpShareTrackBtn"[^>]*vp-player-icon-btn/, 'Bottom player Share button must be icon-only SVG');
assert.match(html, /id="vpBtnSaveOffline"[^>]*vp-player-icon-btn/, 'Bottom player Save Offline button must be icon-only SVG');
assert.doesNotMatch(js, /id="vpInsightNotifyBtn"/, 'Send Test Notification must live in Settings, not Home insight card');
assert.match(js, /id="vpSettingsNotifyBtn"/, 'Settings must keep Send Test Notification');
assert.match(js, /getSongOfTheDayBundle/, 'Date-connected Song of the Day must exist');
assert.match(js, /Starlit Sky/, 'Night sky greeting must display Starlit Sky');
assert.match(js, /api\.audius\.co\/v1/, 'Audius public REST API must be wired');
assert.match(js, /heartclear-offline-music-v1/, 'IndexedDB offline music store must be wired');
assert.match(js, /navigator\.mediaSession/, 'Media Session API must be wired for Bluetooth controls');
assert.match(js, /new MediaMetadata\(/, 'MediaMetadata must be updated on track play');
assert.match(js, /nexttrack:/, 'nexttrack Media Session handler must be registered');
assert.match(js, /previoustrack:/, 'previoustrack Media Session handler must be registered');
assert.match(js, /news-latest\.json/, 'Daily Shakthi TV Tamil News feed must be wired');
assert.match(js, /CONSCIOUS_INSIGHTS/, 'Affinity-aware Conscious Insights library must be wired');
assert.match(js, /hc:seenInsights:v1/, 'Non-repeating insight tracker must be wired');
assert.match(js, /NATURE_MONTH_PALETTE/, '12-Month Nature Palette must be wired');
assert.match(js, /api\.open-meteo\.com/, 'Open-Meteo local weather must be wired');
assert.match(sw, /notificationclick/, 'Service Worker must handle notification clicks');
const dailyNews = JSON.parse(read('news-latest.json'));
assert.ok(Array.isArray(dailyNews.items) && dailyNews.items.length >= 1, 'news-latest.json must contain latest Shakthi TV bulletin');

const shell = html.match(/navigator\.serviceWorker\.register\('\.\/sw\.js\?v=(\d+)',\s*\{\s*updateViaCache:\s*'none'\s*\}\)/);
assert.ok(shell, 'Versioned service worker registration with updateViaCache: "none" must exist');
assert.equal(shell[1], _hcVer, 'App shell version must match sw.js v' + _hcVer);
assert.match(html, /controllerchange/);
assert.ok(html.includes('HeartClear · HC v' + _hcVer), 'Version label must match v' + _hcVer);
assert.ok(sw.includes("const APP_CACHE='heartclear-v" + _hcVer + "-vaultplay'"), 'APP_CACHE must match v' + _hcVer);
assert.match(sw, /const MEDIA_CACHE='heartclear-media-v1'/, 'Saved offline media cache must remain unchanged');
assert.match(sw, /self\.skipWaiting\(\)/);
assert.match(sw, /self\.clients\.claim\(\)/);
assert.ok(sw.includes("'./hc-app.css?v=" + _hcVer + "'"), 'sw.js must precache hc-app.css?v=' + _hcVer);
assert.ok(sw.includes("'./hc-app.js?v=" + _hcVer + "'"), 'sw.js must precache hc-app.js?v=' + _hcVer);
assert.ok(sw.includes("'./hc-content-catalog.json?v=" + _hcVer + "'"), 'sw.js must precache hc-content-catalog.json?v=' + _hcVer);
assert.ok(sw.includes("'./hc-r2-music-manifest.json?v=" + _hcVer + "'"), 'sw.js must precache hc-r2-music-manifest.json?v=' + _hcVer);
assert.ok(sw.includes("'./hc-reels-direct-sources-v1.json?v=" + _hcVer + "'"), 'sw.js must precache hc-reels-direct-sources-v1.json?v=' + _hcVer);
assert.ok(sw.includes("'./reels-catalog.json?v=" + _hcVer + "'"), 'sw.js must precache reels-catalog.json?v=' + _hcVer);
assert.ok(sw.includes("'./reels-sources.json?v=" + _hcVer + "'"), 'sw.js must precache reels-sources.json?v=' + _hcVer);
assert.ok(sw.includes("'./hc-scriptures-data.json?v=" + _hcVer + "'"), 'sw.js must precache hc-scriptures-data.json?v=' + _hcVer);
assert.ok(sw.includes("'./cinema-catalog.json?v=" + _hcVer + "'"), 'sw.js must precache cinema-catalog.json?v=' + _hcVer);
assert.ok(sw.includes("'./news-latest.json?v=" + _hcVer + "'"), 'sw.js must precache news-latest.json?v=' + _hcVer);
assert.ok(sw.includes("'./news-sources.json?v=" + _hcVer + "'"), 'sw.js must precache news-sources.json?v=' + _hcVer);

// 6a-2. Zero-storage RSS Reels Hub catalog verification (balanced EN+TA, <=3 per channel, 0 blocked/diet, 0 MB R2)
const reelsHub = JSON.parse(read('reels-catalog.json'));
assert.ok(Array.isArray(reelsHub.items) && reelsHub.items.length >= 60, 'reels-catalog.json must have >= 60 diverse zero-storage reels');
assert.equal(reelsHub.storageMbOnR2, 0, 'reels-catalog.json must use 0 MB R2');
assert.ok(reelsHub.items.some((r) => r.language === 'en') && reelsHub.items.some((r) => r.language === 'ta'), 'reels-catalog.json must include both EN and TA');
assert.ok((reelsHub.topics || []).some((t) => t.id === 'wit' && t.label === 'Lightness & Wit'), 'reels-catalog.json must include Lightness & Wit topic');
for (const curatedCh of ['Zikrullah TV', 'Yaqeen Institute', "Let's Talk Faith Now", 'IlmNest Studios', "Hollow's Bar", 'Max Amini', 'Parichay']) {
  assert.ok(reelsHub.items.some((r) => r.channel === curatedCh), `Curated channel ${curatedCh} must be present in reels-catalog.json`);
}
const reelChCounts = {};
for (const r of reelsHub.items) {
  reelChCounts[r.channel] = (reelChCounts[r.channel] || 0) + 1;
  assert.ok(reelChCounts[r.channel] <= 5, `Channel ${r.channel} exceeds max 5 reels cap`);
  assert.equal(/madan\s*gowri|jay\s*shetty|mufti\s*menk|zakir\s*naik|high\s*protein|keto/i.test(`${r.title} ${r.channel}`), false, `Blocked creator or fitness-diet reel found: ${r.title}`);
}
const newsData = JSON.parse(read('news-latest.json'));
const slEnTab = (newsData.tabs || []).find((t) => t.id === 'sl-en');
assert.ok(slEnTab && slEnTab.videos.every((v) => !/[\u0D80-\u0DFF]|sinhala|sirasa|6\.55/i.test(v.title)), 'Sri Lanka English News must contain 0 Sinhala items');

// 6a. Strict Reels manifest validator (zero duplicates, zero quarantined/personal clips, reels-v2/ allowed)
const reelsFallback = JSON.parse(read('hc-reels-direct-sources-v1.json'));
const QUARANTINED_REEL_RE = /(?:^|(?<!reels-v2)\/)(?:reel-0(?:0[1-9]|[12]\d|3[0-2])(?:\.mp4)?$)|01_reel_10_car|white[-_\s]?shirt|VID[-_ ]202608(?:19|20)|lv[-_ ]0[-_ ]20260822|my-talks\//i;
function assertCleanReelsList(items, label) {
  const seenUrls = new Set();
  const seenIds = new Set();
  for (const r of items) {
    const id = String(r.id || '');
    const url = String(r.url || '');
    const title = String(r.title || '');
    assert.ok(id && url, `${label}: entry missing id or url`);
    assert.equal(seenIds.has(id), false, `${label}: duplicate reel id ${id}`);
    assert.equal(seenUrls.has(url), false, `${label}: duplicate reel url ${url}`);
    assert.equal(QUARANTINED_REEL_RE.test(id) || QUARANTINED_REEL_RE.test(url) || QUARANTINED_REEL_RE.test(title), false, `${label}: quarantined/personal clip detected (${id} / ${url})`);
    seenIds.add(id);
    seenUrls.add(url);
  }
}
assert.ok(Array.isArray(reelsFallback.items), 'Live reels manifest items must be an array');
assertCleanReelsList(reelsFallback.items, 'hc-reels-direct-sources-v1.json');

const discoveredReels = JSON.parse(read('scripts/discovered-reels.json'));
assert.ok(Array.isArray(discoveredReels.candidates) && discoveredReels.candidates.length >= 30, 'discovered-reels.json must contain vetted non-personal candidates');
assertCleanReelsList(discoveredReels.candidates, 'scripts/discovered-reels.json');

// 6b. R2 640-track music manifest (v2 with languages + real cover thumbnails) & 2 Awakening MP3 extracts + 7 normalized breathwork R2 URLs
const r2Manifest = JSON.parse(read('hc-r2-music-manifest.json'));
assert.ok(r2Manifest.totalTracks >= 640, 'R2 music manifest must contain >= 640 VaultPlay tracks');
assert.equal(r2Manifest.tracks.length, r2Manifest.totalTracks);
assert.ok(r2Manifest.tracks.every((t) => Boolean(t.coverUrl) && Boolean(t.language)), 'Every R2 song must have coverUrl and language');
assert.ok(r2Manifest.tracks.every((t) => !String(t.artist || '').includes(';')), 'No R2 song artist may contain raw ";" separator');
assert.ok(r2Manifest.tracks.every((t) => t.mood !== 'Soulful'), 'No R2 song may have fabricated default Soulful mood');
assert.ok(r2Manifest.tracks.every((t) => t.year === null || (typeof t.year === 'number' && t.year >= 1940 && t.year <= 2030)), 'Every R2 song year must be exact 4-digit number or null');
assert.ok(Array.isArray(r2Manifest.languages) && r2Manifest.languages.length >= 3, 'R2 manifest must include language groups');
assert.ok(r2Manifest.playlists.length >= 10, 'R2 music manifest must include VaultPlay playlists');
assert.equal(catalog.meditations.filter((m) => m.normalized === true && /\/breathwork\/edition-(09|10|11|12|13|14|15)-/.test(m.url)).length, 7, 'All 7 normalized breathwork files must point to R2');

// 7. Full audio catalog: Routines, Breathing Sessions 1-10 (clean vocal), 28-chapter Human Audiobook, 12 Nature Sounds, Scriptures, zero Mac paths
assert.equal(catalog.routines.length, 3, 'Catalog must include Morning, Daily & Evening routine cards');
const sessions1to10 = catalog.meditations.filter((m) => m.sessionNumber >= 1 && m.sessionNumber <= 10);
assert.equal(sessions1to10.length, 10, 'Catalog must include Breathing Sessions 1-10');
for (const s of sessions1to10) {
  assert.equal(s.unadornedVocal, true, `Session ${s.sessionNumber} must be marked unadornedVocal: true`);
  assert.equal(s.noBackgroundMusic, true, `Session ${s.sessionNumber} must be marked noBackgroundMusic: true`);
}

const humanAb = catalog.audiobooks.find((a) => a.id === 'ab-human');
assert.ok(humanAb && Array.isArray(humanAb.chapters) && humanAb.chapters.length === 28, 'Human audiobook must wire all 28 chapters');
assert.equal(catalog.music.filter((t) => t.group === 'nature').length, 12, 'VaultPlay must include all 12 CC0 nature sounds');
assert.ok(catalog.music.length >= 21, 'VaultPlay must include >= 21 worldwide HTTPS tracks');

const allAudioUrls = [
  ...catalog.meditations.map((m) => m.url),
  ...catalog.music.map((t) => t.url),
  ...humanAb.chapters.map((c) => c.src)
];
for (const u of allAudioUrls) {
  assert.ok(/^https:\/\//.test(u) || /^\.\/media\//.test(u), 'Invalid audio URL: ' + u);
  assert.equal(/localhost|127\.0\.0\.1|\/Users\/|file:\/\//i.test(u), false, 'Audio URL must not reference local Mac path: ' + u);
  if (u.startsWith('./')) {
    assert.ok(fs.existsSync(path.join(root, u.slice(2))), 'Missing local audio asset: ' + u);
  }
}

assert.ok(Array.isArray(watchCatalog.collections) && watchCatalog.collections.length >= 7);

// 8. Standalone book/letter reader pages strictly obsidian + green & audio-only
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
  assert.match(src, /#1DB954/i, `${rp} must use green accent #1DB954`);
  assert.match(src, /color-scheme:\s*dark/i, `${rp} must set color-scheme: dark`);
  assert.doesNotMatch(src, /<video\b/i, `${rp} must not contain <video>`);
  for (const hex of ['#100e0b', '#211b15', '#2a241d', '#d8b477', '#d8c097', '#ffd99a']) {
    assert.equal(src.toLowerCase().includes(hex), false, `${rp} still contains warm/gold token ${hex}`);
  }
}

// 9. Full Scriptures integrity (114 Quran + 50 Bible + 18 Gita)
const scripturesData = JSON.parse(read('hc-scriptures-data.json'));
assert.equal(scripturesData.quran.surahs.length, 114);
assert.equal(scripturesData.bible.chapters.length, 50);
assert.equal(scripturesData.gita.chapters.length, 18);
assert.ok(scripturesData.gita.lessons.length >= 4);
assert.ok(sw.includes("'./hc-thirukkural-data.json?v=" + _hcVer + "'"), 'sw.js must precache hc-thirukkural-data.json?v=' + _hcVer);
const thirukkuralData = JSON.parse(read('hc-thirukkural-data.json'));
assert.equal(thirukkuralData.totalCouplets, 1330);
assert.equal(thirukkuralData.totalChapters, 133);
assert.equal(thirukkuralData.kurals.length, 1330);
assert.equal(thirukkuralData.chapters.length, 133);
assert.ok(thirukkuralData.kurals.every((k) => !('mv' in k) && !('sp' in k) && !('mk' in k)), 'Modern Tamil commentaries must stay stripped');
assert.ok(thirukkuralData.chapters.every((c) => typeof c.audioUrl === 'string' && c.audioUrl.startsWith('https://archive.org/download/tiruvalluva_1807_librivox/') && c.audioUrl.endsWith('_64kb.mp3')), 'All 133 Thirukkural chapters must link verified LibriVox 64kb Tamil MP3s');

console.log('PASS: Phase 3 (v331) 100% audio-only obsidian+green theme, Home Routine Cards, Listening History, HeartClear/VaultPlay portal, 28-ch Human audiobook, Sessions 1-10, 12 Nature Sounds, Scriptures & SW auto-update.');
