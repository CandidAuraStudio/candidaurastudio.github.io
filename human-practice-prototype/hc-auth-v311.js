/* HeartClear v318 — One-time Invite-Code login + Admin/Email Auth gate,
   automatic usage event logging, two-tier Settings dashboard, and unified 15-edition audio list.
   Uses ONLY public SUPABASE_URL and SUPABASE_ANON_KEY (zero service_role tokens).
   Signups remain disabled server-side (disable_signup: true) and client-side (shouldCreateUser: false). */
(function () {
  'use strict';
  if (window.__hcAuthV311Loaded) return;
  window.__hcAuthV311Loaded = true;

  const SUPABASE_URL = 'https://usowucqnxbzwleoyngty.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVzb3d1Y3FueGJ6d2xlb3luZ3R5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwODM4NDAsImV4cCI6MjExMjY1OTg0MH0.28fRSq21z0cXKj7vGlEHSeZF2vkoGzl9cUO5Cyd0uS8';
  const SUPABASE_CDN_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
  const STORAGE_KEY = 'sb-usowucqnxbzwleoyngty-auth-token';
  const PENDING_NAME_KEY = 'hcPendingAuthFirstNameV311';
  const MEMBER_SESSION_KEY = 'hcMemberSessionV318';
  const DEVICE_ID_KEY = 'hcDeviceMemberIdV318';
  const ADMIN_EMAIL = 'mathihul@gmail.com';
  const PRODUCTION_REDIRECT_URL = 'https://candidaurastudio.github.io/human-practice-prototype/';

  let supabaseClient = null;
  let currentSession = null;
  let currentMember = null;
  let isLocked = true;
  let isReady = false;
  let nameSyncInFlight = null;
  let sdkLoadPromise = null;
  let appOpenLoggedForSession = false;
  let lastLoggedScreen = '';
  let screenLogTimer = null;
  let lastAudioPlayKey = '';
  let lastAudioPlayAt = 0;
  let audioTrackingWired = false;
  let screenObserverWired = false;
  let myUsageLoading = false;
  let adminDashLoading = false;
  const audioPlayTrackers = new WeakMap();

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

  function generateUuidV4() {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        return window.crypto.randomUUID();
      }
    } catch (_) {}
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  function getOrCreateDeviceId() {
    try {
      const existing = String(window.localStorage.getItem(DEVICE_ID_KEY) || '').trim();
      if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(existing)) {
        return existing;
      }
      const created = generateUuidV4();
      window.localStorage.setItem(DEVICE_ID_KEY, created);
      return created;
    } catch (_) {
      return generateUuidV4();
    }
  }

  function readPersistedMemberSession() {
    try {
      const raw = window.localStorage.getItem(MEMBER_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (
        parsed &&
        typeof parsed.displayName === 'string' &&
        parsed.displayName.trim().length > 0 &&
        typeof parsed.inviteCode === 'string' &&
        parsed.inviteCode.trim().length > 0 &&
        (parsed.mode === 'supabase' || parsed.mode === 'guest')
      ) {
        return {
          mode: parsed.mode,
          userId: String(parsed.userId || ''),
          deviceId: String(parsed.deviceId || ''),
          displayName: parsed.displayName.trim(),
          inviteCode: parsed.inviteCode.trim().toUpperCase(),
          isAdmin: Boolean(parsed.isAdmin)
        };
      }
    } catch (_) {}
    return null;
  }

  function writePersistedMemberSession(member) {
    try {
      if (member) {
        window.localStorage.setItem(MEMBER_SESSION_KEY, JSON.stringify(member));
      } else {
        window.localStorage.removeItem(MEMBER_SESSION_KEY);
      }
    } catch (_) {}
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
        session.user
      ) {
        const hasEmail = typeof session.user.email === 'string' && session.user.email.includes('@');
        if (hasEmail) return session;
        // Anonymous Supabase session is valid only when paired with a redeemed invite profile.
        const member = readPersistedMemberSession();
        if (member && member.mode === 'supabase' && session.user.id) {
          return session;
        }
      }
    } catch (_) {}
    return null;
  }

  function clearPersistedSession() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(PENDING_NAME_KEY);
      window.localStorage.removeItem(MEMBER_SESSION_KEY);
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
    if (user) {
      const meta = user.user_metadata || {};
      const fromMeta = String(meta.full_name || meta.first_name || meta.name || '').trim();
      if (fromMeta) return fromMeta;
    }
    if (currentMember && currentMember.displayName) return currentMember.displayName;
    return '';
  }

  function getDisplayIdentity(user, member) {
    const activeMember = member !== undefined ? member : currentMember;
    if (user) {
      const meta = user.user_metadata || {};
      const fromMeta = String(meta.full_name || meta.first_name || meta.name || '').trim();
      if (fromMeta) return fromMeta;
    }
    if (activeMember && activeMember.displayName) return activeMember.displayName;
    if (user && user.email) return String(user.email).trim();
    return '';
  }

  function isCurrentMemberAdmin(session, member) {
    const s = session !== undefined ? session : currentSession;
    const m = member !== undefined ? member : currentMember;
    const email = s && s.user && s.user.email ? String(s.user.email).trim().toLowerCase() : '';
    if (email === ADMIN_EMAIL) return true;
    return Boolean(m && m.isAdmin);
  }

  function isSessionUnlocked(session, member) {
    if (session && session.user) {
      const hasEmail = typeof session.user.email === 'string' && session.user.email.includes('@');
      if (hasEmail) return true;
      if (member && member.inviteCode && member.displayName) return true;
    }
    if (member && member.mode === 'guest' && member.deviceId && member.inviteCode && member.displayName) {
      return true;
    }
    return false;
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
    if (item) {
      logUsageEvent('audio_play', item.title, 0);
    }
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

  function mountGuidedMeditationsCards() {
    ensureGuidedTracksRegistered();

    // Ensure no legacy duplicate cards are injected onto #home.
    const oldHome7 = document.getElementById('hcHomeGuided7');
    if (oldHome7) oldHome7.remove();
    const oldQuickGrid = document.getElementById('hcHomeQuickGrid');
    if (oldQuickGrid) oldQuickGrid.remove();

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

    // Deduplicate All Listening rows so the base editions never appear twice.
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

  /* === Usage Event Logging (silently degrades offline) === */
  const SCREEN_LABELS = {
    home: 'Home',
    hcListening: 'All Listening',
    library: 'Library',
    practices: 'Practices',
    quietTimer: 'Quiet Timer',
    humanSession: 'Human Practice',
    hcReels: 'Reels',
    settings: 'Settings',
    sacred: 'Sacred Sound',
    sacredDetail: 'Sacred Detail',
    soundHub: 'Sound Hub',
    soundLab: 'Sound Lab',
    history: 'History',
    downloads: 'Downloads',
    collection: 'Collection',
    hcJourneys: 'Journeys'
  };

  function resolveAudioTitle(audioEl) {
    try {
      if (audioEl && audioEl.id === 'soundLabAudio' && typeof currentSoundKey === 'string' && currentSoundKey) {
        const guided = GUIDED_MEDITATIONS_15.find(x => x.key === currentSoundKey);
        if (guided) return guided.title;
        if (typeof soundLabTracks !== 'undefined' && soundLabTracks && soundLabTracks[currentSoundKey]) {
          return String(soundLabTracks[currentSoundKey].title || currentSoundKey);
        }
      }
      if (audioEl && audioEl.closest && audioEl.closest('#hcGitaOriginalPanel') && typeof window.hcGitaPlayerState === 'function') {
        const st = window.hcGitaPlayerState();
        if (st && st.title) return String(st.title);
      }
      const miniTitle = document.getElementById('globalMiniTitle');
      if (miniTitle && miniTitle.textContent && miniTitle.textContent.trim()) {
        return miniTitle.textContent.trim();
      }
      const map = {
        adhkarAudio: 'Morning Adhkar',
        hcClosingAudio: 'Closing Stillness',
        bookAudioEl: 'Audiobook',
        hcIslamPrivateAudio: 'Allahu Hu - Breath Reflection',
        fearAudio: 'Guided Practice',
        humanSoundAudio: 'Human Practice Sound'
      };
      if (audioEl && audioEl.id && map[audioEl.id]) return map[audioEl.id];
      if (audioEl && audioEl.getAttribute('aria-label')) return audioEl.getAttribute('aria-label');
    } catch (_) {}
    return 'Audio Session';
  }

  async function logUsageEvent(eventType, itemTitle, durationSec) {
    if (isLocked) return;
    if (!['app_open', 'screen_view', 'audio_play', 'audio_complete'].includes(eventType)) return;

    const cleanTitle = String(itemTitle || '').trim().slice(0, 160);
    const cleanDuration = Math.max(0, Math.min(86400, Math.round(Number(durationSec) || 0)));

    if (eventType === 'audio_play') {
      const now = Date.now();
      if (cleanTitle && cleanTitle === lastAudioPlayKey && now - lastAudioPlayAt < 3000) {
        return;
      }
      lastAudioPlayKey = cleanTitle;
      lastAudioPlayAt = now;
    }

    try {
      const client = await ensureClient(false);
      if (!client) return;

      if (currentSession && currentSession.user && currentSession.user.id) {
        const memberName = getDisplayIdentity(currentSession.user, currentMember) || 'Member';
        if (typeof client.from === 'function') {
          await client.from('hc_usage_events').insert({
            user_id: currentSession.user.id,
            member_name: memberName,
            event_type: eventType,
            item_title: cleanTitle,
            duration_sec: cleanDuration
          });
          if (eventType === 'app_open') {
            try {
              await client
                .from('hc_member_profiles')
                .update({ last_seen_at: new Date().toISOString() })
                .eq('user_id', currentSession.user.id);
            } catch (_) {}
          }
        }
        return;
      }

      if (currentMember && currentMember.mode === 'guest' && currentMember.deviceId && typeof client.rpc === 'function') {
        await client.rpc('hc_log_guest_event', {
          p_device_id: currentMember.deviceId,
          p_event_type: eventType,
          p_item_title: cleanTitle,
          p_duration_sec: cleanDuration
        });
      }
    } catch (_) {
      // Fail silently offline or when analytics network calls are blocked.
    }
  }

  function scheduleScreenViewLog() {
    if (isLocked) return;
    const active = document.querySelector('.screen.active');
    if (!active || !active.id) return;
    const screenId = active.id;

    if (screenId === 'settings') {
      refreshUsageDashboards();
    }

    if (screenId === lastLoggedScreen) return;
    if (screenLogTimer) window.clearTimeout(screenLogTimer);
    screenLogTimer = window.setTimeout(() => {
      if (isLocked) return;
      const nowActive = document.querySelector('.screen.active');
      if (!nowActive || nowActive.id !== screenId) return;
      lastLoggedScreen = screenId;
      logUsageEvent('screen_view', SCREEN_LABELS[screenId] || screenId, 0);
    }, 600);
  }

  function wireUsageTracking() {
    if (!audioTrackingWired) {
      audioTrackingWired = true;
      document.addEventListener('play', (event) => {
        const target = event && event.target;
        if (!target || target.tagName !== 'AUDIO' || isLocked) return;
        const title = resolveAudioTitle(target);
        audioPlayTrackers.set(target, {
          title,
          startedAt: Date.now()
        });
        logUsageEvent('audio_play', title, 0);
      }, true);

      document.addEventListener('ended', (event) => {
        const target = event && event.target;
        if (!target || target.tagName !== 'AUDIO' || isLocked) return;
        const tracker = audioPlayTrackers.get(target);
        audioPlayTrackers.delete(target);
        const title = (tracker && tracker.title) || resolveAudioTitle(target);
        const elapsed = tracker ? Math.round((Date.now() - tracker.startedAt) / 1000) : 0;
        const dur = Number.isFinite(target.duration) && target.duration > 0 ? Math.round(target.duration) : 0;
        const reported = Math.max(1, elapsed > 0 ? elapsed : dur);
        logUsageEvent('audio_complete', title, reported);
      }, true);

      document.addEventListener('pause', (event) => {
        const target = event && event.target;
        if (!target || target.tagName !== 'AUDIO' || target.ended || isLocked) return;
        const tracker = audioPlayTrackers.get(target);
        if (!tracker) return;
        const elapsed = Math.round((Date.now() - tracker.startedAt) / 1000);
        audioPlayTrackers.delete(target);
        if (elapsed >= 15) {
          logUsageEvent('audio_complete', tracker.title, elapsed);
        }
      }, true);
    }

    if (!screenObserverWired && typeof MutationObserver === 'function') {
      screenObserverWired = true;
      const app = document.querySelector('.app');
      if (app) {
        new MutationObserver(() => scheduleScreenViewLog()).observe(app, {
          subtree: true,
          attributes: true,
          attributeFilter: ['class']
        });
      }
    }
  }

  /* === Gate Markup (Invite Code primary + collapsible Admin / Email Sign-In) === */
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
          '<p class="hc-auth-subtitle">Enter your first name and one-time invite code to step inside. This device stays remembered.</p>' +
        '</div>' +
        '<form id="hcAuthInviteForm" class="hc-auth-form" novalidate>' +
          '<div class="hc-auth-field">' +
            '<label for="hcInviteFirstName">First Name</label>' +
            '<input id="hcInviteFirstName" class="hc-auth-input" type="text" maxlength="60" autocomplete="given-name" required placeholder="Your first name">' +
          '</div>' +
          '<div class="hc-auth-field">' +
            '<label for="hcInviteCode">Invite Code</label>' +
            '<input id="hcInviteCode" class="hc-auth-input hc-auth-code-input" type="text" maxlength="40" autocomplete="off" autocapitalize="characters" spellcheck="false" required placeholder="HEART2026">' +
          '</div>' +
          '<button id="hcInviteSubmitBtn" class="hc-auth-btn hc-auth-btn-primary" type="submit">Enter HeartClear</button>' +
        '</form>' +
        '<details id="hcAuthEmailToggle" class="hc-auth-email-details">' +
          '<summary id="hcAuthEmailSummary" class="hc-auth-email-summary">Admin / Email Sign-In</summary>' +
          '<div class="hc-auth-email-body">' +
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
          '</div>' +
        '</details>' +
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

  /* === Two-Tier Settings Dashboards (#hcMyUsageCard + #hcAdminDashboardCard) === */
  function formatRelativeTime(iso) {
    if (!iso) return 'Just now';
    try {
      const ts = new Date(iso).getTime();
      if (!Number.isFinite(ts)) return 'Recently';
      const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
      if (diffSec < 60) return 'Just now';
      if (diffSec < 3600) return Math.floor(diffSec / 60) + 'm ago';
      if (diffSec < 86400) return Math.floor(diffSec / 3600) + 'h ago';
      const days = Math.floor(diffSec / 86400);
      if (days < 14) return days + 'd ago';
      return new Date(ts).toLocaleDateString();
    } catch (_) {
      return 'Recently';
    }
  }

  function describeEventType(type) {
    if (type === 'app_open') return 'Opened app';
    if (type === 'screen_view') return 'Visited';
    if (type === 'audio_play') return 'Played';
    if (type === 'audio_complete') return 'Listened';
    return String(type || 'Activity');
  }

  function ensureSettingsDashboards() {
    const stack = document.querySelector('#settings .hc-settings-stack');
    if (!stack) return;
    const authRow = ensureSettingsAccountRow();

    let myCard = document.getElementById('hcMyUsageCard');
    if (!myCard) {
      myCard = document.createElement('section');
      myCard.id = 'hcMyUsageCard';
      myCard.className = 'hc-dash-card';
      myCard.setAttribute('aria-label', 'My Practice & Listening');
      myCard.hidden = true;
      myCard.innerHTML =
        '<div class="hc-dash-head">' +
          '<div>' +
            '<span class="hc-dash-kicker">MY PRACTICE</span>' +
            '<h3>My Practice &amp; Listening</h3>' +
          '</div>' +
          '<button type="button" id="hcMyUsageRefreshBtn" class="hc-dash-refresh">Refresh</button>' +
        '</div>' +
        '<div id="hcMyUsageIdentity" class="hc-dash-meta"></div>' +
        '<div class="hc-dash-stats">' +
          '<div class="hc-dash-stat"><b id="hcMyStatSessions">0</b><span>Sessions</span></div>' +
          '<div class="hc-dash-stat"><b id="hcMyStatPlays">0</b><span>Tracks Played</span></div>' +
          '<div class="hc-dash-stat"><b id="hcMyStatMinutes">0</b><span>Minutes Listened</span></div>' +
        '</div>' +
        '<div class="hc-dash-sub">' +
          '<h4>Top Meditations</h4>' +
          '<ul id="hcMyTopTracks" class="hc-dash-list"></ul>' +
        '</div>' +
        '<div class="hc-dash-sub">' +
          '<h4>Recent Activity</h4>' +
          '<ul id="hcMyRecentActivity" class="hc-dash-list"></ul>' +
        '</div>';
      if (authRow) authRow.insertAdjacentElement('afterend', myCard);
      else stack.prepend(myCard);

      const refreshBtn = myCard.querySelector('#hcMyUsageRefreshBtn');
      if (refreshBtn) refreshBtn.addEventListener('click', () => loadMyUsageSummary());
    }

    let adminCard = document.getElementById('hcAdminDashboardCard');
    if (!adminCard) {
      adminCard = document.createElement('section');
      adminCard.id = 'hcAdminDashboardCard';
      adminCard.className = 'hc-dash-card';
      adminCard.setAttribute('aria-label', 'Invite Codes & Community Usage (Admin)');
      adminCard.hidden = true;
      adminCard.innerHTML =
        '<div class="hc-dash-head">' +
          '<div>' +
            '<span class="hc-dash-kicker">ADMIN MONITOR</span>' +
            '<h3>Invite Codes &amp; Community Usage (Admin)</h3>' +
          '</div>' +
          '<button type="button" id="hcAdminRefreshBtn" class="hc-dash-refresh">Refresh</button>' +
        '</div>' +
        '<p id="hcAdminDashStatus" class="hc-dash-status" role="status" aria-live="polite" hidden></p>' +
        '<div class="hc-dash-sub">' +
          '<h4>Create Invite Code</h4>' +
          '<form id="hcAdminCreateCodeForm" class="hc-admin-code-form" novalidate>' +
            '<div class="hc-admin-field">' +
              '<label for="hcAdminNewCode">Code</label>' +
              '<input id="hcAdminNewCode" type="text" maxlength="40" placeholder="CIRCLE2026" autocapitalize="characters">' +
            '</div>' +
            '<div class="hc-admin-field">' +
              '<label for="hcAdminNewLabel">Label</label>' +
              '<input id="hcAdminNewLabel" type="text" maxlength="80" placeholder="Close Friends">' +
            '</div>' +
            '<div class="hc-admin-field">' +
              '<label for="hcAdminNewMaxUses">Max Uses</label>' +
              '<input id="hcAdminNewMaxUses" type="number" min="1" max="10000" value="50">' +
            '</div>' +
            '<button type="submit" id="hcAdminCreateCodeBtn">Create Invite Code</button>' +
          '</form>' +
        '</div>' +
        '<div class="hc-dash-sub">' +
          '<h4>Invite Codes</h4>' +
          '<div id="hcAdminCodesList" class="hc-dash-list"></div>' +
        '</div>' +
        '<div class="hc-dash-sub">' +
          '<h4>Members &amp; Activity</h4>' +
          '<div class="hc-admin-table-wrap">' +
            '<table id="hcAdminMembersTable" class="hc-admin-table">' +
              '<thead><tr><th>Name</th><th>Code Used</th><th>Sessions</th><th>Plays</th><th>Minutes</th><th>Last Active</th></tr></thead>' +
              '<tbody id="hcAdminMembersBody"></tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +
        '<div class="hc-dash-sub">' +
          '<h4>Most Played Tracks Across Community</h4>' +
          '<ul id="hcAdminTopTracks" class="hc-dash-list"></ul>' +
        '</div>';
      myCard.insertAdjacentElement('afterend', adminCard);

      const adminRefresh = adminCard.querySelector('#hcAdminRefreshBtn');
      if (adminRefresh) adminRefresh.addEventListener('click', () => loadAdminDashboard());

      const createForm = adminCard.querySelector('#hcAdminCreateCodeForm');
      if (createForm) createForm.addEventListener('submit', handleAdminCreateCode);

      const newCodeInput = adminCard.querySelector('#hcAdminNewCode');
      if (newCodeInput) {
        newCodeInput.addEventListener('input', () => {
          const upper = newCodeInput.value.toUpperCase().replace(/[^A-Z0-9_-]+/g, '');
          if (newCodeInput.value !== upper) newCodeInput.value = upper;
        });
      }
    }
  }

  function setAdminDashStatus(msg) {
    const el = document.getElementById('hcAdminDashStatus');
    if (!el) return;
    const clean = String(msg || '').trim();
    if (!clean) {
      el.textContent = '';
      el.hidden = true;
    } else {
      el.textContent = clean;
      el.hidden = false;
    }
  }

  function renderMyUsageSummary(data) {
    const identity = document.getElementById('hcMyUsageIdentity');
    const sessionsEl = document.getElementById('hcMyStatSessions');
    const playsEl = document.getElementById('hcMyStatPlays');
    const minsEl = document.getElementById('hcMyStatMinutes');
    const topEl = document.getElementById('hcMyTopTracks');
    const recentEl = document.getElementById('hcMyRecentActivity');

    const fallbackName = getDisplayIdentity(currentSession && currentSession.user, currentMember) || 'Member';
    const displayName = (data && data.display_name) || fallbackName;
    const inviteCode = (data && data.invite_code) || (currentMember && currentMember.inviteCode) || '';

    if (identity) {
      identity.textContent = '';
      const nameStrong = document.createElement('strong');
      nameStrong.textContent = displayName;
      identity.append(nameStrong);
      if (inviteCode) {
        const codePill = document.createElement('span');
        codePill.className = 'hc-dash-badge';
        codePill.textContent = 'Code: ' + inviteCode;
        identity.append(codePill);
      }
      if (data && data.last_seen_at) {
        const seen = document.createElement('span');
        seen.textContent = 'Active ' + formatRelativeTime(data.last_seen_at);
        identity.append(seen);
      }
    }

    if (sessionsEl) sessionsEl.textContent = String((data && data.total_sessions) || 0);
    if (playsEl) playsEl.textContent = String((data && data.total_plays) || 0);
    if (minsEl) minsEl.textContent = String((data && data.total_minutes) || 0);

    if (topEl) {
      topEl.textContent = '';
      const tracks = (data && Array.isArray(data.top_tracks)) ? data.top_tracks : [];
      if (tracks.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'Play any guided meditation to build your top list.';
        topEl.append(li);
      } else {
        for (const t of tracks) {
          const li = document.createElement('li');
          const st = document.createElement('strong');
          st.textContent = String(t.title || 'Meditation');
          const sp = document.createElement('span');
          const mins = Number(t.minutes) || 0;
          sp.textContent = (Number(t.plays) || 0) + ' plays' + (mins > 0 ? ' · ' + mins + 'm' : '');
          li.append(st, sp);
          topEl.append(li);
        }
      }
    }

    if (recentEl) {
      recentEl.textContent = '';
      const events = (data && Array.isArray(data.recent_activity)) ? data.recent_activity : [];
      if (events.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'No recent sessions logged yet.';
        recentEl.append(li);
      } else {
        for (const ev of events.slice(0, 8)) {
          const li = document.createElement('li');
          const st = document.createElement('strong');
          const label = describeEventType(ev.event_type);
          st.textContent = ev.item_title ? label + ' · ' + ev.item_title : label;
          const sp = document.createElement('span');
          sp.textContent = formatRelativeTime(ev.created_at);
          li.append(st, sp);
          recentEl.append(li);
        }
      }
    }
  }

  async function loadMyUsageSummary() {
    if (isLocked || myUsageLoading) return;
    ensureSettingsDashboards();
    const myCard = document.getElementById('hcMyUsageCard');
    if (myCard) myCard.hidden = false;

    const btn = document.getElementById('hcMyUsageRefreshBtn');
    myUsageLoading = true;
    if (btn) btn.disabled = true;

    try {
      const client = await ensureClient(false);
      if (!client || typeof client.rpc !== 'function') {
        renderMyUsageSummary(null);
        return;
      }

      let res = null;
      if (currentSession && currentSession.user) {
        res = await client.rpc('hc_my_usage_summary');
      } else if (currentMember && currentMember.mode === 'guest' && currentMember.deviceId) {
        res = await client.rpc('hc_guest_usage_summary', { p_device_id: currentMember.deviceId });
      }

      if (res && !res.error && res.data && res.data.ok) {
        renderMyUsageSummary(res.data);
        if (res.data.is_admin && !isCurrentMemberAdmin()) {
          if (currentMember) {
            currentMember.isAdmin = true;
            writePersistedMemberSession(currentMember);
          }
          const adminCard = document.getElementById('hcAdminDashboardCard');
          if (adminCard) adminCard.hidden = false;
          loadAdminDashboard();
        }
      } else {
        renderMyUsageSummary(null);
      }
    } catch (_) {
      renderMyUsageSummary(null);
    } finally {
      myUsageLoading = false;
      if (btn) btn.disabled = false;
    }
  }

  function renderAdminDashboard(data) {
    const codesEl = document.getElementById('hcAdminCodesList');
    const membersBody = document.getElementById('hcAdminMembersBody');
    const topEl = document.getElementById('hcAdminTopTracks');

    if (codesEl) {
      codesEl.textContent = '';
      const codes = (data && Array.isArray(data.codes)) ? data.codes : [];
      if (codes.length === 0) {
        const p = document.createElement('p');
        p.className = 'hc-dash-empty';
        p.textContent = 'No invite codes yet.';
        codesEl.append(p);
      } else {
        for (const c of codes) {
          const row = document.createElement('div');
          row.className = 'hc-admin-code-row';

          const info = document.createElement('div');
          info.className = 'hc-admin-code-info';

          const top = document.createElement('div');
          top.className = 'hc-admin-code-top';
          const codeBadge = document.createElement('span');
          codeBadge.className = 'hc-dash-badge';
          codeBadge.textContent = String(c.code || '');
          const stateBadge = document.createElement('span');
          stateBadge.className = 'hc-dash-badge ' + (c.active ? 'is-active' : 'is-paused');
          stateBadge.textContent = c.active ? 'Active' : 'Paused';
          top.append(codeBadge, stateBadge);

          const sub = document.createElement('div');
          sub.className = 'hc-admin-code-sub';
          const uses = Number(c.uses_count) || 0;
          const maxUses = c.max_uses != null ? Number(c.max_uses) : 50;
          sub.textContent = (c.label ? c.label + ' · ' : '') + uses + ' / ' + maxUses + ' uses';

          info.append(top, sub);

          const toggleBtn = document.createElement('button');
          toggleBtn.type = 'button';
          toggleBtn.className = 'hc-admin-toggle-btn';
          toggleBtn.dataset.adminToggleCode = String(c.code || '');
          toggleBtn.dataset.adminNextActive = c.active ? 'false' : 'true';
          toggleBtn.textContent = c.active ? 'Pause' : 'Activate';
          toggleBtn.addEventListener('click', () => handleAdminToggleCode(c.code, !c.active, toggleBtn));

          row.append(info, toggleBtn);
          codesEl.append(row);
        }
      }
    }

    if (membersBody) {
      membersBody.textContent = '';
      const members = (data && Array.isArray(data.members)) ? data.members : [];
      if (members.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 6;
        td.textContent = 'No members recorded yet.';
        tr.append(td);
        membersBody.append(tr);
      } else {
        for (const m of members) {
          const tr = document.createElement('tr');
          const cells = [
            String(m.display_name || m.email || 'Member') + (m.is_admin ? ' (Admin)' : ''),
            String(m.invite_code || (m.is_admin ? 'Admin' : '—')),
            String(Number(m.sessions) || 0),
            String(Number(m.plays) || 0),
            String(Number(m.minutes) || 0) + 'm',
            formatRelativeTime(m.last_seen_at)
          ];
          for (const val of cells) {
            const td = document.createElement('td');
            td.textContent = val;
            tr.append(td);
          }
          membersBody.append(tr);
        }
      }
    }

    if (topEl) {
      topEl.textContent = '';
      const tracks = (data && Array.isArray(data.top_tracks)) ? data.top_tracks : [];
      if (tracks.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'No community playback recorded yet.';
        topEl.append(li);
      } else {
        for (const t of tracks) {
          const li = document.createElement('li');
          const st = document.createElement('strong');
          st.textContent = String(t.title || 'Meditation');
          const sp = document.createElement('span');
          const mins = Number(t.minutes) || 0;
          sp.textContent = (Number(t.plays) || 0) + ' plays' + (mins > 0 ? ' · ' + mins + 'm' : '');
          li.append(st, sp);
          topEl.append(li);
        }
      }
    }
  }

  async function loadAdminDashboard() {
    if (isLocked || !isCurrentMemberAdmin() || adminDashLoading) return;
    ensureSettingsDashboards();
    const adminCard = document.getElementById('hcAdminDashboardCard');
    if (adminCard) adminCard.hidden = false;

    const btn = document.getElementById('hcAdminRefreshBtn');
    adminDashLoading = true;
    if (btn) btn.disabled = true;

    try {
      const client = await ensureClient(false);
      if (!client || typeof client.rpc !== 'function') {
        renderAdminDashboard(null);
        return;
      }
      const res = await client.rpc('hc_admin_dashboard');
      if (res && !res.error && res.data && res.data.ok) {
        setAdminDashStatus('');
        renderAdminDashboard(res.data);
      } else {
        renderAdminDashboard(null);
      }
    } catch (_) {
      renderAdminDashboard(null);
    } finally {
      adminDashLoading = false;
      if (btn) btn.disabled = false;
    }
  }

  async function handleAdminCreateCode(event) {
    event.preventDefault();
    if (!isCurrentMemberAdmin()) return;
    const codeEl = document.getElementById('hcAdminNewCode');
    const labelEl = document.getElementById('hcAdminNewLabel');
    const maxEl = document.getElementById('hcAdminNewMaxUses');
    const btn = document.getElementById('hcAdminCreateCodeBtn');

    const code = String((codeEl && codeEl.value) || '').trim().toUpperCase().replace(/[^A-Z0-9_-]+/g, '');
    const label = String((labelEl && labelEl.value) || '').trim();
    const maxUses = Math.max(1, Math.min(10000, Number((maxEl && maxEl.value) || 50) || 50));

    if (code.length < 3) {
      setAdminDashStatus('Please enter an invite code (at least 3 letters or numbers).');
      if (codeEl) codeEl.focus();
      return;
    }

    if (btn) btn.disabled = true;
    setAdminDashStatus('Creating invite code ' + code + '…');
    try {
      const client = await ensureClient(true);
      if (!client || typeof client.rpc !== 'function') {
        setAdminDashStatus('Could not reach Supabase right now.');
        return;
      }
      const res = await client.rpc('hc_admin_create_code', {
        p_code: code,
        p_label: label,
        p_max_uses: maxUses
      });
      if (res && !res.error && res.data && res.data.ok) {
        if (codeEl) codeEl.value = '';
        if (labelEl) labelEl.value = '';
        setAdminDashStatus('Invite code ' + res.data.code + ' is ready to share.');
        await loadAdminDashboard();
      } else {
        setAdminDashStatus((res && res.data && res.data.error) || (res && res.error && res.error.message) || 'Could not create invite code.');
      }
    } catch (_) {
      setAdminDashStatus('Could not create invite code right now.');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  async function handleAdminToggleCode(code, nextActive, btn) {
    if (!isCurrentMemberAdmin() || !code) return;
    if (btn) btn.disabled = true;
    try {
      const client = await ensureClient(true);
      if (!client || typeof client.rpc !== 'function') return;
      const res = await client.rpc('hc_admin_toggle_code', {
        p_code: code,
        p_active: Boolean(nextActive)
      });
      if (res && !res.error && res.data && res.data.ok) {
        setAdminDashStatus('Invite code ' + code + (nextActive ? ' activated.' : ' paused.'));
        await loadAdminDashboard();
      } else {
        setAdminDashStatus((res && res.data && res.data.error) || 'Could not update invite code.');
      }
    } catch (_) {
      setAdminDashStatus('Could not update invite code right now.');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function refreshUsageDashboards() {
    if (isLocked) return;
    ensureSettingsDashboards();
    loadMyUsageSummary();
    if (isCurrentMemberAdmin()) {
      loadAdminDashboard();
    } else {
      const adminCard = document.getElementById('hcAdminDashboardCard');
      if (adminCard) adminCard.hidden = true;
    }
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

  function applySessionState(session, memberOverride) {
    currentSession = session && session.user ? session : null;
    if (memberOverride !== undefined) {
      currentMember = memberOverride;
    } else if (!currentSession) {
      currentMember = readPersistedMemberSession();
    } else {
      const persistedMember = readPersistedMemberSession();
      if (persistedMember) currentMember = persistedMember;
    }

    const unlocked = isSessionUnlocked(currentSession, currentMember);
    const gate = buildGateMarkup();
    const bar = buildHeaderPill();
    const settingsRow = ensureSettingsAccountRow();
    ensureSettingsDashboards();
    const identityEl = document.getElementById('hcAuthIdentity');
    const settingsDetail = document.getElementById('hcSettingsAuthDetail');
    const myUsageCard = document.getElementById('hcMyUsageCard');
    const adminCard = document.getElementById('hcAdminDashboardCard');

    if (unlocked) {
      isLocked = false;
      document.documentElement.classList.remove('hc-auth-locked');
      document.body.classList.remove('hc-auth-locked');
      document.documentElement.classList.add('hc-auth-unlocked');
      document.body.classList.add('hc-auth-unlocked');
      gate.hidden = true;
      setAppInteractivity(false);

      const display = getDisplayIdentity(currentSession && currentSession.user, currentMember) || 'Friend';
      const email = currentSession && currentSession.user ? String(currentSession.user.email || '').trim() : '';
      const inviteCode = currentMember && currentMember.inviteCode ? currentMember.inviteCode : '';
      if (identityEl) {
        identityEl.textContent = 'Signed in as ' + display;
        identityEl.title = email || (inviteCode ? display + ' · ' + inviteCode : display);
      }
      if (settingsDetail) {
        if (email && display !== email) {
          settingsDetail.textContent = 'Signed in as ' + display + ' (' + email + ')';
        } else if (inviteCode) {
          settingsDetail.textContent = 'Signed in as ' + display + ' (Code: ' + inviteCode + ')';
        } else {
          settingsDetail.textContent = 'Signed in as ' + (display || email);
        }
      }
      if (settingsRow) settingsRow.hidden = false;
      if (myUsageCard) myUsageCard.hidden = false;
      if (adminCard) adminCard.hidden = !isCurrentMemberAdmin();
      bar.hidden = false;
      hideLegacyPreviewChrome();
      mountGuidedMeditationsCards();
      wireUsageTracking();

      if (!appOpenLoggedForSession) {
        appOpenLoggedForSession = true;
        logUsageEvent('app_open', 'HeartClear', 0);
      }
      if (document.getElementById('settings')?.classList.contains('active')) {
        refreshUsageDashboards();
      }
    } else {
      isLocked = true;
      appOpenLoggedForSession = false;
      lastLoggedScreen = '';
      document.documentElement.classList.add('hc-auth-locked');
      document.body.classList.add('hc-auth-locked');
      document.documentElement.classList.remove('hc-auth-unlocked');
      document.body.classList.remove('hc-auth-unlocked');
      bar.hidden = true;
      if (identityEl) identityEl.textContent = '';
      if (settingsDetail) settingsDetail.textContent = 'Signed out';
      if (settingsRow) settingsRow.hidden = true;
      if (myUsageCard) myUsageCard.hidden = true;
      if (adminCard) adminCard.hidden = true;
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

  /* === One-Time Invite Code Redemption (Primary Entry Flow) === */
  async function handleInviteCodeSubmit(event) {
    event.preventDefault();
    const nameEl = document.getElementById('hcInviteFirstName');
    const codeEl = document.getElementById('hcInviteCode');
    const submitBtn = document.getElementById('hcInviteSubmitBtn');

    const firstName = String((nameEl && nameEl.value) || '').trim().slice(0, 60);
    const inviteCode = String((codeEl && codeEl.value) || '').trim().toUpperCase().replace(/[^A-Z0-9_-]+/g, '');
    if (codeEl) codeEl.value = inviteCode;

    if (!firstName) {
      setStatus('Please enter your first name.', 'error');
      if (nameEl) nameEl.focus();
      return;
    }
    if (inviteCode.length < 3) {
      setStatus('Please enter your invite code.', 'error');
      if (codeEl) codeEl.focus();
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Entering…';
    }
    setStatus('Checking your invite code…', 'info');

    try {
      const client = await ensureClient(true);
      if (!client) {
        setStatus('Could not reach HeartClear sign-in. Please check your internet connection and try again.', 'error');
        return;
      }

      // 1. Prefer native Supabase anonymous auth session so device gets a real auth.uid() JWT.
      let activeSession = null;
      let anonSupported = false;
      try {
        const existing = await client.auth.getSession();
        activeSession = (existing && existing.data && existing.data.session) || null;
        if (!activeSession && typeof client.auth.signInAnonymously === 'function') {
          const anonRes = await client.auth.signInAnonymously({
            options: { data: { full_name: firstName } }
          });
          if (anonRes && !anonRes.error && anonRes.data && anonRes.data.session) {
            activeSession = anonRes.data.session;
          }
        }
        if (activeSession && activeSession.user) {
          anonSupported = true;
        }
      } catch (_) {
        anonSupported = false;
      }

      if (anonSupported && activeSession && activeSession.user && typeof client.rpc === 'function') {
        const redeemRes = await client.rpc('hc_redeem_invite_code', {
          p_code: inviteCode,
          p_name: firstName
        });

        if (redeemRes && !redeemRes.error && redeemRes.data && redeemRes.data.ok) {
          activeSession = await syncPendingFirstName(activeSession, firstName);
          const member = {
            mode: 'supabase',
            userId: String(activeSession.user.id || ''),
            deviceId: '',
            displayName: String(redeemRes.data.display_name || firstName),
            inviteCode: String(redeemRes.data.invite_code || inviteCode),
            isAdmin: Boolean(redeemRes.data.is_admin)
          };
          writePersistedMemberSession(member);
          setStatus('', 'info');
          applySessionState(activeSession, member);
          return;
        }

        const errMsg = (redeemRes && redeemRes.data && redeemRes.data.error) ||
          (redeemRes && redeemRes.error && redeemRes.error.message) ||
          'That invite code is not valid or is currently paused.';
        setStatus(errMsg, 'invite');
        return;
      }

      // 2. Seamless fallback when anonymous sign-ins are disabled on the Supabase Auth server:
      //    validate & persist via device-bound RPC so invite codes work out-of-the-box without email rate limits.
      if (typeof client.rpc === 'function') {
        const deviceId = getOrCreateDeviceId();
        const guestRes = await client.rpc('hc_redeem_invite_code_guest', {
          p_code: inviteCode,
          p_name: firstName,
          p_device_id: deviceId
        });

        if (guestRes && !guestRes.error && guestRes.data && guestRes.data.ok) {
          const member = {
            mode: 'guest',
            userId: '',
            deviceId,
            displayName: String(guestRes.data.display_name || firstName),
            inviteCode: String(guestRes.data.invite_code || inviteCode),
            isAdmin: false
          };
          writePersistedMemberSession(member);
          setStatus('', 'info');
          applySessionState(null, member);
          return;
        }

        const errMsg = (guestRes && guestRes.data && guestRes.data.error) ||
          (guestRes && guestRes.error && guestRes.error.message) ||
          'That invite code is not valid or is currently paused.';
        setStatus(errMsg, 'invite');
        return;
      }

      setStatus('Invite code sign-in is temporarily unavailable. Please try again.', 'error');
    } catch (err) {
      const mapped = classifyAuthError(err, 'invite_code');
      setStatus(mapped.message, mapped.tone);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Enter HeartClear';
      }
    }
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
      applySessionState(activeSession, null);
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
    applySessionState(null, null);
    setStatus('You have signed out of HeartClear.', 'info');
    if (btn) btn.disabled = false;
  }

  function wireEvents() {
    const inviteForm = document.getElementById('hcAuthInviteForm');
    if (inviteForm && !inviteForm.dataset.hcWired) {
      inviteForm.dataset.hcWired = '1';
      inviteForm.addEventListener('submit', handleInviteCodeSubmit);
    }
    const inviteCodeEl = document.getElementById('hcInviteCode');
    if (inviteCodeEl && !inviteCodeEl.dataset.hcWired) {
      inviteCodeEl.dataset.hcWired = '1';
      inviteCodeEl.addEventListener('input', () => {
        const clean = inviteCodeEl.value.toUpperCase().replace(/[^A-Z0-9_-]+/g, '').slice(0, 40);
        if (inviteCodeEl.value !== clean) inviteCodeEl.value = clean;
      });
    }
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
          const guestMember = readPersistedMemberSession();
          if (guestMember && guestMember.mode === 'guest') {
            applySessionState(null, guestMember);
            return;
          }
          clearPersistedSession();
          applySessionState(null, null);
          return;
        }
        if (session && session.user) {
          const synced = await syncPendingFirstName(session);
          const persistedMember = readPersistedMemberSession();
          if (isSessionUnlocked(synced, persistedMember)) {
            applySessionState(synced, persistedMember);
            cleanAuthUrlParams();
          }
        } else if (event === 'INITIAL_SESSION') {
          const guestMember = readPersistedMemberSession();
          if (guestMember && guestMember.mode === 'guest') {
            applySessionState(null, guestMember);
          } else {
            applySessionState(null, null);
          }
        }
      });

      const { data } = await client.auth.getSession();
      const liveSession = (data && data.session) || null;
      const persistedMember = readPersistedMemberSession();
      if (liveSession && liveSession.user) {
        const synced = await syncPendingFirstName(liveSession);
        if (isSessionUnlocked(synced, persistedMember)) {
          applySessionState(synced, persistedMember);
          cleanAuthUrlParams();
        } else {
          applySessionState(null, null);
        }
      } else if (persistedMember && persistedMember.mode === 'guest') {
        applySessionState(null, persistedMember);
      } else {
        applySessionState(null, null);
      }
    } catch (_) {
      // Preserve offline persisted session if present; remain locked otherwise.
      applySessionState(readPersistedSession(), readPersistedMemberSession());
    } finally {
      isReady = true;
    }
  }

  function init() {
    buildGateMarkup();
    buildHeaderPill();
    ensureSettingsAccountRow();
    ensureSettingsDashboards();
    wireEvents();
    hideLegacyPreviewChrome();
    mountGuidedMeditationsCards();

    // Synchronous initial state avoids any unlocked flash for signed-out visitors
    // while allowing already signed-in PWA users to open smoothly offline.
    const persisted = readPersistedSession();
    const persistedMember = readPersistedMemberSession();
    applySessionState(persisted, persistedMember);

    hydrateAuth();
  }

  window.hcAuth = {
    SUPABASE_URL,
    SUPABASE_ANON_KEY,
    STORAGE_KEY,
    MEMBER_SESSION_KEY,
    signOut: handleSignOut,
    refreshDashboards: refreshUsageDashboards,
    logEvent: logUsageEvent,
    getState() {
      const user = currentSession && currentSession.user ? currentSession.user : null;
      return {
        signedIn: !isLocked,
        locked: isLocked,
        ready: isReady,
        email: user ? String(user.email || '') : '',
        name: getUserFullName(user),
        inviteCode: currentMember ? currentMember.inviteCode : '',
        isAdmin: isCurrentMemberAdmin(),
        displayIdentity: getDisplayIdentity(user, currentMember),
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
