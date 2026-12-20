/* VaultPlay List-First Browser Regression (Desktop 1280x800 & Mobile 390x844)
   Verifies hydration, instant offline search, filter pills, audio/video playback,
   mutual exclusion, Audio Only handoff, readers, cold-reload resume, and zero overflow. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const BASE = 'http://127.0.0.1:8765/human-practice-prototype/';
const R2_PREFIX = 'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/awakening-videos/';

(async () => {
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required']
  });

  try {
    // 1. Desktop (1280x800) end-to-end check
    {
      const context = await browser.newContext({
        viewport: { width: 1280, height: 800 },
        serviceWorkers: 'block'
      });
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      const errors = [];
      page.on('pageerror', (e) => errors.push('pageerror: ' + (e.stack || e.message)));
      page.on('console', (msg) => {
        if (msg.type() === 'error') errors.push('console.error: ' + msg.text());
      });

      // Keep test strictly offline-safe: allow local server, return empty 204 for external R2 media
      await page.route('**/*', (route) => {
        const url = route.request().url();
        if (url.startsWith('http://127.0.0.1:8765/')) return route.continue();
        return route.fulfill({ status: 204, body: '' });
      });

      await page.goto(BASE, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => {
        const el = document.querySelector('.vp-sidebar [data-count-for="all"]');
        return el && Number(el.textContent.trim()) >= 260 && document.querySelectorAll('.vp-tr').length >= 260;
      });

      // Sidebar sections, live counts, and Back to Portal link
      const counts = await page.evaluate(() => {
        const out = {};
        document.querySelectorAll('.vp-sidebar [data-count-for]').forEach((el) => {
          out[el.dataset.countFor] = Number(el.textContent.trim());
        });
        return out;
      });
      assert.ok(counts.all >= 260, 'Expected >= 260 total items, got ' + counts.all);
      assert.ok(counts.breathwork >= 15, 'Expected >= 15 breathwork items');
      assert.ok(counts.scriptures >= 3, 'Expected >= 3 scripture items');
      assert.ok(counts.audiobooks >= 130, 'Expected >= 130 audiobook items');
      assert.equal(counts.videos, 4, 'Expected 4 Awakening R2 videos');
      assert.equal(counts.read, 5, 'Expected 5 readable books/letters');
      assert.equal(counts.reels, 101, 'Expected 101 reels');

      assert.equal(
        await page.locator('.vp-sidebar .vp-portal-btn').getAttribute('href'),
        '../launcher.html',
        'Back to Portal button must link to ../launcher.html'
      );

      // Zero horizontal overflow on desktop
      const deskOverflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth
      }));
      assert.ok(
        deskOverflow.scrollWidth <= deskOverflow.clientWidth + 1,
        'Desktop horizontal overflow: ' + JSON.stringify(deskOverflow)
      );

      // Instant offline search
      await page.locator('#vpSearchInput').fill('kundalini');
      const kundaliniCount = await page.locator('.vp-tr').count();
      assert.ok(kundaliniCount >= 2, 'Search "kundalini" should match audio & video items, got ' + kundaliniCount);

      await page.locator('#vpSearchInput').fill('bible');
      assert.ok((await page.locator('.vp-tr').count()) >= 1, 'Search "bible" should match Bible shelf');

      await page.locator('#vpSearchClear').click();
      assert.ok((await page.locator('.vp-tr').count()) >= 260, 'Clearing search must restore full library');

      // Breathwork filter pills
      await page.locator('.vp-sidebar [data-nav="breathwork"]').click();
      const totalBreath = await page.locator('.vp-tr').count();
      assert.equal(totalBreath, counts.breathwork);
      await page.locator('[data-filter-type="med"][data-filter-val="quick"]').click();
      const quickCount = await page.locator('.vp-tr').count();
      assert.ok(quickCount > 0 && quickCount < totalBreath, 'Quick filter should narrow breathwork list');
      await page.locator('[data-filter-type="med"][data-filter-val="deep"]').click();
      assert.ok((await page.locator('.vp-tr').count()) >= 2, '60m+ filter should show deep sessions');
      await page.locator('[data-filter-type="med"][data-filter-val="all"]').click();

      // Scriptures filter pills
      await page.locator('.vp-sidebar [data-nav="scriptures"]').click();
      assert.equal(await page.locator('.vp-tr').count(), counts.scriptures);
      await page.locator('[data-filter-type="scripture"][data-filter-val="quran"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 1);
      await page.locator('[data-filter-type="scripture"][data-filter-val="gita"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 2);

      // Audio playback, active row highlight, transport controls, speed & volume
      await page.locator('.vp-sidebar [data-nav="breathwork"]').click();
      await page.locator('.vp-tr').first().click();
      assert.equal(await page.locator('.vp-tr').first().evaluate((el) => el.classList.contains('is-active')), true);
      const firstTitle = await page.locator('#vpPlayerTitle').innerText();
      assert.notEqual(firstTitle, 'Select an item to play');

      await page.locator('#vpBtnSpeed').click();
      assert.equal(await page.locator('#vpBtnSpeed').innerText(), '1.25x');
      await page.locator('#vpBtnSpeed').click();
      assert.equal(await page.locator('#vpBtnSpeed').innerText(), '1.5x');
      await page.locator('#vpBtnSpeed').click();
      assert.equal(await page.locator('#vpBtnSpeed').innerText(), '1.0x');

      await page.locator('#vpBtnNext').click();
      const secondTitle = await page.locator('#vpPlayerTitle').innerText();
      assert.notEqual(secondTitle, firstTitle, 'Next button must advance track');
      await page.locator('#vpBtnPrev').click();
      assert.equal(await page.locator('#vpPlayerTitle').innerText(), firstTitle, 'Prev button must return to first track');

      await page.locator('#vpVolume').evaluate((el) => {
        el.value = '0.4';
        el.dispatchEvent(new Event('input', { bubbles: true }));
      });
      const vol = await page.evaluate(() => window.hcApp.audioEl.volume);
      assert.ok(Math.abs(vol - 0.4) < 0.02, 'Volume slider must update audioEl.volume, got ' + vol);

      // Videos: R2 Video Theater, mutual exclusion, Audio Only handoff
      await page.locator('.vp-sidebar [data-nav="videos"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 4);
      await page.locator('.vp-tr').first().click();
      await page.locator('#vpVideoTheater').waitFor({ state: 'visible' });
      const videoSrc = await page.locator('#vpTheaterVideo').getAttribute('src');
      assert.equal(videoSrc, R2_PREFIX + 'kundalini-500-year-yoga-book.mp4');
      assert.equal(await page.evaluate(() => window.hcApp.audioEl.paused), true, 'Opening video must pause audio');

      await page.locator('#vpTheaterAudioBtn').click();
      assert.equal(await page.locator('#vpVideoTheater').isVisible(), false, 'Audio Only must close video theater');
      const audioSrc = await page.evaluate(() => window.hcApp.audioEl.src);
      assert.equal(audioSrc, R2_PREFIX + 'kundalini-500-year-yoga-book.mp3');

      // Cold-reload persistence (restores track paused, never autoplaying)
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForSelector('.vp-tr');
      assert.equal(await page.evaluate(() => window.hcApp.audioEl.paused), true, 'Reload must never autoplay');
      assert.match(await page.locator('#vpPlayerTitle').innerText(), /Kundalini/i);

      // Read section & verify all 5 standalone reader pages load HTTP 200 with VaultPlay #0A0C0E theme & 0 errors
      await page.locator('.vp-sidebar [data-nav="read"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 5);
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
        assert.equal(res.status(), 200, rel + ' must load with HTTP 200');
        const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
        assert.equal(bg, 'rgb(10, 12, 14)', rel + ' body background must be #0A0C0E (rgb(10, 12, 14)), got ' + bg);
      }

      assert.deepEqual(errors, [], 'Desktop must have zero console/page errors: ' + errors.join('; '));
      await context.close();
      console.log('PASS: Desktop 1280x800 VaultPlay list-first suite');
    }

    // 2. Mobile (390x844) layout, overflow & responsive controls check
    {
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        serviceWorkers: 'block'
      });
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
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
      await page.waitForSelector('.vp-tr');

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

      assert.ok(
        mobMetrics.scrollWidth <= mobMetrics.clientWidth + 1,
        'Mobile horizontal overflow: ' + JSON.stringify(mobMetrics)
      );
      assert.equal(mobMetrics.sidebarDisplay, 'none', 'Desktop sidebar must be hidden on mobile');
      assert.equal(mobMetrics.chipsVisible, true, 'Mobile section chips must be visible');
      assert.ok(
        Math.abs(mobMetrics.playerRect.bottom - mobMetrics.mobNavRect.top) <= 2,
        'Bottom player must dock flush above mobile bottom nav'
      );

      assert.deepEqual(errors, [], 'Mobile must have zero console/page errors: ' + errors.join('; '));
      await context.close();
      console.log('PASS: Mobile 390x844 VaultPlay list-first suite');
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
