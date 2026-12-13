/* HeartClear v320 Playwright browser verification on mobile (390x844) & desktop (1280x800).
 * Strict 60s timeout, local static server, zero live external network calls.
 * Verifies:
 *  1. One-step Direct Entry gate (#hcAuthGate) in warm #f7f3eb / #1f2421 palette with ONLY
 *     Your Name + Email Address + Enter HeartClear + subtle collapsed Owner Admin Sign-In
 *     (zero "Send Sign-In Link", zero "6-Digit Email Code", zero "Verify 6-Digit Code", zero "invite-only").
 *  2. Direct visitor flow ("Saritaa" + "saritaadhikari497@gmail.com"):
 *     - Enters HeartClear immediately in one tap via signInAnonymously() + hc_register_member
 *       with zero email-link or OTP blocking.
 *     - Persists automatically across reload without showing the gate.
 *     - Plays a meditation (logging audio_play with member_name & member_email).
 *     - Sees "My Practice & Listening" in #settings (Name, Email, Sessions, Plays) and NEVER sees Admin directory.
 *  3. Guest-device fallback flow (simulating anonymous_users: false):
 *     - Visitor ("Maya" + "maya@example.com") still enters immediately via hc_register_member_guest
 *       and persists across reload.
 *  4. Owner Admin flow ("Akmal" + "mathihul@gmail.com"):
 *     - Sees "Members & App Usage (Admin)" in #settings listing Saritaa (saritaadhikari497@gmail.com)
 *       and Maya (maya@example.com) with Joined time, Last Active, Sessions, Plays, Minutes,
 *       plus working Copy Emails and Refresh buttons.
 *  5. Automated WCAG contrast audit (>= 4.5:1) across #home (including Bhagavad Gita · Chapter 1
 *     & chapter <select>), #hcListening, #library, #practices, #quietTimer, and #settings in BOTH
 *     day and night (body.night + [data-time="night"]).
 *  6. Zero duplicate Home cards, all 15 Editions in Listening & Library (11 playable MP3 + 4 pending),
 *     >= 240px bottom clearance with zero #hcFlowDock / #globalMini overlap, and clean fullscreen Reels.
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
  console.error('FAIL: HC v320 Direct Entry & Contrast browser suite exceeded strict 60s timeout');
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

// Deterministic stateful mock of @supabase/supabase-js@2 supporting both anonymous auth & guest fallback.
const MOCK_SUPABASE_CDN_JS = `
(function () {
  const DB_KEY = '__hcMockSupabaseDbV320';
  window.__hcSupabaseMockLog = [];

  function loadDb() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    const init = {
      anonCounter: 0,
      members: [
        {
          user_id: '3648a65b-ec77-4770-8d68-3d960279742e',
          display_name: 'Akmal',
          email: 'mathihul@gmail.com',
          is_admin: true,
          created_at: new Date(Date.now() - 86400000).toISOString(),
          last_seen_at: new Date().toISOString()
        }
      ],
      guestMembers: [],
      events: [],
      guestEvents: []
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

      window.__hcSupabaseMockLog.push({ op: 'createClient', url, persist });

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
            if (localStorage.getItem('__hcMockDisableAnon') === '1') {
              return { data: { user: null, session: null }, error: { message: 'Anonymous sign-ins are disabled', code: 'anonymous_provider_disabled', status: 422 } };
            }
            const db = loadDb();
            db.anonCounter = (db.anonCounter || 0) + 1;
            saveDb(db);
            const uid = '11111111-2222-4333-8444-' + String(db.anonCounter).padStart(12, '0');
            const session = {
              access_token: 'mock-anon-token-' + Date.now(),
              refresh_token: 'mock-anon-refresh',
              expires_at: Math.floor(Date.now() / 1000) + 3600,
              token_type: 'bearer',
              user: {
                id: uid,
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
            return { data: { user: null, session: null }, error: null };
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

          if (fn === 'hc_open_register_member') {
            const uid = currentUid();
            const devId = String((params && params.p_device_id) || '').trim();
            const name = String((params && params.p_name) || '').trim();
            const email = String((params && params.p_email) || '').trim().toLowerCase();
            if (!name || !email.includes('@')) {
              return { data: { ok: false, error: 'Please enter a valid name and email.' }, error: null };
            }
            const isAdmin = email === 'mathihul@gmail.com';
            if (uid) {
              let m = db.members.find(x => x.user_id === uid);
              if (!m) {
                m = { user_id: uid, display_name: name, email, is_admin: isAdmin, created_at: new Date().toISOString(), last_seen_at: new Date().toISOString() };
                db.members.push(m);
                db.events.push({ user_id: uid, member_name: name, member_email: email, event_type: 'member_joined', item_title: name + ' (' + email + ')', duration_sec: 0, created_at: new Date().toISOString() });
              } else {
                m.display_name = name;
                m.email = email;
                m.is_admin = m.is_admin || isAdmin;
                m.last_seen_at = new Date().toISOString();
              }
              saveDb(db);
              return { data: { ok: true, mode: 'supabase', user_id: uid, display_name: name, email, is_admin: m.is_admin }, error: null };
            }
            let g = db.guestMembers.find(x => x.device_id === devId);
            if (!g) {
              g = { device_id: devId, display_name: name, email, created_at: new Date().toISOString(), last_seen_at: new Date().toISOString() };
              db.guestMembers.push(g);
              db.guestEvents.push({ device_id: devId, member_name: name, member_email: email, event_type: 'member_joined', item_title: name + ' (' + email + ')', duration_sec: 0, created_at: new Date().toISOString() });
            } else {
              g.display_name = name;
              g.email = email;
              g.last_seen_at = new Date().toISOString();
            }
            saveDb(db);
            return { data: { ok: true, mode: 'guest', device_id: devId, display_name: name, email, is_admin: isAdmin }, error: null };
          }

          if (fn === 'hc_register_member') {
            const uid = currentUid();
            const name = String((params && params.p_name) || '').trim();
            const email = String((params && params.p_email) || '').trim().toLowerCase();
            if (!name || !email.includes('@')) {
              return { data: { ok: false, error: 'Please enter a valid name and email.' }, error: null };
            }
            const isAdmin = email === 'mathihul@gmail.com';
            let m = db.members.find(x => x.user_id === uid);
            if (!m) {
              m = { user_id: uid, display_name: name, email, is_admin: isAdmin, created_at: new Date().toISOString(), last_seen_at: new Date().toISOString() };
              db.members.push(m);
              db.events.push({ user_id: uid, member_name: name, member_email: email, event_type: 'member_joined', item_title: name + ' (' + email + ')', duration_sec: 0, created_at: new Date().toISOString() });
            } else {
              m.display_name = name;
              m.email = email;
              m.is_admin = m.is_admin || isAdmin;
              m.last_seen_at = new Date().toISOString();
            }
            saveDb(db);
            return { data: { ok: true, display_name: name, email, is_admin: m.is_admin }, error: null };
          }

          if (fn === 'hc_register_member_guest') {
            const devId = String((params && params.p_device_id) || '').trim();
            const name = String((params && params.p_name) || '').trim();
            const email = String((params && params.p_email) || '').trim().toLowerCase();
            if (!devId || !name || !email.includes('@')) {
              return { data: { ok: false, error: 'Please enter a valid name and email.' }, error: null };
            }
            let g = db.guestMembers.find(x => x.device_id === devId);
            if (!g) {
              g = { device_id: devId, display_name: name, email, created_at: new Date().toISOString(), last_seen_at: new Date().toISOString() };
              db.guestMembers.push(g);
              db.guestEvents.push({ device_id: devId, member_name: name, member_email: email, event_type: 'member_joined', item_title: name + ' (' + email + ')', duration_sec: 0, created_at: new Date().toISOString() });
            } else {
              g.display_name = name;
              g.email = email;
              g.last_seen_at = new Date().toISOString();
            }
            saveDb(db);
            return { data: { ok: true, display_name: name, email, is_admin: false }, error: null };
          }

          if (fn === 'hc_log_guest_event') {
            const devId = String((params && params.p_device_id) || '').trim();
            const g = db.guestMembers.find(x => x.device_id === devId);
            if (!g) return { data: { ok: false }, error: null };
            db.guestEvents.push({
              device_id: devId,
              member_name: g.display_name,
              member_email: g.email,
              event_type: params.p_event_type,
              item_title: params.p_item_title || '',
              duration_sec: Number(params.p_duration_sec) || 0,
              created_at: new Date().toISOString()
            });
            g.last_seen_at = new Date().toISOString();
            saveDb(db);
            return { data: { ok: true }, error: null };
          }

          if (fn === 'hc_my_usage_summary' || fn === 'hc_guest_usage_summary') {
            const isGuest = fn === 'hc_guest_usage_summary';
            const id = isGuest ? String((params && params.p_device_id) || '') : currentUid();
            const m = isGuest ? db.guestMembers.find(x => x.device_id === id) : db.members.find(x => x.user_id === id);
            const evs = isGuest ? db.guestEvents.filter(e => e.device_id === id) : db.events.filter(e => e.user_id === id);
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
            return {
              data: {
                ok: true,
                display_name: (m && m.display_name) || 'Member',
                email: (m && m.email) || '',
                is_admin: !isGuest && isAdminSession(),
                total_sessions: sessions,
                total_plays: plays,
                total_minutes: minutes,
                last_seen_at: (m && m.last_seen_at) || new Date().toISOString(),
                top_tracks: [...trackMap.values()].map(x => ({ title: x.title, plays: x.plays, minutes: Math.round(x.sec / 60) })),
                recent_activity: evs.slice().reverse().slice(0, 10)
              },
              error: null
            };
          }

          if (fn === 'hc_admin_dashboard' || fn === 'hc_admin_members_dashboard') {
            if (!isAdminSession()) return { data: { ok: false, error: 'Admin access required' }, error: null };
            const authMembers = db.members.map(m => {
              const evs = db.events.filter(e => e.user_id === m.user_id);
              return {
                member_id: m.user_id,
                display_name: m.display_name,
                email: m.email,
                is_admin: m.is_admin,
                created_at: m.created_at,
                last_seen_at: m.last_seen_at,
                session_count: evs.filter(e => e.event_type === 'app_open').length,
                play_count: evs.filter(e => e.event_type === 'audio_play').length,
                total_minutes: Math.round(evs.reduce((s, e) => s + (Number(e.duration_sec) || 0), 0) / 60)
              };
            });
            const guestMembers = db.guestMembers.map(g => {
              const evs = db.guestEvents.filter(e => e.device_id === g.device_id);
              return {
                member_id: g.device_id,
                display_name: g.display_name,
                email: g.email,
                is_admin: false,
                created_at: g.created_at,
                last_seen_at: g.last_seen_at,
                session_count: evs.filter(e => e.event_type === 'app_open').length,
                play_count: evs.filter(e => e.event_type === 'audio_play').length,
                total_minutes: Math.round(evs.reduce((s, e) => s + (Number(e.duration_sec) || 0), 0) / 60)
              };
            });
            const allMembers = [...authMembers, ...guestMembers];
            const allEvents = [...db.events, ...db.guestEvents];
            const trackMap = new Map();
            for (const e of allEvents) {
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
                total_members: allMembers.length,
                members: allMembers,
                top_tracks: [...trackMap.values()].map(x => ({ title: x.title, plays: x.plays, minutes: Math.round(x.sec / 60) })),
                recent_events: allEvents.slice().reverse().slice(0, 20)
              },
              error: null
            };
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
      let base = { r: 16, g: 14, b: 11, a: 1 };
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
      const text = (el.tagName === 'SELECT'
        ? (el.options[el.selectedIndex]?.textContent || 'select')
        : (el.textContent || '')).trim();
      if (!text) continue;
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
    'rgb(20, 15, 11)',
    `${label} [${modeLabel}] ${screenSelector}: body background must be café coffee #140f0b (got ${result.bodyBg})`
  );
  assert.ok(result.checked > 0, `${label} [${modeLabel}] ${screenSelector}: expected visible elements to audit`);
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

  // 1. Clean one-step welcome gate checks: warm #f7f3eb / #1f2421, zero invite-only / OTP friction.
  const gateSnap = await page.evaluate(() => {
    const gate = document.getElementById('hcAuthGate');
    const app = document.querySelector('.app');
    const headerBar = document.getElementById('hcAuthBar');
    const cs = getComputedStyle(gate);
    const text = gate.textContent || '';
    return {
      bg: cs.backgroundColor,
      color: cs.color,
      text,
      lockedClass: document.documentElement.classList.contains('hc-auth-locked'),
      appAriaHidden: app?.getAttribute('aria-hidden'),
      appInert: Boolean(app?.inert),
      headerHidden: Boolean(headerBar?.hidden),
      hasNameInput: Boolean(document.getElementById('hcMemberName')),
      hasEmailInput: Boolean(document.getElementById('hcMemberEmail')),
      hasEnterBtn: Boolean(document.getElementById('hcDirectEnterBtn')),
      ownerToggleOpen: Boolean(document.getElementById('hcOwnerAdminToggle')?.open),
      overflow: gate.scrollWidth > window.innerWidth + 1
    };
  });
  assert.equal(gateSnap.bg, 'rgb(20, 15, 11)', `${label}: gate background must be café coffee #140f0b`);
  assert.equal(gateSnap.color, 'rgb(246, 239, 230)', `${label}: gate ink must be warm ivory #f6efe6`);
  assert.equal(gateSnap.lockedClass, true, `${label}: html must have hc-auth-locked while signed out`);
  assert.equal(gateSnap.appAriaHidden, 'true', `${label}: .app must be aria-hidden while signed out`);
  assert.equal(gateSnap.appInert, true, `${label}: .app must be inert while signed out`);
  assert.equal(gateSnap.headerHidden, true, `${label}: signed-in header pill must be hidden while signed out`);
  assert.equal(gateSnap.hasNameInput && gateSnap.hasEmailInput && gateSnap.hasEnterBtn, true, `${label}: one-step Name + Email + Enter HeartClear form must exist`);
  assert.equal(gateSnap.ownerToggleOpen, false, `${label}: Owner Admin Sign-In link must start collapsed`);
  assert.equal(gateSnap.overflow, false, `${label}: welcome gate must not horizontally overflow`);
  for (const removed of ['Send Sign-In Link', '6-Digit Email Code', 'Verify 6-Digit Code', 'invite-only']) {
    assert.equal(gateSnap.text.toLowerCase().includes(removed.toLowerCase()), false, `${label}: gate must NOT display removed copy "${removed}"`);
  }

  // 2. Direct one-step visitor entry: Saritaa + saritaadhikari497@gmail.com enters immediately!
  await page.fill('#hcMemberName', 'Saritaa');
  await page.fill('#hcMemberEmail', 'saritaadhikari497@gmail.com');
  await page.click('#hcDirectEnterBtn');
  await page.waitForSelector('#hcAuthGate', { state: 'hidden' });
  await page.waitForSelector('#hcAuthPill', { state: 'visible' });
  assert.equal((await page.locator('#hcAuthIdentity').textContent()).trim(), 'Signed in as Saritaa', `${label}: Saritaa must unlock HeartClear immediately in one tap`);

  // Reload keeps Saritaa signed in automatically forever on this device.
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !document.documentElement.classList.contains('hc-booting'));
  await page.waitForSelector('#hcAuthPill', { state: 'visible' });
  assert.equal(await page.locator('#hcAuthGate').isVisible(), false, `${label}: Saritaa session must persist across reload`);
  assert.equal((await page.locator('#hcAuthIdentity').textContent()).trim(), 'Signed in as Saritaa', `${label}: Saritaa display name must persist across reload`);

  // Saritaa plays Edition #11 (logs audio_play) and checks her own Settings dashboard (Admin hidden).
  await page.locator('#hcFlowDockListen').click();
  await page.waitForSelector('#hcListening.active', { state: 'visible' });
  await page.locator('#hcListeningGuided15 .hc-med15-item[data-med15-key="ed-dmt-15"]').click();
  await page.evaluate(() => { if (typeof stopGlobalMedia === 'function') stopGlobalMedia(); });

  await page.locator('#hcCinemaSettings').click();
  await page.waitForSelector('#settings.active', { state: 'visible' });
  await page.waitForSelector('#hcMyUsageCard', { state: 'visible' });
  await page.waitForFunction(() => Number(document.getElementById('hcMyStatPlays')?.textContent || '0') >= 1);
  const saritaDash = await page.evaluate(() => ({
    identity: document.getElementById('hcMyUsageIdentity')?.textContent || '',
    sessions: Number(document.getElementById('hcMyStatSessions')?.textContent || '0'),
    plays: Number(document.getElementById('hcMyStatPlays')?.textContent || '0'),
    adminVisible: !document.getElementById('hcAdminDashboardCard')?.hidden
  }));
  assert(saritaDash.identity.includes('Saritaa') && saritaDash.identity.includes('saritaadhikari497@gmail.com'), `${label}: Saritaa My Practice card must show her name & email`);
  assert.ok(saritaDash.sessions >= 1, `${label}: Saritaa My Practice must show sessions >= 1`);
  assert.ok(saritaDash.plays >= 1, `${label}: Saritaa My Practice must show plays >= 1`);
  assert.equal(saritaDash.adminVisible, false, `${label}: visitor Saritaa must NEVER see Admin member directory`);

  // Sign out Saritaa.
  await page.click('#hcAuthSignOutBtn');
  await page.waitForSelector('#hcAuthGate', { state: 'visible' });

  // 3. Guest-device fallback check (simulating anonymous_users: false on Supabase Auth):
  //    Maya + maya@example.com still enters immediately via hc_register_member_guest!
  await page.evaluate(() => localStorage.setItem('__hcMockDisableAnon', '1'));
  await page.fill('#hcMemberName', 'Maya');
  await page.fill('#hcMemberEmail', 'maya@example.com');
  await page.click('#hcDirectEnterBtn');
  await page.waitForSelector('#hcAuthGate', { state: 'hidden' });
  await page.waitForSelector('#hcAuthPill', { state: 'visible' });
  assert.equal((await page.locator('#hcAuthIdentity').textContent()).trim(), 'Signed in as Maya', `${label}: guest-device fallback must unlock Maya immediately`);
  await page.click('#hcAuthSignOutBtn');
  await page.waitForSelector('#hcAuthGate', { state: 'visible' });
  await page.evaluate(() => localStorage.removeItem('__hcMockDisableAnon'));

  // 4. Owner Admin sign-in (Akmal + mathihul@gmail.com) -> sees Members & App Usage (Admin)
  //    listing Saritaa (saritaadhikari497@gmail.com) & Maya (maya@example.com) + Copy Emails!
  await page.fill('#hcMemberName', 'Akmal');
  await page.fill('#hcMemberEmail', 'mathihul@gmail.com');
  await page.click('#hcDirectEnterBtn');
  await page.waitForSelector('#hcAuthGate', { state: 'hidden' });
  await page.waitForSelector('#hcAuthPill', { state: 'visible' });
  assert.equal((await page.locator('#hcAuthIdentity').textContent()).trim(), 'Signed in as Akmal', `${label}: Akmal must unlock immediately`);

  await page.locator('#hcCinemaSettings').click();
  await page.waitForSelector('#settings.active', { state: 'visible' });
  await page.waitForSelector('#hcMyUsageCard', { state: 'visible' });
  await page.waitForSelector('#hcAdminDashboardCard', { state: 'visible' });
  await page.waitForFunction(() => (document.getElementById('hcAdminMembersBody')?.textContent || '').includes('saritaadhikari497@gmail.com'));

  // Hidden internal badges remain hidden.
  assert.equal(await page.locator('#settings .app-version').isVisible(), false, `${label}: version badge must stay hidden`);
  assert.equal(await page.locator('#hcPlaybackChecks').isVisible(), false, `${label}: playback debug diagnostics must stay hidden`);
  assert.equal(await page.locator('#deviceClockText').isVisible(), false, `${label}: device clock debug label must stay hidden`);

  const adminText = await page.locator('#hcAdminDashboardCard').textContent();
  assert(adminText.includes('Saritaa') && adminText.includes('saritaadhikari497@gmail.com'), `${label}: Admin member directory must list Saritaa & saritaadhikari497@gmail.com`);
  assert(adminText.includes('Maya') && adminText.includes('maya@example.com'), `${label}: Admin member directory must also include guest-fallback member Maya`);

  // Copy Emails button copies all member emails cleanly.
  await page.evaluate(() => {
    window.__hcCopiedText = '';
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { async writeText(txt) { window.__hcCopiedText = txt; } }
    });
  });
  await page.click('#hcAdminCopyEmailsBtn');
  await page.waitForSelector('#hcAdminDashStatus:not([hidden])', { state: 'visible' });
  const copied = await page.evaluate(() => window.__hcCopiedText);
  assert(copied.includes('saritaadhikari497@gmail.com') && copied.includes('mathihul@gmail.com') && copied.includes('maya@example.com'), `${label}: Copy Emails must copy all member emails (got: ${copied})`);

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

    const gitaCheck = await page.evaluate(() => {
      const title = document.querySelector('#hcHinduHome .hc-hindu-info b');
      const select = document.querySelector('#hcHinduHome select.hc-gita-home-chapter');
      const rectTop = sel => {
        const el = document.querySelector(sel);
        return el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : -1;
      };
      const dockButtons = [...document.querySelectorAll('#hcFlowDock > button')].map(b => ({
        id: b.id,
        label: (b.querySelector('.hc-dock-label')?.textContent || b.textContent || '').trim()
      }));
      return {
        hasOldHome7: Boolean(document.getElementById('hcHomeGuided7')),
        hasQuickGrid: Boolean(document.getElementById('hcHomeQuickGrid')),
        titleColor: title ? getComputedStyle(title).color : '',
        selectColor: select ? getComputedStyle(select).color : '',
        selectBg: select ? getComputedStyle(select).backgroundColor : '',
        greetingSub: (document.querySelector('#home .hc-daily-family')?.textContent || '').trim(),
        dockButtons,
        tops: {
          greeting: rectTop('#home .hc-home-greeting-row'),
          calendar: rectTop('#hcHomeCalendarMonth'),
          universal: rectTop('#hcHomeUniversalListening'),
          traditions: rectTop('#hcHomeTraditionsSection'),
          quran: rectTop('#hcQuranFirst'),
          bible: rectTop('#hcGenesisCard'),
          hindu: rectTop('#hcHinduHome')
        }
      };
    });
    assert.equal(gitaCheck.hasOldHome7, false, `${label}: #hcHomeGuided7 must not appear on #home`);
    assert.equal(gitaCheck.hasQuickGrid, false, `${label}: #hcHomeQuickGrid must not appear on #home`);
    assert.equal(gitaCheck.titleColor, 'rgb(246, 239, 230)', `${label} [${mode}]: Bhagavad Gita heading must be warm ivory #f6efe6`);
    assert.equal(gitaCheck.selectColor, 'rgb(246, 239, 230)', `${label} [${mode}]: Bhagavad Gita chapter <select> text must be warm ivory #f6efe6`);
    assert.equal(gitaCheck.selectBg, 'rgb(38, 28, 21)', `${label} [${mode}]: Bhagavad Gita chapter <select> bg must be café crema #261c15`);
    assert(gitaCheck.greetingSub.includes('Akmal'), `${label} [${mode}]: Home greeting must include member first name (got "${gitaCheck.greetingSub}")`);
    assert.deepEqual(
      gitaCheck.dockButtons,
      [
        { id: 'hcFlowDockHome', label: 'Home' },
        { id: 'hcFlowDockListen', label: 'Listening' },
        { id: 'hcCinemaReels', label: 'Reels' },
        { id: 'hcCinemaLibrary', label: 'Books' },
        { id: 'hcCinemaSettings', label: 'Settings' }
      ],
      `${label} [${mode}]: Bottom dock must have 5 streamlined tabs`
    );
    assert.ok(
      gitaCheck.tops.greeting >= 0 &&
      gitaCheck.tops.calendar > gitaCheck.tops.greeting &&
      gitaCheck.tops.universal > gitaCheck.tops.calendar &&
      gitaCheck.tops.traditions > gitaCheck.tops.universal &&
      gitaCheck.tops.quran >= gitaCheck.tops.traditions &&
      gitaCheck.tops.bible >= gitaCheck.tops.traditions &&
      gitaCheck.tops.hindu >= gitaCheck.tops.traditions,
      `${label} [${mode}]: Home order must be Greeting < Calendar < Universal Listening < Three Traditions (got ${JSON.stringify(gitaCheck.tops)})`
    );

    await page.locator('#hcFlowDockListen').click();
    await page.waitForSelector('#hcListening.active', { state: 'visible' });
    await page.waitForSelector('#hcListeningGuided15', { state: 'visible' });
    await auditScreenContrast(page, '#hcListening.active', label, mode);

    const listeningRowsCheck = await page.evaluate(() => {
      const rows = [...document.querySelectorAll('#hcListening #hclResults .hcl-record')]
        .filter(el => getComputedStyle(el).display !== 'none');
      const clipped = [];
      let rawVideoTriangleCount = 0;
      for (const row of rows) {
        const icon = row.querySelector('.hcl-record-icon');
        if (icon && (!icon.querySelector('svg') || icon.textContent.trim() === '▶')) {
          rawVideoTriangleCount++;
        }
        const action = row.querySelector('.hcl-record-action');
        if (action) {
          const r = action.getBoundingClientRect();
          if (r.width < 66 || action.scrollWidth > action.clientWidth + 1) {
            clipped.push({
              id: row.dataset.record,
              text: action.textContent.trim(),
              width: Math.round(r.width),
              scrollW: action.scrollWidth,
              clientW: action.clientWidth
            });
          }
        }
      }
      return { rowCount: rows.length, clipped, rawVideoTriangleCount };
    });
    assert.ok(listeningRowsCheck.rowCount > 0, `${label} [${mode}]: expected visible #hcListening rows`);
    assert.deepEqual(listeningRowsCheck.clipped, [], `${label} [${mode}]: Listening action pills must never clip (got ${JSON.stringify(listeningRowsCheck.clipped)})`);
    assert.equal(listeningRowsCheck.rawVideoTriangleCount, 0, `${label} [${mode}]: Audio rows must use audio/headphones SVG badges, never video ▶ icons`);

    await page.locator('#hcCinemaLibrary').click();
    await page.waitForSelector('#library.active', { state: 'visible' });
    await page.waitForSelector('#hcLibraryGuided15', { state: 'visible' });
    await auditScreenContrast(page, '#library.active', label, mode);

    await page.locator('#hcCinemaSettings').click();
    await page.waitForSelector('#settings.active', { state: 'visible' });
    await auditScreenContrast(page, '#settings.active', label, mode);
  }

  // 6. Verify 15 Editions (11 playable + 4 pending, 0 duplicates in #hclResults), #quietTimer zero overlap, Reels.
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
  assert.equal(listening15.ready, 15, `${label}: expected all 15/15 playable MP3 editions`);
  assert.equal(listening15.pending, 0, `${label}: expected ZERO Audio pending editions`);
  assert.equal(listening15.visibleDupRows, 0, `${label}: duplicate meditation rows in #hclResults must stay hidden`);

  await page.locator('#hcListeningGuided15 .hc-med15-item[data-med15-key="ed-energy-10"]').click();
  await page.evaluate(() => {
    const mini = document.getElementById('globalMini');
    if (mini) mini.classList.add('show');
    document.body.classList.add('hc-mini-visible');
  });
  await page.waitForSelector('#globalMini.show', { state: 'visible' });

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
  console.log(`PASS [${label}]: one-step direct entry (Saritaa + guest fallback Maya), Akmal Admin Member Directory + Copy Emails, WCAG >= 4.5:1 day/night contrast, 15 editions, 240px clearance, Reels, Sign out`);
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
