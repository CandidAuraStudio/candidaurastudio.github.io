/* HeartClear v318 Playwright browser verification on mobile (390x844) & desktop (1280x800).
 * Strict 60s timeout, local static server, zero live external network calls.
 * Verifies:
 *  1. Unauthenticated welcome gate (#hcAuthGate) in warm #f7f3eb / #1f2421 palette locks app.
 *  2. Friend One-Time Invite Code flow (HEART2026 + First Name):
 *     - Rejects invalid code and keeps app locked.
 *     - Redeems HEART2026 via signInAnonymously() + hc_redeem_invite_code, persists on reload,
 *       shows "My Practice & Listening" in #settings, and strictly hides Admin dashboard.
 *  3. Admin Email/OTP flow (mathihul@gmail.com via collapsible "Admin / Email Sign-In"):
 *     - Rejects uninvited emails with invite-only message and invalid 6-digit OTP codes.
 *     - Verifies 6-digit OTP, unlocks app, persists on reload, shows BOTH "My Practice & Listening"
 *       AND "Invite Codes & Community Usage (Admin)" in #settings, creates a new code, and pauses it.
 *  4. Automated WCAG contrast audit (>= 4.5:1) across #home (including Bhagavad Gita · Chapter 1
 *     & chapter <select> / chips), #hcListening, #library, #practices, #quietTimer, and #settings
 *     in BOTH day and night (body.night + [data-time="night"]).
 *  5. Zero duplicate Home cards (#hcHomeGuided7 absent), all 15 Editions in Listening & Library
 *     (11 playable MP3 + 4 Audio pending, zero duplicate rows in #hclResults), >= 240px bottom
 *     clearance with zero #hcFlowDock / #globalMini overlap, audio event logging, and clean Reels.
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
  console.error('FAIL: HC v318 Auth & Contrast browser suite exceeded strict 60s timeout');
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
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Content-Length': stat.size });
      fs.createReadStream(filePath).pipe(res);
    });
  });
  return new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server));
  });
}

// Deterministic stateful in-browser mock of @supabase/supabase-js@2 served at exact CDN URL.
const MOCK_SUPABASE_CDN_JS = `
(function () {
  const INVITED = new Set(['mathihul@gmail.com', 'friend@heartclear.test']);
  const VALID_OTP = '482913';
  const DB_KEY = '__hcMockSupabaseDbV318';
  window.__hcSupabaseMockLog = [];

  function loadDb() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    const init = {
      codes: [
        { code: 'HEART2026', label: 'First Circle Invite', max_uses: 50, uses_count: 0, active: true, created_at: new Date().toISOString() }
      ],
      members: [
        {
          user_id: '3648a65b-ec77-4770-8d68-3d960279742e',
          display_name: 'Akmal',
          invite_code: null,
          email: 'mathihul@gmail.com',
          is_admin: true,
          last_seen_at: new Date().toISOString()
        }
      ],
      events: []
    };
    saveDb(init);
    return init;
  }
  function saveDb(db) {
    try { localStorage.setItem(DB_KEY, JSON.stringify(db)); } catch (_) {}
  }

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
      function currentUid() {
        const s = readStored();
        return (s && s.user && s.user.id) || '';
      }
      function isAdminSession() {
        const s = readStored();
        const email = (s && s.user && s.user.email || '').toLowerCase();
        if (email === 'mathihul@gmail.com') return true;
        const db = loadDb();
        const m = db.members.find(x => x.user_id === currentUid());
        return Boolean(m && m.is_admin);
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
          async signInAnonymously(arg) {
            window.__hcSupabaseMockLog.push({ op: 'signInAnonymously', arg });
            const session = {
              access_token: 'mock-anon-token-' + Date.now(),
              refresh_token: 'mock-anon-refresh',
              expires_at: Math.floor(Date.now() / 1000) + 3600,
              token_type: 'bearer',
              user: {
                id: '11111111-2222-4333-8444-555555555555',
                email: '',
                is_anonymous: true,
                user_metadata: (arg && arg.options && arg.options.data) || {}
              }
            };
            writeStored(session);
            emit('SIGNED_IN', session);
            return { data: { user: session.user, session }, error: null };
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
        },
        from(table) {
          return {
            async insert(row) {
              window.__hcSupabaseMockLog.push({ op: 'insert', table, row });
              if (table === 'hc_usage_events') {
                const db = loadDb();
                db.events.push(Object.assign({ created_at: new Date().toISOString() }, row));
                saveDb(db);
              }
              return { data: [row], error: null };
            },
            update(patch) {
              return {
                async eq(col, val) {
                  window.__hcSupabaseMockLog.push({ op: 'update', table, col, val, patch });
                  if (table === 'hc_member_profiles') {
                    const db = loadDb();
                    const m = db.members.find(x => x.user_id === val);
                    if (m) Object.assign(m, patch);
                    saveDb(db);
                  }
                  return { data: [], error: null };
                }
              };
            }
          };
        },
        async rpc(fn, params) {
          window.__hcSupabaseMockLog.push({ op: 'rpc', fn, params });
          const db = loadDb();

          if (fn === 'hc_redeem_invite_code') {
            const code = String((params && params.p_code) || '').trim().toUpperCase();
            const name = String((params && params.p_name) || '').trim();
            const c = db.codes.find(x => x.code === code && x.active);
            if (!c) {
              return { data: { ok: false, error: 'That invite code is not valid or is currently paused.' }, error: null };
            }
            const uid = currentUid();
            let m = db.members.find(x => x.user_id === uid);
            if (!m || m.invite_code !== code) {
              if (c.uses_count >= c.max_uses) {
                return { data: { ok: false, error: 'This invite code has reached its limit.' }, error: null };
              }
              c.uses_count += 1;
            }
            if (!m) {
              m = { user_id: uid, display_name: name, invite_code: code, email: null, is_admin: false, last_seen_at: new Date().toISOString() };
              db.members.push(m);
            } else {
              m.display_name = name;
              m.invite_code = code;
              m.last_seen_at = new Date().toISOString();
            }
            saveDb(db);
            return { data: { ok: true, display_name: name, invite_code: code, is_admin: m.is_admin }, error: null };
          }

          if (fn === 'hc_my_usage_summary') {
            const uid = currentUid();
            const m = db.members.find(x => x.user_id === uid);
            const evs = db.events.filter(e => e.user_id === uid);
            const sessions = evs.filter(e => e.event_type === 'app_open').length;
            const plays = evs.filter(e => e.event_type === 'audio_play').length;
            const minutes = Math.round(evs.reduce((s, e) => s + (Number(e.duration_sec) || 0), 0) / 60);
            const trackMap = new Map();
            for (const e of evs) {
              if ((e.event_type === 'audio_play' || e.event_type === 'audio_complete') && e.item_title) {
                const cur = trackMap.get(e.item_title) || { title: e.item_title, plays: 0, sec: 0 };
                cur.plays += 1;
                cur.sec += Number(e.duration_sec) || 0;
                trackMap.set(e.item_title, cur);
              }
            }
            const topTracks = [...trackMap.values()].map(x => ({ title: x.title, plays: x.plays, minutes: Math.round(x.sec / 60) }));
            return {
              data: {
                ok: true,
                display_name: (m && m.display_name) || 'Member',
                invite_code: (m && m.invite_code) || null,
                is_admin: isAdminSession(),
                total_sessions: sessions,
                total_plays: plays,
                total_minutes: minutes,
                last_seen_at: (m && m.last_seen_at) || new Date().toISOString(),
                top_tracks: topTracks,
                recent_activity: evs.slice().reverse().slice(0, 10)
              },
              error: null
            };
          }

          if (fn === 'hc_admin_dashboard') {
            if (!isAdminSession()) return { data: { ok: false, error: 'Admin access required' }, error: null };
            const members = db.members.map(m => {
              const evs = db.events.filter(e => e.user_id === m.user_id);
              return {
                member_id: m.user_id,
                display_name: m.display_name,
                invite_code: m.invite_code,
                email: m.email,
                is_admin: m.is_admin,
                last_seen_at: m.last_seen_at,
                sessions: evs.filter(e => e.event_type === 'app_open').length,
                plays: evs.filter(e => e.event_type === 'audio_play').length,
                minutes: Math.round(evs.reduce((s, e) => s + (Number(e.duration_sec) || 0), 0) / 60)
              };
            });
            const trackMap = new Map();
            for (const e of db.events) {
              if ((e.event_type === 'audio_play' || e.event_type === 'audio_complete') && e.item_title) {
                const cur = trackMap.get(e.item_title) || { title: e.item_title, plays: 0, sec: 0 };
                cur.plays += 1;
                cur.sec += Number(e.duration_sec) || 0;
                trackMap.set(e.item_title, cur);
              }
            }
            return {
              data: {
                ok: true,
                codes: db.codes,
                members,
                top_tracks: [...trackMap.values()].map(x => ({ title: x.title, plays: x.plays, minutes: Math.round(x.sec / 60) })),
                screen_breakdown: [],
                recent_events: db.events.slice().reverse().slice(0, 20)
              },
              error: null
            };
          }

          if (fn === 'hc_admin_create_code') {
            if (!isAdminSession()) return { data: { ok: false, error: 'Admin access required' }, error: null };
            const code = String((params && params.p_code) || '').trim().toUpperCase();
            const label = String((params && params.p_label) || '').trim();
            const maxUses = Number((params && params.p_max_uses) || 50);
            const existing = db.codes.find(x => x.code === code);
            if (existing) {
              existing.label = label || existing.label;
              existing.max_uses = maxUses;
              existing.active = true;
            } else {
              db.codes.unshift({ code, label, max_uses: maxUses, uses_count: 0, active: true, created_at: new Date().toISOString() });
            }
            saveDb(db);
            return { data: { ok: true, code, label, max_uses: maxUses, active: true }, error: null };
          }

          if (fn === 'hc_admin_toggle_code') {
            if (!isAdminSession()) return { data: { ok: false, error: 'Admin access required' }, error: null };
            const code = String((params && params.p_code) || '').trim().toUpperCase();
            const active = Boolean(params && params.p_active);
            const c = db.codes.find(x => x.code === code);
            if (!c) return { data: { ok: false, error: 'Invite code not found' }, error: null };
            c.active = active;
            saveDb(db);
            return { data: { ok: true, code, active }, error: null };
          }

          return { data: null, error: { message: 'Unknown mock rpc: ' + fn } };
        }
      };
    }
  };
})();
`;

async function auditScreenContrast(page, screenSelector, label, modeLabel) {
  const result = await page.evaluate((sel) => {
    const root = document.querySelector(sel);
    if (!root) return { checked: 0, failures: [{ desc: 'Missing screen ' + sel, ratio: 0 }] };

    const parseRgb = str => {
      const m = String(str || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (!m) return null;
      return { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] };
    };
    const composite = (fg, bg) => ({
      r: Math.round(fg.r * fg.a + bg.r * (1 - fg.a)),
      g: Math.round(fg.g * fg.a + bg.g * (1 - fg.a)),
      b: Math.round(fg.b * fg.a + bg.b * (1 - fg.a)),
      a: 1
    });
    const effectiveBg = el => {
      const chain = [];
      let cur = el;
      while (cur && cur.nodeType === 1) {
        const bg = parseRgb(getComputedStyle(cur).backgroundColor);
        if (bg && bg.a > 0) chain.push(bg);
        if (bg && bg.a >= 0.99) break;
        cur = cur.parentElement;
      }
      let base = { r: 247, g: 243, b: 235, a: 1 };
      for (let i = chain.length - 1; i >= 0; i--) {
        base = composite(chain[i], base);
      }
      return base;
    };
    const lum = ({ r, g, b }) => {
      const lin = c => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
      return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    };
    const contrastRatio = (fg, bg) => {
      const l1 = Math.max(lum(fg), lum(bg));
      const l2 = Math.min(lum(fg), lum(bg));
      return Number(((l1 + 0.05) / (l2 + 0.05)).toFixed(2));
    };
    const isVisible = el => {
      if (!el || el.hidden) return false;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.1) return false;
      const r = el.getBoundingClientRect();
      return r.width > 1 && r.height > 1;
    };

    const candidates = root.querySelectorAll('h1, h2, h3, h4, b, strong, small, p, select, button, summary, label, th, td');
    const failures = [];
    let checked = 0;

    for (const el of candidates) {
      if (!isVisible(el)) continue;
      // Skip non-text icon-only switch buttons with zero text.
      const text = (el.tagName === 'SELECT'
        ? (el.options[el.selectedIndex]?.textContent || 'select')
        : (el.textContent || '')).trim();
      if (!text) continue;
      // Only check leaf-like text elements or direct controls so container wrappers don't double count.
      if (!['SELECT', 'BUTTON', 'H1', 'H2', 'H3', 'H4', 'B', 'STRONG', 'SMALL', 'SUMMARY', 'LABEL', 'TH', 'TD'].includes(el.tagName) && el.children.length > 0) {
        continue;
      }
      const cs = getComputedStyle(el);
      const fgRaw = parseRgb(cs.color);
      if (!fgRaw) continue;
      const bg = effectiveBg(el);
      const fg = fgRaw.a < 1 ? composite(fgRaw, bg) : fgRaw;
      const ratio = contrastRatio(fg, bg);
      checked++;
      if (ratio < 4.5) {
        failures.push({
          tag: el.tagName,
          id: el.id || '',
          cls: String(el.className || '').slice(0, 60),
          text: text.slice(0, 50),
          fg: cs.color,
          bg: `rgb(${bg.r}, ${bg.g}, ${bg.b})`,
          ratio
        });
      }
    }

    const bodyBg = getComputedStyle(document.body).backgroundColor;
    const screenPadBottom = parseFloat(getComputedStyle(root).paddingBottom) || 0;
    return { checked, failures, bodyBg, screenPadBottom };
  }, screenSelector);

  assert.equal(
    result.bodyBg,
    'rgb(247, 243, 235)',
    `${label} [${modeLabel}] ${screenSelector}: body background must be warm #f7f3eb (got ${result.bodyBg})`
  );
  assert.ok(
    result.checked > 0,
    `${label} [${modeLabel}] ${screenSelector}: expected visible elements to audit`
  );
  assert.deepEqual(
    result.failures,
    [],
    `${label} [${modeLabel}] ${screenSelector}: WCAG contrast < 4.5 failures: ${JSON.stringify(result.failures.slice(0, 8))}`
  );
  assert.ok(
    result.screenPadBottom >= 240,
    `${label} [${modeLabel}] ${screenSelector}: padding-bottom must be >= 240px (got ${result.screenPadBottom})`
  );
}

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
      inviteFormVisible: Boolean(document.getElementById('hcAuthInviteForm')),
      emailToggleOpen: Boolean(document.getElementById('hcAuthEmailToggle')?.open),
      overflow: gate.scrollWidth > window.innerWidth + 1
    };
  });
  assert.equal(gateSnap.bg, 'rgb(247, 243, 235)', `${label}: gate background must be #f7f3eb`);
  assert.equal(gateSnap.color, 'rgb(31, 36, 33)', `${label}: gate ink must be #1f2421`);
  assert.equal(gateSnap.lockedClass, true, `${label}: html must have hc-auth-locked while signed out`);
  assert.equal(gateSnap.appAriaHidden, 'true', `${label}: .app must be aria-hidden while signed out`);
  assert.equal(gateSnap.appInert, true, `${label}: .app must be inert while signed out`);
  assert.equal(gateSnap.headerHidden, true, `${label}: signed-in header pill must be hidden while signed out`);
  assert.equal(gateSnap.inviteFormVisible, true, `${label}: default invite-code form must be visible`);
  assert.equal(gateSnap.emailToggleOpen, false, `${label}: Admin / Email Sign-In details must start collapsed`);
  assert.equal(gateSnap.overflow, false, `${label}: welcome gate must not horizontally overflow`);

  // 2. Friend One-Time Invite Code flow: bad code rejected, HEART2026 unlocks & persists on reload.
  await page.fill('#hcInviteFirstName', 'Nadia');
  await page.fill('#hcInviteCode', 'INVALID99');
  await page.click('#hcInviteSubmitBtn');
  await page.waitForSelector('#hcAuthStatus:not([hidden])', { state: 'visible' });
  assert.equal(await page.locator('#hcAuthGate').isVisible(), true, `${label}: invalid invite code must stay locked`);

  await page.fill('#hcInviteCode', 'heart2026');
  await page.click('#hcInviteSubmitBtn');
  await page.waitForSelector('#hcAuthGate', { state: 'hidden' });
  await page.waitForSelector('#hcAuthPill', { state: 'visible' });
  assert.equal((await page.locator('#hcAuthIdentity').textContent()).trim(), 'Signed in as Nadia', `${label}: invite code must sign in friend Nadia`);

  // Reload persists friend session without asking for the invite code again.
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !document.documentElement.classList.contains('hc-booting'));
  await page.waitForSelector('#hcAuthPill', { state: 'visible' });
  assert.equal(await page.locator('#hcAuthGate').isVisible(), false, `${label}: friend invite session must persist across reload`);
  assert.equal((await page.locator('#hcAuthIdentity').textContent()).trim(), 'Signed in as Nadia', `${label}: friend display name must persist on reload`);

  // Friend sees "My Practice & Listening" in Settings and does NOT see Admin dashboard.
  await page.locator('#hcCinemaSettings').click();
  await page.waitForSelector('#settings.active', { state: 'visible' });
  await page.waitForSelector('#hcMyUsageCard', { state: 'visible' });
  await page.waitForFunction(() => Number(document.getElementById('hcMyStatSessions')?.textContent || '0') >= 1);
  const friendDash = await page.evaluate(() => ({
    identity: document.getElementById('hcMyUsageIdentity')?.textContent || '',
    sessions: Number(document.getElementById('hcMyStatSessions')?.textContent || '0'),
    adminVisible: !document.getElementById('hcAdminDashboardCard')?.hidden
  }));
  assert(friendDash.identity.includes('Nadia') && friendDash.identity.includes('HEART2026'), `${label}: friend My Practice card must show name & HEART2026`);
  assert.ok(friendDash.sessions >= 1, `${label}: friend My Practice card must record app_open session`);
  assert.equal(friendDash.adminVisible, false, `${label}: non-admin friend must NEVER see Admin dashboard`);

  // Sign out friend so we can test Admin / Email Sign-In flow.
  await page.click('#hcAuthSignOutBtn');
  await page.waitForSelector('#hcAuthGate', { state: 'visible' });

  // 3. Admin / Email Sign-In flow (collapsible toggle).
  await page.click('#hcAuthEmailSummary');
  await page.waitForSelector('#hcAuthEmail', { state: 'visible' });

  // Uninvited email rejected with friendly invite-only copy.
  await page.fill('#hcAuthFirstName', 'Stranger');
  await page.fill('#hcAuthEmail', 'uninvited@example.com');
  await page.click('#hcAuthSendBtn');
  await page.waitForSelector('#hcAuthStatus:not([hidden])', { state: 'visible' });
  const inviteMsg = (await page.locator('#hcAuthStatus').textContent()).trim();
  assert(/invite-only/i.test(inviteMsg), `${label}: expected friendly invite-only rejection copy, got: ${inviteMsg}`);
  assert.equal(await page.locator('#hcAuthGate').isVisible(), true, `${label}: uninvited email must stay locked`);

  // Invited admin email sends link, rejects wrong OTP, verifies valid OTP & unlocks.
  await page.fill('#hcAuthFirstName', 'Akmal');
  await page.fill('#hcAuthEmail', 'mathihul@gmail.com');
  await page.click('#hcAuthSendBtn');
  await page.waitForFunction(() => document.getElementById('hcAuthStatus')?.dataset.tone === 'success');
  const otpCall = await page.evaluate(() =>
    window.__hcSupabaseMockLog.find(e => e.op === 'signInWithOtp' && e.email === 'mathihul@gmail.com')
  );
  assert.ok(otpCall, `${label}: expected signInWithOtp call for admin email`);
  assert.equal(otpCall.options?.shouldCreateUser, false, `${label}: must enforce shouldCreateUser: false`);
  assert.equal(otpCall.options?.data?.full_name, 'Akmal', `${label}: must pass First Name as full_name`);

  await page.fill('#hcAuthOtpCode', '000000');
  await page.click('#hcAuthVerifyBtn');
  await page.waitForFunction(() => document.getElementById('hcAuthStatus')?.dataset.tone === 'error');
  assert.equal(await page.locator('#hcAuthGate').isVisible(), true, `${label}: wrong OTP must keep gate locked`);

  await page.fill('#hcAuthOtpCode', '482913');
  await page.click('#hcAuthVerifyBtn');
  await page.waitForSelector('#hcAuthGate', { state: 'hidden' });
  await page.waitForSelector('#hcAuthPill', { state: 'visible' });

  // Reload verifies persistSession: true keeps Akmal unlocked immediately.
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !document.documentElement.classList.contains('hc-booting'));
  await page.waitForSelector('#hcAuthPill', { state: 'visible' });
  assert.equal((await page.locator('#hcAuthIdentity').textContent()).trim(), 'Signed in as Akmal', `${label}: header pill must preserve Akmal on reload`);

  // 4. Admin Settings Dashboard: My Practice + Invite Codes & Community Usage (create + pause code).
  await page.locator('#hcCinemaSettings').click();
  await page.waitForSelector('#settings.active', { state: 'visible' });
  await page.waitForSelector('#hcMyUsageCard', { state: 'visible' });
  await page.waitForSelector('#hcAdminDashboardCard', { state: 'visible' });
  await page.waitForFunction(() => (document.getElementById('hcAdminCodesList')?.textContent || '').includes('HEART2026'));

  // Hidden internal badges stay hidden.
  assert.equal(await page.locator('#settings .app-version').isVisible(), false, `${label}: version badge must stay hidden`);
  assert.equal(await page.locator('#hcPlaybackChecks').isVisible(), false, `${label}: playback debug diagnostics must stay hidden`);
  assert.equal(await page.locator('#deviceClockText').isVisible(), false, `${label}: device clock debug label must stay hidden`);

  const adminInitialText = await page.locator('#hcAdminDashboardCard').textContent();
  assert(adminInitialText.includes('HEART2026'), `${label}: Admin dashboard must list HEART2026`);
  assert(adminInitialText.includes('Nadia'), `${label}: Admin members table must list friend Nadia`);

  // Create new code CIRCLE2026 and pause it.
  await page.fill('#hcAdminNewCode', 'CIRCLE2026');
  await page.fill('#hcAdminNewLabel', 'Close Friends');
  await page.fill('#hcAdminNewMaxUses', '25');
  await page.click('#hcAdminCreateCodeBtn');
  await page.waitForFunction(() => (document.getElementById('hcAdminCodesList')?.textContent || '').includes('CIRCLE2026'));

  await page.locator('button[data-admin-toggle-code="CIRCLE2026"]').click();
  await page.waitForFunction(() => {
    const btn = document.querySelector('button[data-admin-toggle-code="CIRCLE2026"]');
    return btn && btn.textContent.trim() === 'Activate';
  });

  // 5. Automated WCAG contrast (>= 4.5:1) & 240px bottom clearance audit in DAY and NIGHT modes!
  for (const mode of ['day', 'night']) {
    if (mode === 'night') {
      await page.evaluate(() => {
        document.body.classList.add('night');
        document.documentElement.setAttribute('data-time', 'night');
        document.body.setAttribute('data-time', 'night');
      });
    }

    await page.evaluate(() => show('home'));
    await page.waitForSelector('#home.active', { state: 'visible' });
    await auditScreenContrast(page, '#home.active', label, mode);

    // Explicit assertion on Bhagavad Gita · Chapter 1 heading & chapter <select> box (Ch 1).
    const gitaCheck = await page.evaluate(() => {
      const title = document.querySelector('#hcHinduHome .hc-hindu-info b');
      const select = document.querySelector('#hcHinduHome select.hc-gita-home-chapter');
      return {
        hasOldHome7: Boolean(document.getElementById('hcHomeGuided7')),
        hasQuickGrid: Boolean(document.getElementById('hcHomeQuickGrid')),
        titleColor: title ? getComputedStyle(title).color : '',
        selectColor: select ? getComputedStyle(select).color : '',
        selectBg: select ? getComputedStyle(select).backgroundColor : ''
      };
    });
    assert.equal(gitaCheck.hasOldHome7, false, `${label}: #hcHomeGuided7 must not appear on #home`);
    assert.equal(gitaCheck.hasQuickGrid, false, `${label}: #hcHomeQuickGrid must not appear on #home`);
    assert.equal(gitaCheck.titleColor, 'rgb(31, 27, 22)', `${label} [${mode}]: Bhagavad Gita heading must be #1f1b16`);
    assert.equal(gitaCheck.selectColor, 'rgb(31, 27, 22)', `${label} [${mode}]: Bhagavad Gita chapter <select> text must be #1f1b16`);
    assert.equal(gitaCheck.selectBg, 'rgb(255, 255, 255)', `${label} [${mode}]: Bhagavad Gita chapter <select> bg must be #ffffff`);

    await page.locator('#hcFlowDockListen').click();
    await page.waitForSelector('#hcListening.active', { state: 'visible' });
    await page.waitForSelector('#hcListeningGuided15', { state: 'visible' });
    await auditScreenContrast(page, '#hcListening.active', label, mode);

    await page.locator('#hcCinemaLibrary').click();
    await page.waitForSelector('#library.active', { state: 'visible' });
    await page.waitForSelector('#hcLibraryGuided15', { state: 'visible' });
    await auditScreenContrast(page, '#library.active', label, mode);

    await page.locator('#hcCinemaSettings').click();
    await page.waitForSelector('#settings.active', { state: 'visible' });
    await auditScreenContrast(page, '#settings.active', label, mode);
  }

  // 6. Verify all 15 Editions (11 playable MP3 + 4 pending, zero duplicate rows in #hclResults),
  //    one-tap playback + audio_play logging, Practices & Daily Reflection, and zero overlap on #quietTimer.
  await page.locator('#hcFlowDockListen').click();
  await page.waitForSelector('#hcListening.active', { state: 'visible' });
  const listening15 = await page.evaluate(() => {
    const items = [...document.querySelectorAll('#hcListeningGuided15 .hc-med15-item')];
    const ready = items.filter(x => x.dataset.med15Status === 'ready').length;
    const pending = items.filter(x => x.dataset.med15Status === 'pending').length;
    const visibleDupRows = [...document.querySelectorAll('#hclResults .hcl-record[data-record="guided-wake"], #hclResults .hcl-record[data-record="allahu"], #hclResults .hcl-record[data-record="mantra"]')]
      .filter(el => getComputedStyle(el).display !== 'none').length;
    return {
      count: items.length,
      ready,
      pending,
      visibleDupRows,
      libraryCount: document.querySelectorAll('#hcLibraryGuided15 .hc-med15-item').length
    };
  });
  assert.equal(listening15.count, 15, `${label}: expected all 15 editions in All Listening`);
  assert.equal(listening15.libraryCount, 15, `${label}: expected all 15 editions in Library`);
  assert.equal(listening15.ready, 11, `${label}: expected 11 playable MP3 editions`);
  assert.equal(listening15.pending, 4, `${label}: expected 4 clean Audio pending editions`);
  assert.equal(listening15.visibleDupRows, 0, `${label}: duplicate meditation rows in #hclResults must stay hidden`);

  await page.locator('#hcListeningGuided15 .hc-med15-item[data-med15-key="ed-dmt-15"]').click();
  await page.evaluate(() => {
    const mini = document.getElementById('globalMini');
    if (mini) mini.classList.add('show');
    document.body.classList.add('hc-mini-visible');
  });
  await page.waitForSelector('#globalMini.show', { state: 'visible' });
  const playCheck = await page.evaluate(() => ({
    playingKey: typeof currentSoundKey === 'string' ? currentSoundKey : '',
    loggedPlay: window.__hcSupabaseMockLog.some(e => e.op === 'insert' && e.table === 'hc_usage_events' && e.row?.event_type === 'audio_play')
  }));
  assert.equal(playCheck.playingKey, 'ed-dmt-15', `${label}: one-tap Edition #11 must route to native MP3 key ed-dmt-15`);
  assert.equal(playCheck.loggedPlay, true, `${label}: tapping a meditation must log audio_play usage event`);

  await page.evaluate(() => show('practices'));
  await page.waitForSelector('#practices.active', { state: 'visible' });
  await auditScreenContrast(page, '#practices.active', label, 'night');
  assert.equal(await page.locator('#hcDailyReflectionCard .kicker').isVisible(), false, `${label}: LOCAL-FIRST kicker must stay hidden`);
  assert.equal(await page.locator('#hcReflectionTotal').isVisible(), false, `${label}: check-ins count must stay hidden`);
  assert.equal(await page.locator('#hcReflectionExportBtn').isVisible(), false, `${label}: Export JSON must stay hidden`);
  assert.equal(await page.locator('#hcReflectionImportBtn').isVisible(), false, `${label}: Import JSON must stay hidden`);

  await page.click('#hcReflectionMoods button[data-mood="calm"]');
  await page.fill('#hcReflectionNote', 'Quiet evening reflection.');
  await page.click('#hcReflectionSaveBtn');
  assert.equal((await page.locator('#hcReflectionStreak').textContent()).trim(), '1 day streak', `${label}: Daily Reflection must stay intact`);

  // Verify #quietTimer contrast & zero overlap with #globalMini / #hcFlowDock.
  await page.evaluate(() => hcOpenBreathPacer());
  await page.waitForSelector('#quietTimer.active', { state: 'visible' });
  await auditScreenContrast(page, '#quietTimer.active', label, 'night');
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(120);
  const qtGeom = await page.evaluate(() => {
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
      miniWidth: miniRect ? miniRect.width : 0,
      miniRadius: getComputedStyle(mini).borderRadius,
      startOverlapsMini: overlap(sRect, miniRect),
      startOverlapsDock: overlap(sRect, dockRect),
      stopOverlapsMini: overlap(stopRect, miniRect),
      stopOverlapsDock: overlap(stopRect, dockRect)
    };
  });
  assert.equal(qtGeom.startOverlapsMini, false, `${label}: #quietTimer Start button must not overlap #globalMini`);
  assert.equal(qtGeom.startOverlapsDock, false, `${label}: #quietTimer Start button must not overlap #hcFlowDock`);
  assert.equal(qtGeom.stopOverlapsMini, false, `${label}: #quietTimer Stop button must not overlap #globalMini`);
  assert.equal(qtGeom.stopOverlapsDock, false, `${label}: #quietTimer Stop button must not overlap #hcFlowDock`);
  if (!isMobile) {
    assert.ok(qtGeom.miniWidth > 0 && qtGeom.miniWidth <= 721, `${label}: desktop #globalMini must be <= 720px`);
    assert.equal(qtGeom.miniRadius, '16px', `${label}: desktop #globalMini must use 16px border-radius`);
  }
  await page.evaluate(() => { if (typeof stopGlobalMedia === 'function') stopGlobalMedia(); });

  // Fullscreen Reels hides header pill & background toast cleanly.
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

  // Final Sign out re-locks cleanly.
  await page.evaluate(() => show('home'));
  await page.waitForSelector('#hcAuthPill', { state: 'visible' });
  await page.click('#hcAuthSignOutBtn');
  await page.waitForSelector('#hcAuthGate', { state: 'visible' });
  assert.equal(await page.locator('#hcAuthBar').isVisible(), false, `${label}: header pill must hide after Sign out`);
  assert.equal(await page.evaluate(() => document.documentElement.classList.contains('hc-auth-locked')), true, `${label}: html must re-lock after Sign out`);

  assert.deepEqual(pageErrors, [], `${label}: expected zero uncaught pageerror exceptions, got: ${pageErrors.join(' | ')}`);
  await context.close();
  console.log(`PASS [${label}]: invite-code login (HEART2026), admin email/OTP + code management, WCAG >= 4.5:1 day/night contrast, 15 editions, 240px clearance, audio tracking, Reels, Sign out`);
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
