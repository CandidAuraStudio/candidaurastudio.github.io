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

  const GUIDED_MEDITATIONS_15 = [
    { key: 'hcl-wake', title: 'Deep Wake Up', meta: '10 min · Morning guided breath', url: 'https://d2ol7oe51mr4n9.cloudfront.net/user_3IG4Dqurc9uVifJQecwifzNzNg3/f4d262f6-56fe-40e3-84ea-930c11fe7c54.mp3', duration: 600 },
    { key: 'hcl-noon', title: 'Noon Reset', meta: '40 min · Midday guided breath', url: 'https://d2ol7oe51mr4n9.cloudfront.net/user_3IG4Dqurc9uVifJQecwifzNzNg3/b7f691a0-16a1-4449-b143-38e7b3be74df.mp3', duration: 2400 },
    { key: 'hcl-evening', title: 'Evening Release', meta: '60 min · Evening guided breath', url: 'https://d2ol7oe51mr4n9.cloudfront.net/user_3IG4Dqurc9uVifJQecwifzNzNg3/93c0e1fe-0e8b-4e7e-9277-47edf8dd0b63.mp3', duration: 3600 },
    { key: 'hcl-sleep', title: 'Deep Sleep', meta: '60 min · Night restful meditation', url: 'https://d2ol7oe51mr4n9.cloudfront.net/user_3IG4Dqurc9uVifJQecwifzNzNg3/74f43c24-d734-4ace-b1d0-f1c3263cb299.mp3', duration: 3600 },
    { key: 'allahuAkmal', title: 'Allahu Hu - Breath Reflection', meta: 'Akmal · 24:32 · Guided devotional meditation', url: './media/voice/Allahu_Hu_Breath_Reflection_Akmal.m4a', duration: 1472 },
    { key: 'deep', title: 'Deep Stillness', meta: '17 min · Long quiet meditation', url: 'https://d2ol7oe51mr4n9.cloudfront.net/user_3IG4Dqurc9uVifJQecwifzNzNg3/e13e7587-23c0-408a-9f0c-b75177ce8fbe.mp3', duration: 1020 },
    { key: 'mantra', title: 'Mantra Bed', meta: '8 min · Steady contemplative chant', url: 'https://d2ol7oe51mr4n9.cloudfront.net/user_3IG4Dqurc9uVifJQecwifzNzNg3/24c10e62-fbde-483b-bb36-5646c5715d2d.mp3', duration: 480 },
    { key: 'ed-energy-10', title: '10 Minute Energy Breathwork Routine', meta: '10 min · Breath of Fire & Funnel breathing', url: '', duration: 600 },
    { key: 'ed-ego-432', title: '15 Min Quiet the Ego Mind — 432Hz', meta: '15 min · 3 rounds + 432Hz music', url: '', duration: 900 },
    { key: 'ed-retention-15', title: '15 Min Long Retention Breathwork', meta: '15 min · 3 rounds with extended breath holds', url: './media/meditations/edition-10-long-retention-breathwork.mp3', duration: 1590 },
    { key: 'ed-dmt-15', title: '15 Min Psychedelic Breathwork for DMT Release', meta: '15 min · 3 rounds + retentions', url: './media/meditations/edition-11-psychedelic-dmt-breathwork.mp3', duration: 1134 },
    { key: 'ed-ancient-15', title: '15 Min Ancient Technique Breathwork', meta: '15 min · 5 rounds shamanic breathing', url: './media/meditations/edition-12-ancient-technique-breathwork.mp3', duration: 1464 },
    { key: 'ed-manifest-15', title: '15 Min Manifest Elevated Emotions', meta: '15 min · Heart-centered gratitude breathwork', url: '', duration: 900 },
    { key: 'ed-gentle-20', title: '20 Min Gentle Breathwork Journey', meta: '20 min · Slow rhythmic nasal/mouth journey', url: '', duration: 1200 },
    { key: 'ed-rewire-40', title: '40 Min Rewire Subconscious Mind Journey', meta: '40 min · Connected breath + affirmations', url: './media/meditations/edition-15-rewire-subconscious-journey.mp3', duration: 3600 }
  ];

  const DEDUP_LISTENING_RECORD_IDS = new Set([
    'guided-wake', 'guided-noon', 'guided-evening', 'guided-sleep',
    'allahu', 'mantra', 'sound-deep', 'sound-allahuAkmal', 'sound-mantra'
  ]);

  function ensureGuidedTracksRegistered() {
    try {
      if (typeof soundLabTracks === 'undefined' || !soundLabTracks) return;
      for (const item of GUIDED_MEDITATIONS_15) {
        if (!item.url) continue;
        if (!soundLabTracks[item.key]) {
          soundLabTracks[item.key] = {
            title: item.title,
            desc: item.meta,
            url: item.url,
            duration: item.duration
          };
        }
      }
    } catch (_) {}
  }

  function playGuidedMeditation(key) {
    const item = GUIDED_MEDITATIONS_15.find(x => x.key === key);
    if (item && !item.url) return;
    ensureGuidedTracksRegistered();
    try {
      if (typeof window.hcQuickPlaySound === 'function') {
        const res = window.hcQuickPlaySound(key);
        if (res && typeof res.catch === 'function') res.catch(() => {});
      }
    } catch (_) {}
    syncGuidedMeditationCards();
  }

  window.hcPlayMeditationMp3 = playGuidedMeditation;

  function createGuidedMeditationsCard(cardId) {
    const existing = document.getElementById(cardId);
    if (existing) return existing;
    const section = document.createElement('section');
    section.id = cardId;
    section.className = 'hc-med15-card';
    section.setAttribute('aria-label', 'Guided Meditations & Breathwork (15 Editions)');

    const head = document.createElement('div');
    head.className = 'hc-med15-head';
    head.innerHTML =
      '<div>' +
        '<span class="hc-med15-kicker">AUDIO LIBRARY · 15 EDITIONS</span>' +
        '<h2 class="hc-med15-title">Guided Meditations &amp; Breathwork (15 Editions)</h2>' +
      '</div>';

    const list = document.createElement('div');
    list.className = 'hc-med15-list';

    GUIDED_MEDITATIONS_15.forEach((item, idx) => {
      const hasAudio = Boolean(item.url);
      const row = document.createElement(hasAudio ? 'button' : 'div');
      if (hasAudio) row.type = 'button';
      row.className = 'hc-med15-item' + (hasAudio ? '' : ' is-pending');
      row.dataset.med15Key = item.key;
      row.dataset.med15Status = hasAudio ? 'ready' : 'pending';
      if (hasAudio) {
        row.setAttribute('aria-label', 'Play ' + item.title + ' (' + item.meta + ')');
      } else {
        row.setAttribute('aria-label', item.title + ' — Audio pending');
      }
      row.innerHTML =
        '<span class="hc-med15-num" aria-hidden="true">' + (idx + 1) + '</span>' +
        '<span class="hc-med15-copy"><strong></strong><small></small></span>' +
        '<span class="hc-med15-action' + (hasAudio ? '' : ' is-pending') + '">' + (hasAudio ? 'Play' : 'Audio pending') + '</span>';
      row.querySelector('strong').textContent = item.title;
      row.querySelector('small').textContent = item.meta;
      if (hasAudio) {
        row.addEventListener('click', () => playGuidedMeditation(item.key));
      }
      list.appendChild(row);
    });

    section.append(head, list);
    return section;
  }

  function syncGuidedMeditationCards() {
    const activeKey = typeof currentSoundKey === 'string' ? currentSoundKey : '';
    const isPlaying = Boolean(
      typeof soundLabAudio !== 'undefined' &&
      soundLabAudio &&
      !soundLabAudio.paused &&
      activeKey
    );
    for (const btn of document.querySelectorAll('.hc-med15-item[data-med15-status="ready"]')) {
      const playingThis = isPlaying && btn.dataset.med15Key === activeKey;
      btn.classList.toggle('is-playing', playingThis);
      btn.setAttribute('aria-pressed', playingThis ? 'true' : 'false');
      const action = btn.querySelector('.hc-med15-action');
      if (action) action.textContent = playingThis ? 'Pause' : 'Play';
    }
  }

  function dedupeListeningResults() {
    const results = document.getElementById('hclResults');
    if (!results) return;
    for (const row of results.querySelectorAll('.hcl-record[data-record]')) {
      const id = row.dataset.record || '';
      if (DEDUP_LISTENING_RECORD_IDS.has(id)) {
        row.classList.add('hc-dedup-hidden');
      }
    }
    for (const group of results.querySelectorAll('.hcl-group')) {
      const visibleRows = group.querySelectorAll('.hcl-record:not(.hc-dedup-hidden)');
      const hasEmptyText = group.querySelector('.hcl-empty');
      group.classList.toggle('hc-dedup-group-hidden', visibleRows.length === 0 && !hasEmptyText);
    }
  }

  function mountHomeQuickGrid() {
    const paths = document.getElementById('hcCorePathsClassic');
    if (!paths || document.getElementById('hcHomeQuickGrid')) return;
    const grid = document.createElement('nav');
    grid.id = 'hcHomeQuickGrid';
    grid.className = 'hc-quick-access-grid';
    grid.setAttribute('aria-label', 'Quick access');

    const tiles = [
      { id: 'meditations', label: 'All 15 Meditations', sub: 'Guided & breathwork', action: () => {
        if (typeof window.hcOpenAllListening === 'function') window.hcOpenAllListening();
        else if (typeof window.show === 'function') window.show('hcListening');
      }},
      { id: 'quran', label: 'Qur’an', sub: 'Surahs & audio', action: () => {
        const q = document.getElementById('hcQuranFirst');
        if (q) q.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else if (typeof window.hcOpenQuranStudy === 'function') window.hcOpenQuranStudy();
      }},
      { id: 'bible', label: 'Bible', sub: 'Genesis reader', action: () => {
        const b = document.getElementById('hcGenesisCard');
        if (b) b.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }},
      { id: 'gita', label: 'Bhagavad Gita', sub: '18 chapters', action: () => {
        const g = document.getElementById('hcHinduHome');
        if (g) g.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }},
      { id: 'books', label: 'Bookshelf', sub: 'Read & listen', action: () => window.show?.('library') },
      { id: 'nature', label: 'Nature', sub: 'Ambient sound', action: () => {
        if (typeof window.openSoundLab === 'function') window.openSoundLab();
        else window.show?.('soundHub');
      }},
      { id: 'kitchen', label: 'Kitchen', sub: 'Recipes & guides', action: () => {
        const home = document.getElementById('home');
        if (home && typeof window.hcBubbleHome?.detail === 'function') {
          window.hcBubbleHome.detail('recipes', 'Kitchen');
        } else {
          const btn = document.querySelector('#hcFlowExploreGrid button[aria-label="Open Recipes"]');
          if (btn) btn.click();
        }
      }},
      { id: 'explore', label: 'Explore', sub: 'All experiences', action: () => {
        if (typeof window.hcFlow?.openExplore === 'function') window.hcFlow.openExplore();
      }}
    ];

    for (const tile of tiles) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hc-quick-access-tile';
      btn.dataset.hcQuick = tile.id;
      const title = document.createElement('strong');
      title.textContent = tile.label;
      const sub = document.createElement('small');
      sub.textContent = tile.sub;
      btn.append(title, sub);
      btn.addEventListener('click', tile.action);
      grid.appendChild(btn);
    }

    const hero = paths.querySelector('.hc-path-hero');
    if (hero) hero.insertAdjacentElement('afterend', grid);
    else paths.appendChild(grid);
  }

  function mountGuidedMeditationsCards() {
    ensureGuidedTracksRegistered();

    // Remove legacy duplicate #hcHomeGuided7 card on #home if ever present.
    const oldHome7 = document.getElementById('hcHomeGuided7');
    if (oldHome7) oldHome7.remove();

    // Mount compact Quick-Access grid on #home.
    mountHomeQuickGrid();

    // 1. Pin unified Guided Meditations & Breathwork (15 Editions) at the top of All Listening (#hcListening).
    const listeningPage = document.querySelector('#hcListening .hcl-page');
    if (listeningPage && !document.getElementById('hcListeningGuided15')) {
      const card = createGuidedMeditationsCard('hcListeningGuided15');
      const heading = listeningPage.querySelector('.hcl-heading');
      if (heading) heading.insertAdjacentElement('afterend', card);
      else listeningPage.prepend(card);
    }

    // 2. Pin unified Guided Meditations & Breathwork (15 Editions) at the top of Library (#library).
    const library = document.getElementById('library');
    if (library && !document.getElementById('hcLibraryGuided15')) {
      const card = createGuidedMeditationsCard('hcLibraryGuided15');
      const intro = library.querySelector('.library-intro');
      if (intro) intro.insertAdjacentElement('afterend', card);
      else library.prepend(card);
    }

    // Deduplicate All Listening rows so the 7 base editions never appear twice.
    dedupeListeningResults();
    const results = document.getElementById('hclResults');
    if (results && !results.dataset.hcDedupObserved && typeof MutationObserver === 'function') {
      results.dataset.hcDedupObserved = '1';
      new MutationObserver(() => dedupeListeningResults()).observe(results, { childList: true });
    }

    if (typeof soundLabAudio !== 'undefined' && soundLabAudio && !soundLabAudio.dataset.hcMed15Wired) {
      soundLabAudio.dataset.hcMed15Wired = '1';
      soundLabAudio.addEventListener('play', syncGuidedMeditationCards);
      soundLabAudio.addEventListener('pause', syncGuidedMeditationCards);
      soundLabAudio.addEventListener('ended', syncGuidedMeditationCards);
    }
    syncGuidedMeditationCards();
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
      mountGuidedMeditationsCards();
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
    ensureSettingsAccountRow();
    wireEvents();
    hideLegacyPreviewChrome();
    mountGuidedMeditationsCards();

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
