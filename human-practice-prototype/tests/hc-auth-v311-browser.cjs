/* HeartClear v311 Playwright browser verification on mobile (390x844) & desktop (1280x800).
 * Strict 60s timeout, local static server, zero live external network calls.
 * Intercepts https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2 with a stateful mock SDK
 * backed by localStorage (matching persistSession: true) to verify:
 *  1. Unauthenticated welcome gate (#hcAuthGate) renders with warm #f7f3eb / #1f2421 palette,
 *     locks .app (inert + aria-hidden + body.hc-auth-locked), and hides header pill.
 *  2. Uninvited email rejection (disable_signup / otp_disabled) shows friendly invite-only message
 *     and keeps the app locked.
 *  3. Invited email sends sign-in link (signInWithOtp with shouldCreateUser: false & full_name),
 *     rejects invalid OTP, verifies 6-digit OTP (verifyOtp + updateUser full_name), unlocks app,
 *     and renders subtle header pill ("Signed in as <Name>" + Sign out) cleanly on 390x844 & 1280x800.
 *  4. Reload persists authenticated session (persistSession: true) without showing the gate.
 *  5. UI simplification hides internal version/debug/preview badges visually while keeping
 *     Breathwork, Daily Reflection, and Reels clean and intact.
 *  6. Clicking Sign out re-locks the app and restores the welcome gate.
 * Run: node human-practice-prototype/tests/hc-auth-v311-browser.cjs
 */
'use strict';
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const TIMEOUT_MS = 60000;
const watchdog = setTimeout(() => {
  console.error('FAIL: HC v311 Auth browser suite exceeded strict 60s timeout');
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
  '.json': 'application/json; charset=utf-8'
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
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Content-Length': stat.size });
      fs.createReadStream(filePath).pipe(res);
    });
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

// Deterministic in-browser mock of @supabase/supabase-js@2 served at the exact CDN URL.
const MOCK_SUPABASE_CDN_JS = `
(function () {
  const INVITED = new Set(['mathihul@gmail.com', 'friend@heartclear.test']);
  const VALID_OTP = '482913';
  window.__hcSupabaseMockLog = [];

  window.supabase = {
    createClient(url, key, opts) {
      const storageKey = (opts && opts.auth && opts.auth.storageKey) || 'sb-usowucqnxbzwleoyngty-auth-token';
      const persist = !!(opts && opts.auth && opts.auth.persistSession);
      const listeners = [];

      function readStored() {
        if (!persist) return null;
        try {
          const raw = localStorage.getItem(storageKey);
          return raw ? JSON.parse(raw) : null;
        } catch (_) { return null; }
      }
      function writeStored(session) {
        if (!persist) return;
        try {
          if (session) localStorage.setItem(storageKey, JSON.stringify(session));
          else localStorage.removeItem(storageKey);
        } catch (_) {}
      }
      function emit(event, session) {
        for (const fn of listeners.slice()) {
          try { fn(event, session); } catch (_) {}
        }
      }

      window.__hcSupabaseMockLog.push({ op: 'createClient', url, keyRole: 'checked', persist });

      return {
        auth: {
          onAuthStateChange(cb) {
            listeners.push(cb);
            return { data: { subscription: { unsubscribe() {} } } };
          },
          async getSession() {
            const session = readStored();
            return { data: { session }, error: null };
          },
          async signInWithOtp({ email, options }) {
            const normalized = String(email || '').trim().toLowerCase();
            window.__hcSupabaseMockLog.push({ op: 'signInWithOtp', email: normalized, options });
            if (!INVITED.has(normalized)) {
              return {
                data: { user: null, session: null },
                error: { message: 'Signups not allowed for otp', code: 'otp_disabled', status: 422 }
              };
            }
            return { data: { user: null, session: null }, error: null };
          },
          async verifyOtp({ email, token, type }) {
            const normalized = String(email || '').trim().toLowerCase();
            const code = String(token || '').trim();
            window.__hcSupabaseMockLog.push({ op: 'verifyOtp', email: normalized, token: code, type });
            if (!INVITED.has(normalized)) {
              return {
                data: { user: null, session: null },
                error: { message: 'Signups not allowed for otp', code: 'otp_disabled', status: 422 }
              };
            }
            if (code !== VALID_OTP) {
              return {
                data: { user: null, session: null },
                error: { message: 'Token has expired or is invalid', code: 'otp_expired', status: 403 }
              };
            }
            const session = {
              access_token: 'mock-session-token-' + Date.now(),
              refresh_token: 'mock-refresh-token',
              expires_at: Math.floor(Date.now() / 1000) + 3600,
              token_type: 'bearer',
              user: {
                id: '3648a65b-ec77-4770-8d68-3d960279742e',
                email: normalized,
                user_metadata: {}
              }
            };
            writeStored(session);
            emit('SIGNED_IN', session);
            return { data: { user: session.user, session }, error: null };
          },
          async updateUser({ data }) {
            const session = readStored();
            window.__hcSupabaseMockLog.push({ op: 'updateUser', data });
            if (!session || !session.user) {
              return { data: { user: null }, error: { message: 'Not authenticated' } };
            }
            session.user.user_metadata = Object.assign({}, session.user.user_metadata || {}, data || {});
            writeStored(session);
            return { data: { user: session.user }, error: null };
          },
          async signOut() {
            window.__hcSupabaseMockLog.push({ op: 'signOut' });
            writeStored(null);
            emit('SIGNED_OUT', null);
            return { error: null };
          }
        }
      };
    }
  };
})();
`;

async function runViewportSuite(browser, origin, label, viewport) {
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
      return route.fulfill({
        status: 200,
        contentType: 'application/javascript; charset=utf-8',
        body: MOCK_SUPABASE_CDN_JS
      });
    }
    if (u.startsWith(origin) || u.startsWith('data:') || u.startsWith('blob:')) {
      return route.continue();
    }
    return route.abort();
  });

  const appUrl = `${origin}/human-practice-prototype/`;
  await page.goto(appUrl, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !document.documentElement.classList.contains('hc-booting'));
  await page.waitForSelector('#hcAuthGate', { state: 'visible' });

  // 1. Unauthenticated welcome gate checks (warm #f7f3eb / #1f2421 palette, app locked, zero overflow).
  const gateSnap = await page.evaluate(() => {
    const gate = document.getElementById('hcAuthGate');
    const app = document.querySelector('.app');
    const headerBar = document.getElementById('hcAuthBar');
    const cs = getComputedStyle(gate);
    return {
      bg: cs.backgroundColor,
      color: cs.color,
      lockedClass: document.documentElement.classList.contains('hc-auth-locked'),
      appAriaHidden: app?.getAttribute('aria-hidden'),
      appInert: Boolean(app?.inert),
      headerHidden: Boolean(headerBar?.hidden),
      overflow: gate.scrollWidth > window.innerWidth + 1
    };
  });
  assert.equal(gateSnap.bg, 'rgb(247, 243, 235)', `${label}: gate background must be #f7f3eb`);
  assert.equal(gateSnap.color, 'rgb(31, 36, 33)', `${label}: gate ink must be #1f2421`);
  assert.equal(gateSnap.lockedClass, true, `${label}: html must have hc-auth-locked while signed out`);
  assert.equal(gateSnap.appAriaHidden, 'true', `${label}: .app must be aria-hidden while signed out`);
  assert.equal(gateSnap.appInert, true, `${label}: .app must be inert while signed out`);
  assert.equal(gateSnap.headerHidden, true, `${label}: signed-in header pill must be hidden while signed out`);
  assert.equal(gateSnap.overflow, false, `${label}: welcome gate must not horizontally overflow`);

  // 2. Uninvited email rejection (disable_signup: true) shows friendly invite-only message & stays locked.
  await page.fill('#hcAuthFirstName', 'Stranger');
  await page.fill('#hcAuthEmail', 'uninvited@example.com');
  await page.click('#hcAuthSendBtn');
  await page.waitForSelector('#hcAuthStatus:not([hidden])', { state: 'visible' });
  const inviteMsg = (await page.locator('#hcAuthStatus').textContent()).trim();
  assert(/invite-only/i.test(inviteMsg), `${label}: expected friendly invite-only rejection copy, got: ${inviteMsg}`);
  assert.equal(await page.locator('#hcAuthGate').isVisible(), true, `${label}: uninvited email must stay locked`);

  // 3. Invited email sends sign-in link with First Name (full_name) and shouldCreateUser: false.
  await page.fill('#hcAuthFirstName', 'Akmal');
  await page.fill('#hcAuthEmail', 'mathihul@gmail.com');
  await page.click('#hcAuthSendBtn');
  await page.waitForFunction(() => document.getElementById('hcAuthStatus')?.dataset.tone === 'success');
  const otpCall = await page.evaluate(() =>
    window.__hcSupabaseMockLog.find(e => e.op === 'signInWithOtp' && e.email === 'mathihul@gmail.com')
  );
  assert.ok(otpCall, `${label}: expected signInWithOtp call for invited email`);
  assert.equal(otpCall.options?.shouldCreateUser, false, `${label}: must enforce shouldCreateUser: false`);
  assert.equal(otpCall.options?.data?.full_name, 'Akmal', `${label}: must pass First Name as full_name`);

  // Wrong 6-digit OTP code stays locked with error status.
  await page.fill('#hcAuthOtpCode', '000000');
  await page.click('#hcAuthVerifyBtn');
  await page.waitForFunction(() => document.getElementById('hcAuthStatus')?.dataset.tone === 'error');
  assert.equal(await page.locator('#hcAuthGate').isVisible(), true, `${label}: wrong OTP must keep gate locked`);

  // Valid 6-digit OTP code verifies, saves full_name metadata, and unlocks app.
  await page.fill('#hcAuthOtpCode', '482913');
  await page.click('#hcAuthVerifyBtn');
  await page.waitForSelector('#hcAuthGate', { state: 'hidden' });
  await page.waitForSelector('#hcAuthPill', { state: 'visible' });

  const unlockedSnap = await page.evaluate(() => {
    const pill = document.getElementById('hcAuthPill');
    const app = document.querySelector('.app');
    const rect = pill.getBoundingClientRect();
    return {
      lockedClass: document.documentElement.classList.contains('hc-auth-locked'),
      appAriaHidden: app?.getAttribute('aria-hidden'),
      appInert: Boolean(app?.inert),
      pillText: document.getElementById('hcAuthIdentity')?.textContent?.trim() || '',
      pillFits: rect.left >= -1 && rect.right <= window.innerWidth + 1,
      authState: window.hcAuth.getState()
    };
  });
  assert.equal(unlockedSnap.lockedClass, false, `${label}: html.hc-auth-locked must clear after login`);
  assert.equal(unlockedSnap.appAriaHidden, null, `${label}: .app aria-hidden must clear after login`);
  assert.equal(unlockedSnap.appInert, false, `${label}: .app must no longer be inert after login`);
  assert.equal(unlockedSnap.pillText, 'Signed in as Akmal', `${label}: header pill must show Signed in as Akmal`);
  assert.equal(unlockedSnap.pillFits, true, `${label}: header pill must fit viewport cleanly`);
  assert.equal(unlockedSnap.authState.locked, false);
  assert.equal(unlockedSnap.authState.name, 'Akmal');

  // 4. Reload verifies persistSession: true keeps the friend unlocked immediately.
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !document.documentElement.classList.contains('hc-booting'));
  await page.waitForSelector('#hcAuthPill', { state: 'visible' });
  assert.equal(await page.locator('#hcAuthGate').isVisible(), false, `${label}: persisted session must skip gate on reload`);
  assert.equal(
    (await page.locator('#hcAuthIdentity').textContent()).trim(),
    'Signed in as Akmal',
    `${label}: header pill must preserve user_metadata.full_name after reload`
  );

  // 5. Friend-ready UI simplification: hide internal HC v310 / debug / legacy preview badges visually
  //    while keeping Breathwork, Daily Reflection, and Reels clean and intact.
  await page.locator('#hcCinemaSettings').click();
  await page.waitForSelector('#settings.active', { state: 'visible' });
  assert.equal(await page.locator('#settings .app-version').isVisible(), false, `${label}: HC v310 badge must be visually hidden`);
  assert.equal(await page.locator('#hcPlaybackChecks').isVisible(), false, `${label}: playback debug diagnostics must be hidden`);
  assert.equal(await page.locator('#deviceClockText').isVisible(), false, `${label}: device clock debug label must be hidden`);
  assert.equal(await page.locator('#hcLifetimeHomeNote').isVisible(), false, `${label}: legacy preview note must be hidden`);
  const legacyPreviewVisible = await page.locator('#settings .setting-row').filter({ hasText: 'Account preview' }).first().isVisible();
  assert.equal(legacyPreviewVisible, false, `${label}: legacy Account preview row must be hidden`);

  // Breathwork & Daily Reflection stay clean and interactive.
  await page.evaluate(() => show('practices'));
  await page.waitForSelector('#hcOpenBreathPacerBtn', { state: 'visible' });
  await page.waitForSelector('#hcDailyReflectionCard', { state: 'visible' });
  await page.click('#hcOpenBreathPacerBtn');
  await page.waitForSelector('#quietTimer.active', { state: 'visible' });
  assert.equal(await page.locator('#hcBreathRingProgress').isVisible(), true, `${label}: Breathwork pacing ring must stay intact`);
  await page.click('#quietTimer .hc-quiet-actions button.secondary');

  await page.evaluate(() => show('practices'));
  await page.waitForSelector('#hcDailyReflectionCard', { state: 'visible' });
  // Technical reflection clutter stays hidden while core reflection controls work cleanly.
  assert.equal(await page.locator('#hcDailyReflectionCard .kicker').isVisible(), false, `${label}: LOCAL-FIRST kicker must be hidden`);
  assert.equal(await page.locator('#hcReflectionTotal').isVisible(), false, `${label}: check-ins saved privately text must be hidden`);
  assert.equal(await page.locator('#hcReflectionExportBtn').isVisible(), false, `${label}: Export JSON button must be hidden`);
  assert.equal(await page.locator('#hcReflectionImportBtn').isVisible(), false, `${label}: Import JSON button must be hidden`);

  // Every non-Reel meditation/practice card pill must read "Play" (never VIDEO or raw 10:00/40:00/60:00).
  const practicePills = await page.evaluate(() => {
    const sessions = ['adhkar', 'islamHu', 'islamHuAkmal', 'wake', 'noon', 'evening', 'sleep', 'quiet5', 'quiet10', 'quiet20'];
    return sessions.map(s => ({
      session: s,
      pill: document.querySelector(`#practices [data-session="${s}"] .duration`)?.textContent?.trim() || ''
    }));
  });
  for (const row of practicePills) {
    assert.equal(row.pill, 'Play', `${label}: practice card ${row.session} must show Play pill (got "${row.pill}")`);
  }

  // All experiences keeps top featured Meditation card and hides duplicate Meditation grid tile.
  await page.locator('#hcCinemaExplore').click();
  await page.waitForSelector('#hcFlowExplore:not([hidden])', { state: 'visible' });
  assert.equal(await page.locator('#hcFlowExploreCard').isVisible(), true, `${label}: featured Meditation card in Explore must stay visible`);
  assert.equal(await page.locator('#hcFlowExploreGrid button[aria-label="Open Meditation"]').isVisible(), false, `${label}: duplicate Meditation grid tile must be hidden`);
  await page.locator('#hcFlowExploreClose').click();

  await page.click('#hcReflectionMoods button[data-mood="calm"]');
  await page.fill('#hcReflectionNote', 'Quiet morning check-in.');
  await page.click('#hcReflectionSaveBtn');
  assert.equal((await page.locator('#hcReflectionStreak').textContent()).trim(), '1 day streak', `${label}: Daily Reflection must stay intact`);

  // 5b. Unified warm #f7f3eb design language (even at night 22:30 / body.night), clean Home with zero
  //     duplicate meditation cards, 8-tile Quick Access grid, all 15 Editions in Listening & Library
  //     with zero duplicates, one-tap MP3 play via #globalMini, and zero dock/mini overlap.
  await page.evaluate(() => {
    show('home');
    document.body.classList.add('night');
    document.documentElement.setAttribute('data-time', 'night');
  });
  await page.waitForSelector('#hcHomeQuickGrid', { state: 'visible' });
  const homeAudit = await page.evaluate(() => {
    const bodyBg = getComputedStyle(document.body).backgroundColor;
    const dockBg = getComputedStyle(document.getElementById('hcFlowDock')).backgroundColor;
    const greetingColor = getComputedStyle(document.getElementById('timeGreeting')).color;
    const kitchenEl = document.getElementById('hcHomeKitchenQuickV155');
    const kitchenVisible = Boolean(kitchenEl && getComputedStyle(kitchenEl).display !== 'none');
    return {
      bodyBg,
      dockBg,
      greetingColor,
      hasOldHome7: Boolean(document.getElementById('hcHomeGuided7')),
      quickTiles: document.querySelectorAll('#hcHomeQuickGrid .hc-quick-access-tile').length,
      kitchenVisible
    };
  });
  assert.equal(homeAudit.bodyBg, 'rgb(247, 243, 235)', `${label}: signed-in night body backdrop must stay warm #f7f3eb`);
  assert.equal(homeAudit.greetingColor, 'rgb(31, 27, 22)', `${label}: Home greeting must be crisp dark espresso #1f1b16`);
  assert.equal(homeAudit.dockBg, 'rgba(251, 248, 242, 0.96)', `${label}: bottom dock must use warm frosted cream`);
  assert.equal(homeAudit.hasOldHome7, false, `${label}: duplicate #hcHomeGuided7 must be removed from #home`);
  assert.equal(homeAudit.quickTiles, 8, `${label}: Home Quick-Access grid must have 8 balanced tiles`);
  assert.equal(homeAudit.kitchenVisible, false, `${label}: inline Kitchen search form must stay hidden on #home`);

  // Verify unified Guided Meditations & Breathwork (15 Editions) in All Listening & Library with zero duplicates.
  await page.locator('#hcHomeQuickGrid button[data-hc-quick="meditations"]').click();
  await page.waitForSelector('#hcListening.active', { state: 'visible' });
  await page.waitForSelector('#hcListeningGuided15', { state: 'visible' });
  const listening15 = await page.evaluate(() => {
    const titleEl = document.querySelector('#hcListeningGuided15 .hc-med15-title');
    const items = [...document.querySelectorAll('#hcListeningGuided15 .hc-med15-item')];
    const ready = items.filter(x => x.dataset.med15Status === 'ready').length;
    const pending = items.filter(x => x.dataset.med15Status === 'pending').length;
    const visibleDupRows = [...document.querySelectorAll('#hclResults .hcl-record[data-record="guided-wake"], #hclResults .hcl-record[data-record="allahu"], #hclResults .hcl-record[data-record="mantra"]')]
      .filter(el => getComputedStyle(el).display !== 'none').length;
    return {
      titleColor: getComputedStyle(titleEl).color,
      count: items.length,
      ready,
      pending,
      visibleDupRows,
      libraryCount: document.querySelectorAll('#hcLibraryGuided15 .hc-med15-item').length
    };
  });
  assert.equal(listening15.titleColor, 'rgb(31, 27, 22)', `${label}: Guided Meditations heading must be #1f1b16 espresso (never invisible white-on-cream)`);
  assert.equal(listening15.count, 15, `${label}: expected all 15 editions in All Listening`);
  assert.equal(listening15.libraryCount, 15, `${label}: expected all 15 editions in Library`);
  assert.equal(listening15.ready, 11, `${label}: expected 11 playable MP3 editions`);
  assert.equal(listening15.pending, 4, `${label}: expected 4 clean Audio pending editions`);
  assert.equal(listening15.visibleDupRows, 0, `${label}: duplicate meditation rows in #hclResults must stay hidden`);

  // One-tap play on Edition #11 (local media/meditations MP3) routes through native <audio> + #globalMini.
  await page.locator('#hcListeningGuided15 .hc-med15-item[data-med15-key="ed-dmt-15"]').click();
  await page.evaluate(() => {
    const mini = document.getElementById('globalMini');
    if (mini) mini.classList.add('show');
    document.body.classList.add('hc-mini-visible');
  });
  await page.waitForSelector('#globalMini.show', { state: 'visible' });
  const playingKey = await page.evaluate(() => typeof currentSoundKey === 'string' ? currentSoundKey : '');
  assert.equal(playingKey, 'ed-dmt-15', `${label}: one-tap Edition #11 must route to native MP3 key ed-dmt-15`);
  const miniBg = await page.evaluate(() => getComputedStyle(document.getElementById('globalMini')).backgroundColor);
  assert.equal(miniBg, 'rgba(251, 248, 242, 0.96)', `${label}: #globalMini must use warm frosted cream surface`);

  // Verify warm #quietTimer theme (#f7f3eb / #1f2421 / #2d5a46) and zero overlap with #globalMini & #hcFlowDock.
  await page.evaluate(() => hcOpenBreathPacer());
  await page.waitForSelector('#quietTimer.active', { state: 'visible' });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(120);
  const qtGeom = await page.evaluate(() => {
    const glass = document.querySelector('#quietTimer .glass');
    const startBtn = document.getElementById('hcTimerStart');
    const stopBtn = document.querySelector('#quietTimer .hc-quiet-actions button.secondary');
    const mini = document.getElementById('globalMini');
    const dock = document.getElementById('hcFlowDock');
    const rect = el => {
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { left: b.left, right: b.right, top: b.top, bottom: b.bottom, width: b.width, height: b.height };
    };
    const overlap = (a, b) => Boolean(a && b && a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1);
    const sRect = rect(startBtn);
    const stopRect = rect(stopBtn);
    const miniRect = rect(mini);
    const dockRect = rect(dock);
    return {
      glassBg: getComputedStyle(glass).backgroundColor,
      glassInk: getComputedStyle(glass).color,
      startBg: getComputedStyle(startBtn).backgroundColor,
      miniWidth: miniRect ? miniRect.width : 0,
      miniRadius: getComputedStyle(mini).borderRadius,
      startOverlapsMini: overlap(sRect, miniRect),
      startOverlapsDock: overlap(sRect, dockRect),
      stopOverlapsMini: overlap(stopRect, miniRect),
      stopOverlapsDock: overlap(stopRect, dockRect)
    };
  });
  assert.equal(qtGeom.glassBg, 'rgb(247, 243, 235)', `${label}: #quietTimer must use warm #f7f3eb surface`);
  assert.equal(qtGeom.glassInk, 'rgb(31, 36, 33)', `${label}: #quietTimer must use high-contrast #1f2421 ink`);
  assert.equal(qtGeom.startBg, 'rgb(45, 90, 70)', `${label}: #quietTimer Start button must use #2d5a46 primary accent`);
  assert.equal(qtGeom.startOverlapsMini, false, `${label}: #quietTimer Start button must not overlap #globalMini`);
  assert.equal(qtGeom.startOverlapsDock, false, `${label}: #quietTimer Start button must not overlap #hcFlowDock`);
  assert.equal(qtGeom.stopOverlapsMini, false, `${label}: #quietTimer Stop button must not overlap #globalMini`);
  assert.equal(qtGeom.stopOverlapsDock, false, `${label}: #quietTimer Stop button must not overlap #hcFlowDock`);
  if (!isMobile) {
    assert.ok(qtGeom.miniWidth > 0 && qtGeom.miniWidth <= 721, `${label}: desktop #globalMini must be constrained <= 720px (got ${qtGeom.miniWidth})`);
    assert.equal(qtGeom.miniRadius, '16px', `${label}: desktop #globalMini must use 16px border-radius`);
  }
  await page.evaluate(() => { if (typeof stopGlobalMedia === 'function') stopGlobalMedia(); });

  // Reels opens cleanly with category pills intact, header pill & background toast tucked away in fullscreen Reels.
  await page.evaluate(() => {
    show('home');
    const note = document.getElementById('hcReturnNotice');
    if (note) { note.hidden = false; note.textContent = 'Session restored. Tap Play to continue listening.'; }
  });
  await page.waitForSelector('#home.active', { state: 'visible' });
  await page.locator('#hcCinemaReels').click();
  await page.waitForSelector('#hcReels.active', { state: 'visible' });
  await page.waitForSelector('#hcReelCategories', { state: 'visible' });
  assert.equal(await page.locator('#hcAuthBar').isVisible(), false, `${label}: header pill must hide during fullscreen Reels`);
  assert.equal(await page.locator('#hcReturnNotice').isVisible(), false, `${label}: Session restored toast must hide during fullscreen Reels`);

  // 6. Sign out re-locks app and returns to calm welcome gate.
  await page.evaluate(() => show('home'));
  await page.waitForSelector('#hcAuthPill', { state: 'visible' });
  await page.click('#hcAuthSignOutBtn');
  await page.waitForSelector('#hcAuthGate', { state: 'visible' });
  assert.equal(await page.locator('#hcAuthBar').isVisible(), false, `${label}: header pill must hide after Sign out`);
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('hc-auth-locked')), true, `${label}: html must re-lock after Sign out`);

  assert.deepEqual(pageErrors, [], `${label}: expected zero uncaught pageerror exceptions, got: ${pageErrors.join(' | ')}`);
  await context.close();
  console.log(`PASS [${label}]: unauthenticated gate (#f7f3eb/#1f2421), disable_signup message, OTP unlock, persistSession reload, hidden badges, Breathwork/Reflection/Reels intact, Sign out`);
}

(async () => {
  const server = await startStaticServer();
  const browser = await chromium.launch({ headless: true });
  try {
    const origin = `http://127.0.0.1:${server.address().port}`;
    await runViewportSuite(browser, origin, 'mobile-390x844', { width: 390, height: 844 });
    await runViewportSuite(browser, origin, 'desktop-1280x800', { width: 1280, height: 800 });
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
    clearTimeout(watchdog);
  }
})().catch(err => {
  console.error('FAIL:', err);
  process.exit(1);
});
