/* HeartClear v320 — One-step Direct Entry (Name + Email), persistent member session,
   automatic usage event logging, live Settings member directory (with Copy Emails for Admin),
   and unified 15-edition guided meditation list.
   Uses ONLY public SUPABASE_URL and SUPABASE_ANON_KEY (zero service_role tokens). */
(function () {
  'use strict';
  if (window.__hcAuthV311Loaded) return;
  window.__hcAuthV311Loaded = true;

  const SUPABASE_URL = 'https://usowucqnxbzwleoyngty.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVzb3d1Y3FueGJ6d2xlb3luZ3R5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcwODM4NDAsImV4cCI6MjExMjY1OTg0MH0.28fRSq21z0cXKj7vGlEHSeZF2vkoGzl9cUO5Cyd0uS8';
  const SUPABASE_CDN_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
  const STORAGE_KEY = 'sb-usowucqnxbzwleoyngty-auth-token';
  const MEMBER_SESSION_KEY = 'hcMemberSessionV320';
  const DEVICE_ID_KEY = 'hcDeviceMemberIdV320';
  const ADMIN_EMAIL = 'mathihul@gmail.com';
  const PRODUCTION_REDIRECT_URL = 'https://candidaurastudio.github.io/human-practice-prototype/';

  let supabaseClient = null;
  let currentSession = null;
  let currentMember = null;
  let isLocked = true;
  let isReady = false;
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
  let latestAdminMembers = [];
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
      const displayName = String((parsed && (parsed.display_name || parsed.displayName)) || '').trim();
      const email = String((parsed && parsed.email) || '').trim().toLowerCase();
      const mode = parsed && parsed.mode === 'guest' ? 'guest' : 'supabase';
      if (displayName.length > 0 && email.includes('@')) {
        return {
          mode,
          user_id: String((parsed && (parsed.user_id || parsed.userId || parsed.device_id)) || ''),
          device_id: String((parsed && (parsed.device_id || parsed.deviceId)) || ''),
          display_name: displayName,
          email,
          is_admin: Boolean(parsed && (parsed.is_admin || parsed.isAdmin))
        };
      }
    } catch (_) {}
    return null;
  }

  function writePersistedMemberSession(member) {
    try {
      if (member) {
        window.localStorage.setItem(MEMBER_SESSION_KEY, JSON.stringify({
          mode: member.mode || 'supabase',
          user_id: String(member.user_id || ''),
          device_id: String(member.device_id || ''),
          display_name: String(member.display_name || '').trim(),
          email: String(member.email || '').trim().toLowerCase(),
          is_admin: Boolean(member.is_admin)
        }));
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
      window.localStorage.removeItem(MEMBER_SESSION_KEY);
    } catch (_) {}
  }

  function getUserFullName(user, member) {
    const activeMember = member !== undefined ? member : currentMember;
    if (activeMember && activeMember.display_name) return activeMember.display_name;
    if (user) {
      const meta = user.user_metadata || {};
      const fromMeta = String(meta.full_name || meta.first_name || meta.name || '').trim();
      if (fromMeta) return fromMeta;
    }
    return '';
  }

  function getMemberEmail(user, member) {
    const activeMember = member !== undefined ? member : currentMember;
    if (activeMember && activeMember.email) return activeMember.email;
    if (user && user.email) return String(user.email).trim().toLowerCase();
    return '';
  }

  function getDisplayIdentity(user, member) {
    const name = getUserFullName(user, member);
    if (name) return name;
    return getMemberEmail(user, member);
  }

  function isCurrentMemberAdmin(session, member) {
    const s = session !== undefined ? session : currentSession;
    const m = member !== undefined ? member : currentMember;
    const jwtEmail = s && s.user && s.user.email ? String(s.user.email).trim().toLowerCase() : '';
    if (jwtEmail === ADMIN_EMAIL) return true;
    return Boolean(m && m.is_admin);
  }

  function isSessionUnlocked(session, member) {
    if (session && session.user) {
      const hasEmail = typeof session.user.email === 'string' && session.user.email.includes('@');
      if (hasEmail) return true;
      if (member && member.display_name && member.email) return true;
    }
    if (member && member.mode === 'guest' && member.device_id && member.display_name && member.email) {
      return true;
    }
    return false;
  }

  /* === Unified 15 Guided Meditations & Breathwork Editions === */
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

    const listeningPage = document.querySelector('#hcListening .hcl-page');
    if (listeningPage && !document.getElementById('hcListeningGuided15')) {
      const card = createGuidedMeditationsCard('hcListeningGuided15');
      const heading = listeningPage.querySelector('.hcl-heading');
      if (heading) heading.insertAdjacentElement('afterend', card);
      else listeningPage.prepend(card);
    }

    const library = document.getElementById('library');
    if (library && !document.getElementById('hcLibraryGuided15')) {
      const card = createGuidedMeditationsCard('hcLibraryGuided15');
      const intro = library.querySelector('.library-intro');
      if (intro) intro.insertAdjacentElement('afterend', card);
      else library.prepend(card);
    }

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
    if (!['member_joined', 'app_open', 'screen_view', 'audio_play', 'audio_complete'].includes(eventType)) return;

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
        const memberEmail = getMemberEmail(currentSession.user, currentMember);
        if (typeof client.from === 'function') {
          await client.from('hc_usage_events').insert({
            user_id: currentSession.user.id,
            member_name: memberName,
            member_email: memberEmail,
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

      if (currentMember && currentMember.mode === 'guest' && currentMember.device_id && typeof client.rpc === 'function') {
        await client.rpc('hc_log_guest_event', {
          p_device_id: currentMember.device_id,
          p_event_type: eventType,
          p_item_title: cleanTitle,
          p_duration_sec: cleanDuration
        });
      }
    } catch (_) {
      // Fail silently offline or when analytics calls are unavailable.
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

  /* === One-Step Direct Entry Gate (Your Name + Email Address) === */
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
          '<div class="hc-auth-kicker">HeartClear</div>' +
          '<h1 id="hcAuthTitle" class="hc-auth-title">Welcome to HeartClear</h1>' +
          '<p class="hc-auth-subtitle">Enter your name and email address to step inside immediately. This device stays remembered.</p>' +
        '</div>' +
        '<form id="hcDirectEntryForm" class="hc-auth-form" novalidate>' +
          '<div class="hc-auth-field">' +
            '<label for="hcMemberName">Your Name</label>' +
            '<input id="hcMemberName" class="hc-auth-input" type="text" maxlength="80" autocomplete="name" required placeholder="Enter your name">' +
          '</div>' +
          '<div class="hc-auth-field">' +
            '<label for="hcMemberEmail">Email Address</label>' +
            '<input id="hcMemberEmail" class="hc-auth-input" type="email" maxlength="200" autocomplete="email" inputmode="email" required placeholder="you@example.com">' +
          '</div>' +
          '<button id="hcDirectEnterBtn" class="hc-auth-btn hc-auth-btn-primary" type="submit">Enter HeartClear</button>' +
        '</form>' +
        '<div id="hcAuthStatus" class="hc-auth-status" role="status" aria-live="polite" hidden></div>' +
        '<p class="hc-auth-footnote">Your session stays signed in automatically on this device.</p>' +
        '<details id="hcOwnerAdminToggle" class="hc-auth-owner-details">' +
          '<summary id="hcOwnerAdminSummary" class="hc-auth-owner-summary">Owner Admin Sign-In</summary>' +
          '<div class="hc-auth-owner-body">' +
            '<p class="hc-auth-owner-note">For the HeartClear owner on a new device: enter your owner email to receive an instant owner login link.</p>' +
            '<form id="hcOwnerAdminForm" class="hc-auth-form" novalidate>' +
              '<div class="hc-auth-field">' +
                '<label for="hcOwnerEmail">Owner Email</label>' +
                '<input id="hcOwnerEmail" class="hc-auth-input" type="email" maxlength="200" autocomplete="email" inputmode="email" required placeholder="mathihul@gmail.com">' +
              '</div>' +
              '<button id="hcOwnerSignInBtn" class="hc-auth-btn hc-auth-btn-secondary" type="submit">Continue as Owner</button>' +
            '</form>' +
          '</div>' +
        '</details>' +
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

  /* === Live Member Directory & Usage Dashboards in #settings === */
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

  function formatDateTime(iso) {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      if (!Number.isFinite(d.getTime())) return '—';
      return d.toLocaleString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit'
      });
    } catch (_) {
      return '—';
    }
  }

  function describeEventType(type) {
    if (type === 'member_joined') return 'Joined HeartClear';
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
      adminCard.setAttribute('aria-label', 'Members & App Usage (Admin)');
      adminCard.hidden = true;
      adminCard.innerHTML =
        '<div class="hc-dash-head">' +
          '<div>' +
            '<span class="hc-dash-kicker">ADMIN DIRECTORY</span>' +
            '<h3>Members &amp; App Usage (Admin)</h3>' +
          '</div>' +
          '<div class="hc-dash-actions">' +
            '<button type="button" id="hcAdminCopyEmailsBtn" class="hc-dash-copy-btn">Copy Emails</button>' +
            '<button type="button" id="hcAdminRefreshBtn" class="hc-dash-refresh">Refresh</button>' +
          '</div>' +
        '</div>' +
        '<div class="hc-dash-meta">' +
          '<span id="hcAdminTotalMembers" class="hc-dash-badge is-active">0 members</span>' +
        '</div>' +
        '<p id="hcAdminDashStatus" class="hc-dash-status" role="status" aria-live="polite" hidden></p>' +
        '<div class="hc-dash-sub">' +
          '<h4>Everyone Who Entered HeartClear</h4>' +
          '<div class="hc-admin-table-wrap">' +
            '<table id="hcAdminMembersTable" class="hc-admin-table">' +
              '<thead><tr><th>Name</th><th>Email Address</th><th>Joined</th><th>Last Active</th><th>Sessions</th><th>Plays</th><th>Minutes</th></tr></thead>' +
              '<tbody id="hcAdminMembersBody"></tbody>' +
            '</table>' +
          '</div>' +
        '</div>' +
        '<div class="hc-dash-sub">' +
          '<h4>Most Played Tracks Across Community</h4>' +
          '<ul id="hcAdminTopTracks" class="hc-dash-list"></ul>' +
        '</div>' +
        '<div class="hc-dash-sub">' +
          '<h4>Recent Activity</h4>' +
          '<ul id="hcAdminRecentEvents" class="hc-dash-list"></ul>' +
        '</div>';
      myCard.insertAdjacentElement('afterend', adminCard);

      const adminRefresh = adminCard.querySelector('#hcAdminRefreshBtn');
      if (adminRefresh) adminRefresh.addEventListener('click', () => loadAdminDashboard());

      const copyBtn = adminCard.querySelector('#hcAdminCopyEmailsBtn');
      if (copyBtn) copyBtn.addEventListener('click', handleCopyAdminEmails);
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

  async function handleCopyAdminEmails() {
    const emails = Array.from(new Set(
      latestAdminMembers
        .map(m => String((m && m.email) || '').trim().toLowerCase())
        .filter(e => e.includes('@'))
    ));
    if (emails.length === 0) {
      setAdminDashStatus('No member emails recorded yet.');
      return;
    }
    const text = emails.join(', ');
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        setAdminDashStatus('Copied ' + emails.length + (emails.length === 1 ? ' email' : ' emails') + ' to clipboard.');
        return;
      }
    } catch (_) {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand('copy');
      ta.remove();
      setAdminDashStatus('Copied ' + emails.length + (emails.length === 1 ? ' email' : ' emails') + ' to clipboard.');
    } catch (_) {
      setAdminDashStatus('Member emails: ' + text);
    }
  }

  function renderMyUsageSummary(data) {
    const identity = document.getElementById('hcMyUsageIdentity');
    const sessionsEl = document.getElementById('hcMyStatSessions');
    const playsEl = document.getElementById('hcMyStatPlays');
    const minsEl = document.getElementById('hcMyStatMinutes');
    const topEl = document.getElementById('hcMyTopTracks');
    const recentEl = document.getElementById('hcMyRecentActivity');

    const fallbackName = getUserFullName(currentSession && currentSession.user, currentMember) || 'Member';
    const fallbackEmail = getMemberEmail(currentSession && currentSession.user, currentMember);
    const displayName = (data && data.display_name) || fallbackName;
    const email = (data && data.email) || fallbackEmail;

    if (identity) {
      identity.textContent = '';
      const nameStrong = document.createElement('strong');
      nameStrong.textContent = displayName;
      identity.append(nameStrong);
      if (email) {
        const emailPill = document.createElement('span');
        emailPill.className = 'hc-dash-badge';
        emailPill.textContent = email;
        identity.append(emailPill);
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
      } else if (currentMember && currentMember.mode === 'guest' && currentMember.device_id) {
        res = await client.rpc('hc_guest_usage_summary', { p_device_id: currentMember.device_id });
      }

      if (res && !res.error && res.data && res.data.ok) {
        renderMyUsageSummary(res.data);
        if (res.data.is_admin && !isCurrentMemberAdmin()) {
          if (currentMember) {
            currentMember.is_admin = true;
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
    const totalEl = document.getElementById('hcAdminTotalMembers');
    const membersBody = document.getElementById('hcAdminMembersBody');
    const topEl = document.getElementById('hcAdminTopTracks');
    const recentEl = document.getElementById('hcAdminRecentEvents');

    const members = (data && Array.isArray(data.members)) ? data.members : [];
    latestAdminMembers = members;
    const totalCount = data && typeof data.total_members === 'number' ? data.total_members : members.length;

    if (totalEl) {
      totalEl.textContent = totalCount + (totalCount === 1 ? ' member' : ' members');
    }

    if (membersBody) {
      membersBody.textContent = '';
      if (members.length === 0) {
        const tr = document.createElement('tr');
        const td = document.createElement('td');
        td.colSpan = 7;
        td.textContent = 'No members recorded yet.';
        tr.append(td);
        membersBody.append(tr);
      } else {
        for (const m of members) {
          const tr = document.createElement('tr');
          const cells = [
            String(m.display_name || 'Member') + (m.is_admin ? ' (Admin)' : ''),
            String(m.email || '—'),
            formatDateTime(m.created_at),
            formatRelativeTime(m.last_seen_at),
            String(Number(m.session_count ?? m.sessions) || 0),
            String(Number(m.play_count ?? m.plays) || 0),
            String(Number(m.total_minutes ?? m.minutes) || 0) + 'm'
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

    if (recentEl) {
      recentEl.textContent = '';
      const events = (data && Array.isArray(data.recent_events)) ? data.recent_events : [];
      if (events.length === 0) {
        const li = document.createElement('li');
        li.textContent = 'No recent member activity yet.';
        recentEl.append(li);
      } else {
        for (const ev of events.slice(0, 12)) {
          const li = document.createElement('li');
          const st = document.createElement('strong');
          const who = ev.member_name || ev.member_email || 'Member';
          const action = describeEventType(ev.event_type);
          st.textContent = ev.item_title ? who + ' · ' + action + ' · ' + ev.item_title : who + ' · ' + action;
          const sp = document.createElement('span');
          sp.textContent = formatRelativeTime(ev.created_at);
          li.append(st, sp);
          recentEl.append(li);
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
      const res = await client.rpc('hc_admin_members_dashboard');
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
    } else {
      currentMember = readPersistedMemberSession();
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
      const email = getMemberEmail(currentSession && currentSession.user, currentMember);
      if (identityEl) {
        identityEl.textContent = 'Signed in as ' + display;
        identityEl.title = email || display;
      }
      if (settingsDetail) {
        settingsDetail.textContent = email && display !== email
          ? 'Signed in as ' + display + ' (' + email + ')'
          : 'Signed in as ' + (display || email);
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

  /* === One-Step Direct Entry (Name + Email -> Immediate Access) === */
  async function handleDirectEntry(event) {
    event.preventDefault();
    const nameEl = document.getElementById('hcMemberName');
    const emailEl = document.getElementById('hcMemberEmail');
    const enterBtn = document.getElementById('hcDirectEnterBtn');

    const name = String((nameEl && nameEl.value) || '').trim().slice(0, 80);
    const email = String((emailEl && emailEl.value) || '').trim().toLowerCase().slice(0, 200);

    if (!name) {
      setStatus('Please enter your name.', 'error');
      if (nameEl) nameEl.focus();
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus('Please enter a valid email address.', 'error');
      if (emailEl) emailEl.focus();
      return;
    }

    if (enterBtn) {
      enterBtn.disabled = true;
      enterBtn.textContent = 'Entering…';
    }
    setStatus('Opening HeartClear…', 'info');

    try {
      const client = await ensureClient(true);
      if (!client) {
        setStatus('Could not connect right now. Please check your internet connection and try again.', 'error');
        return;
      }

      // 1. Prefer native Supabase anonymous auth session so the visitor gets a persistent auth.uid() JWT.
      let activeSession = null;
      try {
        const existing = await client.auth.getSession();
        activeSession = (existing && existing.data && existing.data.session) || null;
        if (!activeSession && typeof client.auth.signInAnonymously === 'function') {
          const anonRes = await client.auth.signInAnonymously({
            options: { data: { full_name: name, email } }
          });
          if (anonRes && !anonRes.error && anonRes.data && anonRes.data.session) {
            activeSession = anonRes.data.session;
          }
        }
      } catch (_) {}

      if (activeSession && activeSession.user && typeof client.rpc === 'function') {
        const regRes = await client.rpc('hc_register_member', {
          p_name: name,
          p_email: email
        });

        if (regRes && !regRes.error && regRes.data && regRes.data.ok) {
          const member = {
            mode: 'supabase',
            user_id: String(activeSession.user.id || ''),
            device_id: '',
            display_name: String(regRes.data.display_name || name),
            email: String(regRes.data.email || email),
            is_admin: Boolean(regRes.data.is_admin)
          };
          writePersistedMemberSession(member);
          setStatus('', 'info');
          applySessionState(activeSession, member);
          return;
        }

        const errMsg = (regRes && regRes.data && regRes.data.error) ||
          (regRes && regRes.error && regRes.error.message) ||
          'Could not complete sign-in. Please try again.';
        setStatus(errMsg, 'error');
        return;
      }

      // 2. Seamless instant fallback when anonymous sign-ins are disabled on the Auth server:
      //    If the owner email is entered without an authenticated session, open Owner Admin Sign-In
      //    so the owner gets a verified JWT for the private Members & App Usage directory.
      if (email === ADMIN_EMAIL) {
        const ownerDetails = document.getElementById('hcOwnerAdminToggle');
        const ownerEmailEl = document.getElementById('hcOwnerEmail');
        if (ownerDetails) ownerDetails.open = true;
        if (ownerEmailEl) ownerEmailEl.value = ADMIN_EMAIL;
        setStatus('Use Owner Admin Sign-In below to verify owner access to the member directory on this device.', 'info');
        return;
      }

      if (typeof client.rpc === 'function') {
        const deviceId = getOrCreateDeviceId();
        const guestRes = await client.rpc('hc_register_member_guest', {
          p_name: name,
          p_email: email,
          p_device_id: deviceId
        });

        if (guestRes && !guestRes.error && guestRes.data && guestRes.data.ok) {
          const member = {
            mode: 'guest',
            user_id: deviceId,
            device_id: deviceId,
            display_name: String(guestRes.data.display_name || name),
            email: String(guestRes.data.email || email),
            is_admin: false
          };
          writePersistedMemberSession(member);
          setStatus('', 'info');
          applySessionState(null, member);
          return;
        }

        const errMsg = (guestRes && guestRes.data && guestRes.data.error) ||
          (guestRes && guestRes.error && guestRes.error.message) ||
          'Could not complete sign-in. Please try again.';
        setStatus(errMsg, 'error');
        return;
      }

      setStatus('Could not reach HeartClear right now. Please try again.', 'error');
    } catch (_) {
      setStatus('Could not connect right now. Please check your internet connection and try again.', 'error');
    } finally {
      if (enterBtn) {
        enterBtn.disabled = false;
        enterBtn.textContent = 'Enter HeartClear';
      }
    }
  }

  /* === Owner Admin Sign-In (subtle link at bottom for mathihul@gmail.com on new devices) === */
  async function handleOwnerAdminSignIn(event) {
    event.preventDefault();
    const emailEl = document.getElementById('hcOwnerEmail');
    const btn = document.getElementById('hcOwnerSignInBtn');
    const email = String((emailEl && emailEl.value) || '').trim().toLowerCase();

    if (!email || email !== ADMIN_EMAIL) {
      setStatus('Owner Admin Sign-In is only for the HeartClear owner account.', 'error');
      if (emailEl) emailEl.focus();
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Sending…';
    }
    setStatus('Sending owner login link…', 'info');

    try {
      const client = await ensureClient(true);
      if (!client || !client.auth || typeof client.auth.signInWithOtp !== 'function') {
        setStatus('Could not reach sign-in service. Please try again.', 'error');
        return;
      }
      const { error } = await client.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: false,
          emailRedirectTo: getRedirectUrl(),
          data: { full_name: 'Akmal' }
        }
      });
      if (error) {
        setStatus(String(error.message || 'Could not send owner link right now. Please wait a moment and try again.'), 'error');
        return;
      }
      setStatus('Owner login link sent to ' + email + '. Open it from your inbox to unlock the admin directory on this device.', 'success');
    } catch (_) {
      setStatus('Could not reach sign-in service. Please check your connection and try again.', 'error');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Continue as Owner';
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
    applySessionState(null, null);
    setStatus('You have signed out of HeartClear.', 'info');
    if (btn) btn.disabled = false;
  }

  function wireEvents() {
    const directForm = document.getElementById('hcDirectEntryForm');
    if (directForm && !directForm.dataset.hcWired) {
      directForm.dataset.hcWired = '1';
      directForm.addEventListener('submit', handleDirectEntry);
    }
    const ownerForm = document.getElementById('hcOwnerAdminForm');
    if (ownerForm && !ownerForm.dataset.hcWired) {
      ownerForm.dataset.hcWired = '1';
      ownerForm.addEventListener('submit', handleOwnerAdminSignIn);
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
          const persistedMember = readPersistedMemberSession();
          if (isSessionUnlocked(session, persistedMember)) {
            applySessionState(session, persistedMember);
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
        if (isSessionUnlocked(liveSession, persistedMember)) {
          applySessionState(liveSession, persistedMember);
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
        email: getMemberEmail(user, currentMember),
        name: getUserFullName(user, currentMember),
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
