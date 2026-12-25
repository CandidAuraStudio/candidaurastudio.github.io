/* Kitchen Radio (50-track R2) Browser Verification (Desktop 1280x800)
   Verifies:
   1. Kitchen Radio appears in VaultPlay with all 50 unique tracks and 0 console/404 errors.
   2. Every track carries clean title, artist, durationLabel, and R2 audioUrl under /kitchen-radio/.
   3. Clicking a Kitchen Radio track loads the R2 audioUrl into the global mini-player,
      updates Media Session metadata (title, artist, album), and supports + Queue and Save Offline.
   4. Local fallback manifest is precached in sw.js while MEDIA_CACHE='heartclear-media-v1' stays untouched. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const BASE = 'http://127.0.0.1:8765/human-practice-prototype/';
const SAMPLE_MP3 = path.resolve(__dirname, '../media/HeartClear_DeepSleep_Stillness_2min_PREVIEW.mp3');
const R2_KR_PREFIX = 'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/kitchen-radio/';

(async () => {
  const swText = fs.readFileSync(path.resolve(__dirname, '../sw.js'), 'utf8');
  assert.ok(swText.includes("'./data/kitchen-radio-manifest.json'"), 'sw.js must precache ./data/kitchen-radio-manifest.json');
  assert.match(swText, /const MEDIA_CACHE='heartclear-media-v1'/, 'MEDIA_CACHE must stay heartclear-media-v1');

  const manifest = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../data/kitchen-radio-manifest.json'), 'utf8'));
  assert.equal(manifest.tracks.length, 50, 'Local Kitchen Radio manifest must contain 50 tracks');
  assert.equal(new Set(manifest.tracks.map((t) => t.id)).size, 50, 'Kitchen Radio track IDs must be unique');

  const mp3Buf = fs.readFileSync(SAMPLE_MP3);
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required']
  });

  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      serviceWorkers: 'block'
    });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);

    const pageErrors = [];
    const consoleErrors = [];
    const local404s = [];

    page.on('pageerror', (err) => pageErrors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('fonts.googleapis') && !text.includes('unpkg.com')) {
          consoleErrors.push(text + (msg.location()?.url ? ` (${msg.location().url})` : ''));
        }
      }
    });
    page.on('response', (res) => {
      if (res.url().startsWith('http://127.0.0.1:8765/') && res.status() >= 400) {
        local404s.push(`${res.status()} ${res.url()}`);
      }
    });

    // Instrument MediaSession handler & metadata capture before app boots
    await page.addInitScript(() => {
      localStorage.setItem('hc_portal_user', JSON.stringify({
        name: 'Kitchen Tester',
        email: 'kitchen@heartclear.test',
        signedInAt: Date.now()
      }));
      window.__msHandlers = {};
      if (!navigator.mediaSession) {
        try {
          Object.defineProperty(navigator, 'mediaSession', {
            configurable: true,
            value: {
              metadata: null,
              playbackState: 'none',
              setActionHandler(k, fn) { window.__msHandlers[k] = fn; },
              setPositionState() {}
            }
          });
        } catch (_) {}
      } else {
        const orig = navigator.mediaSession.setActionHandler.bind(navigator.mediaSession);
        navigator.mediaSession.setActionHandler = (k, fn) => {
          window.__msHandlers[k] = fn;
          return orig(k, fn);
        };
      }
    });

    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith('http://127.0.0.1:8765/')) return route.continue();
      if (url.startsWith(R2_KR_PREFIX) && url.endsWith('.mp3')) {
        return route.fulfill({
          status: 200,
          contentType: 'audio/mpeg',
          headers: {
            'Accept-Ranges': 'bytes',
            'Access-Control-Allow-Origin': '*'
          },
          body: mp3Buf
        });
      }
      if (url.includes('r2.dev/music-covers/')) {
        return route.fulfill({ status: 204, body: '' });
      }
      if (url.includes('fonts.googleapis.com') || url.includes('fonts.gstatic.com') || url.includes('unpkg.com')) {
        return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
      }
      if (url.includes('api.open-meteo.com')) {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ current: { temperature_2m: 28, weather_code: 0, is_day: 1 } })
        });
      }
      if (url.includes('r2.dev/reels-manifest.json')) {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ items: [] })
        });
      }
      return route.abort();
    });

    await page.goto(BASE + 'index.html#music', { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-filter-type="music"][data-filter-val="kitchen-radio"]', { timeout: 10000 });

    // Confirm Kitchen Radio pill shows 50
    const pillText = (await page.locator('[data-filter-type="music"][data-filter-val="kitchen-radio"]').textContent()).trim();
    assert.equal(pillText, 'Kitchen Radio (50)', `Expected Kitchen Radio (50) pill, got ${pillText}`);

    // Click Kitchen Radio pill & confirm 50 unique tracks and R2 URLs
    await page.click('[data-filter-type="music"][data-filter-val="kitchen-radio"]');
    const totalCount = Number(await page.locator('.vp-table').getAttribute('data-total-count'));
    assert.equal(totalCount, 50, `Expected 50 tracks in Kitchen Radio view, got ${totalCount}`);
    const initialMounted = await page.locator('#vpTableBody .vp-tr').count();
    assert.equal(initialMounted, 40, 'Kitchen Radio should mount first 40 chunked rows');

    // Verify all 50 visibleItems have unique IDs, clean title/artist/durationLabel, and R2 audioUrl
    const audit = await page.evaluate((prefix) => {
      const vis = window.hcApp.getState().visibleItems;
      const ids = new Set();
      const issues = [];
      for (const it of vis) {
        if (ids.has(it.id)) issues.push('dup:' + it.id);
        ids.add(it.id);
        if (!it.title || !it.artist || !it.durationLabel) issues.push('meta:' + it.id);
        if (!it.url || !it.url.startsWith(prefix) || !it.url.endsWith('.mp3')) issues.push('url:' + it.id + '=' + it.url);
      }
      return { count: vis.length, unique: ids.size, issues, allMusicDupCount: (() => {
        const music = window.hcApp.getState().allItems.filter((x) => x.section === 'music');
        return music.length - new Set(music.map((x) => x.id)).size;
      })() };
    }, R2_KR_PREFIX);
    assert.equal(audit.count, 50);
    assert.equal(audit.unique, 50);
    assert.equal(audit.issues.length, 0, 'Kitchen Radio track audit issues: ' + audit.issues.join(', '));
    assert.equal(audit.allMusicDupCount, 0, 'Zero duplicate track IDs allowed across VaultPlay Music');

    // Verify scrolling loads the remaining 10 rows (40 -> 50)
    await page.locator('#vpListSentinel').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelectorAll('#vpTableBody .vp-tr').length === 50, { timeout: 5000 });

    // Click Kitchen Radio track #1 -> loads R2 audioUrl into global mini-player & updates Media Session metadata
    await page.locator('#vpTableBody .vp-tr').first().click();
    await page.waitForFunction(() => {
      const s = window.hcApp.getState();
      return s.currentTrack?.id === 'kitchen-radio-01' && Boolean(window.hcApp.audioEl.src);
    });
    const playerState = await page.evaluate(() => {
      const md = navigator.mediaSession?.metadata;
      return {
        src: window.hcApp.audioEl.src,
        miniTitle: document.getElementById('vpPlayerTitle')?.textContent?.trim(),
        miniCat: document.getElementById('vpPlayerCategory')?.textContent?.trim(),
        msTitle: md?.title || '',
        msArtist: md?.artist || '',
        msAlbum: md?.album || ''
      };
    });
    assert.equal(playerState.src, manifest.tracks[0].audioUrl, 'Global audio player src must match R2 audioUrl');
    assert.equal(playerState.miniTitle, manifest.tracks[0].title, 'Mini-player title must match Kitchen Radio track #1');
    assert.match(playerState.miniCat, /Durand Jones/i, 'Mini-player subtitle must show clean artist');
    assert.equal(playerState.msTitle, manifest.tracks[0].title, 'Media Session title must match');
    assert.equal(playerState.msArtist, manifest.tracks[0].artist, 'Media Session artist must match');
    assert.equal(playerState.msAlbum, manifest.tracks[0].album, 'Media Session album must match');

    // Test + Queue on Kitchen Radio track #2
    await page.locator('#vpTableBody .vp-tr').nth(1).locator('.vp-queue-add-btn').click();
    await page.waitForFunction(() => document.getElementById('vpQueueBadge')?.textContent === '1');
    const queued = await page.evaluate(() => JSON.parse(localStorage.getItem('hc_playback_queue') || '[]'));
    assert.equal(queued[0]?.id, 'kitchen-radio-02', '+ Queue must persist kitchen-radio-02');
    assert.equal(queued[0]?.url, manifest.tracks[1].audioUrl, '+ Queue entry must keep R2 audioUrl');

    // Test Save Offline on Kitchen Radio track #1 (writes to IndexedDB + heartclear-media-v1 Cache API)
    await page.locator('#vpTableBody .vp-tr').first().locator('.vp-save-btn').click();
    await page.waitForFunction(() => window.hcApp.getState().offlineIdbMap.has('kitchen-radio-01'), { timeout: 10000 });
    const offlineCheck = await page.evaluate(async (expectedUrl) => {
      const cache = await caches.open('heartclear-media-v1');
      const hit = await cache.match(expectedUrl);
      return { inCache: Boolean(hit), inIdb: window.hcApp.getState().offlineIdbMap.has('kitchen-radio-01') };
    }, manifest.tracks[0].audioUrl);
    assert.equal(offlineCheck.inCache, true, 'Save Offline must store Kitchen Radio MP3 in heartclear-media-v1');
    assert.equal(offlineCheck.inIdb, true, 'Save Offline must store Kitchen Radio blob in IndexedDB');

    // Also verify Kitchen Radio appears inside English playlist dropdown (All English (7) -> Kitchen Radio (50))
    await page.click('[data-filter-type="music-lang"][data-filter-val="english"]');
    await page.click('[data-filter-type="music-playlist"][data-filter-val="Kitchen Radio"]');
    assert.equal(Number(await page.locator('.vp-table').getAttribute('data-total-count')), 50, 'Kitchen Radio playlist chip must show all 50 tracks');

    assert.equal(pageErrors.length, 0, 'Unexpected pageerrors: ' + pageErrors.join('; '));
    assert.equal(local404s.length, 0, 'Unexpected local 404/HTTP errors: ' + local404s.join('; '));
    assert.equal(consoleErrors.length, 0, 'Unexpected console errors: ' + consoleErrors.join('; '));

    console.log('PASS: hc-kitchen-radio-browser.cjs (50 unique R2 tracks, 0 errors/404s, mini-player + MediaSession, + Queue, Save Offline, playlist chip)');
  } finally {
    await browser.close();
  }
})();
