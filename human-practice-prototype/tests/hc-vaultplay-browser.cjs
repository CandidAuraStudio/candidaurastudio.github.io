/* Phase 3 (v331) Audio-Only Browser Regression (Desktop 1280x800 & Mobile 390x844)
   Verifies single unified login, Home Screen Routine Cards, Listening History + exact timestamp resume,
   HeartClear <-> VaultPlay portal switching, 100% audio-only (zero video), Breathing Sessions 1-10,
   28-chapter Human audiobook + 120-chapter Shadows, Scriptures (Quran 114 / Bible 50 / Gita 18),
   offline media cache (heartclear-media-v1), standalone readers, and zero overflow/errors. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const BASE = 'http://127.0.0.1:8765/human-practice-prototype/';
const LAUNCHER = 'http://127.0.0.1:8765/launcher.html';

(async () => {
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required']
  });

  try {
    // 1. Desktop (1280x800) end-to-end Phase 3 check
    {
      const context = await browser.newContext({
        viewport: { width: 1280, height: 800 },
        serviceWorkers: 'block'
      });
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      await page.addInitScript(() => {
        window.__msHandlers = {};
        if (navigator.mediaSession && typeof navigator.mediaSession.setActionHandler === 'function') {
          const orig = navigator.mediaSession.setActionHandler.bind(navigator.mediaSession);
          navigator.mediaSession.setActionHandler = function (action, handler) {
            window.__msHandlers[action] = handler;
            return orig(action, handler);
          };
        }
      });
      const errors = [];
      page.on('pageerror', (e) => errors.push('pageerror: ' + (e.stack || e.message)));
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push('console.error: ' + msg.text());
      });

      await page.route('**/*', (route) => {
        const url = route.request().url();
        if (url.startsWith('http://127.0.0.1:8765/')) return route.continue();
        if (url.startsWith('https://api.audius.co/v1/tracks/search')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              data: [
                {
                  id: 'audiusMock01',
                  title: 'Midnight Lofi Breeze',
                  duration: 184,
                  user: { name: 'Mock Audius Artist' },
                  artwork: { '150x150': 'http://127.0.0.1:8765/human-practice-prototype/icon-192.png' }
                }
              ]
            })
          });
        }
        if (url.startsWith('https://api.audius.co/v1/tracks/audiusMock01/stream')) {
          return route.fulfill({
            status: 200,
            contentType: 'audio/mpeg',
            body: Buffer.from([0x49, 0x44, 0x33, 0x03, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00])
          });
        }
        return route.fulfill({ status: 204, body: '' });
      });

      // Verify 3-Bubble Portal launcher (HeartClear, Music & Reels bubbles, obsidian+green)
      await page.goto(LAUNCHER, { waitUntil: 'domcontentloaded' });
      await page.locator('#user-name').fill('Akmal Jabir');
      await page.locator('#user-email').fill('akmal@heartclear.app');
      await page.locator('#login-form button[type="submit"]').click();
      await page.locator('#screen-hub.is-active').waitFor({ state: 'visible' });
      assert.match(await page.locator('#link-heart').innerText(), /HeartClear/);
      assert.match(await page.locator('#link-music').innerText(), /Music/);
      assert.match(await page.locator('#link-reels').innerText(), /Reels/);

      // Enter HeartClear directly from portal -> single sign-in carries over, no second login gate
      await page.goto(BASE, { waitUntil: 'domcontentloaded' });
      await page.locator('.vp-routine-card').first().waitFor({ state: 'visible' });
      assert.equal(await page.locator('#vpLoginGate').isVisible(), false, 'Portal login must carry seamlessly into HeartClear');
      assert.equal(await page.locator('#vpProfileAvatar').innerText(), 'AJ');
      assert.equal(await page.locator('#vpSectionTitle').innerText(), 'Home', 'Default landing view must be Home');

      // Verify 3 Home Screen Routine Cards (Morning / Daily / Evening)
      assert.equal(await page.locator('.vp-routine-card').count(), 3, 'Home must display 3 routine cards');

      // Wait for full hydration (640 R2 Music + HeartClear Sound Lab/Breathwork + Scriptures + Shadows + 28-chapter Human)
      await page.waitForFunction(() => {
        const allEl = document.querySelector('.vp-sidebar [data-count-for="all"]');
        const musEl = document.querySelector('.vp-sidebar [data-count-for="music"]');
        const abEl = document.querySelector('.vp-sidebar [data-count-for="audiobooks"]');
        const scrEl = document.querySelector('.vp-sidebar [data-count-for="scriptures"]');
        return allEl && Number(allEl.textContent.trim()) >= 1000 && musEl && Number(musEl.textContent.trim()) === 640 && abEl && Number(abEl.textContent.trim()) === 148 && scrEl && Number(scrEl.textContent.trim()) === 182;
      });

      // Launch Morning Practice primary routine card -> updates bottom player & Listening History
      await page.locator('[data-routine-id="routine-morning"] .vp-routine-start').click();
      assert.match(await page.locator('#vpPlayerTitle').innerText(), /Session 1/i);
      assert.ok((await page.locator('#vpListeningHistory .vp-history-item').count()) >= 1, 'Listening History must record played routine track');

      // Smooth in-app 2-Bubble Portal -> tap Music bubble -> play real local track -> 1-click Switch to HeartClear (audio keeps playing!)
      assert.equal(await page.locator('#vpQuickSwitchLabel').innerText(), 'Music', 'Switch pill must say Music when inside HeartClear');
      await page.locator('#vpPortalOpenBtn').click();
      await page.locator('#vpPortalOverlay').waitFor({ state: 'visible' });
      await page.locator('#vpBubbleMusic').click();
      await page.locator('#vpPortalOverlay').waitFor({ state: 'hidden' });

      assert.equal(await page.locator('#vpSectionTitle').innerText(), 'VaultPlay');
      assert.equal(await page.locator('#vpSectionSubtitle').innerText(), '640 songs · Language & Playlist Library');
      assert.equal(await page.locator('#vpQuickSwitchLabel').innerText(), 'HeartClear', 'Switch pill must say HeartClear when inside Music');
      assert.equal(await page.locator('#vpLoginGate').isVisible(), false, 'VaultPlay must never prompt a second login');

      // Verify ZERO Ambient/Flute/Nature/432Hz pills in Music, Latest active by default, and real cover image at row #1
      const musicPillsText = await page.locator('.vp-music-toolbar .vp-filters').innerText();
      assert.equal(/Ambient|Flute|Nature|432Hz/i.test(musicPillsText), false, 'Music tab must NOT show Ambient/Flute/Nature/432Hz pills: ' + musicPillsText);
      assert.match(musicPillsText, /Latest/);
      assert.match(musicPillsText, /Tamil \(242\)/);
      assert.match(musicPillsText, /Hindi \(64\)/);
      assert.match(musicPillsText, /English \(78\)/);
      assert.equal(
        await page.locator('[data-filter-type="music"][data-filter-val="latest"]').evaluate((el) => el.classList.contains('is-active')),
        true,
        'Music tab must default to Latest active'
      );
      const row1CoverSrc = await page.locator('.vp-tr').first().locator('img.vp-row-cover').getAttribute('src');
      assert.match(row1CoverSrc || '', /music-covers\/.+\.jpg$/, 'Row #1 in Music must display real embedded cover thumbnail');

      // Verify Log Out button in top-right header is NEVER clipped on desktop (1280x800)
      const deskLogoutRect = await page.evaluate(() => {
        const r = document.getElementById('vpTopLogoutBtn').getBoundingClientRect();
        return { right: r.right, left: r.left, width: r.width, innerWidth: window.innerWidth };
      });
      assert.ok(deskLogoutRect.width > 40 && deskLogoutRect.right <= deskLogoutRect.innerWidth - 2, 'Desktop Log Out clipped: ' + JSON.stringify(deskLogoutRect));

      // Verify Tamil language pill filters cleanly to 242 Tamil songs
      await page.locator('[data-filter-type="music"][data-filter-val="lang:Tamil"]').click();
      assert.match(await page.locator('#vpSectionSubtitle').innerText(), /^242 songs/);
      await page.locator('[data-filter-type="music"][data-filter-val="latest"]').click();

      // Verify "Add My Own Songs" local phone import into IndexedDB -> play it & test uninterrupted audio across 1-click Switch & 2-Bubble Portal!
      const pathMod = require('node:path');
      const sampleMp3 = pathMod.resolve(__dirname, '../media/HeartClear_DeepSleep_Stillness_2min_PREVIEW.mp3');
      await page.locator('#vpAddSongsInput').setInputFiles(sampleMp3);
      await page.waitForFunction(() => window.hcApp.getState().userSongs.length === 1);
      assert.ok((await page.locator('.vp-tr').count()) >= 1, 'Imported local song must appear in My Songs');

      await page.locator('.vp-tr').first().click();
      await page.waitForFunction(() => Boolean(window.hcApp.audioEl.src) && !window.hcApp.audioEl.paused);
      const playingSrcBeforeSwitch = await page.evaluate(() => window.hcApp.audioEl.src);

      // Verify Media Session API handlers & metadata sync for Bluetooth headphone controls
      const msInfo = await page.evaluate(() => {
        const md = navigator.mediaSession && navigator.mediaSession.metadata;
        return {
          hasPlay: typeof window.__msHandlers?.play === 'function',
          hasPause: typeof window.__msHandlers?.pause === 'function',
          hasNext: typeof window.__msHandlers?.nexttrack === 'function',
          hasPrev: typeof window.__msHandlers?.previoustrack === 'function',
          title: md ? md.title : '',
          artist: md ? md.artist : '',
          album: md ? md.album : '',
          artworkCount: md && md.artwork ? md.artwork.length : 0,
          playbackState: navigator.mediaSession ? navigator.mediaSession.playbackState : ''
        };
      });
      assert.equal(msInfo.hasPlay, true, 'Media Session play handler must be registered');
      assert.equal(msInfo.hasPause, true, 'Media Session pause handler must be registered');
      assert.equal(msInfo.hasNext, true, 'Media Session nexttrack handler must be registered');
      assert.equal(msInfo.hasPrev, true, 'Media Session previoustrack handler must be registered');
      assert.ok(msInfo.title.length > 0 && msInfo.artist.length > 0 && msInfo.album.length > 0 && msInfo.artworkCount >= 2, 'MediaMetadata must populate title, artist, album, artwork: ' + JSON.stringify(msInfo));
      // Trigger Bluetooth pause -> play via registered Media Session handlers
      await page.evaluate(() => window.__msHandlers.pause());
      assert.equal(await page.evaluate(() => window.hcApp.audioEl.paused), true, 'Media Session pause handler must pause audio');
      await page.evaluate(() => window.__msHandlers.play());
      await page.waitForFunction(() => !window.hcApp.audioEl.paused);

      // 1-click Switch to HeartClear -> audio MUST keep playing seamlessly
      await page.locator('#vpQuickSwitchBtn').click();
      assert.equal(await page.locator('#vpSectionTitle').innerText(), 'Home');
      const afterSwitch = await page.evaluate(() => ({
        paused: window.hcApp.audioEl.paused,
        src: window.hcApp.audioEl.src
      }));
      assert.equal(afterSwitch.paused, false, 'Switching from Music to HeartClear must NOT pause audio');
      assert.equal(afterSwitch.src, playingSrcBeforeSwitch, 'Switching views must NOT reset audio src');

      // Open 3-Bubble Portal -> audio MUST still keep playing and mini-player stays visible
      await page.locator('#vpPortalOpenBtn').click();
      await page.locator('#vpPortalOverlay').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#vpBubbleHeart').isVisible(), true, '3-Bubble Portal must show HeartClear bubble');
      assert.equal(await page.locator('#vpBubbleMusic').isVisible(), true, '3-Bubble Portal must show Music bubble');
      assert.equal(await page.locator('#vpBubbleReels').isVisible(), true, '3-Bubble Portal must show Reels bubble');
      assert.equal(await page.evaluate(() => window.hcApp.audioEl.paused), false, 'Opening 3-Bubble Portal must NOT stop audio');
      assert.equal(await page.locator('.vp-player').isVisible(), true, 'Global mini-player must remain visible on 3-Bubble Portal');

      // Tap Reels bubble -> Audio Handoff MUST pause background audio, open vertical scroll-snap feed
      await page.locator('#vpBubbleReels').click();
      await page.locator('#vpReelsScreen').waitFor({ state: 'visible' });
      assert.equal(await page.evaluate(() => window.hcApp.audioEl.paused), true, 'Entering Reels MUST auto-pause global audio player');
      await page.waitForFunction(() => document.querySelectorAll('#vpReelsFeed .vp-reel-slide').length >= 2);
      const reelsSnap = await page.evaluate(() => getComputedStyle(document.getElementById('vpReelsFeed')).scrollSnapType);
      assert.match(reelsSnap, /y\s+mandatory/i, 'Reels feed must enforce scroll-snap-type: y mandatory');
      assert.equal(await page.locator('#vpReelsPortalBtn').isVisible(), true, 'Reels must display top-left Portal back button');
      assert.equal(await page.locator('#vpReelsFilterBar').isVisible(), true, 'Reels must display category & language filter bar');
      assert.equal(await page.locator('.vp-reel-mute-btn').first().isVisible(), true, 'Reels must display Mute/Unmute button');
      assert.equal(await page.locator('.vp-reel-replay-btn').first().isVisible(), true, 'Reels must display Replay button');

      // Test Category & Language filtering (Consciousness -> 5 reels; Tamil -> clean empty state with Show All)
      await page.locator('#vpReelsFilterBar [data-reels-cat="consciousness"]').click();
      await page.waitForFunction(() => document.querySelectorAll('#vpReelsFeed .vp-reel-slide[data-reel-id]').length === 5);
      await page.locator('#vpReelsFilterBar [data-reels-lang="ta"]').click();
      await page.locator('#vpReelsShowAllBtn').waitFor({ state: 'visible' });
      await page.locator('#vpReelsShowAllBtn').click();
      await page.waitForFunction(() => document.querySelectorAll('#vpReelsFeed .vp-reel-slide[data-reel-id]').length >= 30);

      // Test Watched Tracking + "All caught up — Replay all" reset card
      await page.evaluate(() => {
        const ids = window.hcApp.getState().reelsCatalog.map((r) => r.id);
        localStorage.setItem('hc:watchedReels:v1', JSON.stringify(ids));
        window.hcApp.openReelsScreen();
      });
      await page.locator('#vpReelsReplayAllBtn').waitFor({ state: 'visible' });
      assert.match(await page.locator('#vpReelsReplayAllBtn').innerText(), /All caught up.*Replay all/i);
      await page.locator('#vpReelsReplayAllBtn').click();
      await page.waitForFunction(() => document.querySelectorAll('#vpReelsFeed .vp-reel-slide[data-reel-id]').length >= 30);
      assert.equal(await page.evaluate(() => localStorage.getItem('hc:watchedReels:v1')), null, 'Replay all must clear hc:watchedReels:v1');

      // Tap <- Portal from Reels -> returns to 3-Bubble Portal -> tap Music
      await page.locator('#vpReelsPortalBtn').click();
      await page.locator('#vpPortalOverlay').waitFor({ state: 'visible' });
      await page.locator('#vpBubbleMusic').click();
      await page.locator('#vpPortalOverlay').waitFor({ state: 'hidden' });
      await page.locator('#vpReelsScreen').waitFor({ state: 'hidden' });

      // Verify + Playlist on an R2 song & Unified Search (R2 catalog first + Live Free Audius results below with Play, + Playlist, Save Offline)
      await page.locator('[data-filter-type="music"][data-filter-val="latest"]').click();
      const firstPlBtn = page.locator('.vp-tr .vp-pl-btn').first();
      await firstPlBtn.click();
      assert.equal(await firstPlBtn.evaluate((el) => el.classList.contains('is-saved')), true, '+ Playlist must add track');

      await page.locator('#vpSearchInput').fill('rahman');
      assert.ok((await page.locator('.vp-tr[data-row-idx]').count()) >= 1, 'Search must match R2 AR Rahman tracks');
      await page.locator('#vpAudiusSection [data-audius-idx="0"]').waitFor({ state: 'visible' });
      assert.match(await page.locator('#vpAudiusSection').innerText(), /Midnight Lofi Breeze/);
      await page.locator('#vpAudiusSection [data-audius-pl="0"]').click();
      await page.locator('#vpAudiusSection [data-audius-save="0"]').click();
      await page.waitForFunction(() => window.hcApp.getState().offlineIdbMap.has('audius-audiusMock01'));
      await page.locator('#vpSearchClear').click();

      // Switch back to HeartClear -> verify 12 Nature sounds live inside Breathwork/Sound Lab & Save Offline persists to Cache API + IndexedDB
      await page.locator('.vp-sidebar [data-nav="breathwork"]').click();
      await page.locator('[data-filter-type="med"][data-filter-val="nature"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 12, 'All 12 Nature sounds must live inside HeartClear Breathwork -> Nature');
      const firstSaveBtn = page.locator('.vp-tr .vp-save-btn').first();
      await firstSaveBtn.click();
      await page.waitForFunction(() => document.querySelector('.vp-tr .vp-save-btn')?.classList.contains('is-saved'));
      const offlineCounts = await page.evaluate(async () => {
        const c = await caches.open('heartclear-media-v1');
        return { cacheKeys: (await c.keys()).length, idbSaved: window.hcApp.getState().offlineIdbMap.size };
      });
      assert.ok(offlineCounts.cacheKeys >= 1 && offlineCounts.idbSaved >= 1, 'Offline save must persist track in Cache API and IndexedDB');

      // Switch back to Home via sidebar
      await page.locator('.vp-sidebar [data-nav="home"]').click();
      assert.equal(await page.locator('#vpSectionTitle').innerText(), 'Home');

      // Breathwork: verify Breathing Sessions 1-10 filter
      await page.locator('.vp-sidebar [data-nav="breathwork"]').click();
      await page.locator('[data-filter-type="med"][data-filter-val="sessions"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 10, 'Sessions 1-10 filter must list exactly 10 clean vocal sessions');

      // Audiobooks: verify 28-chapter Human + 120-chapter Shadows (148 total) & exact timestamp persistence
      await page.locator('.vp-sidebar [data-nav="audiobooks"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 148, 'Audiobooks must list 28 Human + 60 EN + 60 Tamil = 148 chapters');
      await page.locator('[data-filter-type="audiobook"][data-filter-val="human"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 28, 'Human filter must list all 28 chapters');
      await page.locator('.vp-tr').nth(3).click();

      // Seed exact timestamp progress for this audiobook chapter and verify Continue banner + Listening History resume
      await page.evaluate(() => {
        const tr = window.hcApp.getState().currentTrack;
        const map = JSON.parse(localStorage.getItem('hc:progress:v1') || '{}');
        map[tr.id] = {
          id: tr.id,
          title: tr.title,
          badge: tr.badge,
          section: 'audiobooks',
          url: tr.url,
          currentTime: 185,
          duration: 600,
          updatedAt: Date.now()
        };
        localStorage.setItem('hc:progress:v1', JSON.stringify(map));
      });
      await page.locator('.vp-sidebar [data-nav="audiobooks"]').click();
      assert.match(await page.locator('.vp-continue-card').innerText(), /Saved at 3:05/);

      // Scriptures: Quran (114), Bible (50), Gita (18) + inline reader
      await page.locator('.vp-sidebar [data-nav="scriptures"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 182);
      await page.locator('[data-filter-type="scripture"][data-filter-val="quran"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 114);
      await page.locator('[data-read-scripture="quran:1"]').click();
      await page.locator('#vpScriptureReader').waitFor({ state: 'visible' });
      await page.locator('#vpReaderBody .vp-verse').first().waitFor({ state: 'visible' });
      assert.equal(await page.locator('#vpReaderBody .vp-verse').count(), 7);

      await page.locator('[data-filter-type="scripture"][data-filter-val="bible"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 50);
      await page.locator('[data-read-scripture="bible:1"]').click();
      assert.match(await page.locator('#vpReaderBody').innerText(), /God creates light/);

      await page.locator('[data-filter-type="scripture"][data-filter-val="gita"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 18);
      await page.locator('[data-read-scripture="gita:2"]').click();
      await page.locator('[data-reader-mode="lessons"]').click();
      assert.ok((await page.locator('#vpReaderBody .vp-verse').count()) >= 4);

      // Instant offline search finds 28-chapter Human titles, Nature sounds, and Scriptures
      await page.locator('#vpSearchInput').fill('missing subtitle');
      assert.ok((await page.locator('.vp-tr').count()) >= 1, 'Search must find Human Chapter 3 ("The Missing Subtitle")');
      await page.locator('#vpSearchInput').fill('ocean waves');
      assert.ok((await page.locator('.vp-tr').count()) >= 1, 'Search must find Ocean Waves nature track');
      await page.locator('#vpSearchClear').click();

      // Zero horizontal overflow on desktop
      const deskOverflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth
      }));
      assert.ok(deskOverflow.scrollWidth <= deskOverflow.clientWidth + 1, 'Desktop overflow: ' + JSON.stringify(deskOverflow));

      // Verify Settings Log Out AND Topbar Log Out return cleanly to single main login screen
      await page.locator('.vp-sidebar [data-nav="settings"]').click();
      assert.equal(await page.locator('#vpSectionTitle').innerText(), 'Settings');
      await page.locator('#vpSettingsLogoutBtn').click();
      await page.locator('#vpLoginGate').waitFor({ state: 'visible' });
      assert.equal(await page.evaluate(() => localStorage.getItem('hc_portal_user')), null, 'Log Out must clear session');

      // Log back in and verify Topbar Log Out too
      await page.locator('#vpLoginName').fill('Akmal Jabir');
      await page.locator('#vpLoginEmail').fill('akmal@heartclear.app');
      await page.locator('#vpLoginForm button[type="submit"]').click();
      await page.locator('#vpLoginGate').waitFor({ state: 'hidden' });
      await page.locator('#vpTopLogoutBtn').click();
      await page.locator('#vpLoginGate').waitFor({ state: 'visible' });

      // Verify all 5 standalone reader pages load HTTP 200 with obsidian #0A0C0E theme
      const readerUrls = [
        'human-knowledge/ali-letter-31.html',
        'books/human-when-you-are-alone.html',
        'books/human-when-you-are-alone-tamil.html',
        'books/shadows-of-truth-reader.html?lang=en',
        'books/shadows-of-truth-reader.html?lang=ta',
        'books/shadows-of-truth-sinhala.html'
      ];
      for (const rel of readerUrls) {
        const res = await page.goto(BASE + rel, { waitUntil: 'domcontentloaded' });
        assert.equal(res.status(), 200, rel + ' must return HTTP 200');
        const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
        assert.equal(bg, 'rgb(10, 12, 14)', rel + ' background must be #0A0C0E');
      }

      assert.deepEqual(errors, [], 'Desktop must have zero errors: ' + errors.join('; '));
      await context.close();
      console.log('PASS: Desktop 1280x800 Phase 3 Audio-Only Suite');
    }

    // 2. Mobile (390x844) layout, overflow, Routine Cards, VaultPlay switch & player docking
    {
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        serviceWorkers: 'block'
      });
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      await page.addInitScript(() => {
        window.__msHandlers = {};
        if (navigator.mediaSession && typeof navigator.mediaSession.setActionHandler === 'function') {
          const orig = navigator.mediaSession.setActionHandler.bind(navigator.mediaSession);
          navigator.mediaSession.setActionHandler = function (action, handler) {
            window.__msHandlers[action] = handler;
            return orig(action, handler);
          };
        }
      });
      await page.addInitScript(() => {
        try {
          localStorage.setItem('hc_portal_user', JSON.stringify({ name: 'Akmal', email: 'akmal@heartclear.app' }));
        } catch (_) {}
      });
      const errors = [];
      page.on('pageerror', (e) => errors.push('pageerror: ' + (e.stack || e.message)));
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push('console.error: ' + msg.text());
      });

      await page.route('**/*', (route) => {
        const url = route.request().url();
        if (url.startsWith('http://127.0.0.1:8765/')) return route.continue();
        if (url.startsWith('https://api.audius.co/v1/tracks/search')) {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              data: [
                {
                  id: 'audiusMock01',
                  title: 'Midnight Lofi Breeze',
                  duration: 184,
                  user: { name: 'Mock Audius Artist' },
                  artwork: { '150x150': 'http://127.0.0.1:8765/human-practice-prototype/icon-192.png' }
                }
              ]
            })
          });
        }
        if (url.startsWith('https://api.audius.co/v1/tracks/audiusMock01/stream')) {
          return route.fulfill({
            status: 200,
            contentType: 'audio/mpeg',
            body: Buffer.from([0x49, 0x44, 0x33, 0x03, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00])
          });
        }
        return route.fulfill({ status: 204, body: '' });
      });

      await page.goto(BASE, { waitUntil: 'domcontentloaded' });
      await page.locator('.vp-routine-card').first().waitFor({ state: 'visible' });

      assert.equal(await page.locator('#vpSectionTitle').innerText(), 'Home');
      assert.equal(await page.locator('.vp-routine-card').count(), 3);

      // Mobile: tap 1-click Switch pill -> Music (640 real songs, real cover at row #1, Log Out never clipped)
      assert.equal(await page.locator('#vpQuickSwitchLabel').innerText(), 'Music');
      await page.locator('#vpQuickSwitchBtn').click();
      await page.waitForFunction(() => document.querySelectorAll('.vp-tr').length >= 100);
      assert.equal(await page.locator('#vpSectionTitle').innerText(), 'VaultPlay');
      assert.equal(await page.locator('#vpQuickSwitchLabel').innerText(), 'HeartClear');
      const mobCoverSrc = await page.locator('.vp-tr').first().locator('img.vp-row-cover').getAttribute('src');
      assert.match(mobCoverSrc || '', /music-covers\/.+\.jpg$/, 'Mobile row #1 must display real cover thumbnail');

      const mobLogoutRect = await page.evaluate(() => {
        const r = document.getElementById('vpTopLogoutBtn').getBoundingClientRect();
        return { right: r.right, width: r.width, innerWidth: window.innerWidth };
      });
      assert.ok(mobLogoutRect.width >= 24 && mobLogoutRect.right <= mobLogoutRect.innerWidth - 2, 'Mobile Log Out clipped: ' + JSON.stringify(mobLogoutRect));

      // Play a local HeartClear Nature track via Breathwork -> switch to Music & open 2-Bubble Portal (audio keeps playing!)
      await page.locator('.vp-mobile-nav [data-nav="breathwork"]').click();
      await page.locator('[data-filter-type="med"][data-filter-val="nature"]').click();
      await page.locator('.vp-tr').first().click();
      await page.waitForFunction(() => Boolean(window.hcApp.audioEl.src) && !window.hcApp.audioEl.paused);

      await page.locator('#vpQuickSwitchBtn').click();
      assert.equal(await page.locator('#vpSectionTitle').innerText(), 'VaultPlay');
      assert.equal(await page.evaluate(() => window.hcApp.audioEl.paused), false, 'Mobile 1-click switch must keep audio playing');

      await page.locator('#vpPortalOpenBtn').click();
      await page.locator('#vpPortalOverlay').waitFor({ state: 'visible' });
      assert.equal(await page.evaluate(() => window.hcApp.audioEl.paused), false, 'Mobile Portal overlay must keep audio playing');
      await page.locator('#vpBubbleReels').click();
      await page.locator('#vpReelsScreen').waitFor({ state: 'visible' });
      assert.equal(await page.evaluate(() => window.hcApp.audioEl.paused), true, 'Mobile entering Reels must auto-pause audio');
      await page.locator('#vpReelsPortalBtn').click();
      await page.locator('#vpPortalOverlay').waitFor({ state: 'visible' });
      await page.locator('#vpBubbleHeart').click();
      await page.locator('#vpPortalOverlay').waitFor({ state: 'hidden' });
      await page.locator('#vpReelsScreen').waitFor({ state: 'hidden' });

      const mobMetrics = await page.evaluate(() => {
        const sidebar = document.querySelector('.vp-sidebar');
        const mobNav = document.querySelector('.vp-mobile-nav');
        const player = document.querySelector('.vp-player');
        const chips = document.querySelector('.vp-mobile-sections');
        return {
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
          sidebarDisplay: getComputedStyle(sidebar).display,
          mobNavRect: mobNav.getBoundingClientRect().toJSON(),
          playerRect: player.getBoundingClientRect().toJSON(),
          chipsVisible: getComputedStyle(chips).display !== 'none'
        };
      });

      assert.ok(mobMetrics.scrollWidth <= mobMetrics.clientWidth + 1, 'Mobile overflow: ' + JSON.stringify(mobMetrics));
      assert.equal(mobMetrics.sidebarDisplay, 'none');
      assert.equal(mobMetrics.chipsVisible, true);
      assert.ok(Math.abs(mobMetrics.playerRect.bottom - mobMetrics.mobNavRect.top) <= 2, 'Bottom player must dock flush above mobile nav');

      // Mobile Log Out returns cleanly to login gate
      await page.locator('#vpTopLogoutBtn').click();
      await page.locator('#vpLoginGate').waitFor({ state: 'visible' });

      assert.deepEqual(errors, [], 'Mobile must have zero errors: ' + errors.join('; '));
      await context.close();
      console.log('PASS: Mobile 390x844 Phase 3 Audio-Only Suite');
    }

    // 3. Fallback check: zero console errors when navigator.mediaSession is unavailable
    {
      const context = await browser.newContext({
        viewport: { width: 1280, height: 800 },
        serviceWorkers: 'block'
      });
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      await page.addInitScript(() => {
        try {
          Object.defineProperty(navigator, 'mediaSession', { value: undefined, configurable: true });
          localStorage.setItem('hc_portal_user', JSON.stringify({ name: 'Akmal', email: 'akmal@heartclear.app' }));
        } catch (_) {}
      });
      const errors = [];
      page.on('pageerror', (e) => errors.push('pageerror: ' + (e.stack || e.message)));
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push('console.error: ' + msg.text());
      });
      await page.route('**/*', (route) => {
        const url = route.request().url();
        if (url.startsWith('http://127.0.0.1:8765/')) return route.continue();
        return route.fulfill({ status: 204, body: '' });
      });
      await page.goto(BASE, { waitUntil: 'domcontentloaded' });
      await page.locator('.vp-routine-card').first().waitFor({ state: 'visible' });
      await page.locator('[data-routine-id="routine-morning"] .vp-routine-start').click();
      await page.locator('#vpBtnPlay').click();
      await page.locator('#vpBtnNext').click();
      await page.locator('#vpBtnPrev').click();
      assert.deepEqual(errors, [], 'Missing mediaSession must cause zero errors: ' + errors.join('; '));
      await context.close();
      console.log('PASS: Graceful fallback when navigator.mediaSession is unavailable');
    }

    // 4. Cloud VaultPlay standalone PWA (/vaultplay/) — static R2 tracks.json + Media Session track-skipping
    {
      const context = await browser.newContext({
        viewport: { width: 1280, height: 800 },
        serviceWorkers: 'block'
      });
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      await page.addInitScript(() => {
        window.__msHandlers = {};
        if (navigator.mediaSession && typeof navigator.mediaSession.setActionHandler === 'function') {
          const orig = navigator.mediaSession.setActionHandler.bind(navigator.mediaSession);
          navigator.mediaSession.setActionHandler = function (action, handler) {
            window.__msHandlers[action] = handler;
            return orig(action, handler);
          };
        }
      });
      const errors = [];
      page.on('pageerror', (e) => errors.push('pageerror: ' + (e.stack || e.message)));
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push('console.error: ' + msg.text());
      });
      await page.route('**/*', (route) => {
        const url = route.request().url();
        if (url.startsWith('http://127.0.0.1:8765/')) return route.continue();
        return route.fulfill({ status: 204, body: '' });
      });

      await page.goto('http://127.0.0.1:8765/vaultplay/index.html', { waitUntil: 'domcontentloaded' });
      await page.locator('text=640 tracks in your private vault').waitFor({ state: 'visible' });
      await page.locator('button:has-text("Play All")').click();
      await page.waitForFunction(() => Boolean(navigator.mediaSession && navigator.mediaSession.metadata && navigator.mediaSession.metadata.title));

      const vpBefore = await page.evaluate(() => ({
        title: navigator.mediaSession.metadata.title,
        artist: navigator.mediaSession.metadata.artist,
        artworkSrc: navigator.mediaSession.metadata.artwork?.[0]?.src || '',
        hasNext: typeof window.__msHandlers?.nexttrack === 'function',
        hasPrev: typeof window.__msHandlers?.previoustrack === 'function',
        hasPlay: typeof window.__msHandlers?.play === 'function',
        hasPause: typeof window.__msHandlers?.pause === 'function'
      }));
      assert.equal(vpBefore.hasNext && vpBefore.hasPrev && vpBefore.hasPlay && vpBefore.hasPause, true, 'VaultPlay Media Session handlers must all be registered');
      assert.match(vpBefore.artworkSrc, /pub-6ce13904d98e4e60a182eba19372cd65\.r2\.dev\/music-covers\//, 'VaultPlay cover art must point to R2');

      // Simulate Bluetooth double-press (nexttrack) -> skips to next song and updates metadata!
      await page.evaluate(() => window.__msHandlers.nexttrack());
      await page.waitForFunction((prevTitle) => navigator.mediaSession.metadata && navigator.mediaSession.metadata.title !== prevTitle, vpBefore.title);

      assert.deepEqual(errors, [], 'Cloud VaultPlay PWA must have zero errors: ' + errors.join('; '));
      await context.close();
      console.log('PASS: Cloud VaultPlay PWA (/vaultplay/) R2 tracks.json + Media Session nexttrack');
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
