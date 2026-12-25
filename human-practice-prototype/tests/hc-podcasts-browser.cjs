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
      const el = document.querySelector('[data-count-for="podcasts"]');
      return el && Number(el.textContent.trim()) >= 100;
    }, { timeout: 10000 });

    const badgeCount = Number((await page.locator('[data-count-for="podcasts"]').textContent()).trim());
    assert.ok(badgeCount >= 100, `Expected >=100 podcasts in sidebar badge, got ${badgeCount}`);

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
    assert.equal(taShowPills, 6, 'Tamil tab should show All Shows + 5 Tamil shows');
    const taTotal = Number(await page.locator('.vp-table').getAttribute('data-total-count'));
    const taRows = await page.locator('.vp-tr').count();
    assert.equal(taTotal, 50, 'Tamil tab total should be 50 episodes');
    assert.equal(taRows, 40, 'Tamil tab should initially mount first 40 chunked rows');

    // Filter to a specific Tamil show
    await page.click('[data-filter-type="podcast-show"][data-filter-val="sbs-tamil"]');
    const sbsRows = await page.locator('.vp-tr').count();
    assert.equal(sbsRows, 10, 'SBS Tamil show filter should render 10 episodes');

    // Add a Tamil podcast episode to the Up Next queue
    await page.locator('.vp-tr .vp-queue-add-btn').first().click();
    const queueBadge = (await page.locator('#vpQueueBadge').textContent()).trim();
    assert.equal(queueBadge, '1', 'Queue badge should increment to 1 after queuing a Tamil podcast episode');

    assert.equal(errors.length, 0, 'Unexpected page errors: ' + errors.join('; '));
    console.log(`PASS: hc-podcasts-browser.cjs (Sidebar Podcasts nav, EN=${enTotal}, TA=${taTotal}, chunked=40, dynamic show chips, + Queue)`);
  } finally {
    await browser.close();
  }
})();
