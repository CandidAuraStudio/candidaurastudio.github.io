/* VaultPlay List-First Browser Regression (Desktop 1280x800 & Mobile 390x844)
   Verifies single unified login, Music immediate playback (zero second login),
   profile avatar, hydration, instant offline search, filter pills, audio/video playback,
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
    // 1. Desktop (1280x800) end-to-end check (starts logged out to verify single main login)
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

      // Keep test strictly offline-safe: allow local server, return empty 204 for external R2/CloudFront media
      await page.route('**/*', (route) => {
        const url = route.request().url();
        if (url.startsWith('http://127.0.0.1:8765/')) return route.continue();
        return route.fulfill({ status: 204, body: '' });
      });

      await page.goto(BASE, { waitUntil: 'domcontentloaded' });
      await page.locator('#vpLoginGate').waitFor({ state: 'visible' });

      // Complete the SINGLE main HeartClear login
      await page.locator('#vpLoginName').fill('Akmal Jabir');
      await page.locator('#vpLoginEmail').fill('akmal@heartclear.app');
      await page.locator('#vpLoginForm button[type="submit"]').click();
      await page.locator('#vpLoginGate').waitFor({ state: 'hidden' });

      // Profile avatar & name should reflect signed-in user
      assert.equal(await page.locator('#vpProfileAvatar').innerText(), 'AJ');
      assert.equal(await page.locator('#vpProfileName').innerText(), 'Akmal Jabir');

      await page.waitForFunction(() => {
        const el = document.querySelector('.vp-sidebar [data-count-for="all"]');
        const musEl = document.querySelector('.vp-sidebar [data-count-for="music"]');
        const scrEl = document.querySelector('.vp-sidebar [data-count-for="scriptures"]');
        const reelsEl = document.querySelector('.vp-sidebar [data-count-for="reels"]');
        return el && Number(el.textContent.trim()) >= 350 && musEl && Number(musEl.textContent.trim()) >= 20 && scrEl && Number(scrEl.textContent.trim()) === 182 && reelsEl && Number(reelsEl.textContent.trim()) === 32 && document.querySelectorAll('.vp-tr').length >= 15;
      });

      // Default landing section must be Breathwork
      assert.equal(await page.locator('#vpSectionTitle').innerText(), 'Breathwork', 'App must open on Breathwork by default');
      assert.equal(
        await page.locator('.vp-sidebar [data-nav="breathwork"]').evaluate((el) => el.classList.contains('is-active')),
        true,
        'Breathwork nav item must be active on initial load'
      );

      // Sidebar sections, live counts, and Back to Portal link
      const counts = await page.evaluate(() => {
        const out = {};
        document.querySelectorAll('.vp-sidebar [data-count-for]').forEach((el) => {
          out[el.dataset.countFor] = Number(el.textContent.trim());
        });
        return out;
      });
      assert.ok(counts.all >= 350, 'Expected >= 350 All Library items (excluding Reels), got ' + counts.all);
      assert.ok(counts.breathwork >= 15, 'Expected >= 15 breathwork items');
      assert.ok(counts.music >= 20, 'Expected >= 20 worldwide music items');
      assert.equal(counts.scriptures, 182, 'Expected 182 scripture chapters (114 Quran + 50 Bible + 18 Gita)');
      assert.ok(counts.audiobooks >= 130, 'Expected >= 130 audiobook items');
      assert.equal(counts.videos, 4, 'Expected 4 Awakening R2 videos');
      assert.equal(counts.read, 5, 'Expected 5 readable books/letters');
      assert.equal(counts.reels, 32, 'Expected 32 verified live R2 reels');
      assert.equal(
        counts.all,
        counts.breathwork + counts.music + counts.scriptures + counts.audiobooks + counts.videos + counts.read,
        'All Library count must include Music and exclude Reels'
      );

      // Music opens and plays IMMEDIATELY with ZERO second login gate
      await page.locator('.vp-sidebar [data-nav="music"]').click();
      assert.equal(await page.locator('#vpLoginGate').isVisible(), false, 'Music must never show a second login gate');
      assert.equal(await page.locator('#vpSectionTitle').innerText(), 'Music');
      assert.equal(await page.locator('.vp-tr').count(), counts.music);
      await page.locator('[data-filter-type="music"][data-filter-val="ambient"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 4, 'Ambient filter should show 4 CloudFront ambient tracks');
      await page.locator('.vp-tr').first().click();
      assert.match(await page.locator('#vpPlayerTitle').innerText(), /Soft Hum/i);
      assert.match(await page.evaluate(() => window.hcApp.audioEl.src), /^https:\/\/d2ol7oe51mr4n9\.cloudfront\.net\//);
      await page.locator('[data-filter-type="music"][data-filter-val="all"]').click();

      // Verify All Library renders all non-reel items and zero Reels
      await page.locator('.vp-sidebar [data-nav="all"]').click();
      assert.equal(await page.locator('.vp-tr').count(), counts.all, 'All Library row count must match non-reel count');
      const reelsInAllLibrary = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('.vp-td--cat')).filter((c) => c.textContent.trim() === 'Reels').length;
      });
      assert.equal(reelsInAllLibrary, 0, 'All Library must not contain Reels');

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

      // Instant offline search (including Music)
      await page.locator('#vpSearchInput').fill('kundalini');
      const kundaliniCount = await page.locator('.vp-tr').count();
      assert.ok(kundaliniCount >= 2, 'Search "kundalini" should match audio & video items, got ' + kundaliniCount);

      await page.locator('#vpSearchInput').fill('ocean waves');
      assert.ok((await page.locator('.vp-tr').count()) >= 1, 'Search "ocean waves" should match Music nature track');

      await page.locator('#vpSearchClear').click();
      assert.equal(await page.locator('.vp-tr').count(), counts.all, 'Clearing search must restore active All Library list');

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

      // Scriptures filter pills & VaultPlay inline reader (Quran 114, Bible 50, Gita 18)
      await page.locator('.vp-sidebar [data-nav="scriptures"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 182);

      // Quran (114 surahs) + offline Al-Fatihah reader
      await page.locator('[data-filter-type="scripture"][data-filter-val="quran"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 114);
      await page.locator('[data-read-scripture="quran:1"]').click();
      await page.locator('#vpScriptureReader').waitFor({ state: 'visible' });
      await page.locator('#vpReaderBody .vp-verse').first().waitFor({ state: 'visible' });
      assert.match(await page.locator('#vpReaderTitle').innerText(), /Faatiha|Fatiha/i);
      assert.equal(await page.locator('#vpReaderBody .vp-verse').count(), 7, 'Offline Al-Fatihah must show all 7 verses');

      // Bible (50 Genesis chapters) + offline EN & Tamil story reader
      await page.locator('[data-filter-type="scripture"][data-filter-val="bible"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 50);
      await page.locator('[data-read-scripture="bible:1"]').click();
      assert.match(await page.locator('#vpReaderTitle').innerText(), /Genesis 1/i);
      assert.match(await page.locator('#vpReaderBody').innerText(), /God creates light/);

      // Gita (18 chapters, NO Om Chanting/Ambient) + Key Lessons reader
      await page.locator('[data-filter-type="scripture"][data-filter-val="gita"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 18);
      const gitaHasOm = await page.evaluate(() =>
        Array.from(document.querySelectorAll('.vp-row-title')).some((el) => /Om (Chanting|Ambient)/i.test(el.textContent || ''))
      );
      assert.equal(gitaHasOm, false, 'Gita tab must not contain Om Chanting/Ambient');
      await page.locator('[data-read-scripture="gita:2"]').click();
      assert.match(await page.locator('#vpReaderTitle').innerText(), /Sankhya Yoga/i);
      await page.locator('[data-reader-mode="lessons"]').click();
      assert.ok((await page.locator('#vpReaderBody .vp-verse').count()) >= 4, 'Gita lessons must display offline Sanskrit/EN/Tamil lessons');

      // Navigating to Breathwork auto-closes scripture reader
      await page.locator('.vp-sidebar [data-nav="breathwork"]').click();
      assert.equal(await page.locator('#vpScriptureReader').isVisible(), false, 'Navigating away must close scripture reader');

      // Audio playback, active row highlight, transport controls, speed & volume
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

      // Videos: R2 Video Theater, mutual exclusion, auto-close on navigation, and Audio Only handoff
      await page.locator('.vp-sidebar [data-nav="videos"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 4);
      await page.locator('.vp-tr').first().click();
      await page.locator('#vpVideoTheater').waitFor({ state: 'visible' });
      const videoSrc = await page.locator('#vpTheaterVideo').getAttribute('src');
      assert.equal(videoSrc, R2_PREFIX + 'kundalini-500-year-yoga-book.mp4');
      assert.equal(await page.evaluate(() => window.hcApp.audioEl.paused), true, 'Opening video must pause audio');

      // Navigating to Read must immediately pause, clear src, and hide #vpVideoTheater
      await page.locator('.vp-sidebar [data-nav="read"]').click();
      assert.equal(await page.locator('#vpVideoTheater').isVisible(), false, 'Navigating to Read must auto-close video theater');
      assert.equal(await page.locator('#vpTheaterVideo').getAttribute('src'), null, 'Closing theater must clear video src');

      // Reels tab: verify live R2 reel stream loads and auto-closes when switching to Breathwork
      await page.locator('.vp-sidebar [data-nav="reels"]').click();
      assert.equal(await page.locator('.vp-tr').count(), 32);
      await page.locator('.vp-tr').first().click();
      await page.locator('#vpVideoTheater').waitFor({ state: 'visible' });
      assert.match(await page.locator('#vpTheaterVideo').getAttribute('src') || '', /r2\.dev\/reel-\d{3}\.mp4$/);
      await page.locator('.vp-sidebar [data-nav="breathwork"]').click();
      assert.equal(await page.locator('#vpVideoTheater').isVisible(), false, 'Navigating to Breathwork must auto-close reel theater');

      // Re-open Video to verify Audio Only handoff
      await page.locator('.vp-sidebar [data-nav="videos"]').click();
      await page.locator('.vp-tr').first().click();
      await page.locator('#vpVideoTheater').waitFor({ state: 'visible' });
      await page.locator('#vpTheaterAudioBtn').click();
      assert.equal(await page.locator('#vpVideoTheater').isVisible(), false, 'Audio Only must close video theater');
      const audioSrc = await page.evaluate(() => window.hcApp.audioEl.src);
      assert.equal(audioSrc, R2_PREFIX + 'kundalini-500-year-yoga-book.mp3');

      // Deep-link to #music after login must open Music directly without showing login gate again
      await page.goto(BASE + 'index.html#music', { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('.vp-tr');
      assert.equal(await page.locator('#vpLoginGate').isVisible(), false, '#music deep-link must stay signed in');
      assert.equal(await page.locator('#vpSectionTitle').innerText(), 'Music', '#music hash must open Music directly');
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
      console.log('PASS: Desktop 1280x800 VaultPlay unified HeartClear + Music suite');
    }

    // 2. Mobile (390x844) layout, overflow, Music bottom tab & responsive controls check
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
        return route.fulfill({ status: 204, body: '' });
      });

      await page.goto(BASE, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('.vp-tr');

      assert.equal(await page.locator('#vpLoginGate').isVisible(), false, 'Returning mobile user must bypass login gate');
      assert.equal(await page.locator('#vpSectionTitle').innerText(), 'Breathwork', 'Mobile must open on Breathwork by default');
      assert.equal(await page.locator('#vpMobileAvatar').isVisible(), true, 'Mobile profile avatar must be visible');

      // Tap Music bottom nav tab -> opens Music immediately
      await page.locator('.vp-mobile-nav [data-nav="music"]').click();
      assert.equal(await page.locator('#vpSectionTitle').innerText(), 'Music');
      assert.ok((await page.locator('.vp-tr').count()) >= 20, 'Mobile Music tab must list all music tracks');

      // Open a reel via mobile category chip, then tap Read chip -> theater must auto-close
      await page.locator('.vp-mobile-sections [data-nav="reels"]').click();
      await page.waitForSelector('.vp-tr');
      await page.locator('.vp-tr').first().click();
      await page.locator('#vpVideoTheater').waitFor({ state: 'visible' });
      await page.locator('.vp-mobile-sections [data-nav="read"]').click();
      assert.equal(await page.locator('#vpVideoTheater').isVisible(), false, 'Mobile chip navigation must auto-close video theater');
      await page.locator('.vp-mobile-sections [data-nav="breathwork"]').click();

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
      console.log('PASS: Mobile 390x844 VaultPlay unified HeartClear + Music suite');
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
