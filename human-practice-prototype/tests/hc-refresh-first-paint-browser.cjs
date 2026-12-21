/* VaultPlay first-paint regression: deliberately delay hc-app.css.
   Verifies solid #0A0C0E boot screen hides .vp-shell until CSS loads,
   and that initial load and refresh never trigger duplicate navigations. */
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      serviceWorkers: 'allow',
      reducedMotion: 'reduce'
    });
    const page = await context.newPage();
    await page.addInitScript(() => {
      try {
        localStorage.setItem('hc_portal_user', JSON.stringify({ name: 'Akmal', email: 'akmal@heartclear.app' }));
      } catch (_) {}
    });
    await page.route(/cdn\.jsdelivr\.net|\.supabase\.co/, (route) => route.abort());

    const errors = [];
    let navigations = 0;
    let delayed = 0;
    page.on('framenavigated', (frame) => {
      if (frame === page.mainFrame()) navigations++;
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.route(/hc-app\.css\?v=\d+/, async (route) => {
      delayed++;
      await sleep(900);
      await route.continue();
    });

    await page.goto('http://127.0.0.1:8765/human-practice-prototype/', {
      waitUntil: 'commit',
      timeout: 30000
    });
    await page.waitForSelector('.hc-boot-screen', { state: 'visible', timeout: 15000 });

    const early = await page.evaluate(() => {
      const splash = document.querySelector('.hc-boot-screen');
      const shell = document.querySelector('.vp-shell');
      return {
        booting: document.documentElement.classList.contains('hc-booting'),
        splashDisplay: getComputedStyle(splash).display,
        shellOpacity: shell ? getComputedStyle(shell).opacity : '0',
        background: getComputedStyle(document.body).backgroundColor
      };
    });

    assert.equal(early.booting, true, 'Shell must stay hidden in hc-booting while CSS is loading');
    assert.equal(early.splashDisplay, 'flex');
    assert.equal(early.shellOpacity, '0');
    const rgb = (early.background.match(/\d+/g) || []).map(Number);
    assert.equal(rgb.length, 3, 'First-paint background must be solid dark colour');
    assert.ok(rgb.every((ch) => ch <= 20), 'First-paint colour must be obsidian #0A0C0E, got: ' + early.background);

    await page.waitForFunction(() => !document.documentElement.classList.contains('hc-booting'), { timeout: 20000 });
    await page.waitForSelector('.vp-routine-card', { timeout: 15000 });
    await page.locator('.hc-boot-screen').waitFor({ state: 'hidden', timeout: 5000 });

    assert.equal(await page.locator('.hc-boot-screen').isVisible(), false, 'Boot screen must hide after CSS loads');
    assert.equal(await page.locator('.vp-shell').evaluate((el) => getComputedStyle(el).opacity), '1');
    assert.equal(await page.locator('#vpSectionTitle').innerText(), 'Home');
    assert.ok(delayed >= 1, 'hc-app.css request was not intercepted');

    await sleep(600);
    assert.equal(navigations, 1, 'No unsolicited reload after initial app opening');

    await page.reload({ waitUntil: 'commit' });
    await page.waitForFunction(() => !document.documentElement.classList.contains('hc-booting'), { timeout: 20000 });
    await page.waitForSelector('.vp-routine-card', { timeout: 15000 });
    await sleep(600);
    assert.equal(navigations, 2, 'Refreshing once must not trigger a duplicate reload');
    assert.equal(await page.locator('.vp-shell').evaluate((el) => getComputedStyle(el).opacity), '1');
    assert.deepEqual(errors, [], 'Browser must have no first-party runtime exceptions');

    console.log('PASS: VaultPlay #0A0C0E first-paint gate, clean reveal, and zero repeat refreshes');
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
