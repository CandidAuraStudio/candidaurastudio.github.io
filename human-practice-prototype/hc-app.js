/* HeartClear — VaultPlay List-First Runtime (hc-app.js) */
(function () {
  'use strict';
  if (window.__hcVaultPlayAppLoaded) return;
  window.__hcVaultPlayAppLoaded = true;

  const CATALOG_URL = './hc-content-catalog.json?v=330';
  const SCRIPTURES_URL = './hc-scriptures-data.json?v=330';
  const PORTAL_USER_KEY = 'hc_portal_user';
  const MEMBER_SESSION_KEY = 'hcMemberSessionV320';
  const SUPABASE_AUTH_KEY = 'sb-usowucqnxbzwleoyngty-auth-token';
  const HISTORY_KEY = 'hc:vaultplay:history:v1';
  const LAST_MEDIA_KEY = 'hc:lastMedia';
  const VOLUME_KEY = 'hc:vaultplay:volume:v1';
  const SPEEDS = [1.0, 1.25, 1.5];

  const ICONS = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5.5v13l11-6.5-11-6.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 5h4v14h-4zm7 0h4v14h-4z"/></svg>',
    breath: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l2.5-6 4 12 2.5-6H21"/></svg>',
    music: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    scripture: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
    headphones: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="5" width="15" height="14" rx="2.5"/><path d="m17 10 5-3v10l-5-3z"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v18H4.5A2.5 2.5 0 0 1 2 18.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v18h7.5a2.5 2.5 0 0 0 2.5-2.5z"/></svg>',
    reels: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="m10 8.5 6 3.5-6 3.5z"/></svg>',
    volHigh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    volLow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>',
    volMute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    open: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>'
  };

  const SECTION_META = {
    all: { title: 'All Library', desc: 'items in your private library' },
    breathwork: { title: 'Breathwork', desc: 'guided breathwork & meditation tracks' },
    music: { title: 'Music', desc: 'ambient, flute, nature & 432Hz tracks' },
    scriptures: { title: 'Scriptures', desc: 'Quran, Bible & Bhagavad Gita' },
    audiobooks: { title: 'Audiobooks', desc: 'Human & Shadows of Truth chapters' },
    videos: { title: 'Videos', desc: 'Awakening & Kundalini R2 videos' },
    read: { title: 'Read', desc: 'interactive books & letters' },
    reels: { title: 'Reels', desc: 'curated talks & short reflections' }
  };

  const MUSIC_GROUP_LABELS = {
    ambient: 'Ambient',
    flute: 'Flute',
    nature: 'Nature',
    om: '432Hz Om'
  };

  const REEL_CATEGORY_LABELS = {
    'my-talks': 'My Talks',
    'awareness': 'Awareness',
    'informative-geopolitics': 'Geopolitics',
    'drive-reels': 'Archive'
  };

  const state = {
    catalog: null,
    scripturesData: null,
    reels: null,
    shadowsEn: null,
    shadowsTa: null,
    allItems: [],
    visibleItems: [],
    view: 'breathwork',
    medFilter: 'all',
    musicFilter: 'all',
    scriptureFilter: 'all',
    quranAudioLang: 'ar',
    bibleAudioLang: 'en',
    gitaAudioLang: 'en',
    readerState: null,
    readerCache: {},
    audiobookFilter: 'all',
    reelFilter: 'all',
    searchQuery: '',
    currentTrack: null,
    queue: [],
    queueIndex: -1,
    speedIndex: 0,
    volume: 1,
    lastVolume: 1,
    activeVideo: null,
    isScrubbing: false,
    user: null,
    deferredInstallPrompt: null
  };

  const audioEl = new Audio();
  audioEl.preload = 'metadata';

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const total = Math.floor(sec);
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    if (h > 0) return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
    return m + ':' + String(s).padStart(2, '0');
  }

  function cleanMetaSubtitle(meta, durationLabel) {
    const raw = String(meta || '').trim();
    if (!raw) return '';
    if (durationLabel && raw.startsWith(durationLabel)) {
      const stripped = raw.slice(durationLabel.length).replace(/^\s*[·\-–—]\s*/, '').trim();
      if (stripped) return stripped;
    }
    return raw;
  }

  /* =========================
     SINGLE UNIFIED LOGIN & PROFILE
     ========================= */
  function readUnifiedUser() {
    try {
      const portalRaw = window.localStorage.getItem(PORTAL_USER_KEY);
      if (portalRaw) {
        const p = JSON.parse(portalRaw);
        if (p && typeof p.name === 'string' && p.name.trim()) {
          return { name: p.name.trim(), email: String(p.email || '').trim() };
        }
      }
    } catch (_) {}
    try {
      const memberRaw = window.localStorage.getItem(MEMBER_SESSION_KEY);
      if (memberRaw) {
        const m = JSON.parse(memberRaw);
        const name = String(m?.name || m?.fullName || m?.email || '').trim();
        if (name) {
          return { name: name.includes('@') ? name.split('@')[0] : name, email: String(m?.email || '').trim() };
        }
      }
    } catch (_) {}
    try {
      const sbRaw = window.localStorage.getItem(SUPABASE_AUTH_KEY);
      if (sbRaw) {
        const s = JSON.parse(sbRaw);
        const u = s?.user || s?.currentSession?.user;
        const email = String(u?.email || '').trim();
        const name = String(u?.user_metadata?.full_name || u?.user_metadata?.name || (email ? email.split('@')[0] : '')).trim();
        if (name || email) return { name: name || 'Member', email };
      }
    } catch (_) {}
    return null;
  }

  function saveUnifiedUser(name, email) {
    const clean = { name: String(name || '').trim(), email: String(email || '').trim() };
    if (!clean.name) return null;
    try {
      window.localStorage.setItem(PORTAL_USER_KEY, JSON.stringify(clean));
      window.localStorage.setItem(MEMBER_SESSION_KEY, JSON.stringify({ ...clean, signedInAt: Date.now() }));
    } catch (_) {}
    state.user = clean;
    renderProfileUI();
    return clean;
  }

  function clearUnifiedUser() {
    try {
      window.localStorage.removeItem(PORTAL_USER_KEY);
      window.localStorage.removeItem(MEMBER_SESSION_KEY);
    } catch (_) {}
    state.user = null;
    renderProfileUI();
  }

  function getUserInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'HC';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function isStandalonePwa() {
    try {
      return Boolean(window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true);
    } catch (_) {
      return false;
    }
  }

  function isIosSafari() {
    const ua = navigator.userAgent || '';
    return /iPhone|iPad|iPod/i.test(ua) && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);
  }

  function renderProfileUI() {
    const user = state.user;
    const gate = document.getElementById('vpLoginGate');
    const initials = user ? getUserInitials(user.name) : 'HC';
    const displayName = user ? user.name : 'HeartClear';
    const displayEmail = user?.email || 'Private Library';

    if (gate) gate.hidden = Boolean(user);

    const sideAv = document.getElementById('vpProfileAvatar');
    const sideName = document.getElementById('vpProfileName');
    const sideEmail = document.getElementById('vpProfileEmail');
    const mobAv = document.getElementById('vpMobileAvatar');
    const sheetAv = document.getElementById('vpSheetAvatar');
    const sheetName = document.getElementById('vpSheetName');
    const sheetEmail = document.getElementById('vpSheetEmail');

    if (sideAv) sideAv.textContent = initials;
    if (sideName) sideName.textContent = displayName;
    if (sideEmail) sideEmail.textContent = displayEmail;
    if (mobAv) {
      mobAv.textContent = initials;
      mobAv.setAttribute('title', displayName);
    }
    if (sheetAv) sheetAv.textContent = initials;
    if (sheetName) sheetName.textContent = displayName;
    if (sheetEmail) sheetEmail.textContent = displayEmail;

    updateInstallButtons();
  }

  function updateInstallButtons() {
    const canPrompt = Boolean(state.deferredInstallPrompt);
    const showIos = !canPrompt && isIosSafari() && !isStandalonePwa();
    const sideBtn = document.getElementById('vpInstallBtn');
    const sheetBtn = document.getElementById('vpSheetInstallBtn');
    const iosHint = document.getElementById('vpIosInstallHint');
    if (sideBtn) sideBtn.hidden = !(canPrompt || showIos);
    if (sheetBtn) sheetBtn.hidden = !canPrompt;
    if (iosHint) iosHint.hidden = !showIos;
  }

  async function triggerInstallPrompt() {
    if (state.deferredInstallPrompt) {
      try {
        state.deferredInstallPrompt.prompt();
        await state.deferredInstallPrompt.userChoice;
      } catch (_) {}
      state.deferredInstallPrompt = null;
      updateInstallButtons();
      return;
    }
    openProfileModal();
  }

  function openProfileModal() {
    const modal = document.getElementById('vpProfileModal');
    if (modal) modal.hidden = false;
  }

  function closeProfileModal() {
    const modal = document.getElementById('vpProfileModal');
    if (modal) modal.hidden = true;
  }

  /* =========================
     HISTORY PERSISTENCE
     ========================= */
  function readHistory() {
    try {
      const saved = JSON.parse(window.localStorage.getItem(HISTORY_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch (_) {
      return [];
    }
  }

  function recordHistory(entry) {
    if (!entry || !entry.id) return;
    try {
      const existing = readHistory();
      const next = [
        { ...entry, updatedAt: Date.now() },
        ...existing.filter((x) => x.id !== entry.id)
      ].slice(0, 12);
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      window.localStorage.setItem(LAST_MEDIA_KEY, JSON.stringify({ ...entry, updatedAt: Date.now() }));
    } catch (_) {}
  }

  function loadSavedVolume() {
    try {
      const raw = window.localStorage.getItem(VOLUME_KEY);
      if (raw == null) return 1;
      const v = Number(raw);
      return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 1;
    } catch (_) {
      return 1;
    }
  }

  function saveVolume(val) {
    try {
      window.localStorage.setItem(VOLUME_KEY, String(val));
    } catch (_) {}
  }

  /* =========================
     STRICT MUTUAL EXCLUSION
     ========================= */
  function pauseAllExcept(exceptEl) {
    if (audioEl !== exceptEl && !audioEl.paused) {
      try { audioEl.pause(); } catch (_) {}
    }
    document.querySelectorAll('audio, video').forEach((el) => {
      if (el !== exceptEl && !el.paused) {
        try { el.pause(); } catch (_) {}
      }
    });
  }

  document.addEventListener('play', (ev) => {
    const target = ev.target;
    if (target && (target.tagName === 'AUDIO' || target.tagName === 'VIDEO')) {
      pauseAllExcept(target);
      updatePlayerUI();
      highlightActiveRows();
    }
  }, true);

  /* =========================
     AUDIO PLAYER ENGINE
     ========================= */
  function playAudioTrack(track, queueList) {
    if (!track || !track.url) return;
    pauseAllExcept(audioEl);

    if (Array.isArray(queueList) && queueList.length) {
      state.queue = queueList;
      state.queueIndex = queueList.findIndex((t) => t.id === track.id);
    } else if (!state.queue.length) {
      state.queue = [track];
      state.queueIndex = 0;
    }

    const sameSrc = state.currentTrack && state.currentTrack.url === track.url;
    state.currentTrack = track;

    if (!sameSrc) {
      audioEl.src = track.url;
      audioEl.playbackRate = SPEEDS[state.speedIndex];
      audioEl.load();
    }

    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {});
    }

    recordHistory({
      id: track.id,
      type: 'audio',
      title: track.title,
      subtitle: track.badge || track.categoryLabel || 'Audio',
      url: track.url,
      badge: track.badge || track.categoryLabel || 'Audio',
      duration: track.duration || 0
    });

    updatePlayerUI();
    highlightActiveRows();
  }

  function toAudioTrack(item) {
    return {
      id: item.id,
      title: item.title,
      url: item.url,
      badge: item.categoryLabel || 'Audio',
      duration: item.duration || 0,
      quranVerse: item.quranVerse || null
    };
  }

  function getPlayableAudioQueue(items) {
    return (items || []).filter((it) => it.kind === 'audio' && it.url).map(toAudioTrack);
  }

  function togglePlayPause() {
    if (!state.currentTrack) {
      playAllCurrentView();
      return;
    }
    if (audioEl.paused) {
      pauseAllExcept(audioEl);
      audioEl.play().catch(() => {});
    } else {
      audioEl.pause();
    }
    updatePlayerUI();
    highlightActiveRows();
  }

  function playPrev() {
    if (audioEl.src && (audioEl.currentTime || 0) > 3) {
      audioEl.currentTime = 0;
      updatePlayerUI();
      return;
    }
    if (!state.queue.length) {
      const q = getPlayableAudioQueue(state.visibleItems.length ? state.visibleItems : state.allItems);
      if (q.length) {
        state.queue = q;
        state.queueIndex = state.currentTrack ? q.findIndex((t) => t.id === state.currentTrack.id) : 0;
      }
    }
    if (!state.queue.length) return;
    const prevIdx = state.queueIndex > 0 ? state.queueIndex - 1 : state.queue.length - 1;
    playAudioTrack(state.queue[prevIdx], state.queue);
  }

  function playNext() {
    if (!state.queue.length) {
      const q = getPlayableAudioQueue(state.visibleItems.length ? state.visibleItems : state.allItems);
      if (q.length) {
        state.queue = q;
        state.queueIndex = state.currentTrack ? q.findIndex((t) => t.id === state.currentTrack.id) : -1;
      }
    }
    if (!state.queue.length) return;
    const nextIdx = (state.queueIndex + 1) % state.queue.length;
    playAudioTrack(state.queue[nextIdx], state.queue);
  }

  function playAllCurrentView() {
    const visibleAudio = getPlayableAudioQueue(state.visibleItems);
    if (visibleAudio.length) {
      playAudioTrack(visibleAudio[0], visibleAudio);
      return;
    }
    const firstVideo = state.visibleItems.find((it) => it.kind === 'video' && it.url);
    if (firstVideo) {
      openVideoTheater(firstVideo, true);
      return;
    }
    const allAudio = getPlayableAudioQueue(state.allItems);
    if (allAudio.length) {
      playAudioTrack(allAudio[0], allAudio);
    }
  }

  function skipSeconds(delta) {
    if (!audioEl.src) return;
    const dur = Number.isFinite(audioEl.duration) ? audioEl.duration : (state.currentTrack?.duration || 0);
    const next = Math.max(0, Math.min(dur || Infinity, (audioEl.currentTime || 0) + delta));
    audioEl.currentTime = next;
    updatePlayerUI();
  }

  function cycleSpeed() {
    state.speedIndex = (state.speedIndex + 1) % SPEEDS.length;
    audioEl.playbackRate = SPEEDS[state.speedIndex];
    updatePlayerUI();
  }

  function setVolume(val) {
    const v = Math.min(1, Math.max(0, Number(val)));
    state.volume = Number.isFinite(v) ? v : 1;
    if (state.volume > 0) state.lastVolume = state.volume;
    audioEl.volume = state.volume;
    saveVolume(state.volume);
    updateVolumeUI();
  }

  function toggleMute() {
    if (state.volume > 0) {
      state.lastVolume = state.volume;
      setVolume(0);
    } else {
      setVolume(state.lastVolume > 0 ? state.lastVolume : 1);
    }
  }

  function updateVolumeUI() {
    const volSlider = document.getElementById('vpVolume');
    const muteBtn = document.getElementById('vpBtnMute');
    if (volSlider) {
      volSlider.value = String(state.volume);
      volSlider.style.setProperty('--pct', (state.volume * 100).toFixed(1) + '%');
    }
    if (muteBtn) {
      muteBtn.innerHTML = state.volume <= 0.001 ? ICONS.volMute : state.volume < 0.5 ? ICONS.volLow : ICONS.volHigh;
      muteBtn.setAttribute('aria-label', state.volume <= 0.001 ? 'Unmute audio' : 'Mute audio');
    }
  }

  function updatePlayerUI() {
    const titleEl = document.getElementById('vpPlayerTitle');
    const catEl = document.getElementById('vpPlayerCategory');
    const iconEl = document.getElementById('vpPlayerIcon');
    const playBtn = document.getElementById('vpBtnPlay');
    const curEl = document.getElementById('vpTimeCur');
    const durEl = document.getElementById('vpTimeDur');
    const rangeEl = document.getElementById('vpRange');
    const speedBtn = document.getElementById('vpBtnSpeed');
    const speedMob = document.getElementById('vpBtnSpeedMobile');
    if (!titleEl || !playBtn) return;

    const tr = state.currentTrack;
    titleEl.textContent = tr ? tr.title : 'Select an item to play';
    if (catEl) catEl.textContent = tr ? (tr.badge || 'Audio') : 'HeartClear Library';

    const playing = !audioEl.paused && !audioEl.ended && Boolean(audioEl.src);
    if (iconEl) iconEl.classList.toggle('is-active', Boolean(tr));
    playBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
    playBtn.setAttribute('aria-label', playing ? 'Pause audio' : 'Play audio');

    const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0
      ? audioEl.duration
      : (tr?.duration || 0);
    const cur = audioEl.currentTime || 0;
    const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;

    if (curEl) curEl.textContent = fmtTime(cur);
    if (durEl) durEl.textContent = fmtTime(dur);
    if (!state.isScrubbing && rangeEl) {
      rangeEl.value = String(pct);
      rangeEl.style.setProperty('--pct', pct.toFixed(2) + '%');
    }

    const curSpeed = SPEEDS[state.speedIndex];
    const speedLabel = (curSpeed === 1 ? '1.0' : String(curSpeed)) + 'x';
    if (speedBtn) speedBtn.textContent = speedLabel;
    if (speedMob) speedMob.textContent = speedLabel;
  }

  function highlightActiveRows() {
    const activeAudioId = state.currentTrack ? state.currentTrack.id : '';
    const activeVideoId = state.activeVideo ? state.activeVideo.id : '';
    const isPlayingAudio = !audioEl.paused && !audioEl.ended && Boolean(audioEl.src);

    document.querySelectorAll('[data-row-id]').forEach((row) => {
      const id = row.dataset.rowId;
      const isAudioActive = Boolean(activeAudioId) && id === activeAudioId;
      const isVideoActive = Boolean(activeVideoId) && id === activeVideoId;
      const active = isAudioActive || isVideoActive;
      row.classList.toggle('is-active', active);
      row.classList.toggle('is-playing', isAudioActive && isPlayingAudio);
    });
  }

  audioEl.addEventListener('timeupdate', updatePlayerUI);
  audioEl.addEventListener('loadedmetadata', updatePlayerUI);
  audioEl.addEventListener('play', () => {
    pauseAllExcept(audioEl);
    updatePlayerUI();
    highlightActiveRows();
  });
  audioEl.addEventListener('pause', () => {
    updatePlayerUI();
    highlightActiveRows();
  });
  audioEl.addEventListener('ended', () => {
    const tr = state.currentTrack;
    if (tr && tr.quranVerse && tr.quranVerse.verse < tr.quranVerse.totalVerses) {
      const nextVerse = tr.quranVerse.verse + 1;
      const nextTrack = {
        ...tr,
        title: tr.quranVerse.baseTitle + ' · Verse ' + nextVerse + '/' + tr.quranVerse.totalVerses,
        url: quranAudioUrl(tr.quranVerse.surah, tr.quranVerse.lang, nextVerse),
        quranVerse: { ...tr.quranVerse, verse: nextVerse }
      };
      playAudioTrack(nextTrack, state.queue);
      return;
    }
    if (state.queue.length && state.queueIndex >= 0 && state.queueIndex + 1 < state.queue.length) {
      const next = state.queue[state.queueIndex + 1];
      playAudioTrack(next, state.queue);
    } else {
      updatePlayerUI();
      highlightActiveRows();
    }
  });

  /* =========================
     VIDEO THEATER ENGINE
     ========================= */
  function extractDriveFileId(url) {
    const s = String(url || '');
    const m1 = s.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (m1) return m1[1];
    const m2 = s.match(/drive\.google\.com\/(?:uc|open)\?[^#]*\bid=([a-zA-Z0-9_-]+)/);
    if (m2) return m2[1];
    return null;
  }

  function openVideoTheater(videoItem, autoplay) {
    if (!videoItem) return;
    state.activeVideo = videoItem;
    const box = document.getElementById('vpVideoTheater');
    const videoEl = document.getElementById('vpTheaterVideo');
    const iframeEl = document.getElementById('vpTheaterIframe');
    const fallbackEl = document.getElementById('vpTheaterFallback');
    const fallbackMsg = document.getElementById('vpTheaterFallbackMsg');
    const fallbackLink = document.getElementById('vpTheaterFallbackLink');
    const externalBtn = document.getElementById('vpTheaterExternalBtn');
    const titleEl = document.getElementById('vpTheaterTitle');
    const subEl = document.getElementById('vpTheaterSub');
    const audioBtn = document.getElementById('vpTheaterAudioBtn');
    if (!box || !videoEl) return;

    box.hidden = false;
    titleEl.textContent = videoItem.title;
    subEl.textContent = (videoItem.durationLabel ? videoItem.durationLabel + ' · ' : '') + (videoItem.subtitle || 'Video');

    if (audioBtn) {
      if (videoItem.audioUrl) {
        audioBtn.hidden = false;
        audioBtn.onclick = () => {
          closeVideoTheater();
          playAudioTrack({
            id: videoItem.audioId || (videoItem.id + '-audio'),
            title: videoItem.title,
            url: videoItem.audioUrl,
            badge: 'Audio Only',
            duration: videoItem.duration || 0
          });
        };
      } else {
        audioBtn.hidden = true;
      }
    }

    const driveId = extractDriveFileId(videoItem.url);
    const openUrl = driveId ? ('https://drive.google.com/file/d/' + encodeURIComponent(driveId) + '/view') : videoItem.url;
    if (externalBtn) {
      externalBtn.href = openUrl;
      externalBtn.hidden = !driveId;
    }
    if (fallbackLink) fallbackLink.href = openUrl;

    if (driveId && iframeEl) {
      // Google Drive URLs cannot stream reliably inside Safari <video>; render embedded Drive preview
      pauseAllExcept(null);
      videoEl.pause();
      videoEl.removeAttribute('src');
      videoEl.load();
      videoEl.hidden = true;
      if (fallbackEl) fallbackEl.hidden = true;
      iframeEl.hidden = false;
      iframeEl.src = 'https://drive.google.com/file/d/' + encodeURIComponent(driveId) + '/preview?autoplay=1';
    } else {
      if (iframeEl) {
        iframeEl.hidden = true;
        iframeEl.src = 'about:blank';
      }
      if (fallbackEl) fallbackEl.hidden = true;
      videoEl.hidden = false;
      videoEl.playsInline = true;
      videoEl.setAttribute('playsinline', '');
      videoEl.setAttribute('webkit-playsinline', '');
      videoEl.preload = 'metadata';

      videoEl.onerror = () => {
        if (!state.activeVideo || state.activeVideo.id !== videoItem.id) return;
        videoEl.hidden = true;
        if (fallbackMsg) fallbackMsg.textContent = 'Unable to play this video inline in this browser.';
        if (fallbackEl) fallbackEl.hidden = false;
        if (externalBtn) externalBtn.hidden = false;
      };

      if (videoEl.getAttribute('src') !== videoItem.url) {
        videoEl.pause();
        videoEl.setAttribute('src', videoItem.url);
        videoEl.load();
      }

      if (autoplay) {
        pauseAllExcept(videoEl);
        videoEl.play().catch(() => {});
      }
    }

    recordHistory({
      id: videoItem.id,
      type: 'video',
      title: videoItem.title,
      subtitle: 'Video · ' + (videoItem.durationLabel || 'Watch'),
      videoId: videoItem.id,
      url: videoItem.url
    });

    highlightActiveRows();
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function closeVideoTheater() {
    const box = document.getElementById('vpVideoTheater');
    const videoEl = document.getElementById('vpTheaterVideo');
    const iframeEl = document.getElementById('vpTheaterIframe');
    const fallbackEl = document.getElementById('vpTheaterFallback');
    const externalBtn = document.getElementById('vpTheaterExternalBtn');
    if (videoEl) {
      videoEl.onerror = null;
      try { videoEl.pause(); } catch (_) {}
      videoEl.removeAttribute('src');
      try { videoEl.load(); } catch (_) {}
      videoEl.hidden = false;
    }
    if (iframeEl) {
      iframeEl.src = 'about:blank';
      iframeEl.hidden = true;
    }
    if (fallbackEl) fallbackEl.hidden = true;
    if (externalBtn) externalBtn.hidden = true;
    if (box) box.hidden = true;
    state.activeVideo = null;
    highlightActiveRows();
  }

  /* =========================
     SCRIPTURE AUDIO & READER ENGINE
     ========================= */
  const QURAN_ENC_KEYS = { en: 'english_rwwad', ta: 'tamil_omar_brief' };
  const QURAN_LANG_LABELS = { ar: 'العربية', en: 'English', ta: 'தமிழ்' };
  const BIBLE_LANG_LABELS = { en: 'English', ta: 'தமிழ்' };
  const GITA_LANG_LABELS = { en: 'English', ta: 'தமிழ்', hi: 'हिन्दी', sa: 'संस्कृत' };

  function pad2(n) { return String(n).padStart(2, '0'); }
  function pad3(n) { return String(n).padStart(3, '0'); }

  function quranAudioUrl(surahNum, lang, verseNum) {
    if (lang === 'en' || lang === 'ta') {
      return 'https://d.quranenc.com/data/audio/' + QURAN_ENC_KEYS[lang] + '/' + pad3(surahNum) + pad3(verseNum || 1) + '.mp3';
    }
    return 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/' + surahNum + '.mp3';
  }

  function bibleAudioUrl(chapterNum, lang) {
    if (lang === 'ta') {
      return 'https://info2.sermon-online.com/tamil/Bible/Tamil-Audio_Bible_Complete_OT_NT_MP3/01' + pad3(chapterNum) + '-The_Book_Of_Genesis_Chapter-' + pad3(chapterNum) + '.mp3';
    }
    return 'https://ebible.org/engwebu/mp3/02_GEN_' + pad2(chapterNum) + '.mp3';
  }

  function gitaAudioUrl(chapterNum, lang) {
    if (lang === 'sa') {
      return 'https://ramakrishnamath.in/Gita/BhagvadGitaChantingSwamiDevrupananda/' + pad2(chapterNum) + '%20GITA%20CHAPTER%20%20' + chapterNum + '.mp3';
    }
    if (lang === 'hi') {
      return 'https://bhagavadgitaclass.com/wp-content/audio/Bhagavad-Gita-Narration/Bhagavad_Gita_Narration_in_Hindi_by_HG_Savyasachi_Prabhu/Bhagavad_Gita_Narration_Chapter-' + pad2(chapterNum) + '_in_Hindi_by_HG_Savyasachi_Prabhu.mp3';
    }
    if (lang === 'ta') {
      return 'https://bhagavadgitaclass.com/wp-content/audio/Bhagavad-Gita-Recitation/Bhagavad_Gita_Recitation_in_Sanskrit_with_Tamil_Translations/Bhagavad_Gita_Recitation_Chapter-' + pad2(chapterNum) + '_in_Sanskrit_with_Tamil_Translations.mp3';
    }
    return 'https://bhagavadgitaclass.com/wp-content/audio/Bhagavad-Gita-Narration/Bhagavad_Gita_Narration_in_English_by_HH_Purnachandra_Goswami/Bhagavad_Gita_Narration_Chapter-' + pad2(chapterNum) + '_in_English_by_HH_Purnachandra_Goswami.mp3';
  }

  function closeScriptureReader() {
    const box = document.getElementById('vpScriptureReader');
    if (box) box.hidden = true;
    state.readerState = null;
  }

  function playScriptureItem(tradition, num) {
    const item = state.allItems.find((it) => it.scriptureRef && it.scriptureRef.tradition === tradition && it.scriptureRef.num === num);
    if (!item) return;
    const queue = getPlayableAudioQueue(
      state.allItems.filter((it) => it.section === 'scriptures' && it.subGroup === tradition)
    );
    const track = toAudioTrack(item);
    playAudioTrack(track, queue.length ? queue : [track]);
  }

  async function openScriptureReader(tradition, num, mode) {
    if (!state.scripturesData) await ensureScripturesLoaded();
    const sd = state.scripturesData;
    const box = document.getElementById('vpScriptureReader');
    const kickerEl = document.getElementById('vpReaderKicker');
    const titleEl = document.getElementById('vpReaderTitle');
    const subEl = document.getElementById('vpReaderSub');
    const ctrlEl = document.getElementById('vpReaderControls');
    const bodyEl = document.getElementById('vpReaderBody');
    const playBtn = document.getElementById('vpReaderPlayBtn');
    const prevBtn = document.getElementById('vpReaderPrevBtn');
    const nextBtn = document.getElementById('vpReaderNextBtn');
    if (!sd || !box || !bodyEl) return;

    closeVideoTheater();
    const maxNum = tradition === 'quran' ? 114 : tradition === 'bible' ? 50 : 18;
    const chNum = Math.max(1, Math.min(maxNum, Number(num) || 1));
    const activeMode = mode || (state.readerState?.tradition === tradition ? state.readerState.mode : (tradition === 'quran' ? 'all' : tradition === 'bible' ? 'story' : 'overview'));
    state.readerState = { tradition, num: chNum, mode: activeMode };

    box.hidden = false;
    if (prevBtn) {
      prevBtn.disabled = chNum <= 1;
      prevBtn.onclick = () => openScriptureReader(tradition, chNum - 1, activeMode);
    }
    if (nextBtn) {
      nextBtn.disabled = chNum >= maxNum;
      nextBtn.onclick = () => openScriptureReader(tradition, chNum + 1, activeMode);
    }
    if (playBtn) {
      playBtn.onclick = () => playScriptureItem(tradition, chNum);
    }

    if (tradition === 'quran') {
      const s = sd.quran.surahs[chNum - 1];
      if (!s) return;
      kickerEl.textContent = "Qur'an · Surah " + s.n + ' / 114';
      titleEl.textContent = s.en + ' · ' + s.ar;
      subEl.textContent = s.meaning + ' · ' + s.verses + ' verses · ' + s.revelation;

      const viewTabs = [
        ['all', 'AR · EN · தமிழ்'],
        ['ar', 'العربية'],
        ['en', 'English'],
        ['ta', 'தமிழ்']
      ];
      ctrlEl.innerHTML =
        '<div class="vp-reader-pills">' +
          viewTabs.map(([k, lbl]) =>
            '<button type="button" class="vp-pill' + (activeMode === k ? ' is-active' : '') + '" data-reader-mode="' + k + '">' + lbl + '</button>'
          ).join('') +
        '</div>' +
        '<div class="vp-reader-pills">' +
          '<span class="vp-reader-label">Audio:</span>' +
          Object.entries(QURAN_LANG_LABELS).map(([k, lbl]) =>
            '<button type="button" class="vp-pill vp-pill--sm' + (state.quranAudioLang === k ? ' is-active' : '') + '" data-scripture-audio="quran:' + k + '">' + lbl + '</button>'
          ).join('') +
        '</div>';

      wireReaderControls(ctrlEl);
      bodyEl.innerHTML = '<div class="vp-reader-loading">Loading Surah ' + esc(s.en) + ' (Arabic, English &amp; Tamil)…</div>';
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      const cacheKey = 'quran:' + chNum;
      let verses = state.readerCache[cacheKey];
      if (!verses) {
        try {
          const r = await fetch('https://api.alquran.cloud/v1/surah/' + chNum + '/editions/quran-uthmani,en.sahih,ta.tamil', { headers: { Accept: 'application/json' } });
          if (r.ok) {
            const json = await r.json();
            if (Array.isArray(json?.data) && json.data.length >= 3) {
              const [arEd, enEd, taEd] = json.data;
              verses = arEd.ayahs.map((a, idx) => ({
                n: a.numberInSurah,
                ar: a.text,
                en: enEd.ayahs[idx]?.text || '',
                ta: taEd.ayahs[idx]?.text || ''
              }));
              state.readerCache[cacheKey] = verses;
            }
          }
        } catch (_) {}
      }
      if (!verses && chNum === 1 && Array.isArray(sd.quran.offlineFatiha)) {
        verses = sd.quran.offlineFatiha;
      }
      if (!state.readerState || state.readerState.tradition !== 'quran' || state.readerState.num !== chNum) return;

      if (!verses || !verses.length) {
        bodyEl.innerHTML =
          '<div class="vp-reader-card">' +
            '<p>Connect to the internet once to load the full Arabic, English, and Tamil verses of Surah ' + esc(s.en) + '.</p>' +
            '<a class="vp-action-btn" href="https://quran.com/' + chNum + '" target="_blank" rel="noopener noreferrer">Open on Quran.com &nearr;</a>' +
          '</div>';
        return;
      }

      const showAr = activeMode === 'all' || activeMode === 'ar';
      const showEn = activeMode === 'all' || activeMode === 'en';
      const showTa = activeMode === 'all' || activeMode === 'ta';
      bodyEl.innerHTML =
        '<div class="vp-verses">' +
          verses.map((v) =>
            '<article class="vp-verse">' +
              '<div class="vp-verse-num">' + chNum + ':' + v.n + '</div>' +
              (showAr ? '<p class="vp-verse-ar" lang="ar" dir="rtl">' + esc(v.ar) + '</p>' : '') +
              (showEn && v.en ? '<p class="vp-verse-en" lang="en">' + esc(v.en) + '</p>' : '') +
              (showTa && v.ta ? '<p class="vp-verse-ta" lang="ta">' + esc(v.ta) + '</p>' : '') +
            '</article>'
          ).join('') +
        '</div>' +
        '<div class="vp-reader-foot">Arabic (Tanzil Uthmani) · English (Sahih International) · Tamil · Recitation: Mishary Alafasy &amp; QuranEnc</div>';
    } else if (tradition === 'bible') {
      const ch = sd.bible.chapters[chNum - 1];
      if (!ch) return;
      kickerEl.textContent = 'Bible · Genesis · Chapter ' + ch.n + ' / 50';
      titleEl.textContent = 'Genesis ' + ch.n + ' — ' + ch.title;
      subEl.textContent = 'ஆதியாகமம் ' + ch.n + ' · English (WEB) & தமிழ் Audio Bible';

      ctrlEl.innerHTML =
        '<div class="vp-reader-pills">' +
          '<button type="button" class="vp-pill' + (activeMode === 'story' ? ' is-active' : '') + '" data-reader-mode="story">Story (EN &amp; தமிழ்)</button>' +
          '<button type="button" class="vp-pill' + (activeMode === 'verses' ? ' is-active' : '') + '" data-reader-mode="verses">Full English Verses (WEB)</button>' +
        '</div>' +
        '<div class="vp-reader-pills">' +
          '<span class="vp-reader-label">Audio:</span>' +
          Object.entries(BIBLE_LANG_LABELS).map(([k, lbl]) =>
            '<button type="button" class="vp-pill vp-pill--sm' + (state.bibleAudioLang === k ? ' is-active' : '') + '" data-scripture-audio="bible:' + k + '">' + lbl + '</button>'
          ).join('') +
        '</div>';

      wireReaderControls(ctrlEl);
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      if (activeMode === 'story') {
        bodyEl.innerHTML =
          '<div class="vp-reader-card">' +
            '<div class="vp-reader-lang-tag">English Story Summary · Offline</div>' +
            '<p class="vp-verse-en">' + esc(ch.en) + '</p>' +
          '</div>' +
          '<div class="vp-reader-card">' +
            '<div class="vp-reader-lang-tag" lang="ta">தமிழ் கதைச் சுருக்கம் · Offline</div>' +
            '<p class="vp-verse-ta" lang="ta">' + esc(ch.ta) + '</p>' +
          '</div>' +
          '<div class="vp-reader-foot">English audio: World English Bible Updated (Basil Sands, public domain) · Tamil audio: Sermon-Online Tamil Audio Bible</div>';
      } else {
        bodyEl.innerHTML = '<div class="vp-reader-loading">Loading World English Bible · Genesis ' + chNum + '…</div>';
        const cacheKey = 'bible:' + chNum;
        let verses = state.readerCache[cacheKey];
        if (!verses) {
          try {
            const r = await fetch('https://bible-api.com/genesis+' + chNum + '?translation=web', { headers: { Accept: 'application/json' } });
            if (r.ok) {
              const json = await r.json();
              if (Array.isArray(json?.verses) && json.verses.length) {
                verses = json.verses.map((v) => ({ n: v.verse, text: String(v.text || '').trim() }));
                state.readerCache[cacheKey] = verses;
              }
            }
          } catch (_) {}
        }
        if (!state.readerState || state.readerState.tradition !== 'bible' || state.readerState.num !== chNum || state.readerState.mode !== 'verses') return;

        if (!verses || !verses.length) {
          bodyEl.innerHTML = '<div class="vp-reader-card"><p>Full English verses require an internet connection. Switch to <strong>Story (EN &amp; தமிழ்)</strong> for instant offline reading.</p></div>';
          return;
        }
        bodyEl.innerHTML =
          '<div class="vp-verses">' +
            verses.map((v) =>
              '<article class="vp-verse">' +
                '<div class="vp-verse-num">Gen ' + chNum + ':' + v.n + '</div>' +
                '<p class="vp-verse-en">' + esc(v.text) + '</p>' +
              '</article>'
            ).join('') +
          '</div>' +
          '<div class="vp-reader-foot">Text: World English Bible Classic (public domain via bible-api.com)</div>';
      }
    } else if (tradition === 'gita') {
      const ch = sd.gita.chapters[chNum - 1];
      if (!ch) return;
      kickerEl.textContent = 'Bhagavad Gita · Chapter ' + ch.n + ' / 18';
      titleEl.textContent = ch.sa + ' · ' + ch.ta;
      subEl.textContent = ch.en + ' · ' + ch.verses + ' verses';

      ctrlEl.innerHTML =
        '<div class="vp-reader-pills">' +
          '<button type="button" class="vp-pill' + (activeMode === 'overview' ? ' is-active' : '') + '" data-reader-mode="overview">Chapter Study</button>' +
          '<button type="button" class="vp-pill' + (activeMode === 'lessons' ? ' is-active' : '') + '" data-reader-mode="lessons">Key Sanskrit &amp; Tamil Verses</button>' +
        '</div>' +
        '<div class="vp-reader-pills">' +
          '<span class="vp-reader-label">Audio:</span>' +
          Object.entries(GITA_LANG_LABELS).map(([k, lbl]) =>
            '<button type="button" class="vp-pill vp-pill--sm' + (state.gitaAudioLang === k ? ' is-active' : '') + '" data-scripture-audio="gita:' + k + '">' + lbl + '</button>'
          ).join('') +
        '</div>';

      wireReaderControls(ctrlEl);
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

      const lessons = sd.gita.lessons || [];
      if (activeMode === 'lessons') {
        bodyEl.innerHTML =
          '<div class="vp-verses">' +
            lessons.map((l) =>
              '<article class="vp-verse">' +
                '<div class="vp-verse-num">' + esc(l.work + ' · ' + l.ref) + ' — ' + esc(l.enTitle) + '</div>' +
                '<p class="vp-verse-sa" lang="sa">' + esc(l.sanskrit) + '</p>' +
                '<p class="vp-verse-en">' + esc(l.en) + '</p>' +
                '<p class="vp-verse-ta" lang="ta">' + esc(l.ta) + '</p>' +
                (l.url ? '<a class="vp-reader-ext" href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer">Primary text source &nearr;</a>' : '') +
              '</article>'
            ).join('') +
          '</div>';
      } else {
        const chapterLessons = lessons.filter((l) => l.chapter === chNum);
        bodyEl.innerHTML = '<div class="vp-reader-loading">Loading Bhagavad Gita Chapter ' + chNum + ' summary…</div>';
        const cacheKey = 'gita:' + chNum;
        let info = state.readerCache[cacheKey];
        if (!info) {
          try {
            const r = await fetch('https://vedicscriptures.github.io/chapter/' + chNum + '/', { headers: { Accept: 'application/json' } });
            if (r.ok) {
              info = await r.json();
              state.readerCache[cacheKey] = info;
            }
          } catch (_) {}
        }
        if (!state.readerState || state.readerState.tradition !== 'gita' || state.readerState.num !== chNum || state.readerState.mode !== 'overview') return;

        const iitkUrl = 'https://www.gitasupersite.iitk.ac.in/srimad?language=dv&field_chapter_value=' + chNum + '&field_nsutra_value=1&etgb=1&setgb=1';
        bodyEl.innerHTML =
          '<div class="vp-reader-card">' +
            '<div class="vp-reader-lang-tag">' + esc(info?.name || ch.sa) + ' · ' + esc(ch.ta) + '</div>' +
            '<p class="vp-verse-en">' + esc(info?.summary?.en || ('Chapter ' + ch.n + ': ' + ch.en + ' (' + ch.verses + ' verses). Tap Listen above to play verified human-voiced narration in English, Tamil, Hindi, or Sanskrit.')) + '</p>' +
            (info?.summary?.hi ? '<p class="vp-verse-sa" lang="hi">' + esc(info.summary.hi) + '</p>' : '') +
            '<a class="vp-reader-ext" href="' + iitkUrl + '" target="_blank" rel="noopener noreferrer">Read verse-by-verse on IIT Kanpur Gita Supersite &nearr;</a>' +
          '</div>' +
          (chapterLessons.length
            ? '<div class="vp-verses">' + chapterLessons.map((l) =>
                '<article class="vp-verse">' +
                  '<div class="vp-verse-num">Featured Verse · ' + esc(l.ref) + ' — ' + esc(l.enTitle) + '</div>' +
                  '<p class="vp-verse-sa" lang="sa">' + esc(l.sanskrit) + '</p>' +
                  '<p class="vp-verse-en">' + esc(l.en) + '</p>' +
                  '<p class="vp-verse-ta" lang="ta">' + esc(l.ta) + '</p>' +
                '</article>'
              ).join('') + '</div>'
            : '') +
          '<div class="vp-reader-foot">Human-voiced audio: Purnachandra Goswami (EN) · Sanskrit+Tamil Recitation · Savyasachi Prabhu (HI) · Swami Devrupananda / Ramakrishna Math (SA)</div>';
      }
    }
  }

  function wireReaderControls(ctrlEl) {
    ctrlEl.querySelectorAll('[data-reader-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!state.readerState) return;
        openScriptureReader(state.readerState.tradition, state.readerState.num, btn.dataset.readerMode);
      });
    });
    ctrlEl.querySelectorAll('[data-scripture-audio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [trad, lang] = btn.dataset.scriptureAudio.split(':');
        setScriptureAudioLang(trad, lang);
        if (state.readerState && state.readerState.tradition === trad) {
          openScriptureReader(trad, state.readerState.num, state.readerState.mode);
        }
      });
    });
  }

  function setScriptureAudioLang(tradition, lang) {
    if (tradition === 'quran') state.quranAudioLang = lang;
    else if (tradition === 'bible') state.bibleAudioLang = lang;
    else if (tradition === 'gita') state.gitaAudioLang = lang;
    rebuildLibraryIndex();
    renderCurrentView();
  }

  /* =========================
     DATA LOADERS & NORMALIZED INDEX
     ========================= */
  async function loadCatalog() {
    const res = await fetch(CATALOG_URL);
    if (!res.ok) throw new Error('Failed to load catalog: ' + res.status);
    state.catalog = await res.json();
    window.HC_CATALOG = state.catalog;
    return state.catalog;
  }

  async function ensureScripturesLoaded() {
    if (state.scripturesData) return state.scripturesData;
    try {
      const res = await fetch(SCRIPTURES_URL);
      if (res.ok) state.scripturesData = await res.json();
    } catch (_) {}
    return state.scripturesData;
  }

  async function ensureReelsLoaded() {
    if (state.reels) return state.reels;
    const src = state.catalog?.reels?.source || './hc-reels-direct-sources-v1.json';
    try {
      const res = await fetch(src);
      if (res.ok) {
        const data = await res.json();
        state.reels = Array.isArray(data.items) ? data.items : [];
      }
    } catch (_) {
      state.reels = state.catalog?.reels?.preview || [];
    }
    return state.reels;
  }

  async function ensureShadowsLoaded() {
    const ab = state.catalog?.audiobooks?.find((a) => a.id === 'ab-shadows-of-truth');
    if (!ab) return;
    const tasks = [];
    if (!state.shadowsEn && ab.manifestEn) {
      tasks.push(
        fetch(ab.manifestEn)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => { if (d) state.shadowsEn = d; })
          .catch(() => {})
      );
    }
    if (!state.shadowsTa && ab.manifestTa) {
      tasks.push(
        fetch(ab.manifestTa)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => { if (d) state.shadowsTa = d; })
          .catch(() => {})
      );
    }
    if (tasks.length) await Promise.all(tasks);
  }

  function rebuildLibraryIndex() {
    const cat = state.catalog;
    if (!cat) return [];
    const items = [];

    // 1. Breathwork & Meditations
    for (const m of (cat.meditations || [])) {
      const sub = cleanMetaSubtitle(m.meta, m.durationLabel);
      items.push({
        id: m.id,
        section: 'breathwork',
        kind: 'audio',
        title: m.title,
        subtitle: sub || (m.source === 'r2' ? 'Awakening audio · R2' : 'Guided breathwork'),
        categoryLabel: 'Breathwork',
        icon: 'breath',
        duration: m.duration || 0,
        durationLabel: m.durationLabel || fmtTime(m.duration),
        url: m.url,
        searchText: [m.title, m.meta, m.lang, 'breathwork meditation', m.source].join(' ').toLowerCase()
      });
    }

    // 1b. Music (Unified worldwide HTTPS audio — zero secondary login)
    for (const t of (cat.music || [])) {
      const grpLabel = MUSIC_GROUP_LABELS[t.group] || 'Music';
      const sub = cleanMetaSubtitle(t.subtitle, t.durationLabel);
      items.push({
        id: t.id,
        section: 'music',
        kind: 'audio',
        subGroup: t.group || 'ambient',
        title: t.title,
        subtitle: sub || (grpLabel + ' · HeartClear Music'),
        categoryLabel: 'Music · ' + grpLabel,
        icon: 'music',
        duration: t.duration || 0,
        durationLabel: t.durationLabel || fmtTime(t.duration),
        url: t.url,
        searchText: [t.title, t.subtitle, t.group, grpLabel, t.source, 'music soundscape'].join(' ').toLowerCase()
      });
    }

    // 2. Awakening & Kundalini Videos
    for (const v of (cat.videos || [])) {
      items.push({
        id: v.id,
        section: 'videos',
        kind: 'video',
        title: v.title,
        subtitle: v.subtitle || 'Awakening & Kundalini · R2 Video',
        categoryLabel: 'Video',
        icon: 'video',
        duration: v.duration || 0,
        durationLabel: v.durationLabel || fmtTime(v.duration),
        url: v.url,
        audioUrl: v.audioUrl || '',
        audioId: v.audioId || '',
        searchText: [v.title, v.subtitle, v.lang, 'video awakening kundalini r2'].join(' ').toLowerCase()
      });
    }

    // 3. Scriptures (Quran 114 Surahs, Bible Genesis 50 Chapters, Bhagavad Gita 18 Chapters)
    const sd = state.scripturesData;
    if (sd) {
      const qLang = state.quranAudioLang;
      const qAudioLabel = qLang === 'ar' ? 'Arabic recitation · Alafasy' : qLang === 'ta' ? 'தமிழ் spoken meaning · QuranEnc' : 'English spoken meaning · QuranEnc';
      for (const s of (sd.quran?.surahs || [])) {
        items.push({
          id: 'scr-quran-' + s.n,
          section: 'scriptures',
          kind: 'audio',
          subGroup: 'quran',
          title: 'Surah ' + s.n + ' · ' + s.en + ' (' + s.ar + ')',
          subtitle: s.meaning + ' · ' + qAudioLabel,
          categoryLabel: 'Quran',
          icon: 'scripture',
          duration: 0,
          durationLabel: s.verses + ' v',
          url: quranAudioUrl(s.n, qLang, 1),
          quranVerse: (qLang === 'en' || qLang === 'ta')
            ? { surah: s.n, verse: 1, totalVerses: s.verses, lang: qLang, baseTitle: 'Surah ' + s.en }
            : null,
          scriptureRef: { tradition: 'quran', num: s.n },
          searchText: ['quran', 'surah ' + s.n, s.en, s.meaning, s.ar, s.revelation, 'arabic english tamil scripture'].join(' ').toLowerCase()
        });
      }

      const bLang = state.bibleAudioLang;
      const bAudioLabel = bLang === 'ta' ? 'ஆதியாகமம் · தமிழ் Audio Bible' : 'Genesis · World English Bible (Basil Sands)';
      for (const ch of (sd.bible?.chapters || [])) {
        items.push({
          id: 'scr-bible-gen-' + ch.n,
          section: 'scriptures',
          kind: 'audio',
          subGroup: 'bible',
          title: 'Genesis ' + ch.n + ' — ' + ch.title,
          subtitle: bAudioLabel,
          categoryLabel: 'Bible',
          icon: 'scripture',
          duration: 0,
          durationLabel: 'Ch ' + ch.n,
          url: bibleAudioUrl(ch.n, bLang),
          scriptureRef: { tradition: 'bible', num: ch.n },
          searchText: ['bible', 'genesis', 'chapter ' + ch.n, ch.title, ch.en, ch.ta, 'old testament scripture'].join(' ').toLowerCase()
        });
      }

      const gLang = state.gitaAudioLang;
      const gAudioLabel = GITA_LANG_LABELS[gLang] + ' human voice';
      for (const ch of (sd.gita?.chapters || [])) {
        items.push({
          id: 'scr-gita-' + ch.n,
          section: 'scriptures',
          kind: 'audio',
          subGroup: 'gita',
          title: 'Gita Ch ' + ch.n + ' · ' + ch.sa,
          subtitle: ch.en + ' · ' + ch.ta + ' · ' + gAudioLabel,
          categoryLabel: 'Bhagavad Gita',
          icon: 'scripture',
          duration: 0,
          durationLabel: ch.verses + ' v',
          url: gitaAudioUrl(ch.n, gLang),
          scriptureRef: { tradition: 'gita', num: ch.n },
          searchText: ['bhagavad gita', 'gita', 'chapter ' + ch.n, ch.sa, ch.en, ch.ta, 'sanskrit tamil hindi english scripture'].join(' ').toLowerCase()
        });
      }
    }

    // 4. Readable Books & Letters
    for (const b of (cat.books || [])) {
      items.push({
        id: b.id,
        section: 'read',
        kind: 'book',
        title: b.title,
        subtitle: (b.author ? b.author + ' · ' : '') + (b.subtitle || 'Interactive reader'),
        categoryLabel: 'Read',
        icon: 'book',
        duration: 0,
        durationLabel: b.chaptersCount ? b.chaptersCount + ' ch' : 'Reader',
        url: b.url,
        readUrl: b.url,
        readLabel: 'Read',
        searchText: [b.title, b.author, b.subtitle, b.lang, 'book read reader letter'].join(' ').toLowerCase()
      });
    }

    // 5. Audiobooks — Human (Parts 0–10)
    const humanAb = (cat.audiobooks || []).find((a) => a.id === 'ab-human');
    if (humanAb && Array.isArray(humanAb.parts)) {
      for (const p of humanAb.parts) {
        items.push({
          id: 'ab-human-part-' + p.part,
          section: 'audiobooks',
          kind: 'audio',
          subGroup: 'human',
          title: 'Human — ' + p.label,
          subtitle: humanAb.author + ' · When You Are Alone',
          categoryLabel: 'Audiobook',
          icon: 'headphones',
          duration: p.duration || 0,
          durationLabel: p.durationLabel || fmtTime(p.duration),
          url: p.src,
          readUrl: humanAb.readerEn || '',
          readLabel: 'Read',
          searchText: ['human when you are alone', p.label, humanAb.author, 'audiobook part'].join(' ').toLowerCase()
        });
      }
    }

    // 6. Audiobooks — Shadows of Truth (English 60 + Tamil 60)
    const shadowsAb = (cat.audiobooks || []).find((a) => a.id === 'ab-shadows-of-truth');
    if (shadowsAb && state.shadowsEn && Array.isArray(state.shadowsEn.chapters)) {
      for (const ch of state.shadowsEn.chapters) {
        const dur = Math.round(ch.durationSec || 0);
        items.push({
          id: 'sot-en-' + ch.chapterNumber,
          section: 'audiobooks',
          kind: 'audio',
          subGroup: 'shadows-en',
          title: 'Shadows of Truth · Ch ' + ch.chapterNumber + ' — ' + ch.title,
          subtitle: (ch.act || 'Shadows of Truth') + ' · English',
          categoryLabel: 'Audiobook · EN',
          icon: 'headphones',
          duration: dur,
          durationLabel: fmtTime(dur),
          url: ch.audioUrl,
          readUrl: shadowsAb.readerUrl || '',
          readLabel: 'Read',
          searchText: ['shadows of truth english', 'ch ' + ch.chapterNumber, 'chapter ' + ch.chapterNumber, ch.title, ch.act, 'audiobook'].join(' ').toLowerCase()
        });
      }
    }

    if (shadowsAb && state.shadowsTa && Array.isArray(state.shadowsTa.chapters)) {
      for (const ch of state.shadowsTa.chapters) {
        const dur = Math.round(ch.durationSec || 0);
        items.push({
          id: 'sot-ta-' + ch.chapterNumber,
          section: 'audiobooks',
          kind: 'audio',
          subGroup: 'shadows-ta',
          title: 'உண்மையின் நிழல்கள் · அத் ' + ch.chapterNumber + ' — ' + ch.title,
          subtitle: (ch.act || 'Shadows of Truth') + ' · தமிழ்',
          categoryLabel: 'Audiobook · தமிழ்',
          icon: 'headphones',
          duration: dur,
          durationLabel: fmtTime(dur),
          url: ch.audioUrl,
          readUrl: shadowsAb.readerUrl || '',
          readLabel: 'Read',
          searchText: ['shadows of truth tamil உண்மையின் நிழல்கள்', 'ch ' + ch.chapterNumber, 'chapter ' + ch.chapterNumber, ch.title, ch.act, 'audiobook'].join(' ').toLowerCase()
        });
      }
    }

    // 7. Reels (all 101 from hc-reels-direct-sources-v1.json, fallback to catalog preview while loading)
    const reelsSource = state.reels || cat.reels?.preview || [];
    for (const r of reelsSource) {
      const catLbl = REEL_CATEGORY_LABELS[r.category] || r.category || 'Reel';
      items.push({
        id: r.id,
        section: 'reels',
        kind: 'video',
        subGroup: r.category || 'drive-reels',
        title: r.title,
        subtitle: catLbl + ' · Short video',
        categoryLabel: 'Reels',
        icon: 'reels',
        duration: 0,
        durationLabel: 'Reel',
        url: r.url,
        searchText: [r.title, r.category, catLbl, 'reel video talk'].join(' ').toLowerCase()
      });
    }

    state.allItems = items;
    return items;
  }

  function computeSectionCounts() {
    const cat = state.catalog;
    if (!cat) return {};
    const breathCount = (cat.meditations || []).length;
    const musicCount = (cat.music || []).length;
    const videoCount = (cat.videos || []).length;
    const readCount = (cat.books || []).length;
    const scriptureCount = state.scripturesData
      ? (state.scripturesData.quran?.surahs?.length || 0) +
        (state.scripturesData.bible?.chapters?.length || 0) +
        (state.scripturesData.gita?.chapters?.length || 0)
      : (cat.scriptures || []).reduce((sum, s) => sum + (s.chaptersCount || 0), 0);
    const humanPartsCount = (cat.audiobooks || []).find((a) => a.id === 'ab-human')?.parts?.length || 0;
    const shadowsAb = (cat.audiobooks || []).find((a) => a.id === 'ab-shadows-of-truth');
    const shadowsEnCount = state.shadowsEn?.chapters?.length || shadowsAb?.chaptersCountEn || 0;
    const shadowsTaCount = state.shadowsTa?.chapters?.length || shadowsAb?.chaptersCountTa || 0;
    const audiobookCount = humanPartsCount + shadowsEnCount + shadowsTaCount;
    const reelsCount = state.reels?.length || cat.reels?.count || 0;
    const allLibraryTotal = breathCount + musicCount + scriptureCount + audiobookCount + videoCount + readCount;

    return {
      all: allLibraryTotal,
      breathwork: breathCount,
      music: musicCount,
      scriptures: scriptureCount,
      audiobooks: audiobookCount,
      videos: videoCount,
      read: readCount,
      reels: reelsCount
    };
  }

  function updateSidebarCounts() {
    const counts = computeSectionCounts();
    document.querySelectorAll('[data-count-for]').forEach((el) => {
      const key = el.dataset.countFor;
      if (counts[key] != null) el.textContent = String(counts[key]);
    });
  }

  /* =========================
     FILTERING & VIEW LOGIC
     ========================= */
  function getFilteredItems() {
    const q = state.searchQuery.trim().toLowerCase();
    if (q) {
      const tokens = q.split(/\s+/).filter(Boolean);
      return state.allItems.filter((it) => tokens.every((tok) => it.searchText.includes(tok)));
    }

    let list = state.view === 'all'
      ? state.allItems.filter((it) => it.section !== 'reels')
      : state.allItems.filter((it) => it.section === state.view);

    if (state.view === 'breathwork' && state.medFilter !== 'all') {
      list = list.filter((m) => {
        const d = m.duration || 0;
        if (state.medFilter === 'quick') return d <= 960;
        if (state.medFilter === 'mid') return d > 960 && d <= 1860;
        if (state.medFilter === 'deep') return d >= 3540;
        return true;
      });
    } else if (state.view === 'music' && state.musicFilter !== 'all') {
      list = list.filter((t) => t.subGroup === state.musicFilter);
    } else if (state.view === 'scriptures' && state.scriptureFilter !== 'all') {
      list = list.filter((s) => s.subGroup === state.scriptureFilter);
    } else if (state.view === 'audiobooks' && state.audiobookFilter !== 'all') {
      list = list.filter((a) => a.subGroup === state.audiobookFilter);
    } else if (state.view === 'reels' && state.reelFilter !== 'all') {
      list = list.filter((r) => r.subGroup === state.reelFilter);
    }

    return list;
  }

  function renderFilterPills() {
    if (state.searchQuery.trim()) return '';

    if (state.view === 'breathwork') {
      const pills = [
        ['all', 'All'],
        ['quick', '≤15m'],
        ['mid', '16–30m'],
        ['deep', '60m+']
      ];
      return (
        '<div class="vp-filters" role="group" aria-label="Filter breathwork duration">' +
          pills.map(([k, lbl]) =>
            '<button type="button" class="vp-pill' + (state.medFilter === k ? ' is-active' : '') + '" data-filter-type="med" data-filter-val="' + k + '">' + lbl + '</button>'
          ).join('') +
        '</div>'
      );
    }

    if (state.view === 'music') {
      const musicItems = state.allItems.filter((it) => it.section === 'music');
      const pills = [['all', 'All (' + musicItems.length + ')']];
      for (const [k, label] of Object.entries(MUSIC_GROUP_LABELS)) {
        const count = musicItems.filter((m) => m.subGroup === k).length;
        if (count > 0) pills.push([k, label + ' (' + count + ')']);
      }
      return (
        '<div class="vp-filters" role="group" aria-label="Filter music style">' +
          pills.map(([k, lbl]) =>
            '<button type="button" class="vp-pill' + (state.musicFilter === k ? ' is-active' : '') + '" data-filter-type="music" data-filter-val="' + k + '">' + lbl + '</button>'
          ).join('') +
        '</div>'
      );
    }

    if (state.view === 'scriptures') {
      const qCount = state.scripturesData?.quran?.surahs?.length || 114;
      const bCount = state.scripturesData?.bible?.chapters?.length || 50;
      const gCount = state.scripturesData?.gita?.chapters?.length || 18;
      const pills = [
        ['all', 'All (' + (qCount + bCount + gCount) + ')'],
        ['quran', 'Quran (' + qCount + ')'],
        ['bible', 'Bible (' + bCount + ')'],
        ['gita', 'Gita (' + gCount + ')']
      ];
      let langBar = '';
      if (state.scriptureFilter === 'quran') {
        langBar =
          '<div class="vp-lang-bar" role="group" aria-label="Quran audio language">' +
            '<span class="vp-lang-label">Audio:</span>' +
            Object.entries(QURAN_LANG_LABELS).map(([k, lbl]) =>
              '<button type="button" class="vp-pill vp-pill--sm' + (state.quranAudioLang === k ? ' is-active' : '') + '" data-scripture-audio="quran:' + k + '">' + lbl + '</button>'
            ).join('') +
          '</div>';
      } else if (state.scriptureFilter === 'bible') {
        langBar =
          '<div class="vp-lang-bar" role="group" aria-label="Bible audio language">' +
            '<span class="vp-lang-label">Audio:</span>' +
            Object.entries(BIBLE_LANG_LABELS).map(([k, lbl]) =>
              '<button type="button" class="vp-pill vp-pill--sm' + (state.bibleAudioLang === k ? ' is-active' : '') + '" data-scripture-audio="bible:' + k + '">' + lbl + '</button>'
            ).join('') +
          '</div>';
      } else if (state.scriptureFilter === 'gita') {
        langBar =
          '<div class="vp-lang-bar" role="group" aria-label="Gita audio language">' +
            '<span class="vp-lang-label">Audio:</span>' +
            Object.entries(GITA_LANG_LABELS).map(([k, lbl]) =>
              '<button type="button" class="vp-pill vp-pill--sm' + (state.gitaAudioLang === k ? ' is-active' : '') + '" data-scripture-audio="gita:' + k + '">' + lbl + '</button>'
            ).join('') +
          '</div>';
      }
      return (
        '<div class="vp-filters-row">' +
          '<div class="vp-filters" role="group" aria-label="Filter scripture tradition">' +
            pills.map(([k, lbl]) =>
              '<button type="button" class="vp-pill' + (state.scriptureFilter === k ? ' is-active' : '') + '" data-filter-type="scripture" data-filter-val="' + k + '">' + lbl + '</button>'
            ).join('') +
          '</div>' +
          langBar +
        '</div>'
      );
    }

    if (state.view === 'audiobooks') {
      const counts = {
        human: state.allItems.filter((x) => x.subGroup === 'human').length,
        en: state.allItems.filter((x) => x.subGroup === 'shadows-en').length,
        ta: state.allItems.filter((x) => x.subGroup === 'shadows-ta').length
      };
      const pills = [
        ['all', 'All'],
        ['human', 'Human (' + counts.human + ')'],
        ['shadows-en', 'Shadows EN (' + counts.en + ')'],
        ['shadows-ta', 'Shadows தமிழ் (' + counts.ta + ')']
      ];
      return (
        '<div class="vp-filters" role="group" aria-label="Filter audiobooks">' +
          pills.map(([k, lbl]) =>
            '<button type="button" class="vp-pill' + (state.audiobookFilter === k ? ' is-active' : '') + '" data-filter-type="audiobook" data-filter-val="' + k + '">' + lbl + '</button>'
          ).join('') +
        '</div>'
      );
    }

    if (state.view === 'reels') {
      const reelItems = state.allItems.filter((it) => it.section === 'reels');
      const pills = [['all', 'All (' + reelItems.length + ')']];
      for (const [k, label] of Object.entries(REEL_CATEGORY_LABELS)) {
        const count = reelItems.filter((r) => r.subGroup === k).length;
        if (count > 0) pills.push([k, label + ' (' + count + ')']);
      }
      return (
        '<div class="vp-filters" role="group" aria-label="Filter reels category">' +
          pills.map(([k, lbl]) =>
            '<button type="button" class="vp-pill' + (state.reelFilter === k ? ' is-active' : '') + '" data-filter-type="reel" data-filter-val="' + k + '">' + lbl + '</button>'
          ).join('') +
        '</div>'
      );
    }

    return '';
  }

  function updateHeader(items) {
    const titleEl = document.getElementById('vpSectionTitle');
    const subEl = document.getElementById('vpSectionSubtitle');
    const playAllBtn = document.getElementById('vpPlayAllBtn');
    const q = state.searchQuery.trim();

    if (q) {
      if (titleEl) titleEl.textContent = 'Search Results';
      if (subEl) subEl.textContent = items.length + (items.length === 1 ? ' match' : ' matches') + ' for "' + q + '" across your offline library';
    } else {
      const meta = SECTION_META[state.view] || SECTION_META.all;
      const counts = computeSectionCounts();
      if (titleEl) titleEl.textContent = meta.title;
      if (subEl) {
        if (state.view === 'all') {
          subEl.textContent = (counts.all || items.length) + ' items in your private library';
        } else {
          subEl.textContent = items.length + ' ' + meta.desc;
        }
      }
    }

    if (playAllBtn) {
      const hasAudioOrVideo = items.some((it) => it.kind === 'audio' || it.kind === 'video');
      playAllBtn.disabled = !hasAudioOrVideo && state.view !== 'read';
    }
  }

  /* =========================
     SLEEK BORDERLESS LIST RENDERER
     ========================= */
  function renderRowActions(item) {
    const parts = [];
    if (item.audioUrl) {
      parts.push(
        '<button type="button" class="vp-action-btn" data-audio-only="' + esc(item.id) + '" title="Play audio only">Audio Only</button>'
      );
    }
    if (item.scriptureRef) {
      parts.push(
        '<button type="button" class="vp-action-btn" data-read-scripture="' + esc(item.scriptureRef.tradition + ':' + item.scriptureRef.num) + '">Read</button>'
      );
    }
    if (item.readUrl) {
      parts.push(
        '<a class="vp-action-btn" href="' + esc(item.readUrl) + '" data-row-link="1">' + esc(item.readLabel || 'Read') + '</a>'
      );
    }
    return parts.join('');
  }

  function renderCurrentView() {
    const stage = document.getElementById('vpStage');
    if (!stage || !state.catalog) return;

    const items = getFilteredItems();
    state.visibleItems = items;
    updateHeader(items);

    const filtersHtml = renderFilterPills();

    if (!items.length) {
      stage.innerHTML =
        filtersHtml +
        '<div class="vp-empty">' +
          (state.searchQuery.trim()
            ? 'No tracks, surahs, books, or videos match "' + esc(state.searchQuery.trim()) + '".'
            : 'No items match this filter.') +
        '</div>';
      wireStageEvents(stage);
      return;
    }

    const rowsHtml = items.map((item, idx) => {
      const iconSvg = ICONS[item.icon] || ICONS.headphones;
      const hoverGlyph = item.kind === 'book' ? ICONS.open : ICONS.play;
      const actionsHtml = renderRowActions(item);
      const isInfo = item.kind === 'info';

      return (
        '<div class="vp-tr' + (isInfo ? ' is-info' : '') + '" role="row" tabindex="0" data-row-id="' + esc(item.id) + '" data-row-idx="' + idx + '">' +
          '<div class="vp-td vp-td--num" role="cell">' +
            '<span class="vp-num-text">' + (idx + 1) + '</span>' +
            '<span class="vp-num-hover" aria-hidden="true">' + hoverGlyph + '</span>' +
            '<span class="vp-eq" aria-hidden="true"><i></i><i></i><i></i></span>' +
          '</div>' +
          '<div class="vp-td vp-td--title" role="cell">' +
            '<span class="vp-row-icon vp-row-icon--' + esc(item.icon) + '" aria-hidden="true">' + iconSvg + '</span>' +
            '<div class="vp-row-text">' +
              '<span class="vp-row-title">' + esc(item.title) + '</span>' +
              '<span class="vp-row-sub">' + esc(item.subtitle) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="vp-td vp-td--cat" role="cell">' + esc(item.categoryLabel) + '</div>' +
          '<div class="vp-td vp-td--dur" role="cell">' + esc(item.durationLabel) + '</div>' +
          '<div class="vp-td vp-td--actions" role="cell">' + actionsHtml + '</div>' +
        '</div>'
      );
    }).join('');

    stage.innerHTML =
      filtersHtml +
      '<div class="vp-table" role="table" aria-label="Library items">' +
        '<div class="vp-table-head" role="row">' +
          '<div class="vp-th vp-th--num" role="columnheader">#</div>' +
          '<div class="vp-th vp-th--title" role="columnheader">Title</div>' +
          '<div class="vp-th vp-th--cat" role="columnheader">Category</div>' +
          '<div class="vp-th vp-th--dur" role="columnheader">Duration</div>' +
          '<div class="vp-th vp-th--actions" role="columnheader">Actions</div>' +
        '</div>' +
        '<div class="vp-table-body" role="rowgroup">' + rowsHtml + '</div>' +
      '</div>';

    wireStageEvents(stage);
    highlightActiveRows();
  }

  function activateItem(item) {
    if (!item) return;
    if (item.kind === 'audio' && item.url) {
      const queue = getPlayableAudioQueue(state.visibleItems);
      const track = toAudioTrack(item);
      if (state.currentTrack && state.currentTrack.id === track.id && audioEl.src) {
        togglePlayPause();
        return;
      }
      playAudioTrack(track, queue.length ? queue : [track]);
    } else if (item.kind === 'video' && item.url) {
      openVideoTheater(item, true);
    } else if (item.kind === 'book' && item.url) {
      recordHistory({
        id: item.id,
        type: 'book',
        title: item.title,
        subtitle: item.subtitle,
        url: item.url
      });
      window.location.href = item.url;
    }
  }

  function wireStageEvents(root) {
    root.querySelectorAll('[data-filter-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.dataset.filterType;
        const val = btn.dataset.filterVal;
        if (type === 'med') state.medFilter = val;
        else if (type === 'music') state.musicFilter = val;
        else if (type === 'scripture') state.scriptureFilter = val;
        else if (type === 'audiobook') state.audiobookFilter = val;
        else if (type === 'reel') state.reelFilter = val;
        renderCurrentView();
      });
    });

    root.querySelectorAll('[data-audio-only]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const item = state.allItems.find((x) => x.id === btn.dataset.audioOnly);
        if (item && item.audioUrl) {
          closeVideoTheater();
          playAudioTrack({
            id: item.audioId || (item.id + '-audio'),
            title: item.title,
            url: item.audioUrl,
            badge: 'Audio Only',
            duration: item.duration || 0
          });
        }
      });
    });

    root.querySelectorAll('[data-scripture-audio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [trad, lang] = btn.dataset.scriptureAudio.split(':');
        setScriptureAudioLang(trad, lang);
      });
    });

    root.querySelectorAll('[data-read-scripture]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const [trad, num] = btn.dataset.readScripture.split(':');
        openScriptureReader(trad, Number(num));
      });
    });

    root.querySelectorAll('[data-row-link]').forEach((link) => {
      link.addEventListener('click', (ev) => {
        ev.stopPropagation();
      });
    });

    root.querySelectorAll('[data-row-idx]').forEach((row) => {
      row.addEventListener('click', () => {
        const item = state.visibleItems[Number(row.dataset.rowIdx)];
        activateItem(item);
      });
      row.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          const item = state.visibleItems[Number(row.dataset.rowIdx)];
          activateItem(item);
        }
      });
    });
  }

  /* =========================
     NAVIGATION
     ========================= */
  function updateActiveNav() {
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      const target = btn.dataset.nav;
      const active = target === state.view;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    });
    const activeChip = document.querySelector('.vp-mobile-sections .vp-mob-chip.is-active');
    if (activeChip && typeof activeChip.scrollIntoView === 'function') {
      try { activeChip.scrollIntoView({ inline: 'nearest', block: 'nearest' }); } catch (_) {}
    }
  }

  function viewFromHash() {
    const raw = String(window.location.hash || '').replace(/^#\/?/, '').trim().toLowerCase();
    if (!raw) return null;
    if (raw === 'home') return 'breathwork';
    return SECTION_META[raw] ? raw : null;
  }

  function navigate(nextView, options) {
    const normalized = nextView === 'home' ? 'breathwork' : nextView;
    if (!SECTION_META[normalized]) return;
    closeVideoTheater();
    closeScriptureReader();
    state.view = normalized;
    if (state.searchQuery) {
      state.searchQuery = '';
      const inp = document.getElementById('vpSearchInput');
      const clr = document.getElementById('vpSearchClear');
      if (inp) inp.value = '';
      if (clr) clr.hidden = true;
    }
    if (!options?.skipHash && window.location.hash !== '#' + normalized) {
      try {
        window.history.replaceState(null, '', normalized === 'breathwork' ? window.location.pathname + window.location.search : '#' + normalized);
      } catch (_) {}
    }
    updateActiveNav();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  /* =========================
     SHELL CONTROLS & BOOT
     ========================= */
  function wireShellControls() {
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.nav));
    });

    const searchInput = document.getElementById('vpSearchInput');
    const searchClear = document.getElementById('vpSearchClear');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        state.searchQuery = searchInput.value || '';
        if (searchClear) searchClear.hidden = !state.searchQuery.length;
        renderCurrentView();
      });
    }
    if (searchClear) {
      searchClear.addEventListener('click', () => {
        state.searchQuery = '';
        if (searchInput) searchInput.value = '';
        searchClear.hidden = true;
        renderCurrentView();
        searchInput?.focus();
      });
    }

    // Subtle '/' keyboard shortcut to focus search
    document.addEventListener('keydown', (ev) => {
      if (ev.key === '/' && document.activeElement !== searchInput && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) {
        ev.preventDefault();
        searchInput?.focus();
      } else if (ev.key === 'Escape' && document.activeElement === searchInput && state.searchQuery) {
        state.searchQuery = '';
        searchInput.value = '';
        if (searchClear) searchClear.hidden = true;
        renderCurrentView();
      }
    });

    document.getElementById('vpPlayAllBtn')?.addEventListener('click', playAllCurrentView);
    document.getElementById('vpTheaterCloseBtn')?.addEventListener('click', closeVideoTheater);
    document.getElementById('vpReaderCloseBtn')?.addEventListener('click', closeScriptureReader);

    document.getElementById('vpBtnPlay')?.addEventListener('click', togglePlayPause);
    document.getElementById('vpBtnPrev')?.addEventListener('click', playPrev);
    document.getElementById('vpBtnNext')?.addEventListener('click', playNext);
    document.getElementById('vpBtnBack15')?.addEventListener('click', () => skipSeconds(-15));
    document.getElementById('vpBtnFwd15')?.addEventListener('click', () => skipSeconds(15));
    document.getElementById('vpBtnSpeed')?.addEventListener('click', cycleSpeed);
    document.getElementById('vpBtnSpeedMobile')?.addEventListener('click', cycleSpeed);

    const rangeEl = document.getElementById('vpRange');
    if (rangeEl) {
      rangeEl.addEventListener('pointerdown', () => { state.isScrubbing = true; });
      rangeEl.addEventListener('input', () => {
        const pct = Number(rangeEl.value || 0);
        rangeEl.style.setProperty('--pct', pct.toFixed(2) + '%');
        const dur = Number.isFinite(audioEl.duration) ? audioEl.duration : (state.currentTrack?.duration || 0);
        const curEl = document.getElementById('vpTimeCur');
        if (dur > 0 && curEl) curEl.textContent = fmtTime((pct / 100) * dur);
      });
      rangeEl.addEventListener('change', () => {
        const pct = Number(rangeEl.value || 0);
        const dur = Number.isFinite(audioEl.duration) ? audioEl.duration : 0;
        if (dur > 0) audioEl.currentTime = (pct / 100) * dur;
        state.isScrubbing = false;
        updatePlayerUI();
      });
    }

    const volSlider = document.getElementById('vpVolume');
    if (volSlider) {
      volSlider.addEventListener('input', () => setVolume(volSlider.value));
    }
    document.getElementById('vpBtnMute')?.addEventListener('click', toggleMute);

    // Initialize saved volume
    setVolume(loadSavedVolume());

    // Single Main Login Gate
    const loginForm = document.getElementById('vpLoginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (ev) => {
        ev.preventDefault();
        const nameEl = document.getElementById('vpLoginName');
        const emailEl = document.getElementById('vpLoginEmail');
        const name = nameEl ? nameEl.value.trim() : '';
        const email = emailEl ? emailEl.value.trim() : '';
        if (!name || !email) return;
        saveUnifiedUser(name, email);
        loginForm.reset();
      });
    }

    // Profile & Install Controls
    document.getElementById('vpProfileBtn')?.addEventListener('click', openProfileModal);
    document.getElementById('vpMobileAvatar')?.addEventListener('click', openProfileModal);
    document.getElementById('vpSheetClose')?.addEventListener('click', closeProfileModal);
    document.getElementById('vpProfileModal')?.addEventListener('click', (ev) => {
      if (ev.target === ev.currentTarget) closeProfileModal();
    });
    document.getElementById('vpSheetSwitchBtn')?.addEventListener('click', () => {
      closeProfileModal();
      clearUnifiedUser();
      setTimeout(() => document.getElementById('vpLoginName')?.focus(), 80);
    });
    document.getElementById('vpInstallBtn')?.addEventListener('click', triggerInstallPrompt);
    document.getElementById('vpSheetInstallBtn')?.addEventListener('click', triggerInstallPrompt);

    window.addEventListener('beforeinstallprompt', (ev) => {
      ev.preventDefault();
      state.deferredInstallPrompt = ev;
      updateInstallButtons();
    });
    window.addEventListener('appinstalled', () => {
      state.deferredInstallPrompt = null;
      updateInstallButtons();
    });
    window.addEventListener('hashchange', () => {
      const target = viewFromHash();
      if (target && target !== state.view) navigate(target, { skipHash: true });
    });
  }

  async function init() {
    state.user = readUnifiedUser();
    const initialHashView = viewFromHash();
    if (initialHashView) state.view = initialHashView;
    wireShellControls();
    renderProfileUI();
    try {
      await loadCatalog();
      rebuildLibraryIndex();
      updateSidebarCounts();

      // Restore last played audio track metadata (paused, ready to play)
      const lastAudio = readHistory().find((x) => x.type === 'audio' && x.url);
      if (lastAudio) {
        state.currentTrack = {
          id: lastAudio.id,
          title: lastAudio.title,
          url: lastAudio.url,
          badge: lastAudio.badge || 'Audio',
          duration: lastAudio.duration || 0
        };
        audioEl.src = lastAudio.url;
      }

      updateActiveNav();
      renderCurrentView();
      updatePlayerUI();

      // Immediately hydrate precached Scriptures, Shadows EN/TA & Reels JSON in background for full offline search
      Promise.all([ensureScripturesLoaded(), ensureShadowsLoaded(), ensureReelsLoaded()]).then(() => {
        rebuildLibraryIndex();
        updateSidebarCounts();
        renderCurrentView();
      });
    } catch (err) {
      const stage = document.getElementById('vpStage');
      if (stage) {
        stage.innerHTML = '<div class="vp-empty">Unable to load HeartClear catalog. Please reload.</div>';
      }
    } finally {
      const cssLoaded = Array.from(document.styleSheets || []).some((s) => {
        try { return Boolean(s.href && s.href.includes('hc-app.css')); } catch (_) { return false; }
      });
      if (cssLoaded) document.documentElement.classList.remove('hc-booting');
    }
  }

  // Expose lightweight runtime API for diagnostics and integration
  window.hcApp = {
    navigate,
    playAudioTrack,
    playPrev,
    playNext,
    openVideoTheater,
    closeVideoTheater,
    openScriptureReader,
    closeScriptureReader,
    pauseAllExcept,
    getState: () => state,
    audioEl
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
