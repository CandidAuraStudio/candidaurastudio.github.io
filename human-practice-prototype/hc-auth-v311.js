/* HeartClear v311 — Invite-only Supabase Email Auth gate & visible UI cleanup.
   Uses ONLY public SUPABASE_URL and SUPABASE_ANON_KEY (zero service_role tokens).
   Signups are disabled server-side (disable_signup: true) and client-side (shouldCreateUser: false). */
(function () {
  'use strict';
  if (window.__hcAuthV311Loaded) return;
  window.__hcAuthV311Loaded = true;

  const SUPABASE_URL = 'https://usowucqnxbzwleoyngty.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVzb3d1Y3FueGJ6d2xlb3luZ3R5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwODM4NDAsImV4cCI6MjExMjY1OTg0MH0.28fRSq21z0cXKj7vGlEHSeZF2vkoGzl9cUO5Cyd0uS8';
  const SUPABASE_CDN_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
  const STORAGE_KEY = 'sb-usowucqnxbzwleoyngty-auth-token';
  const PENDING_NAME_KEY = 'hcPendingAuthFirstNameV311';
  const PRODUCTION_REDIRECT_URL = 'https://candidaurastudio.github.io/human-practice-prototype/';

  let supabaseClient = null;
  let currentSession = null;
  let isLocked = true;
  let isReady = false;
  let nameSyncInFlight = null;
  let sdkLoadPromise = null;

  function getRedirectUrl() {
    try {
      const { protocol, hostname, origin, pathname } = window.location;
      if (hostname === 'localhost' || hostname === '127.0.0.1') {
        const cleanPath = pathname.endsWith('/') || pathname.endsWith('.html') ? pathname : pathname + '/';
        return origin + cleanPath;
      }
      if (protocol === 'https:') {
        return PRODUCTION_REDIRECT_URL;
      }
    } catch (_) {}
    return PRODUCTION_REDIRECT_URL;
  }

  function readPersistedSession() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const session = parsed && parsed.currentSession ? parsed.currentSession : parsed;
      if (
        session &&
        typeof session.access_token === 'string' &&
        session.access_token.length > 0 &&
        session.user &&
        typeof session.user.email === 'string' &&
        session.user.email.includes('@')
      ) {
        return session;
      }
    } catch (_) {}
    return null;
  }

  function clearPersistedSession() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(PENDING_NAME_KEY);
    } catch (_) {}
  }

  function getPendingFirstName() {
    try {
      return String(window.localStorage.getItem(PENDING_NAME_KEY) || '').trim();
    } catch (_) {
      return '';
    }
  }

  function setPendingFirstName(name) {
    try {
      const clean = String(name || '').trim().slice(0, 60);
      if (clean) window.localStorage.setItem(PENDING_NAME_KEY, clean);
      else window.localStorage.removeItem(PENDING_NAME_KEY);
    } catch (_) {}
  }

  function getUserFullName(user) {
    if (!user) return '';
    const meta = user.user_metadata || {};
    return String(meta.full_name || meta.first_name || meta.name || '').trim();
  }

  function getDisplayIdentity(user) {
    if (!user) return '';
    return getUserFullName(user) || String(user.email || '').trim();
  }

  function getGreetingPrefix() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'Good morning';
    if (hour >= 12 && hour < 17) return 'Good afternoon';
    if (hour >= 17 && hour < 21) return 'Good evening';
    return 'Good night';
  }

  function openBreathWithPreset(cadence) {
    try {
      if (typeof window.hcOpenBreathPacer === 'function') window.hcOpenBreathPacer();
      else if (typeof window.show === 'function') window.show('quietTimer');
      if (cadence && typeof window.hcSelectBreathPreset === 'function') {
        window.hcSelectBreathPreset(cadence);
      }
    } catch (_) {}
  }

  function openDailyReflectionSection() {
    try {
      if (typeof window.show === 'function') window.show('practices');
      window.requestAnimationFrame(() => {
        const card = document.getElementById('hcDailyReflectionCard');
        if (card && typeof card.scrollIntoView === 'function') {
          card.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    } catch (_) {}
  }

  function openReelsSection() {
    try {
      if (typeof window.hcOpenReels === 'function') window.hcOpenReels();
      else if (typeof window.show === 'function') window.show('hcReels');
    } catch (_) {}
  }

  function buildHomeCoreHub() {
    const home = document.getElementById('home');
    if (!home) return null;
    let hub = document.getElementById('hcHomeCoreHub');
    if (hub) return hub;
    hub = document.createElement('div');
    hub.id = 'hcHomeCoreHub';
    hub.className = 'hc-core-hub';
    hub.innerHTML =
      '<header class="hc-core-header">' +
        '<div class="hc-core-brand">' +
          '<span class="hc-core-brand-mark" aria-hidden="true"><img src="./icon.svg?v=297" width="22" height="22" alt=""></span>' +
          '<span class="hc-core-brand-name">HeartClear</span>' +
        '</div>' +
        '<h1 id="hcCoreGreeting" class="hc-core-greeting">Welcome</h1>' +
        '<p class="hc-core-subtitle">A calm space for breath, daily reflection, and quiet presence.</p>' +
      '</header>' +
      '<div class="hc-core-grid" role="region" aria-label="Core HeartClear practices">' +
        '<article id="hcCoreBreathCard" class="hc-core-card">' +
          '<div class="hc-core-card-top">' +
            '<span class="hc-core-badge">Breath</span>' +
            '<span class="hc-core-meta">Pacing ring · chimes</span>' +
          '</div>' +
          '<h2 class="hc-core-card-title">Breathwork</h2>' +
          '<p class="hc-core-card-desc">Follow a gentle pacing ring at your own rhythm, with optional soft harmonic chimes.</p>' +
          '<div class="hc-core-presets" role="group" aria-label="Quick breathwork cadences">' +
            '<button type="button" class="hc-core-chip" data-hc-breath="4,4,4,4">Box 4-4-4-4</button>' +
            '<button type="button" class="hc-core-chip" data-hc-breath="4,7,8,0">4-7-8 Relax</button>' +
            '<button type="button" class="hc-core-chip" data-hc-breath="5.5,0,5.5,0">Coherent 5.5</button>' +
          '</div>' +
          '<button type="button" id="hcCoreOpenBreathBtn" class="hc-core-cta hc-core-cta-primary">Start Breathwork</button>' +
        '</article>' +
        '<article id="hcCoreReflectionCard" class="hc-core-card">' +
          '<div class="hc-core-card-top">' +
            '<span class="hc-core-badge">Check-in</span>' +
            '<span id="hcCoreStreakPill" class="hc-core-streak">0 day streak</span>' +
          '</div>' +
          '<h2 class="hc-core-card-title">Daily Reflection</h2>' +
          '<p id="hcCoreReflectionSummary" class="hc-core-card-desc">Pause for a one-tap mood check-in and a private note, saved quietly on this device.</p>' +
          '<button type="button" id="hcCoreOpenReflectionBtn" class="hc-core-cta">Open Daily Reflection</button>' +
        '</article>' +
        '<article id="hcCoreReelsCard" class="hc-core-card">' +
          '<div class="hc-core-card-top">' +
            '<span class="hc-core-badge">Watch</span>' +
            '<span class="hc-core-meta">Swipe gently</span>' +
          '</div>' +
          '<h2 class="hc-core-card-title">Reels</h2>' +
          '<p class="hc-core-card-desc">Short, unhurried clips for awareness and quiet reflection—mute or unmute anytime.</p>' +
          '<button type="button" id="hcCoreOpenReelsBtn" class="hc-core-cta">Watch Reels</button>' +
        '</article>' +
      '</div>';

    home.prepend(hub);

    hub.addEventListener('click', (event) => {
      const presetBtn = event.target.closest('button[data-hc-breath]');
      if (presetBtn) {
        openBreathWithPreset(presetBtn.dataset.hcBreath);
        return;
      }
      if (event.target.closest('#hcCoreOpenBreathBtn')) {
        openBreathWithPreset('');
        return;
      }
      if (event.target.closest('#hcCoreOpenReflectionBtn')) {
        openDailyReflectionSection();
        return;
      }
      if (event.target.closest('#hcCoreOpenReelsBtn')) {
        openReelsSection();
      }
    });

    return hub;
  }

  function syncHomeCoreHub() {
    const greetingEl = document.getElementById('hcCoreGreeting');
    if (greetingEl) {
      const name = currentSession && currentSession.user ? getUserFullName(currentSession.user) : '';
      const prefix = getGreetingPrefix();
      greetingEl.textContent = name ? prefix + ', ' + name : prefix;
    }

    const streakEl = document.getElementById('hcCoreStreakPill');
    const summaryEl = document.getElementById('hcCoreReflectionSummary');
    if (streakEl || summaryEl) {
      let streakText = '';
      const liveStreak = document.getElementById('hcReflectionStreak');
      if (liveStreak && liveStreak.textContent) {
        streakText = liveStreak.textContent.trim();
      }
      if (streakEl) {
        streakEl.textContent = streakText || '0 day streak';
      }
      if (summaryEl) {
        let todayMood = '';
        try {
          const raw = window.localStorage.getItem('heartclearDailyReflectionV1');
          if (raw) {
            const parsed = JSON.parse(raw);
            const dt = new Date();
            const key = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
            const entry = parsed && parsed.entries && parsed.entries[key];
            if (entry && entry.mood) {
              todayMood = String(entry.mood).charAt(0).toUpperCase() + String(entry.mood).slice(1);
            }
          }
        } catch (_) {}
        summaryEl.textContent = todayMood
          ? 'Checked in today feeling ' + todayMood + '. Add or update your private note anytime.'
          : 'Pause for a one-tap mood check-in and a private note, saved quietly on this device.';
      }
    }
  }

  function hideLegacyPreviewChrome() {
    try {
      const settingsRows = document.querySelectorAll('#settings .setting-row');
      for (const row of settingsRows) {
        if (row.id === 'hcSettingsAuthRow') continue;
        const strong = row.querySelector('strong');
        if (strong && /account preview|device time/i.test(strong.textContent || '')) {
          row.classList.add('hc-auth-hide-legacy-preview');
        }
      }
      const moreButtons = document.querySelectorAll('#home .hc-home-more-content button');
      for (const btn of moreButtons) {
        if (/account preview/i.test(btn.textContent || '')) {
          btn.classList.add('hc-auth-hide-legacy-preview');
        }
      }
      const lifetime = document.getElementById('hcLifetimeHomeNote');
      if (lifetime) lifetime.classList.add('hc-auth-hide-legacy-preview');
    } catch (_) {}
  }

  function pauseAllActiveMedia() {
    try {
      if (typeof window.hcReelStop === 'function') window.hcReelStop();
    } catch (_) {}
    try {
      if (typeof window.hcStopClosingStillness === 'function') window.hcStopClosingStillness(true);
    } catch (_) {}
    try {
      for (const el of document.querySelectorAll('audio, video')) {
        if (typeof el.pause === 'function' && !el.paused) el.pause();
      }
    } catch (_) {}
  }

  function buildGateMarkup() {
    let gate = document.getElementById('hcAuthGate');
    if (gate) return gate;
    gate = document.createElement('section');
    gate.id = 'hcAuthGate';
    gate.setAttribute('role', 'dialog');
    gate.setAttribute('aria-modal', 'true');
    gate.setAttribute('aria-labelledby', 'hcAuthTitle');
    gate.innerHTML =
      '<div class="hc-auth-card">' +
        '<div class="hc-auth-brand">' +
          '<div class="hc-auth-emblem" aria-hidden="true">' +
            '<img src="./icon.svg?v=297" width="36" height="36" alt="">' +
          '</div>' +
          '<div class="hc-auth-kicker">Invite-Only Access</div>' +
          '<h1 id="hcAuthTitle" class="hc-auth-title">Welcome to HeartClear</h1>' +
          '<p class="hc-auth-subtitle">Enter your invited email to receive a sign-in link or verify with your 6-digit email code.</p>' +
        '</div>' +
        '<form id="hcAuthRequestForm" class="hc-auth-form" novalidate>' +
          '<div class="hc-auth-field">' +
            '<label for="hcAuthFirstName">First Name <span>(optional)</span></label>' +
            '<input id="hcAuthFirstName" class="hc-auth-input" type="text" maxlength="60" autocomplete="given-name" placeholder="Your first name">' +
          '</div>' +
          '<div class="hc-auth-field">' +
            '<label for="hcAuthEmail">Email Address</label>' +
            '<input id="hcAuthEmail" class="hc-auth-input" type="email" maxlength="200" autocomplete="email" inputmode="email" required placeholder="you@example.com">' +
          '</div>' +
          '<button id="hcAuthSendBtn" class="hc-auth-btn hc-auth-btn-primary" type="submit">Send Sign-In Link</button>' +
        '</form>' +
        '<div class="hc-auth-divider" aria-hidden="true"><span>Or enter your 6-digit email code</span></div>' +
        '<form id="hcAuthVerifyForm" class="hc-auth-form" novalidate>' +
          '<div class="hc-auth-field">' +
            '<label for="hcAuthOtpCode">6-Digit Email Code</label>' +
            '<input id="hcAuthOtpCode" class="hc-auth-input hc-auth-otp-input" type="text" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" placeholder="000000" aria-describedby="hcAuthStatus">' +
          '</div>' +
          '<button id="hcAuthVerifyBtn" class="hc-auth-btn hc-auth-btn-secondary" type="submit">Verify 6-Digit Code</button>' +
        '</form>' +
        '<div id="hcAuthStatus" class="hc-auth-status" role="status" aria-live="polite" hidden></div>' +
        '<p class="hc-auth-footnote">HeartClear is currently invite-only. Your session stays signed in on this device.</p>' +
      '</div>';
    document.body.appendChild(gate);
    return gate;
  }

  function buildHeaderPill() {
    let bar = document.getElementById('hcAuthBar');
    if (bar) return bar;
    bar = document.createElement('div');
    bar.id = 'hcAuthBar';
    bar.className = 'hc-auth-bar';
    bar.hidden = true;
    bar.innerHTML =
      '<div id="hcAuthPill" class="hc-auth-pill" role="region" aria-label="Account status">' +
        '<span class="hc-auth-pill-dot" aria-hidden="true"></span>' +
        '<span id="hcAuthIdentity" class="hc-auth-pill-text"></span>' +
        '<button type="button" id="hcAuthSignOutBtn" class="hc-auth-signout">Sign out</button>' +
      '</div>';
    const app = document.querySelector('.app');
    if (app) app.prepend(bar);
    else document.body.prepend(bar);
    return bar;
  }

  function ensureSettingsAccountRow() {
    let row = document.getElementById('hcSettingsAuthRow');
    if (row) return row;
    const stack = document.querySelector('#settings .hc-settings-stack');
    if (!stack) return null;
    row = document.createElement('div');
    row.id = 'hcSettingsAuthRow';
    row.className = 'setting-row';
    const info = document.createElement('div');
    const title = document.createElement('strong');
    title.textContent = 'Account';
    const sub = document.createElement('small');
    sub.id = 'hcSettingsAuthDetail';
    sub.textContent = 'Signed out';
    info.append(title, sub);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'hcSettingsAuthSignOutBtn';
    btn.className = 'offline-action';
    btn.textContent = 'Sign out';
    btn.addEventListener('click', handleSignOut);
    row.append(info, btn);
    stack.prepend(row);
    return row;
  }

  function setStatus(message, tone) {
    const el = document.getElementById('hcAuthStatus');
    if (!el) return;
    const text = String(message || '').trim();
    if (!text) {
      el.textContent = '';
      el.hidden = true;
      delete el.dataset.tone;
      return;
    }
    el.textContent = text;
    el.dataset.tone = tone || 'info';
    el.hidden = false;
  }

  function setAppInteractivity(locked) {
    const targets = [
      document.querySelector('.app'),
      document.getElementById('hcFlowDock'),
      document.getElementById('globalMini'),
      document.getElementById('hcMiniLibrary'),
      document.getElementById('hcFlowExplore')
    ];
    for (const node of targets) {
      if (!node) continue;
      if (locked) {
        node.setAttribute('aria-hidden', 'true');
        node.inert = true;
      } else {
        node.removeAttribute('aria-hidden');
        node.inert = false;
      }
    }
  }

  function applySessionState(session) {
    currentSession = session && session.user ? session : null;
    const gate = buildGateMarkup();
    const bar = buildHeaderPill();
    const settingsRow = ensureSettingsAccountRow();
    buildHomeCoreHub();
    const identityEl = document.getElementById('hcAuthIdentity');
    const settingsDetail = document.getElementById('hcSettingsAuthDetail');

    if (currentSession && currentSession.user) {
      isLocked = false;
      document.documentElement.classList.remove('hc-auth-locked');
      document.body.classList.remove('hc-auth-locked');
      document.documentElement.classList.add('hc-auth-unlocked');
      document.body.classList.add('hc-auth-unlocked');
      gate.hidden = true;
      setAppInteractivity(false);

      const display = getDisplayIdentity(currentSession.user);
      const email = String(currentSession.user.email || '').trim();
      if (identityEl) {
        identityEl.textContent = 'Signed in as ' + display;
        identityEl.title = email || display;
      }
      if (settingsDetail) {
        settingsDetail.textContent = display && email && display !== email
          ? 'Signed in as ' + display + ' (' + email + ')'
          : 'Signed in as ' + (display || email);
      }
      if (settingsRow) settingsRow.hidden = false;
      bar.hidden = false;
      hideLegacyPreviewChrome();
      syncHomeCoreHub();
    } else {
      isLocked = true;
      document.documentElement.classList.add('hc-auth-locked');
      document.body.classList.add('hc-auth-locked');
      document.documentElement.classList.remove('hc-auth-unlocked');
      document.body.classList.remove('hc-auth-unlocked');
      bar.hidden = true;
      if (identityEl) identityEl.textContent = '';
      if (settingsDetail) settingsDetail.textContent = 'Signed out';
      if (settingsRow) settingsRow.hidden = true;
      gate.hidden = false;
      setAppInteractivity(true);
    }
  }

  function classifyAuthError(error, context) {
    const rawMsg = String((error && (error.message || error.error_description || error.msg)) || '');
    const lower = rawMsg.toLowerCase();
    const code = String((error && (error.code || error.error_code)) || '').toLowerCase();
    const status = Number(error && error.status);

    if (context === 'otp_request') {
      if (
        code === 'otp_disabled' ||
        code === 'signup_disabled' ||
        code === 'user_not_found' ||
        lower.includes('signups not allowed') ||
        lower.includes('signup') ||
        lower.includes('not allowed') ||
        lower.includes('user not found') ||
        status === 422 ||
        status === 403
      ) {
        return {
          tone: 'invite',
          message: 'HeartClear is currently invite-only. This email address is not on the invitation list yet.'
        };
      }
      if (status === 429 || lower.includes('rate limit') || lower.includes('security purposes') || lower.includes('only request this after')) {
        return {
          tone: 'info',
          message: 'A sign-in email was recently sent. Please wait a moment before requesting another one.'
        };
      }
    }

    if (context === 'otp_verify') {
      if (
        code === 'otp_disabled' ||
        code === 'signup_disabled' ||
        lower.includes('signups not allowed')
      ) {
        return {
          tone: 'invite',
          message: 'HeartClear is currently invite-only. This email address is not on the invitation list yet.'
        };
      }
      if (
        lower.includes('expired') ||
        lower.includes('invalid') ||
        lower.includes('token') ||
        code === 'otp_expired' ||
        status === 400 ||
        status === 401 ||
        status === 403
      ) {
        return {
          tone: 'error',
          message: 'That 6-digit code could not be verified or has expired. Request a fresh sign-in link and try again.'
        };
      }
    }

    if (lower.includes('failed to fetch') || lower.includes('network') || lower.includes('load failed')) {
      return {
        tone: 'error',
        message: 'Could not reach HeartClear sign-in. Please check your internet connection and try again.'
      };
    }

    return {
      tone: 'error',
      message: rawMsg || 'Something went wrong. Please try again.'
    };
  }

  function cleanAuthUrlParams() {
    try {
      const url = new URL(window.location.href);
      const hasHashToken = /(?:^|[#&])(access_token|refresh_token|error|error_description|type)=/.test(url.hash || '');
      const hasCode = url.searchParams.has('code') || url.searchParams.has('token_hash') || url.searchParams.has('error');
      if (hasHashToken || hasCode) {
        url.searchParams.delete('code');
        url.searchParams.delete('token_hash');
        url.searchParams.delete('type');
        url.searchParams.delete('error');
        url.searchParams.delete('error_code');
        url.searchParams.delete('error_description');
        const clean = url.pathname + (url.search ? url.search : '');
        window.history.replaceState(null, '', clean);
      }
    } catch (_) {}
  }

  function readUrlAuthError() {
    try {
      const hashParams = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));
      const searchParams = new URLSearchParams(window.location.search || '');
      const desc = hashParams.get('error_description') || searchParams.get('error_description') || hashParams.get('error') || searchParams.get('error');
      return desc ? String(desc).replace(/\+/g, ' ').trim() : '';
    } catch (_) {
      return '';
    }
  }

  function waitForSupabaseSdk(allowRetryInject) {
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      return Promise.resolve(window.supabase);
    }
    if (sdkLoadPromise && !allowRetryInject) return sdkLoadPromise;

    sdkLoadPromise = new Promise((resolve) => {
      const existing = document.querySelector('script[src*="@supabase/supabase-js"]');
      let settled = false;
      const done = (lib) => {
        if (settled) return;
        settled = true;
        resolve(lib || null);
      };

      const checkReady = () => {
        if (window.supabase && typeof window.supabase.createClient === 'function') {
          done(window.supabase);
          return true;
        }
        return false;
      };

      if (checkReady()) return;

      if (!allowRetryInject && window.__hcSupabaseSdkState === 'error') {
        done(null);
        return;
      }

      if (existing && !allowRetryInject) {
        existing.addEventListener('load', () => done(window.supabase && window.supabase.createClient ? window.supabase : null), { once: true });
        existing.addEventListener('error', () => done(null), { once: true });
        window.setTimeout(() => done(window.supabase && window.supabase.createClient ? window.supabase : null), 300);
        return;
      }

      if (allowRetryInject) {
        const s = document.createElement('script');
        s.src = SUPABASE_CDN_URL;
        s.async = true;
        s.onload = () => done(window.supabase && window.supabase.createClient ? window.supabase : null);
        s.onerror = () => done(null);
        document.head.appendChild(s);
        window.setTimeout(() => done(window.supabase && window.supabase.createClient ? window.supabase : null), 4500);
        return;
      }

      done(null);
    });

    return sdkLoadPromise;
  }

  async function ensureClient(allowRetry) {
    if (supabaseClient) return supabaseClient;
    const lib = await waitForSupabaseSdk(Boolean(allowRetry));
    if (!lib || typeof lib.createClient !== 'function') return null;
    supabaseClient = lib.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: STORAGE_KEY
      }
    });
    return supabaseClient;
  }

  async function syncPendingFirstName(session, explicitName) {
    if (!session || !session.user) return session;
    const candidate = String(explicitName || getPendingFirstName() || '').trim().slice(0, 60);
    if (!candidate) return session;
    const existing = getUserFullName(session.user);
    if (existing === candidate) {
      setPendingFirstName('');
      return session;
    }
    if (!supabaseClient || !supabaseClient.auth || typeof supabaseClient.auth.updateUser !== 'function') {
      return session;
    }
    if (nameSyncInFlight) return nameSyncInFlight;
    nameSyncInFlight = (async () => {
      try {
        const { data, error } = await supabaseClient.auth.updateUser({
          data: { full_name: candidate }
        });
        if (!error && data && data.user) {
          setPendingFirstName('');
          return Object.assign({}, session, { user: data.user });
        }
      } catch (_) {}
      return session;
    })().finally(() => {
      nameSyncInFlight = null;
    });
    return nameSyncInFlight;
  }

  async function handleSendOtp(event) {
    event.preventDefault();
    const firstNameEl = document.getElementById('hcAuthFirstName');
    const emailEl = document.getElementById('hcAuthEmail');
    const sendBtn = document.getElementById('hcAuthSendBtn');
    const otpEl = document.getElementById('hcAuthOtpCode');

    const firstName = String((firstNameEl && firstNameEl.value) || '').trim();
    const email = String((emailEl && emailEl.value) || '').trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus('Please enter a valid email address.', 'error');
      if (emailEl) emailEl.focus();
      return;
    }

    if (firstName) setPendingFirstName(firstName);
    if (sendBtn) {
      sendBtn.disabled = true;
      sendBtn.textContent = 'Sending link…';
    }
    setStatus('Checking your invitation…', 'info');

    try {
      const client = await ensureClient(true);
      if (!client) {
        setStatus('Could not load sign-in service. Please check your internet connection and try again.', 'error');
        return;
      }

      const options = {
        shouldCreateUser: false,
        emailRedirectTo: getRedirectUrl()
      };
      if (firstName) {
        options.data = { full_name: firstName };
      }

      const { error } = await client.auth.signInWithOtp({ email, options });
      if (error) {
        const mapped = classifyAuthError(error, 'otp_request');
        setStatus(mapped.message, mapped.tone);
        return;
      }

      setStatus('Sign-in link sent to ' + email + '. Open the link in your email or enter your 6-digit code below.', 'success');
      if (otpEl) otpEl.focus();
    } catch (err) {
      const mapped = classifyAuthError(err, 'otp_request');
      setStatus(mapped.message, mapped.tone);
    } finally {
      if (sendBtn) {
        sendBtn.disabled = false;
        sendBtn.textContent = 'Send Sign-In Link';
      }
    }
  }

  async function handleVerifyOtp(event) {
    event.preventDefault();
    const firstNameEl = document.getElementById('hcAuthFirstName');
    const emailEl = document.getElementById('hcAuthEmail');
    const otpEl = document.getElementById('hcAuthOtpCode');
    const verifyBtn = document.getElementById('hcAuthVerifyBtn');

    const firstName = String((firstNameEl && firstNameEl.value) || '').trim();
    const email = String((emailEl && emailEl.value) || '').trim().toLowerCase();
    const token = String((otpEl && otpEl.value) || '').replace(/\D+/g, '').slice(0, 6);

    if (otpEl) otpEl.value = token;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus('Enter your invited email address above before verifying your code.', 'error');
      if (emailEl) emailEl.focus();
      return;
    }

    if (token.length !== 6) {
      setStatus('Please enter the 6-digit code from your email.', 'error');
      if (otpEl) otpEl.focus();
      return;
    }

    if (firstName) setPendingFirstName(firstName);
    if (verifyBtn) {
      verifyBtn.disabled = true;
      verifyBtn.textContent = 'Verifying…';
    }
    setStatus('Verifying your 6-digit code…', 'info');

    try {
      const client = await ensureClient(true);
      if (!client) {
        setStatus('Could not load sign-in service. Please check your internet connection and try again.', 'error');
        return;
      }

      let result = await client.auth.verifyOtp({ email, token, type: 'email' });
      if (result && result.error) {
        // Invited users entering a code from an initial invitation email may require type: 'invite'.
        const inviteTry = await client.auth.verifyOtp({ email, token, type: 'invite' });
        if (inviteTry && !inviteTry.error) {
          result = inviteTry;
        }
      }

      if (!result || result.error) {
        const mapped = classifyAuthError(result && result.error, 'otp_verify');
        setStatus(mapped.message, mapped.tone);
        return;
      }

      let activeSession = (result.data && result.data.session) || null;
      if (!activeSession) {
        const fetched = await client.auth.getSession();
        activeSession = (fetched && fetched.data && fetched.data.session) || null;
      }

      if (!activeSession || !activeSession.user) {
        setStatus('Verification succeeded. Please request a fresh link to complete sign-in.', 'info');
        return;
      }

      activeSession = await syncPendingFirstName(activeSession, firstName);
      if (otpEl) otpEl.value = '';
      setStatus('', 'info');
      applySessionState(activeSession);
      cleanAuthUrlParams();
    } catch (err) {
      const mapped = classifyAuthError(err, 'otp_verify');
      setStatus(mapped.message, mapped.tone);
    } finally {
      if (verifyBtn) {
        verifyBtn.disabled = false;
        verifyBtn.textContent = 'Verify 6-Digit Code';
      }
    }
  }

  async function handleSignOut() {
    const btn = document.getElementById('hcAuthSignOutBtn');
    if (btn) btn.disabled = true;
    pauseAllActiveMedia();
    try {
      if (supabaseClient && supabaseClient.auth && typeof supabaseClient.auth.signOut === 'function') {
        await supabaseClient.auth.signOut();
      }
    } catch (_) {}
    clearPersistedSession();
    const otpEl = document.getElementById('hcAuthOtpCode');
    if (otpEl) otpEl.value = '';
    applySessionState(null);
    setStatus('You have signed out of HeartClear.', 'info');
    if (btn) btn.disabled = false;
  }

  function wireEvents() {
    const reqForm = document.getElementById('hcAuthRequestForm');
    if (reqForm && !reqForm.dataset.hcWired) {
      reqForm.dataset.hcWired = '1';
      reqForm.addEventListener('submit', handleSendOtp);
    }
    const verifyForm = document.getElementById('hcAuthVerifyForm');
    if (verifyForm && !verifyForm.dataset.hcWired) {
      verifyForm.dataset.hcWired = '1';
      verifyForm.addEventListener('submit', handleVerifyOtp);
    }
    const otpEl = document.getElementById('hcAuthOtpCode');
    if (otpEl && !otpEl.dataset.hcWired) {
      otpEl.dataset.hcWired = '1';
      otpEl.addEventListener('input', () => {
        const clean = otpEl.value.replace(/\D+/g, '').slice(0, 6);
        if (otpEl.value !== clean) otpEl.value = clean;
      });
    }
    const signOutBtn = document.getElementById('hcAuthSignOutBtn');
    if (signOutBtn && !signOutBtn.dataset.hcWired) {
      signOutBtn.dataset.hcWired = '1';
      signOutBtn.addEventListener('click', handleSignOut);
    }
  }

  async function hydrateAuth() {
    const urlError = readUrlAuthError();
    if (urlError) {
      setStatus('Sign-in link could not be completed: ' + urlError, 'error');
      cleanAuthUrlParams();
    }

    const client = await ensureClient(false);
    if (!client) {
      isReady = true;
      return;
    }

    try {
      client.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_OUT') {
          clearPersistedSession();
          applySessionState(null);
          return;
        }
        if (session && session.user) {
          const synced = await syncPendingFirstName(session);
          applySessionState(synced);
          cleanAuthUrlParams();
        } else if (event === 'INITIAL_SESSION') {
          applySessionState(null);
        }
      });

      const { data } = await client.auth.getSession();
      const liveSession = (data && data.session) || null;
      if (liveSession && liveSession.user) {
        const synced = await syncPendingFirstName(liveSession);
        applySessionState(synced);
        cleanAuthUrlParams();
      } else {
        applySessionState(null);
      }
    } catch (_) {
      // Preserve offline persisted session if present; remain locked otherwise.
      applySessionState(readPersistedSession());
    } finally {
      isReady = true;
    }
  }

  function init() {
    buildGateMarkup();
    buildHeaderPill();
    buildHomeCoreHub();
    ensureSettingsAccountRow();
    wireEvents();
    hideLegacyPreviewChrome();

    // Keep Daily Reflection streak & summary synced when returning Home or saving a reflection.
    const homeEl = document.getElementById('home');
    if (homeEl && typeof MutationObserver === 'function') {
      new MutationObserver(() => {
        if (homeEl.classList.contains('active')) syncHomeCoreHub();
      }).observe(homeEl, { attributes: true, attributeFilter: ['class'] });
    }
    const streakNode = document.getElementById('hcReflectionStreak');
    if (streakNode && typeof MutationObserver === 'function') {
      new MutationObserver(() => syncHomeCoreHub()).observe(streakNode, { childList: true, characterData: true, subtree: true });
    }

    // Synchronous initial state avoids any unlocked flash for signed-out visitors
    // while allowing already signed-in PWA users to open smoothly offline.
    const persisted = readPersistedSession();
    applySessionState(persisted);

    hydrateAuth();
  }

  window.hcAuth = {
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    STORAGE_KEY,
    signOut: handleSignOut,
    getState() {
      const user = currentSession && currentSession.user ? currentSession.user : null;
      return {
        signedIn: !isLocked,
        locked: isLocked,
        ready: isReady,
        email: user ? String(user.email || '') : '',
        name: getUserFullName(user),
        displayIdentity: getDisplayIdentity(user),
        hasClient: Boolean(supabaseClient)
      };
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
