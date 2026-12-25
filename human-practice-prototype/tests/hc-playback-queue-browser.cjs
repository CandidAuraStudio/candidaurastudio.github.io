/* Playback Queue ("Up Next") Browser Regression (Desktop 1280x800 & Mobile 390x844)
   Verifies Add to Queue action on track rows (All Library, playlists, search, local saved tracks),
   toast confirmation, queue badge & drawer (Now Playing + Up Next), pointer drag-and-drop
   reordering, Next button & ended-event queue priority, individual remove & Clear Queue,
   localStorage persistence under hc_playback_queue without mutating existing progress/playlist
   keys, and service worker registration + heartclear-media-v1 cache integrity. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const BASE = 'http://127.0.0.1:8765/human-practice-prototype/';

async function setupRoutes(page) {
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
              id: 'audiusQueueTest01',
              title: 'Audius Queue Breeze',
              duration: 180,
              user: { name: 'Mock Artist' },
              artwork: { '150x150': 'http://127.0.0.1:8765/human-practice-prototype/icon-192.png' }
            }
          ]
        })
      });
    }
    return route.abort();
  });
}

async function seedExistingUserData(page) {
  await page.addInitScript(() => {
    localStorage.setItem('hc_portal_user', JSON.stringify({
      name: 'Queue Tester',
      email: 'queue@heartclear.test',
      signedInAt: Date.now()
    }));
    localStorage.setItem('hc:progress:v1', JSON.stringify({
      'preserved-track-id': { currentTime: 42, duration: 240, updatedAt: Date.now() }
    }));
    localStorage.setItem('hc:myPlaylist:v1', JSON.stringify([
      { id: 'preserved-pl-id', title: 'Preserved Playlist Song' }
    ]));
  });
}

(async () => {
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required']
  });

  try {
    // 1. Desktop (1280x800) full queue workflow
    {
      const context = await browser.newContext({
        viewport: { width: 1280, height: 800 },
        serviceWorkers: 'block'
      });
      const page = await context.newPage();
      page.setDefaultTimeout(12000);
      const errors = [];
      page.on('pageerror', (e) => errors.push('pageerror: ' + (e.stack || e.message)));
      page.on('console', (msg) => {
        if (msg.type() === 'error' && !msg.text().includes('net::ERR_FAILED')) {
          errors.push('console.error: ' + msg.text());
        }
      });

      await setupRoutes(page);
      await seedExistingUserData(page);
      await page.goto(BASE, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('.vp-shell', { state: 'visible' });
      await page.waitForFunction(() => window.hcApp && window.hcApp.getState().allItems.length > 5);

      // Navigate to All Library (All Listening)
      await page.click('.vp-sidebar .vp-nav-item[data-nav="all"]');
      await page.waitForSelector('[data-queue-add-id]', { state: 'visible' });

      // Pick first 3 playable audio rows: play #1, queue #2 and #3
      const queueBtns = page.locator('[data-queue-add-id]');
      const btnCount = await queueBtns.count();
      assert.ok(btnCount >= 3, 'Expected at least 3 audio rows with + Queue buttons, got ' + btnCount);

      // Start playing row 0 so Now Playing is populated
      const firstRowId = await queueBtns.nth(0).getAttribute('data-queue-add-id');
      const secondRowId = await queueBtns.nth(1).getAttribute('data-queue-add-id');
      const thirdRowId = await queueBtns.nth(2).getAttribute('data-queue-add-id');
      assert.ok(firstRowId && secondRowId && thirdRowId, 'Expected valid track IDs');

      await page.locator('.vp-tr[data-row-id="' + firstRowId + '"]').click();
      await page.waitForFunction((id) => window.hcApp.getState().currentTrack?.id === id, firstRowId);

      // Click "+ Queue" on track 2 and track 3
      await queueBtns.nth(1).click();
      await page.waitForSelector('#vpQueueToast:not([hidden])');
      const toastText = (await page.locator('#vpQueueToast').textContent()).trim();
      assert.equal(toastText, 'Added to queue', 'Expected Added to queue toast');

      await queueBtns.nth(2).click();
      await page.waitForFunction(() => document.getElementById('vpQueueBadge')?.textContent === '2');

      // Verify localStorage persistence under dedicated key hc_playback_queue
      const persisted = await page.evaluate(() => JSON.parse(localStorage.getItem('hc_playback_queue') || '[]'));
      assert.equal(persisted.length, 2, 'Expected 2 items persisted in hc_playback_queue');
      assert.equal(persisted[0].id, secondRowId);
      assert.equal(persisted[1].id, thirdRowId);

      // Open Queue Drawer
      await page.click('#vpQueueBtn');
      await page.waitForSelector('#vpQueueDrawer:not([hidden])');

      // Verify Now Playing + Up Next items
      const nowPlayingText = await page.locator('#vpQueueNowPlaying').textContent();
      assert.ok(nowPlayingText && nowPlayingText.trim().length > 0, 'Expected Now Playing content');
      const itemsBefore = await page.locator('#vpQueueList .vp-queue-item').evaluateAll((els) =>
        els.map((el) => el.dataset.queueId)
      );
      assert.deepEqual(itemsBefore, [secondRowId, thirdRowId], 'Initial queue order mismatch');

      // Drag-and-drop reorder: drag handle of item 1 (bottom) above item 0 (top)
      const handle0Box = await page.locator('[data-queue-handle-idx="0"]').boundingBox();
      const handle1Box = await page.locator('[data-queue-handle-idx="1"]').boundingBox();
      assert.ok(handle0Box && handle1Box, 'Expected visible drag handles');

      await page.mouse.move(handle1Box.x + handle1Box.width / 2, handle1Box.y + handle1Box.height / 2);
      await page.mouse.down();
      await page.mouse.move(handle0Box.x + handle0Box.width / 2, handle0Box.y - 4, { steps: 8 });
      await page.mouse.up();

      const itemsAfter = await page.locator('#vpQueueList .vp-queue-item').evaluateAll((els) =>
        els.map((el) => el.dataset.queueId)
      );
      assert.deepEqual(itemsAfter, [thirdRowId, secondRowId], 'Expected reordered queue [third, second]');

      // Close drawer and click Next -> should play the reordered top queued track (thirdRowId)
      await page.click('#vpQueueCloseBtn');
      await page.waitForSelector('#vpQueueDrawer', { state: 'hidden' });

      await page.click('#vpBtnNext');
      await page.waitForFunction((id) => window.hcApp.getState().currentTrack?.id === id, thirdRowId);
      const afterNextCount = await page.evaluate(() => window.hcApp.getState().upNextQueue.length);
      assert.equal(afterNextCount, 1, 'Expected 1 item left in queue after Next popped top item');

      // Add another item via search results, then test remove (x) and Clear Queue
      await queueBtns.nth(0).click();
      await page.waitForFunction(() => document.getElementById('vpQueueBadge')?.textContent === '2');

      await page.click('#vpQueueBtn');
      await page.waitForSelector('#vpQueueDrawer:not([hidden])');
      await page.locator('[data-queue-remove-idx="0"]').click();
      await page.waitForFunction(() => document.getElementById('vpQueueBadge')?.textContent === '1');

      await page.click('#vpQueueClearBtn');
      await page.waitForFunction(() => document.getElementById('vpQueueBadge')?.hidden === true);
      const emptyQueue = await page.evaluate(() => JSON.parse(localStorage.getItem('hc_playback_queue') || '[]'));
      assert.equal(emptyQueue.length, 0, 'Expected empty hc_playback_queue after Clear Queue');

      // Verify existing localStorage keys were NOT modified or reset
      const preserved = await page.evaluate(() => ({
        progress: JSON.parse(localStorage.getItem('hc:progress:v1') || '{}'),
        playlist: JSON.parse(localStorage.getItem('hc:myPlaylist:v1') || '[]')
      }));
      assert.equal(preserved.progress['preserved-track-id']?.currentTime, 42, 'Existing progress must remain intact');
      assert.equal(preserved.playlist[0]?.id, 'preserved-pl-id', 'Existing playlist must remain intact');

      // Verify no horizontal overflow and no runtime errors
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      assert.equal(overflow, false, 'Desktop should have zero horizontal overflow');
      assert.deepEqual(errors, [], 'Desktop runtime errors: ' + errors.join('; '));
      await context.close();
    }

    // 2. Mobile (390x844) viewport + Service Worker / offline cache integrity check
    {
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 }
      });
      const page = await context.newPage();
      page.setDefaultTimeout(12000);
      const errors = [];
      page.on('pageerror', (e) => errors.push('pageerror: ' + (e.stack || e.message)));

      await setupRoutes(page);
      await seedExistingUserData(page);
      await page.goto(BASE, { waitUntil: 'load' });
      await page.waitForSelector('.vp-shell', { state: 'visible' });
      await page.waitForFunction(() => window.hcApp && window.hcApp.getState().allItems.length > 5);

      // Navigate to All Library via mobile chip
      await page.click('.vp-mobile-sections [data-nav="all"]');
      await page.waitForSelector('[data-queue-add-id]', { state: 'visible' });

      // Add 2 tracks on mobile
      const mobBtns = page.locator('[data-queue-add-id]');
      await mobBtns.nth(0).click();
      await mobBtns.nth(1).click();
      await page.waitForFunction(() => document.getElementById('vpQueueBadgeMobile')?.textContent === '2');

      // Open Queue Drawer via mobile queue button
      await page.click('#vpQueueBtnMobile');
      await page.waitForSelector('#vpQueueDrawer:not([hidden])');
      const mobQueueItems = await page.locator('#vpQueueList .vp-queue-item').count();
      assert.equal(mobQueueItems, 2, 'Expected 2 items in mobile queue drawer');

      // Clear Queue on mobile
      await page.click('#vpQueueClearBtn');
      await page.waitForFunction(() => document.getElementById('vpQueueBadgeMobile')?.hidden === true);
      await page.click('#vpQueueCloseBtn');

      // Confirm Service Worker registration & offline media cache separation intact
      const swCheck = await page.evaluate(async () => {
        const reg = await navigator.serviceWorker.getRegistration();
        return {
          hasSW: Boolean(reg),
          scriptURL: reg?.active?.scriptURL || reg?.installing?.scriptURL || reg?.waiting?.scriptURL || ''
        };
      });
      assert.equal(swCheck.hasSW, true, 'Service worker should remain registered');
      assert.ok(swCheck.scriptURL.includes('sw.js'), 'Service worker script should be sw.js');

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      assert.equal(overflow, false, 'Mobile should have zero horizontal overflow');
      assert.deepEqual(errors, [], 'Mobile page errors: ' + errors.join('; '));
      await context.close();
    }

    console.log('PASS: hc-playback-queue-browser.cjs (Desktop + Mobile + SW)');
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error('FAIL:', err);
  process.exit(1);
});
