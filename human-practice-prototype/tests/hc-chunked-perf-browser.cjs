/* Chunked Rendering, Lazy Artwork, Deferred Catalogs & Instant Search Browser Verification
   Confirms:
   1. Opening All Library, VaultPlay (and All/Tamil/English/Other), Podcasts, Scriptures, and Audiobooks
      mounts <= 50 initial rows (40) instead of 800-1,400+ while keeping full total counts accurate.
   2. Scrolling down to #vpListSentinel seamlessly appends the next 40 rows in-place (preserving existing DOM nodes).
   3. Switching tabs/language pills/playlists resets the chunk window cleanly to <= 40 rows.
   4. Debounced search uses pre-computed _searchText and filters cleanly across 1,400+ items.
   5. Track/podcast cover images use loading="lazy" and decoding="async". */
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
      localStorage.setItem('hc_portal_user', JSON.stringify({ name: 'Perf Tester', email: 'perf@heartclear.test' }));
    });
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith('http://127.0.0.1:8765/')) return route.continue();
      return route.abort();
    });

    await page.goto(BASE + 'index.html#home', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.vp-routine-card', { state: 'visible', timeout: 10000 });

    // Wait for deferred idle hydration so full 1,400+ library is indexed
    await page.waitForFunction(() => {
      const allEl = document.querySelector('.vp-sidebar [data-count-for="all"]');
      return allEl && Number(allEl.textContent.trim()) >= 1400;
    }, { timeout: 12000 });

    // Verify every indexed item has pre-computed lowercase _searchText
    const searchPrep = await page.evaluate(() => {
      const items = window.hcApp.getState().allItems;
      const missing = items.filter((it) => typeof it._searchText !== 'string' || !it._searchText.length).length;
      return { total: items.length, missing };
    });
    assert.ok(searchPrep.total >= 1400, `Expected >= 1400 indexed items, got ${searchPrep.total}`);
    assert.equal(searchPrep.missing, 0, `Expected 0 items missing _searchText, got ${searchPrep.missing}`);

    // 1. Check initial mounted row counts (<= 50, exact 40) across all heavy tabs
    const viewMetrics = {};
    for (const nav of ['all', 'music', 'podcasts', 'scriptures', 'audiobooks']) {
      const t0 = Date.now();
      await page.click(`.vp-sidebar [data-nav="${nav}"]`);
      await page.waitForSelector('.vp-table .vp-tr', { timeout: 8000 });
      const metrics = await page.evaluate(() => ({
        mounted: document.querySelectorAll('.vp-tr').length,
        total: Number(document.querySelector('.vp-table')?.dataset.totalCount || 0),
        subtitle: document.getElementById('vpSectionSubtitle')?.textContent?.trim() || '',
        hasSentinel: Boolean(document.getElementById('vpListSentinel'))
      }));
      metrics.dt = Date.now() - t0;
      viewMetrics[nav] = metrics;
      assert.ok(metrics.mounted <= 50 && metrics.mounted === 40, `[${nav}] expected 40 initial rows (<=50), got ${metrics.mounted}`);
      assert.ok(metrics.total > 50, `[${nav}] expected total > 50, got ${metrics.total}`);
      assert.equal(metrics.hasSentinel, true, `[${nav}] expected bottom IntersectionObserver sentinel`);
    }

    // 2. VaultPlay scroll-append check: verify IntersectionObserver appends +40 rows in-place (existing row node preserved)
    await page.click('.vp-sidebar [data-nav="music"]');
    await page.waitForSelector('#vpListSentinel', { timeout: 5000 });
    await page.evaluate(() => {
      window.__firstRowRef = document.querySelector('#vpTableBody .vp-tr');
    });
    const beforeScroll = await page.locator('#vpTableBody .vp-tr').count();
    assert.equal(beforeScroll, 40, 'VaultPlay must start at 40 rows');

    await page.locator('#vpListSentinel').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelectorAll('#vpTableBody .vp-tr').length >= 80, { timeout: 5000 });
    const afterScroll = await page.locator('#vpTableBody .vp-tr').count();
    assert.ok(afterScroll >= 80, `Expected >= 80 rows after scrolling sentinel into view, got ${afterScroll}`);

    const sameNode = await page.evaluate(() => window.__firstRowRef === document.querySelector('#vpTableBody .vp-tr'));
    assert.equal(sameNode, true, 'Scrolling must append rows incrementally without replacing existing DOM rows');

    // Verify all mounted cover images use loading="lazy" and decoding="async"
    const imgAudit = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('#vpTableBody img.vp-row-cover'));
      const bad = imgs.filter((img) => img.getAttribute('loading') !== 'lazy' || img.getAttribute('decoding') !== 'async').length;
      return { count: imgs.length, bad };
    });
    assert.ok(imgAudit.count >= 40, `Expected >= 40 cover images, got ${imgAudit.count}`);
    assert.equal(imgAudit.bad, 0, `All cover images must have loading="lazy" decoding="async", found ${imgAudit.bad} missing`);

    // 3. Switching language pills resets chunk window back to 40 cleanly
    await page.click('[data-filter-type="music-lang"][data-filter-val="tamil"]');
    assert.equal(await page.locator('#vpTableBody .vp-tr').count(), 40, 'Switching to Tamil tab must reset chunk window to 40');
    assert.equal(Number(await page.locator('.vp-table').getAttribute('data-total-count')), 315, 'Tamil tab must preserve full total count 315');

    // 4. Instant debounced search across 1,400+ items
    const searchInput = page.locator('#vpSearchInput');
    await searchInput.click();
    const tSearch0 = Date.now();
    await searchInput.pressSequentially('rahman', { delay: 20 });
    await page.waitForFunction(() => {
      const title = document.getElementById('vpSectionTitle')?.textContent;
      const sub = document.getElementById('vpSectionSubtitle')?.textContent || '';
      return title === 'Search Results' && sub.includes('"rahman"');
    }, { timeout: 5000 });
    const searchDt = Date.now() - tSearch0;
    const searchStats = await page.evaluate(() => ({
      mounted: document.querySelectorAll('#vpTableBody .vp-tr').length,
      total: Number(document.querySelector('.vp-table')?.dataset.totalCount || 0),
      firstTitle: document.querySelector('#vpTableBody .vp-row-title')?.textContent?.trim() || ''
    }));
    assert.ok(searchStats.total > 40, `Expected > 40 Rahman matches across library, got ${searchStats.total}`);
    assert.equal(searchStats.mounted, 40, `Search results should also chunk to 40 initial rows, got ${searchStats.mounted}`);

    // Verify narrow search filters accurately to matching chapter
    await searchInput.fill('missing subtitle');
    await page.waitForFunction(() => (document.getElementById('vpSectionSubtitle')?.textContent || '').includes('"missing subtitle"'), { timeout: 5000 });
    const narrowTitles = await page.locator('#vpTableBody .vp-row-title').allTextContents();
    assert.ok(narrowTitles.some((t) => /missing subtitle/i.test(t)), 'Debounced search must find "The Missing Subtitle"');

    assert.equal(errors.length, 0, 'Unexpected runtime pageerrors: ' + errors.join('; '));
    console.log(
      'PASS: hc-chunked-perf-browser.cjs | ' +
      Object.entries(viewMetrics).map(([k, v]) => `${k}=${v.mounted}/${v.total}(${v.dt}ms)`).join(', ') +
      ` | scroll=40->${afterScroll} (in-place) | search("rahman")=${searchStats.mounted}/${searchStats.total} (${searchDt}ms) | lazyImgs=${imgAudit.count}`
    );
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error('FAIL:', err);
  process.exit(1);
});
