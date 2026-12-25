/* VaultPlay Language Tabs Browser Regression (Desktop 1280x800 & Mobile 390x844)
   Verifies All | Tamil | English | Other language tabs filter VaultPlay playlists & tracks
   accurately on both Desktop and Mobile, and keep + Queue working. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const BASE = 'http://127.0.0.1:8765/human-practice-prototype/';

async function runViewportCheck(browser, label, viewport) {
  const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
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

  await page.goto(BASE + 'index.html#music', { waitUntil: 'networkidle' });
  await page.waitForSelector('.vp-music-lang-tabs [data-filter-type="music-lang"][data-filter-val="tamil"]', { timeout: 10000 });

  // Wait for R2 music manifest hydration (26 playlists)
  await page.waitForFunction(() => {
    const sel = document.getElementById('vpMusicPlaylistSelect');
    return sel && sel.options.length > 20;
  }, { timeout: 10000 });

  const allTabText = (await page.locator('[data-filter-type="music-lang"][data-filter-val="all"]').textContent()).trim();
  const taTabText = (await page.locator('[data-filter-type="music-lang"][data-filter-val="tamil"]').textContent()).trim();
  const enTabText = (await page.locator('[data-filter-type="music-lang"][data-filter-val="english"]').textContent()).trim();
  const otherTabText = (await page.locator('[data-filter-type="music-lang"][data-filter-val="other"]').textContent()).trim();

  assert.equal(allTabText, 'All (27)', `${label}: expected All (27), got ${allTabText}`);
  assert.equal(taTabText, 'Tamil (6)', `${label}: expected Tamil (6), got ${taTabText}`);
  assert.equal(enTabText, 'English (7)', `${label}: expected English (7), got ${enTabText}`);
  assert.equal(otherTabText, 'Other (14)', `${label}: expected Other (14), got ${otherTabText}`);

  // Click Tamil tab
  await page.click('[data-filter-type="music-lang"][data-filter-val="tamil"]');
  const taOptions = await page.locator('#vpMusicPlaylistSelect option').count();
  assert.equal(taOptions, 7, `${label}: Tamil dropdown should have All + 6 playlists`);
  const taChips = await page.locator('[data-filter-type="music-playlist"]').count();
  assert.equal(taChips, 7, `${label}: Tamil chips should show All Tamil + 6 playlists`);
  const taTotal = Number(await page.locator('.vp-table').getAttribute('data-total-count'));
  const taRows = await page.locator('.vp-tr').count();
  assert.equal(taTotal, 315, `${label}: Tamil tab total should be 315 tracks`);
  assert.equal(taRows, 40, `${label}: Tamil tab should mount first 40 chunked rows`);
  assert.match((await page.locator('#vpSectionSubtitle').textContent()).trim(), /^315 songs/);

  // Click English tab
  await page.click('[data-filter-type="music-lang"][data-filter-val="english"]');
  const enOptions = await page.locator('#vpMusicPlaylistSelect option').count();
  assert.equal(enOptions, 8, `${label}: English dropdown should have All + 7 playlists (incl. Kitchen Radio)`);
  const enTotal = Number(await page.locator('.vp-table').getAttribute('data-total-count'));
  const enRows = await page.locator('.vp-tr').count();
  assert.equal(enTotal, 187, `${label}: English tab total should be 187 tracks (137 R2 + 50 Kitchen Radio)`);
  assert.equal(enRows, 40, `${label}: English tab should mount first 40 chunked rows`);
  assert.match((await page.locator('#vpSectionSubtitle').textContent()).trim(), /^187 songs/);

  // Click Other tab
  await page.click('[data-filter-type="music-lang"][data-filter-val="other"]');
  const otherOptions = await page.locator('#vpMusicPlaylistSelect option').count();
  assert.equal(otherOptions, 15, `${label}: Other dropdown should have All + 14 playlists`);
  const otherTotal = Number(await page.locator('.vp-table').getAttribute('data-total-count'));
  const otherRows = await page.locator('.vp-tr').count();
  assert.equal(otherTotal, 375, `${label}: Other tab total should be 375 tracks`);
  assert.equal(otherRows, 40, `${label}: Other tab should mount first 40 chunked rows`);
  assert.match((await page.locator('#vpSectionSubtitle').textContent()).trim(), /^375 songs/);

  // Back to Tamil -> filter to a single playlist chip -> verify + Queue works
  await page.click('[data-filter-type="music-lang"][data-filter-val="tamil"]');
  await page.click('[data-filter-type="music-playlist"][data-filter-val="Ilaiyaraaja Classics"]');
  const ilaiRows = await page.locator('.vp-tr').count();
  assert.equal(ilaiRows, 24, `${label}: Ilaiyaraaja Classics should show 24 tracks`);

  await page.locator('.vp-tr .vp-queue-add-btn').first().click();
  const badgeSelector = viewport.width <= 820 ? '#vpQueueBadgeMobile' : '#vpQueueBadge';
  const badgeText = (await page.locator(badgeSelector).textContent()).trim();
  assert.equal(badgeText, '1', `${label}: Queue badge should increment to 1`);

  assert.equal(errors.length, 0, `${label}: Unexpected page errors: ` + errors.join('; '));
  await context.close();
}

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    await runViewportCheck(browser, 'Desktop', { width: 1280, height: 800 });
    await runViewportCheck(browser, 'Mobile', { width: 390, height: 844 });
    console.log('PASS: hc-vaultplay-lang-tabs-browser.cjs (Desktop + Mobile, All/Tamil/English/Other, playlist chips, + Queue)');
  } finally {
    await browser.close();
  }
})();
