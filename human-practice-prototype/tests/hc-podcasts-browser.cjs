/* Public RSS Podcasts Browser Regression (Desktop 1280x800)
   Verifies left sidebar Podcasts nav item + count badge, dedicated Podcasts view,
   English / Tamil language tabs, dynamic per-show filter chips, episode rows,
   and + Queue integration without touching existing progress or heartclear-media-v1. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const BASE = 'http://127.0.0.1:8765/human-practice-prototype/';

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      serviceWorkers: 'block'
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.addInitScript(() => {
      localStorage.setItem('hc_portal_user', JSON.stringify({ name: 'Test', email: 't@example.com' }));
    });
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith('http://127.0.0.1:8765/')) return route.continue();
      return route.abort();
    });

    await page.goto(BASE + 'index.html#home', { waitUntil: 'networkidle' });

    // Wait for background hydration of podcasts.json and sidebar count badge
    await page.waitForFunction(() => {
      const el = document.querySelector('.vp-sidebar [data-count-for="podcasts"]');
      return el && Number(el.textContent.trim()) >= 100;
    }, { timeout: 10000 });

    const badgeCount = Number((await page.locator('.vp-sidebar [data-count-for="podcasts"]').textContent()).trim());
    assert.ok(badgeCount >= 100, `Expected >=100 podcasts in sidebar badge, got ${badgeCount}`);
    const mobBadgeCount = Number((await page.locator('.vp-mobile-sections [data-count-for="podcasts"]').textContent()).trim());
    assert.equal(mobBadgeCount, badgeCount, 'Mobile quick-section Podcasts chip count should match sidebar count');

    // Click Podcasts in the left sidebar
    await page.click('.vp-sidebar [data-nav="podcasts"]');
    await page.waitForSelector('[data-filter-type="podcast-lang"][data-filter-val="ta"]', { timeout: 5000 });

    const heading = (await page.locator('#vpSectionTitle').textContent()).trim();
    assert.equal(heading, 'Podcasts', 'Section heading should be Podcasts');

    const allTotal = Number(await page.locator('.vp-table').getAttribute('data-total-count'));
    const allRows = await page.locator('.vp-tr').count();
    assert.equal(allTotal, badgeCount, 'All language tab should account for all podcast episodes');
    assert.equal(allRows, 40, 'All language tab should initially mount first 40 chunked rows');

    // Switch to English tab
    await page.click('[data-filter-type="podcast-lang"][data-filter-val="en"]');
    const enShowPills = await page.locator('[data-filter-type="podcast-show"]').count();
    assert.equal(enShowPills, 7, 'English tab should show All Shows + 6 English shows');
    const enTotal = Number(await page.locator('.vp-table').getAttribute('data-total-count'));
    const enRows = await page.locator('.vp-tr').count();
    assert.equal(enTotal, 60, 'English tab total should be 60 episodes');
    assert.equal(enRows, 40, 'English tab should initially mount first 40 chunked rows');

    // Switch to Tamil tab
    await page.click('[data-filter-type="podcast-lang"][data-filter-val="ta"]');
    const taShowPills = await page.locator('[data-filter-type="podcast-show"]').count();
    assert.equal(taShowPills, 6, 'Tamil tab should show All Shows + 5 curated Tamil shows');
    const taTotal = Number(await page.locator('.vp-table').getAttribute('data-total-count'));
    const taRows = await page.locator('.vp-tr').count();
    assert.equal(taTotal, 45, 'Tamil tab total should be 45 curated episodes');
    assert.equal(taRows, 40, 'Tamil tab should initially mount first 40 chunked rows');

    // Filter to a specific curated Tamil show (Idhayathin Kural)
    await page.click('[data-filter-type="podcast-show"][data-filter-val="idhayathin-kural"]');
    const ikRows = await page.locator('.vp-tr').count();
    assert.equal(ikRows, 10, 'Idhayathin Kural show filter should render 10 episodes');

    // Verify all curated podcast episodes meet the >= 3 min duration threshold
    const minPodDur = await page.evaluate(() => {
      const eps = window.hcApp.getState().podcastsData?.episodes || [];
      return eps.length ? Math.min(...eps.map((e) => Number(e.durationSec) || 0)) : 0;
    });
    assert.ok(minPodDur >= 180, `Expected all curated podcast episodes >= 180s, got min=${minPodDur}s`);

    // Add a Tamil podcast episode to the Up Next queue
    await page.locator('.vp-tr .vp-queue-add-btn').first().click();
    const queueBadge = (await page.locator('#vpQueueBadge').textContent()).trim();
    assert.equal(queueBadge, '1', 'Queue badge should increment to 1 after queuing a Tamil podcast episode');

    assert.equal(errors.length, 0, 'Unexpected page errors: ' + errors.join('; '));
    console.log(`PASS: hc-podcasts-browser.cjs (Sidebar Podcasts nav, EN=${enTotal}, TA=${taTotal}, IdhayathinKural=${ikRows}, minDur=${minPodDur}s, chunked=40, + Queue)`);
  } finally {
    await browser.close();
  }
})();
