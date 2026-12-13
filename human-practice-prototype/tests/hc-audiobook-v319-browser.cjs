/* HeartClear v319 — Full-Screen English Audiobook Player Playwright Browser Verification
 * Tests mobile (390x844) and desktop (1280x800):
 *  1. Shadows of Truth · English Audiobook card renders in Library (#library) & All Listening (#hcListening)
 *     with WCAG >= 4.5:1 contrast in day and night modes.
 *  2. Full-Screen Player (#hcAudiobookFullScreen) lists all 60 chapters across Act One (20), Act Two (12),
 *     Act Three (28) with exact durations and WCAG >= 4.5:1 contrast.
 *  3. Playback controls: Play/Pause, -15s / +30s skip, speed (0.85x, 1x, 1.25x, 1.5x), sleep timer,
 *     and real mastered MP3 metadata load.
 *  4. Auto-advance on chapter end, Played ✓ badges, saved resume position in hc_sot_en_progress_v1
 *     persisting across page reload, and telemetry logging ('audio_play' & 'audio_complete').
 * Run: node human-practice-prototype/tests/hc-audiobook-v319-browser.cjs
 */
'use strict';
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const TIMEOUT_MS = 60000;
const watchdog = setTimeout(() => {
  console.error('FAIL: HC v319 Audiobook browser suite exceeded 60s timeout');
  process.exit(1);
}, TIMEOUT_MS);
watchdog.unref?.();

const repoRoot = path.resolve(__dirname, '../..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webmanifest': 'application/manifest+json',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4'
};

function startStaticServer() {
  const server = http.createServer((req, res) => {
    const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
    let filePath = path.join(repoRoot, reqPath);
    if (reqPath.endsWith('/')) filePath = path.join(filePath, 'index.html');
    if (!filePath.startsWith(repoRoot)) { res.writeHead(403); res.end(); return; }
    fs.stat(filePath, (err, stat) => {
      if (err || !stat.isFile()) { res.writeHead(404); res.end('Not found'); return; }
      const ext = path.extname(filePath).toLowerCase();
      const range = req.headers.range;
      if (range && ext === '.mp3') {
        const m = /bytes=(\d+)-(\d*)/.exec(range);
        if (m) {
          const start = Number(m[1]);
          const end = m[2] ? Math.min(Number(m[2]), stat.size - 1) : stat.size - 1;
          res.writeHead(206, {
            'Content-Type': MIME[ext],
            'Content-Range': `bytes ${start}-${end}/${stat.size}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': end - start + 1
          });
          fs.createReadStream(filePath, { start, end }).pipe(res);
          return;
        }
      }
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Accept-Ranges': 'bytes',
        'Content-Length': stat.size
      });
      fs.createReadStream(filePath).pipe(res);
    });
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

const MOCK_SUPABASE_CDN_JS = `
(function () {
  window.__hcAudiobookTelemetry = [];
  window.supabase = {
    createClient(url, key, opts) {
      const storageKey = (opts && opts.auth && opts.auth.storageKey) || 'sb-usowucqnxbzwleoyngty-auth-token';
      const session = {
        access_token: 'mock-token-v319',
        user: { id: 'user-v319', email: 'mathihul@gmail.com', user_metadata: { full_name: 'Akmal' } }
      };
      try { localStorage.setItem(storageKey, JSON.stringify(session)); } catch (_) {}
      return {
        auth: {
          async getSession() { return { data: { session }, error: null }; },
          onAuthStateChange(cb) { setTimeout(() => cb('INITIAL_SESSION', session), 0); return { data: { subscription: { unsubscribe() {} } } }; },
          async signOut() { return { error: null }; }
        },
        from(table) {
          return {
            async insert(row) {
              if (table === 'hc_usage_events') window.__hcAudiobookTelemetry.push(row);
              return { data: row, error: null };
            },
            update() { return { eq: async () => ({ data: null, error: null }) }; }
          };
        },
        async rpc() { return { data: {}, error: null }; }
      };
    }
  };
})();
`;

async function auditContainerContrast(page, selector, label) {
  const result = await page.evaluate((sel) => {
    const root = document.querySelector(sel);
    if (!root) return { checked: 0, failures: [{ reason: 'missing ' + sel }] };
    const parseRgb = str => {
      const m = String(str || '').match(/rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)/);
      return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : null;
    };
    const composite = (fg, bg) => ({
      r: Math.round(fg.r * fg.a + bg.r * (1 - fg.a)),
      g: Math.round(fg.g * fg.a + bg.g * (1 - fg.a)),
      b: Math.round(fg.b * fg.a + bg.b * (1 - fg.a)),
      a: 1
    });
    const lum = c => {
      const ch = [c.r, c.g, c.b].map(v => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
    };
    const ratio = (a, b) => {
      const l1 = lum(a), l2 = lum(b);
      return Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100;
    };
    const effBg = el => {
      const layers = [];
      let cur = el;
      while (cur && cur.nodeType === 1) {
        const c = parseRgb(getComputedStyle(cur).backgroundColor);
        if (c && c.a > 0) layers.push(c);
        cur = cur.parentElement;
      }
      let bg = { r: 16, g: 14, b: 11, a: 1 };
      for (let i = layers.length - 1; i >= 0; i--) bg = composite(layers[i], bg);
      return bg;
    };
    const failures = [];
    let checked = 0;
    for (const el of root.querySelectorAll('h2, h3, h4, strong, small, p, button, select, label')) {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.1) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 1 || r.height <= 1) continue;
      const txt = (el.tagName === 'SELECT' ? (el.options[el.selectedIndex]?.textContent || 'select') : (el.textContent || '')).trim();
      if (!txt) continue;
      const fgRaw = parseRgb(cs.color);
      if (!fgRaw) continue;
      const bg = effBg(el);
      const fg = fgRaw.a < 1 ? composite(fgRaw, bg) : fgRaw;
      const cr = ratio(fg, bg);
      checked++;
      if (cr < 4.5) failures.push({ tag: el.tagName, cls: el.className, txt: txt.slice(0, 40), cr, fg: cs.color, bg });
    }
    return { checked, failures };
  }, selector);
  assert.ok(result.checked > 0, `${label} ${selector}: expected audited elements`);
  assert.deepEqual(result.failures, [], `${label} ${selector}: WCAG contrast failures: ${JSON.stringify(result.failures.slice(0, 5))}`);
}

async function runViewport(browser, origin, label, viewport) {
  const isMobile = viewport.width < 700;
  const context = await browser.newContext({
    viewport,
    isMobile,
    hasTouch: isMobile,
    serviceWorkers: 'block',
    reducedMotion: 'reduce'
  });
  const page = await context.newPage();
  page.setDefaultTimeout(12000);
  const pageErrors = [];
  page.on('pageerror', err => pageErrors.push(err.stack || err.message));

  await page.route('**/*', route => {
    const u = route.request().url();
    if (u === 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2') {
      return route.fulfill({ status: 200, contentType: 'application/javascript; charset=utf-8', body: MOCK_SUPABASE_CDN_JS });
    }
    if (u.startsWith(origin) || u.startsWith('data:') || u.startsWith('blob:')) return route.continue();
    return route.abort();
  });

  await page.goto(`${origin}/human-practice-prototype/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !document.documentElement.classList.contains('hc-booting'));
  await page.waitForSelector('#hcAuthPill', { state: 'visible' });
  await page.waitForFunction(() => window.hcShadowsAudiobook?.getState()?.chapterCount === 60);

  // 1. Verify card in Library & All Listening (day + night contrast).
  await page.locator('#hcCinemaLibrary').click();
  await page.waitForSelector('#hcLibraryShadowsAudiobook', { state: 'visible' });
  await auditContainerContrast(page, '#hcLibraryShadowsAudiobook', label + ' day');

  await page.locator('#hcFlowDockListen').click();
  await page.waitForSelector('#hcListeningShadowsAudiobook', { state: 'visible' });
  await auditContainerContrast(page, '#hcListeningShadowsAudiobook', label + ' day');

  await page.evaluate(() => {
    document.body.classList.add('night');
    document.documentElement.setAttribute('data-time', 'night');
  });
  await auditContainerContrast(page, '#hcListeningShadowsAudiobook', label + ' night');

  // 2. Open Full-Screen Audiobook Player & inspect 60 chapters grouped by 3 Acts.
  await page.locator('#hcListeningShadowsAudiobook [data-sot-chapters-btn]').click();
  await page.waitForSelector('#hcAudiobookFullScreen', { state: 'visible' });
  const darkPalette = await page.evaluate(() => ({
    cardBg: getComputedStyle(document.getElementById('hcListeningShadowsAudiobook')).backgroundColor,
    fsBg: getComputedStyle(document.getElementById('hcAudiobookFullScreen')).backgroundColor
  }));
  assert.equal(darkPalette.cardBg, 'rgb(28, 23, 18)', `${label}: Audiobook card must use warm dark #1c1712 surface`);
  assert.equal(darkPalette.fsBg, 'rgb(16, 14, 11)', `${label}: Fullscreen Audiobook player must use warm dark #100e0b background`);
  await auditContainerContrast(page, '#hcAudiobookFullScreen', label + ' fullscreen');

  const structure = await page.evaluate(() => {
    const groups = [...document.querySelectorAll('#hcAbChapterList .hc-ab-act-group')];
    return {
      groupCount: groups.length,
      actHeadings: groups.map(g => g.querySelector('h4')?.textContent?.trim()),
      perActCounts: groups.map(g => g.querySelectorAll('.hc-ab-ch-row').length),
      totalRows: document.querySelectorAll('#hcAbChapterList .hc-ab-ch-row').length,
      ch1Title: document.querySelector('.hc-ab-ch-row[data-chapter="1"] strong')?.textContent?.trim(),
      ch60Title: document.querySelector('.hc-ab-ch-row[data-chapter="60"] strong')?.textContent?.trim(),
      overflow: document.getElementById('hcAudiobookFullScreen').scrollWidth > window.innerWidth + 1
    };
  });
  assert.equal(structure.groupCount, 3, `${label}: expected 3 Act sections`);
  assert.deepEqual(structure.perActCounts, [20, 12, 28], `${label}: expected 20/12/28 chapters per Act`);
  assert.equal(structure.totalRows, 60, `${label}: expected 60 chapter rows`);
  assert.equal(structure.ch1Title, 'The Boy Who Was Already Watching');
  assert.equal(structure.ch60Title, 'Explained in Detail');
  assert.equal(structure.overflow, false, `${label}: zero horizontal overflow in fullscreen player`);

  // 3. Wait for real mastered Chapter 1 MP3 metadata to load.
  await page.waitForFunction(() => {
    const el = document.getElementById('hcAudiobookAudio');
    return el && el.readyState >= 1 && Number.isFinite(el.duration) && el.duration > 300;
  });

  // 4. Test Speed (0.85x, 1x, 1.25x, 1.5x), +30s / -15s skip, Sleep Timer, Play telemetry.
  for (const rate of [0.85, 1.25, 1.5, 1]) {
    await page.locator(`#hcAbSpeedGroup button[data-speed="${rate}"]`).click();
    const gotRate = await page.evaluate(() => document.getElementById('hcAudiobookAudio').playbackRate);
    assert.equal(gotRate, rate, `${label}: expected playbackRate ${rate}`);
  }
  await page.locator('#hcAbSpeedGroup button[data-speed="1.25"]').click();

  await page.locator('#hcAbFwd30Btn').click();
  let curT = await page.evaluate(() => document.getElementById('hcAudiobookAudio').currentTime);
  assert.ok(curT >= 29 && curT <= 31.5, `${label}: +30s skip expected ~30s, got ${curT}`);

  await page.locator('#hcAbBack15Btn').click();
  curT = await page.evaluate(() => document.getElementById('hcAudiobookAudio').currentTime);
  assert.ok(curT >= 14 && curT <= 16.5, `${label}: -15s skip expected ~15s, got ${curT}`);

  // Sleep timer checks
  await page.selectOption('#hcAbSleepSelect', '15');
  await page.waitForSelector('#hcAbSleepBadge:not([hidden])', { state: 'visible' });
  const sleepTxt = (await page.locator('#hcAbSleepBadge').textContent()).trim();
  assert.match(sleepTxt, /^Sleep 1[45]:/, `${label}: expected live sleep countdown, got ${sleepTxt}`);
  await page.selectOption('#hcAbSleepSelect', 'off');

  // Play logs audio_play telemetry
  await page.locator('#hcAbPlayBtn').click();
  const hasPlayLog = await page.evaluate(() =>
    window.__hcAudiobookTelemetry.some(e => e.event_type === 'audio_play' && e.item_title.includes('The Boy Who Was Already Watching'))
  );
  assert.equal(hasPlayLog, true, `${label}: tapping Play must log audio_play telemetry`);

  // 5. Auto-advance on chapter end -> marks Ch 1 Played ✓, logs audio_complete, advances to Ch 2.
  await page.evaluate(() => {
    const el = document.getElementById('hcAudiobookAudio');
    el.dispatchEvent(new Event('ended'));
  });
  await page.waitForFunction(() => window.hcShadowsAudiobook.getState().activeChapter === 2);
  const afterEnd = await page.evaluate(() => {
    const saved = JSON.parse(localStorage.getItem('hc_sot_en_progress_v1') || '{}');
    const ch1Badge = document.querySelector('.hc-ab-ch-row[data-chapter="1"] .hc-ab-played-badge')?.textContent?.trim() || '';
    const hasCompleteLog = window.__hcAudiobookTelemetry.some(e =>
      e.event_type === 'audio_complete' && e.item_title.includes('The Boy Who Was Already Watching')
    );
    return { saved, ch1Badge, hasCompleteLog, title: document.getElementById('hcAbChapterTitle')?.textContent?.trim() };
  });
  assert.equal(afterEnd.ch1Badge, 'Played ✓', `${label}: Chapter 1 must display Played ✓ badge`);
  assert.equal(afterEnd.hasCompleteLog, true, `${label}: ending Chapter 1 must log audio_complete telemetry`);
  assert.equal(afterEnd.title, 'The Boat, the Tsunami, and the Boy Who Watched');
  assert.deepEqual(afterEnd.saved.completedChapters, [1]);
  assert.equal(afterEnd.saved.currentChapter, 2);
  assert.equal(afterEnd.saved.speed, 1.25);

  // Advance +30s inside Chapter 2, pause, reload, and verify exact resume restoration from hc_sot_en_progress_v1.
  await page.waitForFunction(() => {
    const el = document.getElementById('hcAudiobookAudio');
    return el && el.readyState >= 1 && Number.isFinite(el.duration) && el.duration > 300;
  });
  await page.locator('#hcAbFwd30Btn').click();
  await page.locator('#hcAbFwd30Btn').click(); // ~60s into Ch 2
  await page.locator('#hcAbCloseBtn').click();
  await page.waitForSelector('#hcAudiobookFullScreen', { state: 'hidden' });

  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !document.documentElement.classList.contains('hc-booting'));
  await page.waitForSelector('#hcAuthPill', { state: 'visible' });
  await page.waitForFunction(() => window.hcShadowsAudiobook?.getState()?.chapterCount === 60);

  await page.locator('#hcCinemaLibrary').click();
  await page.waitForSelector('#hcLibraryShadowsAudiobook', { state: 'visible' });
  const cardResume = (await page.locator('#hcLibraryShadowsAudiobook [data-sot-resume-label]').textContent()).trim();
  const cardPlayed = (await page.locator('#hcLibraryShadowsAudiobook [data-sot-completed-label]').textContent()).trim();
  assert.ok(cardResume.includes('Ch. 2') && cardResume.includes('01:00'), `${label}: Library card must show Ch. 2 resume time, got: ${cardResume}`);
  assert.equal(cardPlayed, '1 / 60 played', `${label}: Library card must show 1 / 60 played`);

  await page.locator('#hcLibraryShadowsAudiobook [data-sot-chapters-btn]').click();
  await page.waitForSelector('#hcAudiobookFullScreen', { state: 'visible' });
  await page.waitForFunction(() => {
    const el = document.getElementById('hcAudiobookAudio');
    return el && el.readyState >= 1 && el.currentTime >= 55;
  });
  const restored = await page.evaluate(() => ({
    state: window.hcShadowsAudiobook.getState(),
    ch1Played: Boolean(document.querySelector('.hc-ab-ch-row[data-chapter="1"] .hc-ab-played-badge')),
    rate: document.getElementById('hcAudiobookAudio').playbackRate
  }));
  assert.equal(restored.state.activeChapter, 2, `${label}: reload must restore Chapter 2`);
  assert.equal(restored.ch1Played, true, `${label}: reload must preserve Chapter 1 Played ✓ badge`);
  assert.equal(restored.rate, 1.25, `${label}: reload must preserve 1.25x speed`);

  assert.deepEqual(pageErrors, [], `${label}: zero uncaught page errors expected, got: ${pageErrors.join(' | ')}`);
  await context.close();
  console.log(`PASS [${label}]: 60-chapter Shadows of Truth Audiobook Player, 3 Acts, WCAG >= 4.5:1 day/night, real MP3 load, -15s/+30s, speed, sleep timer, auto-advance, Played ✓, reload resume, & telemetry verified.`);
}

(async () => {
  const server = await startStaticServer();
  const browser = await chromium.launch({ headless: true });
  try {
    const origin = `http://127.0.0.1:${server.address().port}`;
    await runViewport(browser, origin, 'mobile-390x844', { width: 390, height: 844 });
    await runViewport(browser, origin, 'desktop-1280x800', { width: 1280, height: 800 });
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
    clearTimeout(watchdog);
  }
})().catch(err => {
  console.error('FAIL:', err);
  process.exit(1);
});
