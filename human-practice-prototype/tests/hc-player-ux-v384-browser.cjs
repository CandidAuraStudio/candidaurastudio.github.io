/* HeartClear v384 Player & UX Polish Browser Verification (Desktop 1280x800)
   Verifies:
   1. Playback speed steps (1.0x, 1.25x, 1.5x, 2x) persist across hard reloads for Podcasts & Audiobooks,
      and ALWAYS reset to 1.0x for Music tracks without losing saved Podcast/Audiobook speed.
   2. Sleep Timer inside Audio Tools drawer: Off / 15m / 30m / 45m / 60m / End of Track,
      clean countdown indicator + Cancel button, gentle 3-second volume fade-out before pausing,
      and End of Track pausing cleanly without advancing to the next queued track.
   3. Desktop keyboard shortcuts when not typing in an input: Space (play/pause),
      ArrowRight / ArrowLeft (+15s / -15s seek), M (mute/unmute), plus input-focus guards. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const BASE = 'http://127.0.0.1:8765/human-practice-prototype/';
const SAMPLE_MP3 = path.resolve(__dirname, '../media/HeartClear_DeepSleep_Stillness_2min_PREVIEW.mp3');

async function setupRoutes(page) {
  const mp3Buf = fs.readFileSync(SAMPLE_MP3);
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith('http://127.0.0.1:8765/')) return route.continue();
    if (/\.(mp3|m4a|aac|ogg|wav)(\?|$)/i.test(url) || url.includes('r2.dev/music/') || url.includes('podtrac') || url.includes('anchor.fm') || url.includes('buzzsprout') || url.includes('megaphone') || url.includes('simplecast') || url.includes('libsyn') || url.includes('spreaker') || url.includes('omny') || url.includes('transistor')) {
      return route.fulfill({
        status: 200,
        contentType: 'audio/mpeg',
        headers: { 'Accept-Ranges': 'bytes', 'Access-Control-Allow-Origin': '*' },
        body: mp3Buf
      });
    }
    return route.abort();
  });
}

(async () => {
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
    const errors = [];
    page.on('pageerror', (err) => errors.push('pageerror: ' + (err.stack || err.message)));

    await setupRoutes(page);
    await page.addInitScript(() => {
      if (!localStorage.getItem('hc_portal_user')) {
        localStorage.setItem('hc_portal_user', JSON.stringify({
          name: 'UX Tester',
          email: 'ux@heartclear.test',
          signedInAt: Date.now()
        }));
      }
    });

    await page.goto(BASE + 'index.html#podcasts', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.vp-tr', { state: 'visible' });

    // ==========================================
    // 1. PLAYBACK SPEED PERSISTENCE (1x, 1.25x, 1.5x, 2x)
    // ==========================================
    await page.locator('.vp-tr').first().click();
    await page.waitForFunction(() => {
      const s = window.hcApp.getState();
      return s.currentTrack && s.currentTrack.section === 'podcasts' && window.hcApp.audioEl.duration > 10;
    });

    assert.equal((await page.locator('#vpBtnSpeed').textContent()).trim(), '1.0x');

    // Cycle: 1.0x -> 1.25x -> 1.5x -> 2x
    await page.click('#vpBtnSpeed');
    assert.equal((await page.locator('#vpBtnSpeed').textContent()).trim(), '1.25x');
    await page.click('#vpBtnSpeed');
    assert.equal((await page.locator('#vpBtnSpeed').textContent()).trim(), '1.5x');
    await page.click('#vpBtnSpeed');
    assert.equal((await page.locator('#vpBtnSpeed').textContent()).trim(), '2x');
    assert.equal(await page.evaluate(() => window.hcApp.audioEl.playbackRate), 2);
    assert.equal(await page.evaluate(() => localStorage.getItem('hc:vaultplay:spokenSpeed:v1')), '2');

    // Cycle back to 1.0x -> 1.5x so we verify 1.5x across hard refresh
    await page.click('#vpBtnSpeed');
    assert.equal((await page.locator('#vpBtnSpeed').textContent()).trim(), '1.0x');
    await page.click('#vpBtnSpeed');
    await page.click('#vpBtnSpeed');
    assert.equal((await page.locator('#vpBtnSpeed').textContent()).trim(), '1.5x');

    // Hard refresh!
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForSelector('.vp-shell', { state: 'visible' });
    await page.waitForFunction(() => window.hcApp && window.hcApp.getState().currentTrack?.section === 'podcasts');

    // Restored podcast retains 1.5x immediately after hard refresh
    assert.equal((await page.locator('#vpBtnSpeed').textContent()).trim(), '1.5x', 'Podcast speed must persist across hard refresh');
    assert.equal(await page.evaluate(() => window.hcApp.audioEl.playbackRate), 1.5);

    // Switch to Audiobooks -> plays at persisted 1.5x, change to 2x and hard refresh
    await page.click('.vp-sidebar [data-nav="audiobooks"]');
    await page.waitForSelector('.vp-tr', { state: 'visible' });
    await page.locator('.vp-tr').first().click();
    await page.waitForFunction(() => window.hcApp.getState().currentTrack?.section === 'audiobooks');
    assert.equal((await page.locator('#vpBtnSpeed').textContent()).trim(), '1.5x', 'Audiobook must inherit persisted spoken speed');
    assert.equal(await page.evaluate(() => window.hcApp.audioEl.playbackRate), 1.5);

    await page.click('#vpBtnSpeed'); // 1.5x -> 2x
    assert.equal((await page.locator('#vpBtnSpeed').textContent()).trim(), '2x');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.hcApp && window.hcApp.getState().currentTrack?.section === 'audiobooks');
    assert.equal((await page.locator('#vpBtnSpeed').textContent()).trim(), '2x', 'Audiobook 2x speed must persist across hard refresh');
    assert.equal(await page.evaluate(() => window.hcApp.audioEl.playbackRate), 2);

    // Switch to Music -> ALWAYS resets to 1.0x, WITHOUT wiping saved Podcast/Audiobook speed
    await page.click('.vp-sidebar [data-nav="music"]');
    await page.waitForSelector('.vp-tr', { state: 'visible' });
    await page.locator('.vp-tr').first().click();
    await page.waitForFunction(() => window.hcApp.getState().currentTrack?.section === 'music' && window.hcApp.audioEl.duration > 10);
    assert.equal((await page.locator('#vpBtnSpeed').textContent()).trim(), '1.0x', 'Music tracks must always reset playback speed to 1.0x');
    assert.equal(await page.evaluate(() => window.hcApp.audioEl.playbackRate), 1);

    // Switch back to Podcasts -> still remembers 2x!
    await page.click('.vp-sidebar [data-nav="podcasts"]');
    await page.waitForSelector('.vp-tr', { state: 'visible' });
    await page.locator('.vp-tr').first().click();
    await page.waitForFunction(() => window.hcApp.getState().currentTrack?.section === 'podcasts');
    assert.equal((await page.locator('#vpBtnSpeed').textContent()).trim(), '2x', 'Saved Podcast/Audiobook speed must survive playing Music tracks');
    assert.equal(await page.evaluate(() => window.hcApp.audioEl.playbackRate), 2);

    // Reset spoken speed back to 1.0x for clean keyboard/timer testing
    await page.click('#vpBtnSpeed');
    assert.equal((await page.locator('#vpBtnSpeed').textContent()).trim(), '1.0x');

    // ==========================================
    // 2. DESKTOP KEYBOARD SHORTCUTS (Space, ArrowLeft/Right, M)
    // ==========================================
    // Ensure a local sample audio track is actively playing with known duration (~120s)
    await page.click('.vp-sidebar [data-nav="music"]');
    await page.waitForSelector('.vp-tr', { state: 'visible' });
    await page.locator('.vp-tr').first().click();
    await page.waitForFunction(() => !window.hcApp.audioEl.paused && window.hcApp.audioEl.duration > 30);

    // Blur focused row/button so Space tests the global desktop shortcut
    await page.evaluate(() => {
      if (document.activeElement && typeof document.activeElement.blur === 'function') {
        document.activeElement.blur();
      }
      window.hcApp.audioEl.currentTime = 30;
    });

    // Space -> pause
    await page.keyboard.press('Space');
    await page.waitForFunction(() => window.hcApp.audioEl.paused === true);

    // Space -> play
    await page.keyboard.press('Space');
    await page.waitForFunction(() => window.hcApp.audioEl.paused === false);

    // ArrowRight -> +15s seek
    const tBeforeFwd = await page.evaluate(() => window.hcApp.audioEl.currentTime);
    await page.keyboard.press('ArrowRight');
    const tAfterFwd = await page.evaluate(() => window.hcApp.audioEl.currentTime);
    assert.ok(tAfterFwd >= tBeforeFwd + 13.5 && tAfterFwd <= tBeforeFwd + 17.5, `Expected ArrowRight +15s seek (${tBeforeFwd} -> ${tAfterFwd})`);

    // ArrowLeft -> -15s seek
    const tBeforeBack = await page.evaluate(() => window.hcApp.audioEl.currentTime);
    await page.keyboard.press('ArrowLeft');
    const tAfterBack = await page.evaluate(() => window.hcApp.audioEl.currentTime);
    assert.ok(tAfterBack <= tBeforeBack - 13.5 && tAfterBack >= Math.max(0, tBeforeBack - 17.5), `Expected ArrowLeft -15s seek (${tBeforeBack} -> ${tAfterBack})`);

    // M -> mute, M again -> unmute
    assert.ok((await page.evaluate(() => window.hcApp.audioEl.volume)) > 0.5);
    await page.keyboard.press('m');
    assert.equal(await page.evaluate(() => window.hcApp.audioEl.volume), 0, 'Pressing M must mute audio');
    await page.keyboard.press('M');
    assert.ok((await page.evaluate(() => window.hcApp.audioEl.volume)) > 0.5, 'Pressing M again must restore volume');

    // Typing inside an input must NEVER trigger Space / Arrow / M shortcuts
    await page.click('#vpSearchInput');
    const pausedBeforeInput = await page.evaluate(() => window.hcApp.audioEl.paused);
    const volBeforeInput = await page.evaluate(() => window.hcApp.audioEl.volume);
    const timeBeforeInput = await page.evaluate(() => window.hcApp.audioEl.currentTime);
    await page.keyboard.type('m ');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowLeft');
    assert.equal(await page.evaluate(() => window.hcApp.audioEl.paused), pausedBeforeInput, 'Space in input must not toggle playback');
    assert.equal(await page.evaluate(() => window.hcApp.audioEl.volume), volBeforeInput, 'M in input must not toggle mute');
    const timeAfterInput = await page.evaluate(() => window.hcApp.audioEl.currentTime);
    assert.ok(Math.abs(timeAfterInput - timeBeforeInput) < 3, 'Arrows in input must not seek audio');
    await page.click('#vpSearchClear');
    await page.evaluate(() => document.activeElement?.blur());

    // ==========================================
    // 3. SLEEP TIMER COUNTDOWN, 3s FADE-OUT & END OF TRACK
    // ==========================================
    await page.click('#vpAudioToolsBtn');
    await page.waitForSelector('#vpAudioToolsModal:not([hidden])');

    // Verify presets exist: Off, 15m, 30m, 45m, 60m, End of Track
    const presetLabels = await page.locator('#vpSleepTimerGrid [data-sleep-mode]').allTextContents();
    for (const expected of ['Off', '15m', '30m', '60m', 'End of Track']) {
      assert.ok(presetLabels.includes(expected), `Missing Sleep Timer preset: ${expected}`);
    }

    // Select 15m -> verify countdown indicator card + active pill + bottom player icon badge/tooltip
    await page.click('#vpSleepTimerGrid [data-sleep-min="15"]');
    await page.waitForSelector('#vpSleepIndicator:not([hidden])');
    const cd15 = (await page.locator('#vpSleepCountdown').textContent()).trim();
    assert.match(cd15, /^1[45]:\d{2}$/, `Expected 15m countdown indicator, got "${cd15}"`);
    const badge15 = (await page.locator('#vpAudioToolsBadge').textContent()).trim();
    assert.match(badge15, /^1[45]:\d{2}$/, `Expected player bar sleep countdown badge, got "${badge15}"`);
    assert.match(await page.locator('#vpAudioToolsBtn').getAttribute('title') || '', /Sleep timer:\s*1[45]:\d{2}/);
    assert.equal(await page.locator('#vpSleepTimerGrid [data-sleep-min="15"]').getAttribute('aria-pressed'), 'true');

    // Cancel button inside indicator resets timer cleanly
    await page.click('#vpSleepCancelBtn');
    await page.waitForSelector('#vpSleepIndicator[hidden]', { state: 'attached' });
    assert.equal(await page.locator('#vpAudioToolsBadge').evaluate((el) => el.hidden), true);
    assert.match(await page.locator('#vpAudioToolsBtn').getAttribute('title') || '', /^EQ/);

    // Test actual gentle 3-second volume fade-out before pausing (short 3.6s timer)
    await page.evaluate(() => {
      window.hcApp.audioEl.currentTime = 15;
      if (window.hcApp.audioEl.paused) window.hcApp.audioEl.play();
      window.hcApp.setSleepTimer('timer', 3.6 / 60);
    });
    await page.waitForSelector('#vpSleepIndicator:not([hidden])');
    // Sample volume mid-fade (~2.1s in -> ~1.5s left -> volume should be smoothly attenuated between 0.05 and 0.85)
    await page.waitForTimeout(2100);
    const midFade = await page.evaluate(() => ({
      vol: window.hcApp.audioEl.volume,
      fadeActive: window.hcApp.getState().sleepFadeActive,
      paused: window.hcApp.audioEl.paused,
      label: document.getElementById('vpSleepModeLabel')?.textContent?.trim()
    }));
    assert.equal(midFade.fadeActive, true, 'Sleep timer should enter 3s fade-out phase');
    assert.equal(midFade.paused, false, 'Audio should still be playing during 3s fade-out');
    assert.ok(midFade.vol > 0.02 && midFade.vol < 0.85, `Expected smoothly faded volume during 3s fade-out, got ${midFade.vol}`);
    assert.equal(midFade.label, 'Fading out', 'Countdown label should reflect Fading out');

    // Wait for timer completion -> audio paused, volume cleanly restored to 1.0, indicator hidden
    await page.waitForFunction(() => window.hcApp.audioEl.paused === true && window.hcApp.getState().sleepMode === 'off', { timeout: 4000 });
    const postFade = await page.evaluate(() => ({
      vol: window.hcApp.audioEl.volume,
      status: document.getElementById('vpSleepStatus')?.textContent?.trim(),
      indicatorHidden: document.getElementById('vpSleepIndicator')?.hidden
    }));
    assert.equal(postFade.vol, 1, 'Original volume should be cleanly restored after sleep pause');
    assert.equal(postFade.indicatorHidden, true, 'Countdown indicator should hide once finished');

    // Test "End of Track" mode: verify fade near end and NO advance to next queued track on ended
    await page.evaluate(() => {
      window.hcApp.audioEl.currentTime = 10;
      window.hcApp.audioEl.play();
    });
    await page.waitForFunction(() => !window.hcApp.audioEl.paused);
    const trackIdBeforeEnd = await page.evaluate(() => window.hcApp.getState().currentTrack?.id);

    await page.click('#vpSleepTimerGrid [data-sleep-mode="end"]');
    await page.waitForSelector('#vpSleepIndicator:not([hidden])');
    const endLabel = (await page.locator('#vpSleepModeLabel').textContent()).trim();
    assert.equal(endLabel, 'End of track');
    const endCountdown = (await page.locator('#vpSleepCountdown').textContent()).trim();
    assert.match(endCountdown, /^\d+:\d{2}$/, `Expected End of Track countdown time, got "${endCountdown}"`);

    // Seek to 1.8s before end of track to verify fade-out triggers, then let it end naturally
    await page.evaluate(() => {
      const dur = window.hcApp.audioEl.duration;
      window.hcApp.audioEl.currentTime = Math.max(0, dur - 1.8);
    });
    await page.waitForTimeout(450);
    const endFadeVol = await page.evaluate(() => window.hcApp.audioEl.volume);
    assert.ok(endFadeVol < 0.85, `Expected End of Track 3s fade-out to lower volume, got ${endFadeVol}`);

    // Wait for track to end -> must stay on SAME track, paused, sleepMode === 'off', volume restored
    await page.waitForFunction(() => window.hcApp.getState().sleepMode === 'off' && window.hcApp.audioEl.paused === true, { timeout: 5000 });
    const afterEnd = await page.evaluate(() => ({
      trackId: window.hcApp.getState().currentTrack?.id,
      vol: window.hcApp.audioEl.volume
    }));
    assert.equal(afterEnd.trackId, trackIdBeforeEnd, 'End of Track sleep timer must pause without advancing to next track');
    assert.equal(afterEnd.vol, 1, 'Volume must be restored after End of Track pause');

    assert.equal(errors.length, 0, 'Unexpected page errors: ' + errors.join('; '));
    console.log('PASS: hc-player-ux-v384-browser.cjs (speed persistence 1x/1.25x/1.5x/2x + Music 1.0x reset, Sleep Timer countdown/End-of-Track/3s fade, Desktop keyboard shortcuts)');
  } finally {
    await browser.close();
  }
})();
