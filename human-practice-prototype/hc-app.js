
const HC_ICON_MEDITATION = '<svg class="hc-thumb-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4c2.2 2.4 2.2 5.2 0 7.6-2.2-2.4-2.2-5.2 0-7.6Z"/><path d="M4 15.5c2.7 0 5-.9 8-3.5 3 2.6 5.3 3.5 8 3.5"/><path d="M6.5 19c2 .5 3.8.3 5.5-.6 1.7.9 3.5 1.1 5.5.6"/></svg>';
const HC_ICON_HEADPHONES = '<svg class="hc-thumb-ico" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13a8 8 0 0 1 16 0v6a2 2 0 0 1-2 2h-1v-7h3"/><path d="M4 13v6a2 2 0 0 0 2 2h1v-7H4Z"/></svg>';

function hcFallbackKind(item = {}) {
  const hay = `${item.section || ""} ${item.view || ""} ${item.category || ""} ${item.tag || ""} ${item.title || ""} ${item.subtitle || ""}`.toLowerCase();
  if (/breath|meditat|mantra|bansuri|adhkar|sleep|kundalini|session|calm|morning|evening|stillness|yoga/.test(hay)) {
    return "meditation";
  }
  return "music";
}

function hcCoverFallbackHtml(item = {}, extraClass = "") {
  const kind = hcFallbackKind(item);
  const svg = kind === "meditation" ? HC_ICON_MEDITATION : HC_ICON_HEADPHONES;
  return `<span class="hc-thumb-fallback hc-thumb-fallback--${kind} ${extraClass}" aria-hidden="true">${svg}</span>`;
}

function hcBindThumbFallbacks(root = document) {
  root.querySelectorAll("img[data-hc-thumb]").forEach((img) => {
    if (img.dataset.hcBound) return;
    img.dataset.hcBound = "1";
    const swap = () => {
      if (img.dataset.hcSwapped) return;
      img.dataset.hcSwapped = "1";
      const kind = img.dataset.hcKind || "music";
      const wrap = document.createElement("span");
      wrap.className = `hc-thumb-fallback hc-thumb-fallback--${kind}`;
      wrap.setAttribute("aria-hidden", "true");
      wrap.innerHTML = kind === "meditation" ? HC_ICON_MEDITATION : HC_ICON_HEADPHONES;
      img.style.display = "none";
      img.insertAdjacentElement("afterend", wrap);
    };
    img.addEventListener("error", swap, { once: true });
    if (img.complete && img.naturalWidth === 0) swap();
  });
}

/* HeartClear · VaultPlay · Conscious Reels — Unified Runtime (hc-app.js v366) */
(function () {
  'use strict';
  if (window.__hcVaultPlayAppLoaded) return;
  window.__hcVaultPlayAppLoaded = true;

  const CATALOG_URL = './hc-content-catalog.json?v=400';
  const SCRIPTURES_URL = './hc-scriptures-data.json?v=400';
  const THIRUKKURAL_URL = './hc-thirukkural-data.json?v=400';
  const BUDDHA_URL = './hc-buddha-data.json?v=400';
  const R2_MUSIC_URL = './hc-r2-music-manifest.json?v=400';
  const KITCHEN_RADIO_LOCAL_URL = './data/kitchen-radio-manifest.json';
  const KITCHEN_RADIO_REMOTE_URL = 'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/kitchen-radio/kitchen-radio-manifest.json';
  const KITCHEN_RADIO_PLAYLIST = 'Kitchen Radio';
  const CINEMA_URL = './cinema-catalog.json?v=400';
  const CINEMA_STATE_KEY = 'hc_cinema_state_v1';
  const NEWS_URL = './news-latest.json?v=400';
  const NEWS_TAB_KEY = 'hc:newsTab:v1';
  const NEWS_MODE_KEY = 'hc:newsMode:v1';
  const REELS_CATALOG_URL = './reels-catalog.json?v=400';
  const PODCASTS_URL = './data/podcasts.json';
  const REELS_MANIFEST_URL = 'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/reels-manifest.json';
  const REELS_FALLBACK_URL = './hc-reels-direct-sources-v1.json?v=400';
  const GUESTBOOK_KEY = 'hc:guestbook:v1';
  const HC_GRATITUDE_URL = String(window.HC_GRATITUDE_URL || '').trim();
  const WATCHED_REELS_KEY = 'hc:watchedReels:v1';
  const WATCHED_REELS_RESET_KEY = 'hc:watchedReelsResetAt:v1';
  const reelsShownThisSession = new Set();
  const SAVED_REELS_KEY = 'hc:savedReels:v1';
  const AUDIUS_API_BASE = 'https://api.audius.co/v1';
  const MEDIA_CACHE_NAME = 'heartclear-media-v1';
  const IDB_NAME = 'heartclear-offline-music-v1';
  const IDB_STORE_OFFLINE = 'offlineTracks';
  const IDB_STORE_USER = 'userSongs';
  const MY_PLAYLIST_KEY = 'hc:myPlaylist:v1';
  const PLAYBACK_QUEUE_KEY = 'hc_playback_queue';
  const PORTAL_USER_KEY = 'hc_portal_user';
  const MEMBER_SESSION_KEY = 'hcMemberSessionV320';
  const SUPABASE_AUTH_KEY = 'sb-usowucqnxbzwleoyngty-auth-token';
  const HISTORY_KEY = 'hc:vaultplay:history:v1';
  const PROGRESS_KEY = 'hc:progress:v1';
  const LAST_MEDIA_KEY = 'hc:lastMedia';
  const VOLUME_KEY = 'hc:vaultplay:volume:v1';
  const SPOKEN_SPEED_KEY = 'hc:vaultplay:spokenSpeed:v1';
  const SPEEDS = [1.0, 1.25, 1.5, 2.0];
  const SLEEP_FADE_MS = 3000;

  const ICONS = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5.5v13l11-6.5-11-6.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 5h4v14h-4zm7 0h4v14h-4z"/></svg>',
    breath: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h4l2.5-6 4 12 2.5-6H21"/></svg>',
    music: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    scripture: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
    headphones: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v18H4.5A2.5 2.5 0 0 1 2 18.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v18h7.5a2.5 2.5 0 0 0 2.5-2.5z"/></svg>',
    volHigh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    volLow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>',
    volMute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
    open: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 12.572 12 20l-7.5-7.428A5 5 0 1 1 12 6.006a5 5 0 1 1 7.5 6.566Z"/></svg>',
    reels: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3"/><polygon points="10 8.5 16 12 10 15.5 10 8.5" fill="currentColor" stroke="none"/></svg>',
    replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    checkCircle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>',
    eqBars: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>'
  };

  const SECTION_META = {
    home: { title: 'Home', desc: 'Daily routines & listening history' },
    all: { title: 'All Library', desc: 'songs, podcasts, breathwork, scriptures & books' },
    breathwork: { title: 'Breathwork', desc: 'clean vocal sessions 1–10, Sound Lab & nature' },
    music: { title: 'VaultPlay', desc: 'songs · Language & Playlist Library' },
    podcasts: { title: 'Podcasts', desc: 'English & Tamil public RSS shows' },
    reels: { title: 'Conscious Reels', desc: 'vertical awareness shorts' },
    cinema: { title: 'Legal HD Cinema', desc: 'official HD films & documentaries (0 MB R2)' },
    scriptures: { title: 'Scriptures', desc: 'Quran, Bible, Bhagavad Gita & Thirukkural' },
    audiobooks: { title: 'Audiobooks', desc: 'Human (28 ch) & Shadows of Truth (120 ch)' },
    'human-tamil': { title: 'Human Tamil', desc: 'மனிதன் — நீ தனியாக இருக்கும்போது (27 Tamil chapters)' },
    'letter-to-son': { title: 'Letter to Son', desc: "Imam Ali's Letter 31 · Arabic, English & Tamil + Audio" },
    read: { title: 'Read', desc: 'interactive books & letters' },
    settings: { title: 'Settings', desc: 'Account, offline media & app preferences' }
  };

  const SOUNDLAB_GROUP_LABELS = {
    ambient: 'Ambient',
    flute: 'Flute',
    nature: 'Nature',
    om: '432Hz Om'
  };

  const MUSIC_LANGUAGES = ['Tamil', 'Hindi', 'English', 'Soundtracks'];

  const state = {
    catalog: null,
    r2Music: null,
    kitchenRadio: null,
    scripturesData: null,
    thirukkuralData: null,
    buddhaData: null,
    shadowsEn: null,
    shadowsTa: null,
    podcastsData: null,
    allItems: [],
    visibleItems: [],
    view: 'home',
    lastHeartClearView: 'home',
    portalOpen: false,
    allFilter: 'all',
    podcastLangFilter: 'all',
    podcastShowFilter: 'all',
    medFilter: 'all',
    musicFilter: 'latest',
    musicLangTab: 'all',
    musicPlaylistFilter: 'all',
    musicComposerFilter: 'all',
    musicEraFilter: 'all',
    musicMoodFilter: 'all',
    musicAgeFilter: 'all',
    musicAlbumFilter: 'all',
    musicDisplayLimit: 40,
    renderedRowCount: 0,
    eqPreset: 'flat',
    crossfadeEnabled: false,
    sleepMode: 'off',
    sleepMinutes: 0,
    sleepEndsAt: 0,
    sleepTotalSec: 0,
    sleepFadeActive: false,
    sleepFadeRatio: 1,
    sleepStatusMessage: 'Sleep timer off',
    memoryPins: {},
    lyricsCache: {},
    flightPackStatus: '',
    flightPackReady: false,
    storagePersisted: null,
    pacerMode: '478',
    pacerRunning: false,
    flowActive: false,
    flowRemainingSec: 1500,
    flowRunning: false,
    cinemaItems: [],
    cinemaFilter: 'all',
    cinemaLangFilter: 'all',
    cinemaState: { watchlist: {}, watched: {}, notes: {} },
    activeCinemaFilm: null,
    cinemaPaused: false,
    reelsTopics: [],
    savedReels: {},
    activeRoutineOverride: null,
    newsTab: 'sl-ta',
    newsMode: 'watch',
    newsVideoIdx: 0,
    newsPlayerOpen: false,
    scriptureFilter: 'all',
    quranAudioLang: 'ar',
    bibleAudioLang: 'en',
    gitaAudioLang: 'en',
    kuralLangMode: 'both',
    kuralTtsRate: 0.95,
    readerState: null,
    readerCache: {},
    audiobookFilter: 'all',
    searchQuery: '',
    audiusResults: [],
    audiusLoading: false,
    audiusError: '',
    audiusLastQuery: '',
    audiusTimer: null,
    currentTrack: null,
    pendingResumeSec: null,
    lastProgressSaveAt: 0,
    queue: [],
    queueIndex: -1,
    upNextQueue: [],
    speedIndex: 0,
    spokenSpeedIndex: 0,
    volume: 1,
    lastVolume: 1,
    isScrubbing: false,
    user: null,
    deferredInstallPrompt: null,
    savedOfflineUrls: new Set(),
    savingIds: new Set(),
    offlineIdbMap: new Map(),
    userSongs: [],
    myPlaylist: [],
    reelsCatalog: [],
    reelsQueue: [],
    reelsActiveIdx: 0,
    reelsMuted: false,
    reelsLangFilter: 'all',
    reelsCatFilter: 'all',
    reelsLoaded: false,
    reelsObserver: null,
    reelsWatchTimer: null,
    dailyNews: null,
    activeNewsVideoId: '',
    insightPathOverride: '',
    insightIndex: 0,
    activeInsightId: '',
    activeInsightPath: '',
    notifyStatusMsg: '',
    weatherInfo: null,
    atmosphereMonthOverride: 'auto',
    atmosphereWeatherOverride: 'auto'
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

  function absUrl(url) {
    try { return new URL(url, window.location.href).href; } catch (_) { return String(url || ''); }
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

    const portalUser = document.getElementById('vpPortalUserName');
    if (portalUser) portalUser.textContent = displayName;

    updateInstallButtons();
  }

  function openPortalOverlay() {
    const portal = document.getElementById('vpPortalOverlay');
    if (!portal) return;
    pauseAllReelsVideos();
    state.portalOpen = true;
    portal.hidden = false;
    document.body.classList.add('is-portal-open');
  }

  function closePortalOverlay() {
    const portal = document.getElementById('vpPortalOverlay');
    if (!portal) return;
    state.portalOpen = false;
    portal.hidden = true;
    document.body.classList.remove('is-portal-open');
  }

  function performLogout() {
    closeProfileModal();
    closePortalOverlay();
    closeReelsScreen();
    closeScriptureReader();
    try {
      saveTrackProgress(true);
      audioEl.pause();
    } catch (_) {}
    clearUnifiedUser();
    updatePlayerUI();
    highlightActiveRows();
    setTimeout(() => document.getElementById('vpLoginName')?.focus(), 80);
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
     HISTORY & EXACT CHAPTER/TIMESTAMP PROGRESS
     ========================= */
  function readHistory() {
    try {
      const saved = JSON.parse(window.localStorage.getItem(HISTORY_KEY) || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch (_) {
      return [];
    }
  }

  function clearHistory() {
    try {
      window.localStorage.removeItem(HISTORY_KEY);
    } catch (_) {}
    if (state.view === 'home') renderCurrentView();
  }

  function recordHistory(entry) {
    if (!entry || !entry.id) return;
    try {
      const existing = readHistory();
      const next = [
        { ...entry, updatedAt: Date.now() },
        ...existing.filter((x) => x.id !== entry.id)
      ].slice(0, 20);
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      window.localStorage.setItem(LAST_MEDIA_KEY, JSON.stringify({ ...entry, updatedAt: Date.now() }));
    } catch (_) {}
  }

  function readAllProgress() {
    try {
      const raw = JSON.parse(window.localStorage.getItem(PROGRESS_KEY) || '{}');
      return raw && typeof raw === 'object' ? raw : {};
    } catch (_) {
      return {};
    }
  }

  function getTrackProgress(trackId) {
    if (!trackId) return null;
    const map = readAllProgress();
    const rec = map[trackId];
    if (!rec || !Number.isFinite(rec.currentTime) || rec.currentTime < 1) return null;
    return rec;
  }

  function getLatestSectionProgress(sectionName) {
    const map = readAllProgress();
    const entries = Object.values(map).filter((r) => r && r.section === sectionName && Number.isFinite(r.updatedAt));
    if (!entries.length) return null;
    entries.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    return entries[0];
  }

  function saveTrackProgress(force) {
    const tr = state.currentTrack;
    if (!tr || !tr.id || !audioEl.src) return;
    const now = Date.now();
    if (!force && now - state.lastProgressSaveAt < 2000) return;
    const pos = Number(audioEl.currentTime) || 0;
    const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0
      ? audioEl.duration
      : (tr.duration || 0);
    if (pos < 1 && !force) return;
    state.lastProgressSaveAt = now;

    try {
      const map = readAllProgress();
      const completed = dur > 10 && (dur - pos) < 4;
      map[tr.id] = {
        id: tr.id,
        title: tr.title,
        badge: tr.badge || 'Audio',
        section: tr.section || 'all',
        url: tr.url,
        currentTime: completed ? 0 : Math.floor(pos),
        duration: Math.floor(dur),
        completed,
        updatedAt: now
      };
      // Keep most recent 120 progress bookmarks
      const keys = Object.keys(map);
      if (keys.length > 120) {
        keys
          .sort((a, b) => (map[b]?.updatedAt || 0) - (map[a]?.updatedAt || 0))
          .slice(120)
          .forEach((k) => delete map[k]);
      }
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));

      // Mirror timestamp into Listening History item
      const hist = readHistory();
      const idx = hist.findIndex((h) => h.id === tr.id);
      if (idx >= 0) {
        hist[idx].currentTime = completed ? 0 : Math.floor(pos);
        hist[idx].duration = Math.floor(dur) || hist[idx].duration || 0;
        hist[idx].updatedAt = now;
        window.localStorage.setItem(HISTORY_KEY, JSON.stringify(hist));
      }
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

  function isSpokenWordTrack(track) {
    if (!track) return false;
    return (
      track.section === 'podcasts' ||
      track.section === 'audiobooks' ||
      track.subGroup === 'podcast' ||
      track.subGroup === 'human' ||
      track.subGroup === 'shadows-en' ||
      track.subGroup === 'shadows-ta'
    );
  }

  function isMusicTrack(track) {
    return Boolean(track && track.section === 'music' && track.subGroup !== 'podcast');
  }

  function loadSavedSpokenSpeedIndex() {
    try {
      const raw = window.localStorage.getItem(SPOKEN_SPEED_KEY);
      if (raw == null) return 0;
      const rate = Number(raw);
      const idx = SPEEDS.findIndex((s) => Math.abs(s - rate) < 0.001);
      return idx >= 0 ? idx : 0;
    } catch (_) {
      return 0;
    }
  }

  function saveSpokenSpeed(rate) {
    try {
      window.localStorage.setItem(SPOKEN_SPEED_KEY, String(rate));
    } catch (_) {}
  }

  function applyPlaybackSpeedForTrack(track) {
    if (isSpokenWordTrack(track)) {
      state.speedIndex = state.spokenSpeedIndex;
    } else {
      state.speedIndex = 0;
    }
    const rate = SPEEDS[state.speedIndex] || 1.0;
    audioEl.defaultPlaybackRate = rate;
    audioEl.playbackRate = rate;
  }

  /* =========================
     INDEXEDDB OFFLINE AUDIO + USER PLAYLIST + "ADD MY OWN SONGS"
     ========================= */
  let idbPromise = null;

  function openOfflineDb() {
    if (typeof indexedDB === 'undefined') return Promise.resolve(null);
    if (idbPromise) return idbPromise;
    idbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE_OFFLINE)) {
            db.createObjectStore(IDB_STORE_OFFLINE, { keyPath: 'id' });
          }
          if (!db.objectStoreNames.contains(IDB_STORE_USER)) {
            db.createObjectStore(IDB_STORE_USER, { keyPath: 'id' });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
    return idbPromise;
  }

  async function idbGetAll(storeName) {
    const db = await openOfflineDb();
    if (!db) return [];
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readonly');
        const req = tx.objectStore(storeName).getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      } catch (_) {
        resolve([]);
      }
    });
  }

  async function idbPut(storeName, record) {
    const db = await openOfflineDb();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).put(record);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  async function idbDelete(storeName, id) {
    const db = await openOfflineDb();
    if (!db) return false;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).delete(id);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      } catch (_) {
        resolve(false);
      }
    });
  }

  function loadMyPlaylist() {
    try {
      const parsed = JSON.parse(window.localStorage.getItem(MY_PLAYLIST_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveMyPlaylist() {
    try {
      window.localStorage.setItem(MY_PLAYLIST_KEY, JSON.stringify(state.myPlaylist));
    } catch (_) {}
  }

  function isInMyPlaylist(trackId) {
    return state.myPlaylist.some((t) => t.id === trackId);
  }

  function toggleMyPlaylist(trackObj) {
    if (!trackObj || !trackObj.id) return false;
    const exists = state.myPlaylist.findIndex((t) => t.id === trackObj.id);
    if (exists >= 0) {
      state.myPlaylist.splice(exists, 1);
      saveMyPlaylist();
      updatePlaylistButtons();
      if (state.view === 'music' && state.musicFilter === 'playlist') renderCurrentView();
      return false;
    }
    state.myPlaylist.unshift({
      id: trackObj.id,
      title: trackObj.title,
      artist: trackObj.artist || trackObj.subtitle || 'VaultPlay',
      subtitle: trackObj.subtitle || trackObj.artist || 'My Playlist',
      duration: trackObj.duration || 0,
      durationLabel: trackObj.durationLabel || fmtTime(trackObj.duration || 0),
      url: trackObj.url,
      coverUrl: trackObj.coverUrl || '',
      source: trackObj.source || 'r2',
      addedAt: Date.now()
    });
    saveMyPlaylist();
    updatePlaylistButtons();
    return true;
  }

  function updatePlaylistButtons() {
    document.querySelectorAll('[data-playlist-id]').forEach((btn) => {
      const inPl = isInMyPlaylist(btn.dataset.playlistId);
      btn.classList.toggle('is-saved', inPl);
      btn.textContent = inPl ? 'In Playlist ✓' : '+ Playlist';
      btn.setAttribute('aria-pressed', inPl ? 'true' : 'false');
    });
  }

  async function hydrateOfflineStores() {
    // 1. Cache API (heartclear-media-v1)
    if (typeof caches !== 'undefined') {
      try {
        const cache = await caches.open(MEDIA_CACHE_NAME);
        const keys = await cache.keys();
        state.savedOfflineUrls = new Set(keys.map((req) => req.url));
      } catch (_) {}
    }

    // 2. IndexedDB offlineTracks (R2 + Audius + Breathwork audio & cover blobs)
    try {
      const offlineRows = await idbGetAll(IDB_STORE_OFFLINE);
      for (const rec of offlineRows) {
        if (!rec || !rec.id) continue;
        const audioBlobUrl = rec.audioBlob instanceof Blob ? URL.createObjectURL(rec.audioBlob) : '';
        const coverBlobUrl = rec.coverBlob instanceof Blob ? URL.createObjectURL(rec.coverBlob) : '';
        state.offlineIdbMap.set(rec.id, {
          ...rec,
          audioBlobUrl,
          coverBlobUrl
        });
      }
    } catch (_) {}

    // 3. IndexedDB userSongs ("Add My Own Songs" local phone imports)
    try {
      const userRows = await idbGetAll(IDB_STORE_USER);
      state.userSongs = userRows
        .filter((r) => r && r.id && r.audioBlob instanceof Blob)
        .sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0))
        .map((r) => ({
          ...r,
          audioBlobUrl: URL.createObjectURL(r.audioBlob),
          coverBlobUrl: r.coverBlob instanceof Blob ? URL.createObjectURL(r.coverBlob) : ''
        }));
    } catch (_) {}

    rebuildLibraryIndex();
    updateSidebarCounts();
    updateOfflineUI();
    if (state.view === 'music' || state.view === 'settings') renderCurrentView();
  }

  function isSavedOffline(url, id) {
    if (id && state.offlineIdbMap.has(id)) return true;
    if (id && state.userSongs.some((u) => u.id === id)) return true;
    if (!url) return false;
    return state.savedOfflineUrls.has(absUrl(url));
  }

  async function toggleSaveOffline(urlOrTrack, maybeTrackObj) {
    const trackObj = typeof urlOrTrack === 'object' && urlOrTrack !== null
      ? urlOrTrack
      : (maybeTrackObj || state.allItems.find((it) => it.url === urlOrTrack) || { id: absUrl(urlOrTrack), url: urlOrTrack, title: 'Audio Track' });

    const id = trackObj.id || absUrl(trackObj.url);
    const url = trackObj.url;
    if (!url || !id) return false;
    if (state.savingIds.has(id)) return false;

    const full = absUrl(url);

    // If already saved offline -> remove from both IndexedDB and Cache API
    if (isSavedOffline(url, id)) {
      const existing = state.offlineIdbMap.get(id);
      if (existing?.audioBlobUrl) { try { URL.revokeObjectURL(existing.audioBlobUrl); } catch (_) {} }
      if (existing?.coverBlobUrl) { try { URL.revokeObjectURL(existing.coverBlobUrl); } catch (_) {} }
      state.offlineIdbMap.delete(id);
      await idbDelete(IDB_STORE_OFFLINE, id);
      if (typeof caches !== 'undefined') {
        try {
          const cache = await caches.open(MEDIA_CACHE_NAME);
          await cache.delete(full);
          state.savedOfflineUrls.delete(full);
        } catch (_) {}
      }
      updateOfflineUI();
      if (state.view === 'music' && state.musicFilter === 'offline') renderCurrentView();
      return false;
    }

    state.savingIds.add(id);
    updateOfflineUI();
    try {
      const res = await fetch(full, { cache: 'no-cache' });
      if (res && res.ok) {
        // Store in Cache API for SW range-request serving
        if (typeof caches !== 'undefined') {
          try {
            const cache = await caches.open(MEDIA_CACHE_NAME);
            await cache.put(full, res.clone());
            state.savedOfflineUrls.add(full);
          } catch (_) {}
        }
        // Store audio blob + optional cover art blob in IndexedDB for airplane-mode playback
        const audioBlob = await res.blob();
        let coverBlob = null;
        if (trackObj.coverUrl) {
          try {
            const cres = await fetch(trackObj.coverUrl);
            if (cres && cres.ok) coverBlob = await cres.blob();
          } catch (_) {}
        }
        const rec = {
          id,
          title: trackObj.title || 'Saved Track',
          artist: trackObj.artist || trackObj.subtitle || '',
          subtitle: trackObj.subtitle || trackObj.artist || 'Saved Offline',
          section: trackObj.section || 'music',
          badge: trackObj.badge || trackObj.categoryLabel || 'Saved Offline',
          duration: trackObj.duration || 0,
          durationLabel: trackObj.durationLabel || fmtTime(trackObj.duration || 0),
          url: full,
          coverUrl: trackObj.coverUrl || '',
          source: trackObj.source || 'offline',
          audioBlob,
          coverBlob,
          savedAt: Date.now()
        };
        const stored = await idbPut(IDB_STORE_OFFLINE, rec);
        if (stored) {
          state.offlineIdbMap.set(id, {
            ...rec,
            audioBlobUrl: URL.createObjectURL(audioBlob),
            coverBlobUrl: coverBlob ? URL.createObjectURL(coverBlob) : ''
          });
        }
      }
    } catch (_) {
      // Network unavailable or CORS blocked — fail cleanly without crashing
    } finally {
      state.savingIds.delete(id);
      updateOfflineUI();
    }
    return isSavedOffline(url, id);
  }

  function probeAudioFileDuration(file) {
    return new Promise((resolve) => {
      try {
        const tmpUrl = URL.createObjectURL(file);
        const a = new Audio();
        a.preload = 'metadata';
        const done = (dur) => {
          try { URL.revokeObjectURL(tmpUrl); } catch (_) {}
          resolve(Number.isFinite(dur) && dur > 0 ? Math.round(dur) : 0);
        };
        a.onloadedmetadata = () => done(a.duration);
        a.onerror = () => done(0);
        setTimeout(() => done(0), 2500);
        a.src = tmpUrl;
      } catch (_) {
        resolve(0);
      }
    });
  }

  async function importUserSongs(fileList) {
    const files = Array.from(fileList || []).filter((f) => f && (f.type.startsWith('audio/') || /\.(mp3|m4a|wav|aac|ogg|flac|opus)$/i.test(f.name || '')));
    if (!files.length) return 0;

    let added = 0;
    for (const file of files) {
      const cleanName = String(file.name || 'My Song').replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').trim() || 'My Song';
      const dur = await probeAudioFileDuration(file);
      const id = 'user-song-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
      const rec = {
        id,
        title: cleanName,
        artist: 'My Device',
        duration: dur,
        durationLabel: dur > 0 ? fmtTime(dur) : 'Local',
        mimeType: file.type || 'audio/mpeg',
        audioBlob: file,
        coverBlob: null,
        addedAt: Date.now()
      };
      const ok = await idbPut(IDB_STORE_USER, rec);
      if (ok) {
        state.userSongs.unshift({
          ...rec,
          audioBlobUrl: URL.createObjectURL(file),
          coverBlobUrl: ''
        });
        added++;
      }
    }

    if (added > 0) {
      rebuildLibraryIndex();
      updateSidebarCounts();
      if (state.view === 'music') {
        state.musicFilter = 'user-songs';
        renderCurrentView();
      }
    }
    return added;
  }

  async function deleteUserSong(songId) {
    const idx = state.userSongs.findIndex((s) => s.id === songId);
    if (idx < 0) return;
    const [removed] = state.userSongs.splice(idx, 1);
    if (removed?.audioBlobUrl) { try { URL.revokeObjectURL(removed.audioBlobUrl); } catch (_) {} }
    await idbDelete(IDB_STORE_USER, songId);
    rebuildLibraryIndex();
    updateSidebarCounts();
    renderCurrentView();
  }

  function updateOfflineUI() {
    document.querySelectorAll('[data-offline-id]').forEach((btn) => {
      const id = btn.dataset.offlineId;
      const url = btn.dataset.offlineUrl || '';
      const saving = state.savingIds.has(id);
      const saved = isSavedOffline(url, id);
      btn.classList.toggle('is-saved', saved);
      btn.disabled = saving;
      btn.innerHTML = saving ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke-dasharray="28 28"/></svg>' : saved ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>' : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>'; const lbl = saving ? 'Saving offline…' : saved ? 'Saved offline' : 'Save offline'; btn.title = lbl; btn.setAttribute('aria-label', lbl);
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    });

    const playerSaveBtn = document.getElementById('vpBtnSaveOffline');
    if (playerSaveBtn) {
      const tr = state.currentTrack;
      if (tr && tr.url && !tr.isUserLocal) {
        const saving = state.savingIds.has(tr.id);
        const saved = isSavedOffline(tr.url, tr.id);
        const label = saving
          ? 'Saving offline…'
          : saved
            ? 'Saved offline (click to remove)'
            : 'Save offline';
        playerSaveBtn.hidden = false;
        playerSaveBtn.classList.toggle('is-saved', saved);
        playerSaveBtn.classList.toggle('is-saving', saving);
        playerSaveBtn.disabled = saving;
        playerSaveBtn.innerHTML = saved ? ICONS.checkCircle : ICONS.download;
        playerSaveBtn.setAttribute('aria-label', label);
        playerSaveBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
        playerSaveBtn.setAttribute('title', label);
      } else {
        playerSaveBtn.hidden = true;
      }
    }
  }

  /* =========================
     LIVE FREE AUDIUS PUBLIC REST API SEARCH
     ========================= */
  function mapAudiusTrack(raw) {
    if (!raw || !raw.id) return null;
    const dur = Math.round(Number(raw.duration) || 0);
    const art = raw.artwork?.['150x150'] || raw.artwork?.['480x480'] || '';
    const artist = raw.user?.name || raw.user?.handle || 'Audius Artist';
    return {
      id: 'audius-' + raw.id,
      audiusId: raw.id,
      section: 'music',
      kind: 'audio',
      subGroup: 'audius',
      source: 'audius',
      title: raw.title || 'Untitled',
      artist,
      subtitle: artist + ' · Audius Free Stream',
      categoryLabel: 'Audius',
      icon: 'music',
      duration: dur,
      durationLabel: fmtTime(dur),
      url: AUDIUS_API_BASE + '/tracks/' + encodeURIComponent(raw.id) + '/stream?app_name=HeartClear',
      coverUrl: art
    };
  }

  function scheduleAudiusSearch(query) {
    if (state.audiusTimer) {
      clearTimeout(state.audiusTimer);
      state.audiusTimer = null;
    }
    const clean = String(query || '').trim();
    if (clean.length < 2) {
      state.audiusResults = [];
      state.audiusLoading = false;
      state.audiusError = '';
      state.audiusLastQuery = '';
      return;
    }
    if (clean === state.audiusLastQuery && (state.audiusResults.length || state.audiusLoading)) return;
    state.audiusLoading = true;
    state.audiusError = '';
    state.audiusLastQuery = clean;
    state.audiusTimer = setTimeout(() => fetchAudiusResults(clean), 320);
  }

  async function fetchAudiusResults(query) {
    try {
      const url = AUDIUS_API_BASE + '/tracks/search?query=' + encodeURIComponent(query) + '&app_name=HeartClear&limit=12';
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (state.searchQuery.trim() !== query) return;
      if (!res.ok) {
        state.audiusResults = [];
        state.audiusError = 'Live Audius search is temporarily unavailable offline.';
      } else {
        const json = await res.json();
        const list = Array.isArray(json?.data) ? json.data : [];
        state.audiusResults = list.map(mapAudiusTrack).filter(Boolean);
        state.audiusError = '';
      }
    } catch (_) {
      if (state.searchQuery.trim() !== query) return;
      state.audiusResults = [];
      state.audiusError = 'Connect to the internet for live Audius discovery.';
    } finally {
      if (state.searchQuery.trim() === query) {
        state.audiusLoading = false;
        renderAudiusSearchBlock();
      }
    }
  }

  /* =========================
     STRICT AUDIO MUTUAL EXCLUSION
     ========================= */
  /* =========================
     THIRUKKURAL BILINGUAL WEB SPEECH ENGINE (TA -> EN)
     ========================= */
  const KURAL_LANG_LABELS = { both: 'தமிழ் · EN', ta: 'தமிழ்', en: 'English' };
  const KURAL_RATES = [0.85, 0.95, 1.1];
  const kuralTts = { active: false, paused: false, token: 0, chapterNum: 0, mode: 'both', idx: 0, steps: [] };

  function getKuralSpeechSynth() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') return null;
    return window.speechSynthesis;
  }

  function pickKuralVoice(langPrefix) {
    const synth = getKuralSpeechSynth();
    if (!synth || typeof synth.getVoices !== 'function') return null;
    let voices = [];
    try { voices = synth.getVoices() || []; } catch (_) { return null; }
    const p = String(langPrefix || 'en').toLowerCase();
    const matches = voices.filter((v) => String(v.lang || '').toLowerCase().startsWith(p));
    if (!matches.length) return null;
    return matches.find((v) => v.localService && /en-gb|ta-in/i.test(String(v.lang || ''))) ||
      matches.find((v) => v.localService) ||
      matches.find((v) => /natural|google|samantha|lekha|vani/i.test(String(v.name || ''))) ||
      matches[0];
  }

  function setReaderPlayBtnLabel(label) {
    const btn = document.getElementById('vpReaderPlayBtn');
    if (!btn) return;
    const span = btn.querySelector('span');
    if (span) span.textContent = label;
    else btn.textContent = label;
  }

  function setKuralTtsStatus(msg) {
    const el = document.getElementById('vpKuralTtsStatus');
    if (el) el.textContent = msg || '';
  }

  function highlightKuralCard(kuralIdx) {
    const bodyEl = document.getElementById('vpReaderBody');
    if (!bodyEl) return;
    bodyEl.querySelectorAll('.vp-verse.is-speaking').forEach((n) => n.classList.remove('is-speaking'));
    if (kuralIdx < 0) return;
    const card = bodyEl.querySelector('.vp-verse[data-kural-idx="' + kuralIdx + '"]');
    if (card) {
      card.classList.add('is-speaking');
      try { card.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {}
    }
  }

  function stopKuralTts(clearStatus) {
    const wasActive = kuralTts.active || kuralTts.paused;
    kuralTts.token += 1;
    kuralTts.active = false;
    kuralTts.paused = false;
    kuralTts.steps = [];
    if (wasActive) {
      const synth = getKuralSpeechSynth();
      if (synth) { try { synth.cancel(); } catch (_) {} }
      setReaderPlayBtnLabel('Listen');
    }
    highlightKuralCard(-1);
    if (clearStatus) setKuralTtsStatus('');
  }

  function buildKuralSpeechSteps(chNum, mode, startIdx) {
    const td = state.thirukkuralData;
    const ch = td?.chapters?.[chNum - 1];
    if (!ch || !Array.isArray(td.kurals)) return [];
    const list = td.kurals.slice(ch.start - 1, ch.end);
    const steps = [];
    for (let i = Math.max(0, startIdx || 0); i < list.length; i++) {
      const k = list[i];
      if (!k) continue;
      if (mode === 'both' || mode === 'ta') {
        steps.push({ idx: i, n: k.n, lang: 'ta-IN', prefix: 'ta', label: 'Tamil', text: (k.l1 + ' ' + k.l2).trim() });
      }
      if (mode === 'both' || mode === 'en') {
        const enMain = (k.en || '').trim();
        const exp = (k.exp || '').trim();
        const enText = (exp && exp.toLowerCase() !== enMain.toLowerCase()) ? (enMain + '. ' + exp) : enMain;
        if (enText) steps.push({ idx: i, n: k.n, lang: 'en-GB', prefix: 'en', label: 'English', text: enText });
      }
    }
    return steps;
  }

  function speakKuralStep(token, stepIndex) {
    if (token !== kuralTts.token || !kuralTts.active) return;
    const synth = getKuralSpeechSynth();
    if (!synth) {
      stopKuralTts(false);
      setKuralTtsStatus('Read-aloud is unavailable in this browser. All 1,330 couplets remain readable offline.');
      return;
    }
    const step = kuralTts.steps[stepIndex];
    if (!step) {
      const doneCh = kuralTts.chapterNum;
      stopKuralTts(false);
      setKuralTtsStatus('Finished Chapter ' + doneCh + ' — tap Next › to continue.');
      return;
    }
    kuralTts.idx = step.idx;
    highlightKuralCard(step.idx);
    const voice = pickKuralVoice(step.prefix);
    const u = new SpeechSynthesisUtterance(step.text);
    u.lang = voice?.lang || step.lang;
    if (voice) u.voice = voice;
    u.rate = Number(state.kuralTtsRate) || 0.95;
    let hint = 'Reading Kural ' + step.n + ' · ' + step.label;
    if (step.prefix === 'ta' && !voice) hint += ' (No Tamil voice found — iPhone: Settings > Accessibility > Spoken Content > Voices > Tamil)';
    setKuralTtsStatus(hint);
    u.onend = () => { if (token === kuralTts.token && kuralTts.active) speakKuralStep(token, stepIndex + 1); };
    u.onerror = (ev) => {
      if (token !== kuralTts.token) return;
      const err = String(ev?.error || '');
      if (err === 'interrupted' || err === 'canceled') return;
      stopKuralTts(false);
      setKuralTtsStatus('Read-aloud stopped. You can continue reading or tap Listen again.');
    };
    try { synth.speak(u); } catch (_) {
      stopKuralTts(false);
      setKuralTtsStatus('Could not start device read-aloud. Tap Listen again.');
    }
  }

  function startKuralTts(chNum, mode, startIdx) {
    const synth = getKuralSpeechSynth();
    if (!synth) { setKuralTtsStatus('Read-aloud is unavailable in this browser.'); return; }
    const steps = buildKuralSpeechSteps(chNum, mode || state.kuralLangMode || 'both', startIdx || 0);
    if (!steps.length) return;
    stopKuralTts(false);
    pauseAllExcept(null);
    const token = ++kuralTts.token;
    kuralTts.active = true;
    kuralTts.paused = false;
    kuralTts.chapterNum = chNum;
    kuralTts.mode = mode || state.kuralLangMode || 'both';
    kuralTts.steps = steps;
    setReaderPlayBtnLabel('Pause');
    speakKuralStep(token, 0);
  }

  function toggleKuralTts(chNum, mode, forceStartIdx) {
    const synth = getKuralSpeechSynth();
    if (!synth) { setKuralTtsStatus('Read-aloud is unavailable in this browser.'); return; }
    if (typeof forceStartIdx === 'number') { startKuralTts(chNum, mode, forceStartIdx); return; }
    if (kuralTts.active && kuralTts.chapterNum === chNum && kuralTts.mode === mode) {
      if (kuralTts.paused) {
        try { synth.resume(); kuralTts.paused = false; setReaderPlayBtnLabel('Pause'); setKuralTtsStatus('Resumed Chapter ' + chNum + '.'); }
        catch (_) { startKuralTts(chNum, mode, kuralTts.idx); }
      } else {
        try { synth.pause(); kuralTts.paused = true; setReaderPlayBtnLabel('Resume'); setKuralTtsStatus('Paused.'); }
        catch (_) { stopKuralTts(false); }
      }
      return;
    }
    startKuralTts(chNum, mode, 0);
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      if (state.readerState?.tradition === 'thirukkural' && !kuralTts.active && pickKuralVoice('ta')) {
        setKuralTtsStatus('Tamil & English device voices ready.');
      }
    });
  }

  function pauseAllExcept(exceptEl) {
    stopKuralTts(false);
    if (audioEl !== exceptEl && !audioEl.paused) {
      try { audioEl.pause(); } catch (_) {}
    }
    if (typeof xfadeEl !== 'undefined' && xfadeEl && xfadeEl !== exceptEl) {
      if (typeof audioGraph !== 'undefined' && audioGraph.xfadeInProgress && typeof cancelActiveCrossfade === 'function') {
        try { cancelActiveCrossfade(); } catch (_) {}
      } else if (!xfadeEl.paused) {
        try { xfadeEl.pause(); } catch (_) {}
      }
    }
    document.querySelectorAll('audio, video').forEach((el) => {
      if (el !== exceptEl && !el.paused) {
        try { el.pause(); } catch (_) {}
      }
    });
    document.querySelectorAll('#vpCinemaStage iframe, #vpDailyNewsSection iframe, #vpReelsFeed iframe').forEach((iframe) => {
      if (iframe === exceptEl) return;
      try {
        if (iframe.contentWindow && /youtube/i.test(iframe.src || '')) {
          iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: '' }), '*');
        }
      } catch (_) {}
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
     AUDIOPHILE WEB AUDIO ENGINE (SINGLE LAZY AudioContext: EQ + CROSSFADE + SLEEP DRIFT)
     ========================= */
  const EQ_PRESET_KEY = 'hc:eqPreset:v1';
  const CROSSFADE_KEY = 'hc:crossfade:v1';
  const MEMORY_PINS_KEY = 'hc:memoryPins:v1';
  const LYRICS_CACHE_KEY = 'hc:lyricsCache:v1';
  const FLIGHT_PACK_KEY = 'hc:flightPackReady:v1';
  const MUSIC_BATCH_SIZE = 50;
  const LIST_CHUNK_SIZE = 40;
  const SEARCH_DEBOUNCE_MS = 130;

  const EQ_PRESETS = {
    flat:       { label: 'Flat',            low: 0,    mid: 0,    midFreq: 1000, high: 0,    highFreq: 6000 },
    warm80s:    { label: 'Warm 80s Vintage', low: 3.5,  mid: 1.5,  midFreq: 800,  high: -1.5, highFreq: 6500 },
    latenight:  { label: 'Late-Night Soft', low: 1.5,  mid: -1.0, midFreq: 1500, high: -5.5, highFreq: 4500 },
    crispvoice: { label: 'Crisp Voice',     low: -3.0, mid: 3.5,  midFreq: 2800, high: 1.5,  highFreq: 8000 }
  };

  // Secondary audio element for 3-second smooth crossfade + silent next-track metadata pre-warming
  const xfadeEl = new Audio();
  xfadeEl.preload = 'metadata';
  const nextPrewarmEl = new Audio();
  nextPrewarmEl.preload = 'metadata';
  audioEl.preload = 'metadata';
  // Hosts confirmed without Access-Control-Allow-Origin for candidaurastudio.github.io (2026-12-24 probe).
  // Loaded without crossOrigin while Web Audio is not latched so native streaming & seeking work.
  const NON_CORS_AUDIO_HOSTS = new Set([
    'cdn.islamic.network',
    'ebible.org',
    'ramakrishnamath.in',
    'bhagavadgitaclass.com'
  ]);

  function isCorsEnabledR2OrLocalSrc(src) {
    if (!src || src.startsWith('blob:') || src.startsWith('data:')) return true;
    try {
      const u = new URL(src, window.location.href);
      if (u.origin === window.location.origin) return true;
      const host = u.hostname.toLowerCase();
      return (
        host.endsWith('.r2.dev') ||
        host === 'd2ol7oe51mr4n9.cloudfront.net' ||
        host === 'api.audius.co' ||
        host.endsWith('.audius.co')
      );
    } catch (_) {
      return false;
    }
  }

  function isNonCorsAudioSrc(src, track) {
    if (!src || src.startsWith('blob:') || src.startsWith('data:')) return false;
    if (track && (track.section === 'podcasts' || track.subGroup === 'podcast')) {
      try {
        const u = new URL(src, window.location.href);
        if (u.origin !== window.location.origin) return true;
      } catch (_) {
        return true;
      }
    }
    try {
      const u = new URL(src, window.location.href);
      if (u.origin === window.location.origin) return false;
      const host = u.hostname.toLowerCase();
      if (NON_CORS_AUDIO_HOSTS.has(host)) return true;
      return !isCorsEnabledR2OrLocalSrc(src);
    } catch (_) {
      return false;
    }
  }

  function applyAudioCorsMode(el, src, forceAnonymous, track) {
    if (!el) return;
    try {
      const directNoCors = isNonCorsAudioSrc(src, track);
      const isPodcast = Boolean(track && (track.section === 'podcasts' || track.subGroup === 'podcast'));
      if (isPodcast || directNoCors) {
        el.removeAttribute('crossorigin');
        el.crossOrigin = null;
      } else if (forceAnonymous || isCorsEnabledR2OrLocalSrc(src)) {
        el.crossOrigin = 'anonymous';
      } else {
        el.removeAttribute('crossorigin');
        el.crossOrigin = null;
      }
    } catch (_) {}
  }

  let hcAudioNoticeTimer = null;
  function showAudioNotice(msg) {
    if (!msg || typeof document === 'undefined' || !document.body) return;
    let el = document.getElementById('hcAudioNotice');
    if (!el) {
      el = document.createElement('div');
      el.id = 'hcAudioNotice';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      el.style.cssText = 'position:fixed;left:50%;bottom:calc(88px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);max-width:min(92vw,420px);padding:10px 14px;border-radius:12px;background:var(--vp-surface,#121518);border:1px solid var(--vp-border-solid,#242B32);color:var(--vp-text,#FFFFFF);font-size:13px;line-height:1.35;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,0.45);z-index:9999;pointer-events:none;';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.hidden = false;
    if (hcAudioNoticeTimer) clearTimeout(hcAudioNoticeTimer);
    hcAudioNoticeTimer = setTimeout(() => {
      if (el) el.hidden = true;
    }, 5500);
  }

  try {
    // Keep xfadeEl anonymous because it attaches to Web Audio (music-only crossfade).
    // audioEl and nextPrewarmEl set crossOrigin per track right before assigning src.
    xfadeEl.crossOrigin = 'anonymous';
  } catch (_) {}

  function prewarmNextTrackMetadata() {
    let next = null;
    if (state.upNextQueue.length) {
      next = resolveQueuedTrack(state.upNextQueue[0]);
    } else if (state.queue.length && state.queueIndex >= 0) {
      const nextIdx = (state.queueIndex + 1) % state.queue.length;
      next = state.queue[nextIdx];
    }
    if (!next || next.id === state.currentTrack?.id) return;
    const offlineRec = state.offlineIdbMap.get(next.id);
    const nextSrc = next.localBlobUrl || offlineRec?.audioBlobUrl || next.url;
    if (nextSrc && isNonCorsAudioSrc(nextSrc, next)) return;
    if (nextSrc && nextPrewarmEl.src !== nextSrc) {
      applyAudioCorsMode(nextPrewarmEl, nextSrc, false, next);
      nextPrewarmEl.src = nextSrc;
    }
  }

  const audioGraph = {
    ctx: null,
    mainSrc: null,
    xfadeSrc: null,
    mainGain: null,
    xfadeGain: null,
    lowFilter: null,
    midFilter: null,
    highFilter: null,
    masterGain: null,
    ready: false,
    failed: false,
    xfadeInProgress: false,
    sleepInterval: null,
    sleepFadeInterval: null
  };

  function ensureAudioGraph() {
    if (audioGraph.ready) {
      if (audioGraph.ctx && audioGraph.ctx.state === 'suspended') {
        audioGraph.ctx.resume().catch(() => {});
      }
      return true;
    }
    if (audioGraph.failed) return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
      audioGraph.failed = true;
      return false;
    }
    try {
      const ctx = new AudioCtx();
      const mainSrc = ctx.createMediaElementSource(audioEl);
      const xfadeSrc = ctx.createMediaElementSource(xfadeEl);
      const mainGain = ctx.createGain();
      const xfadeGain = ctx.createGain();
      mainGain.gain.value = 1;
      xfadeGain.gain.value = 0;

      const lowFilter = ctx.createBiquadFilter();
      lowFilter.type = 'lowshelf';
      lowFilter.frequency.value = 140;

      const midFilter = ctx.createBiquadFilter();
      midFilter.type = 'peaking';
      midFilter.frequency.value = 1000;
      midFilter.Q.value = 1.0;

      const highFilter = ctx.createBiquadFilter();
      highFilter.type = 'highshelf';
      highFilter.frequency.value = 6000;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 1;

      mainSrc.connect(mainGain);
      xfadeSrc.connect(xfadeGain);
      mainGain.connect(lowFilter);
      xfadeGain.connect(lowFilter);
      lowFilter.connect(midFilter);
      midFilter.connect(highFilter);
      highFilter.connect(masterGain);
      masterGain.connect(ctx.destination);

      audioGraph.ctx = ctx;
      audioGraph.mainSrc = mainSrc;
      audioGraph.xfadeSrc = xfadeSrc;
      audioGraph.mainGain = mainGain;
      audioGraph.xfadeGain = xfadeGain;
      audioGraph.lowFilter = lowFilter;
      audioGraph.midFilter = midFilter;
      audioGraph.highFilter = highFilter;
      audioGraph.masterGain = masterGain;
      audioGraph.ready = true;

      applyEqPreset(state.eqPreset, false);
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return true;
    } catch (_) {
      audioGraph.failed = true;
      return false;
    }
  }

  function applyEqPreset(presetKey, persist) {
    const key = EQ_PRESETS[presetKey] ? presetKey : 'flat';
    state.eqPreset = key;
    if (persist !== false) {
      try { localStorage.setItem(EQ_PRESET_KEY, key); } catch (_) {}
    }
    const p = EQ_PRESETS[key];
    const activeSrc = audioEl.currentSrc || audioEl.src || state.currentTrack?.url || '';
    const activeNonCors = !audioGraph.ready && isNonCorsAudioSrc(activeSrc, state.currentTrack);
    if (key !== 'flat' && !audioGraph.ready) {
      if (activeNonCors) {
        showAudioNotice('EQ saved for the next compatible track. This stream plays in direct mode.');
      } else {
        ensureAudioGraph();
      }
    }
    if (audioGraph.ready && audioGraph.ctx) {
      const now = audioGraph.ctx.currentTime;
      audioGraph.lowFilter.gain.setTargetAtTime(p.low, now, 0.04);
      audioGraph.midFilter.frequency.setTargetAtTime(p.midFreq, now, 0.04);
      audioGraph.midFilter.gain.setTargetAtTime(p.mid, now, 0.04);
      audioGraph.highFilter.frequency.setTargetAtTime(p.highFreq, now, 0.04);
      audioGraph.highFilter.gain.setTargetAtTime(p.high, now, 0.04);
    }
    updateAudioToolsUI();
  }

  function restoreMasterGain() {
    state.sleepFadeRatio = 1;
    if (audioGraph.ready && audioGraph.ctx && audioGraph.masterGain) {
      const now = audioGraph.ctx.currentTime;
      audioGraph.masterGain.gain.cancelScheduledValues(now);
      audioGraph.masterGain.gain.setValueAtTime(1.0, now);
    }
    audioEl.volume = state.volume;
  }

  function clearSleepIntervals() {
    if (audioGraph.sleepInterval) {
      clearInterval(audioGraph.sleepInterval);
      audioGraph.sleepInterval = null;
    }
    if (audioGraph.sleepFadeInterval) {
      clearInterval(audioGraph.sleepFadeInterval);
      audioGraph.sleepFadeInterval = null;
    }
  }

  function applySleepFadeRatio(ratio) {
    const clamped = Math.min(1, Math.max(0, Number(ratio)));
    state.sleepFadeRatio = clamped;
    if (audioGraph.ready && audioGraph.ctx && audioGraph.masterGain) {
      const now = audioGraph.ctx.currentTime;
      audioGraph.masterGain.gain.cancelScheduledValues(now);
      audioGraph.masterGain.gain.setTargetAtTime(Math.max(0.0001, clamped), now, 0.03);
    } else {
      audioEl.volume = Math.max(0, Math.min(1, state.volume * clamped));
    }
  }

  function getTrackRemainingSec() {
    const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0
      ? audioEl.duration
      : (state.currentTrack?.duration || 0);
    if (!dur || !audioEl.src) return null;
    const cur = Number.isFinite(audioEl.currentTime) ? audioEl.currentTime : 0;
    const rate = Number.isFinite(audioEl.playbackRate) && audioEl.playbackRate > 0 ? audioEl.playbackRate : 1;
    return Math.max(0, (dur - cur) / rate);
  }

  function completeSleepTimer() {
    clearSleepIntervals();
    state.sleepMode = 'off';
    state.sleepMinutes = 0;
    state.sleepEndsAt = 0;
    state.sleepTotalSec = 0;
    state.sleepFadeActive = false;
    state.sleepFadeRatio = 1;
    state.sleepStatusMessage = 'Sleep timer paused playback';
    cancelActiveCrossfade();
    try { audioEl.pause(); } catch (_) {}
    restoreMasterGain();
    updatePlayerUI();
    highlightActiveRows();
    updateMediaSessionPlaybackState();
    updateAudioToolsUI(true);
  }

  function setSleepTimer(mode, mins) {
    clearSleepIntervals();
    state.sleepFadeActive = false;
    restoreMasterGain();

    if (mode === 'end') {
      state.sleepMode = 'end';
      state.sleepMinutes = 0;
      state.sleepEndsAt = 0;
      state.sleepTotalSec = 0;
      state.sleepStatusMessage = 'Sleep timer set for end of track (3s fade-out)';
      audioGraph.sleepInterval = setInterval(tickSleepTimer, 250);
      tickSleepTimer();
      updateAudioToolsUI(true);
      return;
    }

    const m = mode === 'timer' ? Math.max(0, Number(mins) || 0) : 0;
    if (!m) {
      state.sleepMode = 'off';
      state.sleepMinutes = 0;
      state.sleepEndsAt = 0;
      state.sleepTotalSec = 0;
      state.sleepStatusMessage = 'Sleep timer off';
      updateAudioToolsUI(true);
      return;
    }

    state.sleepMode = 'timer';
    state.sleepMinutes = m;
    state.sleepTotalSec = Math.max(1, Math.round(m * 60));
    state.sleepEndsAt = Date.now() + m * 60 * 1000;
    state.sleepStatusMessage = (m >= 1 ? (m + 'm') : (state.sleepTotalSec + 's')) + ' sleep timer active (3s fade-out)';
    audioGraph.sleepInterval = setInterval(tickSleepTimer, 200);
    tickSleepTimer();
    updateAudioToolsUI(true);
  }

  function setSleepTimerMinutes(mins) {
    const m = Math.max(0, Number(mins) || 0);
    setSleepTimer(m > 0 ? 'timer' : 'off', m);
  }

  function tickSleepTimer() {
    if (state.sleepMode === 'off') return;

    if (state.sleepMode === 'end') {
      const remTrackSec = getTrackRemainingSec();
      const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : 0;
      const fadeSec = dur > 0 ? Math.min(SLEEP_FADE_MS / 1000, Math.max(0.5, dur * 0.5)) : (SLEEP_FADE_MS / 1000);
      if (!audioEl.paused && !audioEl.ended && audioEl.src && remTrackSec != null && remTrackSec <= fadeSec) {
        state.sleepFadeActive = true;
        applySleepFadeRatio(remTrackSec / fadeSec);
      } else if (state.sleepFadeActive) {
        state.sleepFadeActive = false;
        restoreMasterGain();
      }
      updateAudioToolsUI(false);
      return;
    }

    if (!state.sleepEndsAt) return;
    const remMs = state.sleepEndsAt - Date.now();
    if (remMs <= 0) {
      completeSleepTimer();
      return;
    }

    const fadeWindowMs = Math.min(SLEEP_FADE_MS, Math.max(500, (state.sleepTotalSec || 3) * 1000));
    if (remMs <= fadeWindowMs) {
      state.sleepFadeActive = true;
      applySleepFadeRatio(remMs / fadeWindowMs);
      if (!audioGraph.sleepFadeInterval) {
        audioGraph.sleepFadeInterval = setInterval(() => {
          if (state.sleepMode !== 'timer' || !state.sleepEndsAt) {
            clearInterval(audioGraph.sleepFadeInterval);
            audioGraph.sleepFadeInterval = null;
            return;
          }
          const leftMs = state.sleepEndsAt - Date.now();
          if (leftMs <= 0) {
            completeSleepTimer();
            return;
          }
          applySleepFadeRatio(leftMs / fadeWindowMs);
        }, 50);
      }
    } else if (state.sleepFadeActive) {
      state.sleepFadeActive = false;
      if (audioGraph.sleepFadeInterval) {
        clearInterval(audioGraph.sleepFadeInterval);
        audioGraph.sleepFadeInterval = null;
      }
      restoreMasterGain();
    }
    updateAudioToolsUI(false);
  }

  function cancelActiveCrossfade() {
    if (audioGraph.xfadeTimer) {
      clearTimeout(audioGraph.xfadeTimer);
      audioGraph.xfadeTimer = null;
    }
    if (audioGraph.xfadeInProgress) {
      audioGraph.xfadeInProgress = false;
      try { xfadeEl.pause(); } catch (_) {}
    }
    if (audioGraph.ctx && audioGraph.mainGain && audioGraph.xfadeGain) {
      const tNow = audioGraph.ctx.currentTime;
      try {
        audioGraph.xfadeGain.gain.cancelScheduledValues(tNow);
        audioGraph.mainGain.gain.cancelScheduledValues(tNow);
        audioGraph.xfadeGain.gain.setValueAtTime(0, tNow);
        audioGraph.mainGain.gain.setValueAtTime(1.0, tNow);
      } catch (_) {}
    }
  }

  function maybeTriggerMusicCrossfade() {
    // NEVER crossfade in background tabs — browsers throttle setTimeout and block secondary audio elements,
    // which stalls auto-next. Native single-element `ended` transitions work reliably in background tabs.
    if (document.hidden || !state.crossfadeEnabled || audioGraph.xfadeInProgress) return;
    if (state.sleepMode === 'end') return;
    if (state.sleepMode === 'timer' && state.sleepEndsAt && (state.sleepEndsAt - Date.now()) <= 6000) return;
    const cur = state.currentTrack;
    // Strictly Music-only crossfade: NEVER crossfade Podcasts, Breathwork, Meditation, Scriptures, or Audiobooks
    if (!cur || cur.section !== 'music' || cur.subGroup === 'podcast') return;
    const fromUpNext = state.upNextQueue.length > 0;
    let next = null;
    if (fromUpNext) {
      next = resolveQueuedTrack(state.upNextQueue[0]);
    } else {
      if (!state.queue.length || state.queueIndex < 0 || state.queueIndex + 1 >= state.queue.length) return;
      next = state.queue[state.queueIndex + 1];
    }
    if (!next || next.section !== 'music' || next.subGroup === 'podcast' || (!next.url && !next.localBlobUrl)) return;
    const dur = Number.isFinite(audioEl.duration) ? audioEl.duration : 0;
    const pos = audioEl.currentTime || 0;
    if (dur < 15 || (dur - pos) > 3.1 || (dur - pos) < 0.4) return;
    if (!ensureAudioGraph() || !audioGraph.ctx) return;

    audioGraph.xfadeInProgress = true;
    const offlineRec = state.offlineIdbMap.get(next.id);
    const nextSrc = next.localBlobUrl || offlineRec?.audioBlobUrl || next.url;
    try {
      xfadeEl.src = nextSrc;
      xfadeEl.defaultPlaybackRate = 1.0;
      xfadeEl.playbackRate = 1.0;
      xfadeEl.currentTime = 0;
      const now = audioGraph.ctx.currentTime;
      audioGraph.xfadeGain.gain.cancelScheduledValues(now);
      audioGraph.mainGain.gain.cancelScheduledValues(now);
      audioGraph.xfadeGain.gain.setValueAtTime(0.0001, now);
      audioGraph.mainGain.gain.setValueAtTime(1.0, now);
      audioGraph.xfadeGain.gain.linearRampToValueAtTime(1.0, now + 3.0);
      audioGraph.mainGain.gain.linearRampToValueAtTime(0.0001, now + 3.0);
      xfadeEl.play().catch(() => { cancelActiveCrossfade(); });

      audioGraph.xfadeTimer = setTimeout(() => {
        audioGraph.xfadeTimer = null;
        if (!audioGraph.xfadeInProgress) return;
        const handoffTime = xfadeEl.currentTime || 3;
        cancelActiveCrossfade();
        if (fromUpNext) {
          const popped = popNextFromUpNextQueue();
          if (popped) {
            playAudioTrack(popped, state.queue, { resume: false, seekTo: handoffTime });
            return;
          }
        }
        playAudioTrack(next, state.queue, { resume: false, seekTo: handoffTime });
      }, 2950);
    } catch (_) {
      cancelActiveCrossfade();
    }
  }

  function updateAudioToolsUI(announce) {
    const btn = document.getElementById('vpAudioToolsBtn');
    const isTimer = state.sleepMode === 'timer' && state.sleepEndsAt > 0;
    const isEnd = state.sleepMode === 'end';
    const isSleepActive = isTimer || isEnd;
    const remSec = isTimer ? Math.max(0, Math.ceil((state.sleepEndsAt - Date.now()) / 1000)) : 0;
    const remTrackSec = isEnd ? getTrackRemainingSec() : null;

    if (btn) {
      let tooltip = 'EQ · Crossfade · Sleep Timer';
      let badgeText = '';
      if (isTimer) {
        badgeText = fmtTime(remSec);
        tooltip = 'Sleep timer: ' + badgeText + ' left · EQ · Crossfade';
      } else if (isEnd) {
        badgeText = remTrackSec != null ? fmtTime(Math.ceil(remTrackSec)) : 'End';
        tooltip = 'Sleep at end of track' + (remTrackSec != null ? (' (' + badgeText + ')') : '') + ' · EQ · Crossfade';
      } else if (state.eqPreset !== 'flat') {
        const eqLabel = EQ_PRESETS[state.eqPreset]?.label || state.eqPreset;
        tooltip = 'EQ: ' + eqLabel + ' · Crossfade · Sleep Timer';
      }
      btn.classList.toggle('is-saved', isSleepActive || state.eqPreset !== 'flat');
      btn.classList.toggle('has-sleep', isSleepActive);
      btn.setAttribute('title', tooltip);
      btn.setAttribute('aria-label', tooltip);
      const badgeEl = document.getElementById('vpAudioToolsBadge');
      if (badgeEl) {
        badgeEl.textContent = badgeText;
        badgeEl.hidden = !isSleepActive;
      }
    }
    document.querySelectorAll('[data-eq-preset]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.eqPreset === state.eqPreset);
    });
    document.querySelectorAll('#vpSleepTimerGrid [data-sleep-mode]').forEach((b) => {
      const m = b.dataset.sleepMode;
      const mins = Number(b.dataset.sleepMin || 0);
      const active =
        (m === 'off' && state.sleepMode === 'off') ||
        (m === 'end' && isEnd) ||
        (m === 'timer' && isTimer && Math.abs(state.sleepMinutes - mins) < 0.001);
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    const xfToggle = document.getElementById('vpCrossfadeToggle');
    if (xfToggle) xfToggle.checked = Boolean(state.crossfadeEnabled);

    const indicator = document.getElementById('vpSleepIndicator');
    const modeLabel = document.getElementById('vpSleepModeLabel');
    const countdownEl = document.getElementById('vpSleepCountdown');
    const progressFill = document.getElementById('vpSleepProgressFill');
    if (indicator) {
      indicator.hidden = !isSleepActive;
      indicator.classList.toggle('is-fading', Boolean(state.sleepFadeActive));
      if (isTimer) {
        if (modeLabel) modeLabel.textContent = state.sleepFadeActive ? 'Fading out' : 'Sleeping in';
        if (countdownEl) countdownEl.textContent = fmtTime(remSec);
        if (progressFill) {
          const pct = state.sleepTotalSec > 0 ? Math.min(100, Math.max(0, (remSec / state.sleepTotalSec) * 100)) : 0;
          progressFill.style.width = pct.toFixed(1) + '%';
        }
      } else if (isEnd) {
        if (modeLabel) modeLabel.textContent = state.sleepFadeActive ? 'Fading out' : 'End of track';
        if (countdownEl) {
          countdownEl.textContent = remTrackSec != null ? fmtTime(Math.ceil(remTrackSec)) : 'Track end';
        }
        if (progressFill) {
          const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0
            ? audioEl.duration
            : (state.currentTrack?.duration || 0);
          const pct = dur > 0 && remTrackSec != null
            ? Math.min(100, Math.max(0, ((remTrackSec * (audioEl.playbackRate || 1)) / dur) * 100))
            : 100;
          progressFill.style.width = pct.toFixed(1) + '%';
        }
      }
    }

    const sleepEl = document.getElementById('vpSleepStatus');
    if (sleepEl && (announce || !sleepEl.textContent)) {
      sleepEl.textContent = state.sleepStatusMessage || 'Sleep timer off';
    }
  }

  /* =========================
     PLAYBACK QUEUE ("UP NEXT") ENGINE
     ========================= */
  function serializeQueueEntry(track) {
    if (!track || !track.id) return null;
    const isLocal = Boolean(track.isUserLocal);
    return {
      id: String(track.id),
      title: String(track.title || 'Untitled'),
      artist: cleanArtistName(track.artist || ''),
      album: String(track.album || track.playlist || ''),
      year: track.year || null,
      composer: String(track.composer || ''),
      subtitle: String(track.subtitle || ''),
      section: String(track.section || 'all'),
      subGroup: String(track.subGroup || ''),
      podcastShow: String(track.podcastShow || ''),
      badge: String(track.badge || track.categoryLabel || 'Audio'),
      duration: Number(track.duration || 0) || 0,
      coverUrl: String(track.coverUrl || ''),
      url: isLocal ? '' : String(track.url || ''),
      isUserLocal: isLocal,
      source: String(track.source || ''),
      quranVerse: track.quranVerse || null
    };
  }

  function loadUpNextQueue() {
    try {
      const parsed = JSON.parse(window.localStorage.getItem(PLAYBACK_QUEUE_KEY) || '[]');
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((x) => x && typeof x === 'object' && typeof x.id === 'string' && x.id)
        .map(serializeQueueEntry)
        .filter(Boolean);
    } catch (_) {
      return [];
    }
  }

  function saveUpNextQueue() {
    try {
      window.localStorage.setItem(PLAYBACK_QUEUE_KEY, JSON.stringify(state.upNextQueue || []));
    } catch (_) {}
  }

  function resolveQueuedTrack(entry) {
    if (!entry || !entry.id) return null;
    const liveItem = (state.allItems || []).find((it) => it && it.id === entry.id && it.kind === 'audio');
    if (liveItem && (liveItem.url || liveItem.localBlobUrl)) {
      return toAudioTrack(liveItem);
    }
    const localSong = (state.userSongs || []).find((us) => us && us.id === entry.id);
    if (localSong && localSong.audioBlobUrl) {
      return {
        ...entry,
        url: localSong.audioBlobUrl,
        localBlobUrl: localSong.audioBlobUrl,
        isUserLocal: true
      };
    }
    const audiusItem = (state.audiusResults || []).find((tr) => tr && tr.id === entry.id);
    if (audiusItem && audiusItem.url) {
      return toAudioTrack(audiusItem);
    }
    const offlineRec = state.offlineIdbMap.get(entry.id);
    if (offlineRec && offlineRec.audioBlobUrl) {
      return {
        ...entry,
        url: entry.url || offlineRec.audioBlobUrl,
        localBlobUrl: offlineRec.audioBlobUrl
      };
    }
    if (entry.url) {
      return { ...entry, localBlobUrl: '' };
    }
    return null;
  }

  let queueToastTimer = null;
  function showQueueToast(msg) {
    if (!msg || typeof document === 'undefined') return;
    const el = document.getElementById('vpQueueToast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    requestAnimationFrame(() => el.classList.add('is-visible'));
    try {
      if (typeof document.ariaNotify === 'function') {
        document.ariaNotify(msg);
      }
    } catch (_) {}
    if (queueToastTimer) clearTimeout(queueToastTimer);
    queueToastTimer = setTimeout(() => {
      el.classList.remove('is-visible');
      setTimeout(() => {
        if (!el.classList.contains('is-visible')) el.hidden = true;
      }, 200);
    }, 2400);
  }

  function updateQueueBadgeUI() {
    const count = (state.upNextQueue || []).length;
    const badge = document.getElementById('vpQueueBadge');
    const badgeMob = document.getElementById('vpQueueBadgeMobile');
    const btn = document.getElementById('vpQueueBtn');
    const btnMob = document.getElementById('vpQueueBtnMobile');
    const clearBtn = document.getElementById('vpQueueClearBtn');
    const countLbl = document.getElementById('vpQueueCountLabel');

    [badge, badgeMob].forEach((b) => {
      if (!b) return;
      b.textContent = String(count);
      b.hidden = count === 0;
    });
    [btn, btnMob].forEach((b) => {
      if (!b) return;
      b.classList.toggle('has-items', count > 0);
    });
    if (clearBtn) clearBtn.hidden = count === 0;
    if (countLbl) countLbl.textContent = count === 1 ? '1 track' : (count + ' tracks');

    const drawer = document.getElementById('vpQueueDrawer');
    if (drawer && !drawer.hidden) {
      renderQueueDrawer();
    }
  }

  function renderQueueNowPlaying() {
    const nowEl = document.getElementById('vpQueueNowPlaying');
    if (!nowEl) return;
    const cur = state.currentTrack;
    if (!cur) {
      nowEl.innerHTML = '<span class="vp-queue-now-empty">Nothing playing yet — pick any track to begin.</span>';
      return;
    }
    const meta = [cleanArtistName(cur.artist || ''), cur.badge || 'Audio'].filter(Boolean).join(' · ');
    nowEl.innerHTML =
      '<div class="vp-queue-item-body" style="cursor:default">' +
        '<span class="vp-queue-item-title">' + esc(cur.title) + (cur.isUserLocal ? '<span class="vp-queue-item-badge">Local</span>' : '') + '</span>' +
        '<span class="vp-queue-item-meta">' + esc(meta) + '</span>' +
      '</div>';
  }

  function wireQueueDragAndDrop(listEl) {
    if (!listEl) return;
    const DRAG_ICON_SELECTOR = '.vp-queue-handle';

    listEl.querySelectorAll(DRAG_ICON_SELECTOR).forEach((handle) => {
      handle.addEventListener('keydown', (ev) => {
        const idx = Number(handle.dataset.queueHandleIdx);
        if (!Number.isInteger(idx)) return;
        if (ev.key === 'ArrowUp' && idx > 0) {
          ev.preventDefault();
          reorderUpNextQueue(idx, idx - 1);
          const nextHandle = listEl.querySelector('[data-queue-handle-idx="' + (idx - 1) + '"]');
          if (nextHandle) nextHandle.focus();
        } else if (ev.key === 'ArrowDown' && idx < state.upNextQueue.length - 1) {
          ev.preventDefault();
          reorderUpNextQueue(idx, idx + 1);
          const nextHandle = listEl.querySelector('[data-queue-handle-idx="' + (idx + 1) + '"]');
          if (nextHandle) nextHandle.focus();
        }
      });

      handle.addEventListener('pointerdown', (ev) => {
        if (ev.pointerType === 'mouse' && ev.button !== 0) return;
        const row = handle.closest('.vp-queue-item');
        if (!row) return;
        const fromIdx = Number(row.dataset.queueIdx);
        if (!Number.isInteger(fromIdx)) return;

        ev.preventDefault();
        try { handle.setPointerCapture(ev.pointerId); } catch (_) {}

        const rows = Array.from(listEl.querySelectorAll('.vp-queue-item'));
        const rects = rows.map((el) => {
          const r = el.getBoundingClientRect();
          return { top: r.top, bottom: r.bottom, mid: r.top + r.height / 2 };
        });
        const startY = ev.clientY;
        let targetIdx = fromIdx;
        const pointerId = ev.pointerId;

        row.classList.add('is-dragging');

        function clearIndicators() {
          rows.forEach((r) => {
            r.classList.remove('is-drop-before', 'is-drop-after');
          });
        }

        function onMove(moveEv) {
          if (moveEv.pointerId !== pointerId) return;
          const dy = moveEv.clientY - startY;
          row.style.transform = 'translateY(' + dy + 'px)';

          let nextIdx = fromIdx;
          for (let i = 0; i < rects.length; i++) {
            if (moveEv.clientY < rects[i].mid) {
              nextIdx = i > fromIdx ? i - 1 : i;
              break;
            }
            nextIdx = rects.length - 1;
          }
          targetIdx = Math.max(0, Math.min(rows.length - 1, nextIdx));
          clearIndicators();
          if (targetIdx < fromIdx && rows[targetIdx]) {
            rows[targetIdx].classList.add('is-drop-before');
          } else if (targetIdx > fromIdx && rows[targetIdx]) {
            rows[targetIdx].classList.add('is-drop-after');
          }
        }

        function finish(endEv) {
          if (endEv && endEv.pointerId != null && endEv.pointerId !== pointerId) return;
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', finish);
          window.removeEventListener('pointercancel', finish);
          try { handle.releasePointerCapture(pointerId); } catch (_) {}
          row.classList.remove('is-dragging');
          row.style.transform = '';
          clearIndicators();
          if (endEv && endEv.type !== 'pointercancel' && targetIdx !== fromIdx) {
            reorderUpNextQueue(fromIdx, targetIdx);
          }
        }

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', finish);
        window.addEventListener('pointercancel', finish);
      });
    });
  }

  function renderQueueDrawer() {
    renderQueueNowPlaying();
    const listEl = document.getElementById('vpQueueList');
    const clearBtn = document.getElementById('vpQueueClearBtn');
    const countLbl = document.getElementById('vpQueueCountLabel');
    if (!listEl) return;

    const q = state.upNextQueue || [];
    if (clearBtn) clearBtn.hidden = q.length === 0;
    if (countLbl) countLbl.textContent = q.length === 1 ? '1 track' : (q.length + ' tracks');

    if (!q.length) {
      listEl.innerHTML = '<div class="vp-queue-empty">Your Up Next queue is empty.<br />Tap <strong>+ Queue</strong> on any track to line it up next.</div>';
      return;
    }

    const gripSvg =
      '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">' +
        '<circle cx="5.5" cy="3.5" r="1.25"/><circle cx="10.5" cy="3.5" r="1.25"/>' +
        '<circle cx="5.5" cy="8" r="1.25"/><circle cx="10.5" cy="8" r="1.25"/>' +
        '<circle cx="5.5" cy="12.5" r="1.25"/><circle cx="10.5" cy="12.5" r="1.25"/>' +
      '</svg>';

    listEl.innerHTML = q.map((entry, idx) => {
      const meta = [cleanArtistName(entry.artist || ''), entry.badge || 'Audio'].filter(Boolean).join(' · ');
      return (
        '<div class="vp-queue-item" role="listitem" data-queue-idx="' + idx + '" data-queue-id="' + esc(entry.id) + '">' +
          '<button type="button" class="vp-queue-handle" data-queue-handle-idx="' + idx + '" aria-label="Drag to reorder ' + esc(entry.title) + '" title="Drag to reorder">' + gripSvg + '</button>' +
          '<button type="button" class="vp-queue-item-body" data-queue-play-idx="' + idx + '" aria-label="Play ' + esc(entry.title) + ' now">' +
            '<span class="vp-queue-item-title">' + esc(entry.title) + (entry.isUserLocal ? '<span class="vp-queue-item-badge">Local</span>' : '') + '</span>' +
            '<span class="vp-queue-item-meta">' + esc(meta) + '</span>' +
          '</button>' +
          '<button type="button" class="vp-queue-remove-btn" data-queue-remove-idx="' + idx + '" aria-label="Remove ' + esc(entry.title) + ' from queue" title="Remove from queue">&times;</button>' +
        '</div>'
      );
    }).join('');

    listEl.querySelectorAll('[data-queue-play-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playQueuedTrackAt(Number(btn.dataset.queuePlayIdx));
      });
    });
    listEl.querySelectorAll('[data-queue-remove-idx]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        removeFromUpNextQueue(Number(btn.dataset.queueRemoveIdx));
      });
    });
    wireQueueDragAndDrop(listEl);
  }

  let queueLastTrigger = null;
  function openQueueDrawer(triggerEl) {
    const drawer = document.getElementById('vpQueueDrawer');
    if (!drawer) return;
    queueLastTrigger = triggerEl || document.activeElement;
    drawer.hidden = false;
    document.getElementById('vpQueueBtn')?.setAttribute('aria-expanded', 'true');
    document.getElementById('vpQueueBtnMobile')?.setAttribute('aria-expanded', 'true');
    renderQueueDrawer();
    document.getElementById('vpQueueCloseBtn')?.focus();
  }

  function closeQueueDrawer() {
    const drawer = document.getElementById('vpQueueDrawer');
    if (!drawer || drawer.hidden) return;
    drawer.hidden = true;
    document.getElementById('vpQueueBtn')?.setAttribute('aria-expanded', 'false');
    document.getElementById('vpQueueBtnMobile')?.setAttribute('aria-expanded', 'false');
    if (queueLastTrigger && typeof queueLastTrigger.focus === 'function') {
      queueLastTrigger.focus();
    }
    queueLastTrigger = null;
  }

  function addToUpNextQueue(item) {
    if (!item) return false;
    const track = item.kind === 'audio' ? toAudioTrack(item) : item;
    if (!track || (!track.url && !track.localBlobUrl && !track.isUserLocal)) return false;
    const entry = serializeQueueEntry(track);
    if (!entry) return false;
    state.upNextQueue.push(entry);
    saveUpNextQueue();
    updateQueueBadgeUI();
    prewarmNextTrackMetadata();
    showQueueToast('Added to queue');
    return true;
  }

  function removeFromUpNextQueue(idx) {
    if (!Number.isInteger(idx) || idx < 0 || idx >= state.upNextQueue.length) return;
    state.upNextQueue.splice(idx, 1);
    saveUpNextQueue();
    updateQueueBadgeUI();
    prewarmNextTrackMetadata();
  }

  function clearUpNextQueue() {
    if (!state.upNextQueue.length) return;
    state.upNextQueue = [];
    saveUpNextQueue();
    updateQueueBadgeUI();
    prewarmNextTrackMetadata();
    showQueueToast('Queue cleared');
  }

  function reorderUpNextQueue(fromIdx, toIdx) {
    const len = state.upNextQueue.length;
    if (!Number.isInteger(fromIdx) || !Number.isInteger(toIdx)) return;
    if (fromIdx < 0 || fromIdx >= len || toIdx < 0 || toIdx >= len || fromIdx === toIdx) return;
    const [moved] = state.upNextQueue.splice(fromIdx, 1);
    state.upNextQueue.splice(toIdx, 0, moved);
    saveUpNextQueue();
    updateQueueBadgeUI();
    prewarmNextTrackMetadata();
  }

  function popNextFromUpNextQueue() {
    while (state.upNextQueue.length > 0) {
      const entry = state.upNextQueue.shift();
      saveUpNextQueue();
      updateQueueBadgeUI();
      const resolved = resolveQueuedTrack(entry);
      if (resolved) return resolved;
    }
    return null;
  }

  function playQueuedTrackAt(idx) {
    if (!Number.isInteger(idx) || idx < 0 || idx >= state.upNextQueue.length) return;
    const [entry] = state.upNextQueue.splice(idx, 1);
    saveUpNextQueue();
    updateQueueBadgeUI();
    const resolved = resolveQueuedTrack(entry);
    if (resolved) {
      playAudioTrack(resolved, state.queue, { resume: false });
    }
  }

  /* =========================
     AUDIO PLAYER ENGINE
     ========================= */
  function playAudioTrack(track, queueList, opts) {
    if (!track || (!track.url && !track.localBlobUrl)) return;
    const preOfflineRec = state.offlineIdbMap.get(track.id);
    const targetSrc = track.localBlobUrl || preOfflineRec?.audioBlobUrl || track.url;
    const targetNonCors = isNonCorsAudioSrc(targetSrc, track);
    // Keep audioEl on the native OS media pipeline when EQ is flat (or for external podcasts / non-CORS hosts)
    // so Safari/Chrome never suspend AudioContext in background tabs or block/silence cross-origin streams.
    if (!targetNonCors && (state.eqPreset !== 'flat' || audioGraph.ready)) {
      ensureAudioGraph();
    }
    if (state.sleepMode === 'end' || !state.sleepFadeActive) {
      state.sleepFadeActive = false;
      restoreMasterGain();
    }
    if (state.currentTrack && state.currentTrack.id !== track.id) {
      saveTrackProgress(true);
    }
    pauseAllExcept(audioEl);

    if (Array.isArray(queueList) && queueList.length) {
      state.queue = queueList;
      state.queueIndex = queueList.findIndex((t) => t.id === track.id);
    } else if (!state.queue.length || state.queue.length === 1) {
      // If started from History / Song of the Day without a queue, populate full section queue so auto-next works
      const sameSec = getPlayableAudioQueue(
        (state.allItems || []).filter((it) => it.section === (track.section || 'music'))
      );
      if (sameSec.length > 1) {
        state.queue = sameSec;
        const foundIdx = sameSec.findIndex((t) => t.id === track.id);
        state.queueIndex = foundIdx >= 0 ? foundIdx : 0;
      } else {
        state.queue = [track];
        state.queueIndex = 0;
      }
    }

    // Prefer IndexedDB offline blob when available for 100% airplane-mode playback
    const offlineRec = state.offlineIdbMap.get(track.id);
    const playbackSrc = track.localBlobUrl || offlineRec?.audioBlobUrl || track.url;
    const effectiveCover = offlineRec?.coverBlobUrl || track.coverUrl || '';

    const sameSrc = state.currentTrack && state.currentTrack.id === track.id && audioEl.src === playbackSrc;
    state.currentTrack = { ...track, coverUrl: effectiveCover };

    // Exact saved timestamp restore for audiobooks, scriptures & breathing sessions
    const savedProg = opts?.resume === false ? null : getTrackProgress(track.id);
    const resumeTarget = opts?.seekTo != null
      ? Number(opts.seekTo)
      : (savedProg && savedProg.currentTime >= 5 ? savedProg.currentTime : null);

    cancelActiveCrossfade();
    if (!sameSrc) {
      state.pendingResumeSec = Number.isFinite(resumeTarget) && resumeTarget > 0 ? resumeTarget : null;
      applyAudioCorsMode(audioEl, playbackSrc, audioGraph.ready && !targetNonCors, track);
      applyPlaybackSpeedForTrack(track);
      audioEl.src = playbackSrc;
      const targetRate = SPEEDS[state.speedIndex] || 1.0;
      audioEl.defaultPlaybackRate = targetRate;
      audioEl.playbackRate = targetRate;
    } else {
      if (isMusicTrack(track)) applyPlaybackSpeedForTrack(track);
      if (Number.isFinite(opts?.seekTo)) {
        try { audioEl.currentTime = opts.seekTo; } catch (_) {}
      }
    }
    if (audioGraph.ready && targetNonCors) {
      showAudioNotice('This stream needs direct playback. Set EQ to Flat and reload this tab to listen.');
    }

    const playPromise = audioEl.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        const retryOnce = () => {
          audioEl.removeEventListener('canplay', retryOnce);
          if (state.currentTrack && state.currentTrack.id === track.id && audioEl.paused) {
            audioEl.play().catch(() => {});
          }
        };
        audioEl.addEventListener('canplay', retryOnce, { once: true });
      });
    }

    recordHistory({
      id: track.id,
      type: 'audio',
      section: track.section || 'all',
      subGroup: track.subGroup || '',
      podcastShow: track.podcastShow || '',
      artist: cleanArtistName(track.artist || track.podcastShow || ''),
      album: track.album || track.playlist || '',
      title: track.title,
      subtitle: track.badge || track.categoryLabel || 'Audio',
      url: track.url,
      coverUrl: track.coverUrl || '',
      badge: track.badge || track.categoryLabel || 'Audio',
      duration: track.duration || 0,
      currentTime: Number.isFinite(resumeTarget) ? Math.floor(resumeTarget) : 0
    });
    refreshInsightForActivity();

    updatePlayerUI();
    updateOfflineUI();
    highlightActiveRows();
    updateMediaSessionMetadata(state.currentTrack);
    updateMediaSessionPlaybackState();
    prewarmNextTrackMetadata();
  }

  function toAudioTrack(item) {
    return {
      id: item.id,
      section: item.section || 'all',
      subGroup: item.subGroup || '',
      podcastShow: item.podcastShow || '',
      title: item.title,
      artist: cleanArtistName(item.artist || item.podcastShow || ''),
      album: item.album || item.playlist || '',
      year: item.year || null,
      composer: item.composer || '',
      subtitle: item.subtitle || '',
      url: item.url,
      localBlobUrl: item.localBlobUrl || '',
      isUserLocal: Boolean(item.isUserLocal),
      coverUrl: item.coverUrl || '',
      source: item.source || '',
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
    playAudioTrack(state.queue[prevIdx], state.queue, { resume: false });
  }

  function playNext() {
    const queuedNext = popNextFromUpNextQueue();
    if (queuedNext) {
      playAudioTrack(queuedNext, state.queue, { resume: false });
      return;
    }
    if (!state.queue.length) {
      const q = getPlayableAudioQueue(state.visibleItems.length ? state.visibleItems : state.allItems);
      if (q.length) {
        state.queue = q;
        state.queueIndex = state.currentTrack ? q.findIndex((t) => t.id === state.currentTrack.id) : -1;
      }
    }
    if (!state.queue.length) return;
    const nextIdx = (state.queueIndex + 1) % state.queue.length;
    playAudioTrack(state.queue[nextIdx], state.queue, { resume: false });
  }

  function playAllCurrentView() {
    const visibleAudio = getPlayableAudioQueue(state.visibleItems);
    if (visibleAudio.length) {
      playAudioTrack(visibleAudio[0], visibleAudio);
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
    saveTrackProgress(true);
    updatePlayerUI();
    updateMediaSessionPositionState();
  }

  function cycleSpeed() {
    state.speedIndex = (state.speedIndex + 1) % SPEEDS.length;
    const rate = SPEEDS[state.speedIndex] || 1.0;
    audioEl.defaultPlaybackRate = rate;
    audioEl.playbackRate = rate;
    if (isSpokenWordTrack(state.currentTrack) || (!state.currentTrack && (state.view === 'podcasts' || state.view === 'audiobooks'))) {
      state.spokenSpeedIndex = state.speedIndex;
      saveSpokenSpeed(rate);
    }
    updatePlayerUI();
    updateMediaSessionPositionState();
  }

  function setVolume(val) {
    const v = Math.min(1, Math.max(0, Number(val)));
    state.volume = Number.isFinite(v) ? v : 1;
    if (state.volume > 0) state.lastVolume = state.volume;
    audioEl.volume = (state.sleepFadeActive && !audioGraph.ready)
      ? Math.max(0, Math.min(1, state.volume * state.sleepFadeRatio))
      : state.volume;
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
    if (catEl) {
      if (!tr) {
        catEl.textContent = 'HeartClear · VaultPlay';
      } else {
        const cleanArt = cleanArtistName(tr.artist || '');
        const yrStr = tr.year ? String(tr.year) : '';
        const metaLine = [cleanArt, yrStr].filter(Boolean).join(' · ');
        catEl.textContent = metaLine || (tr.badge || 'Audio');
      }
    }

    const playing = !audioEl.paused && !audioEl.ended && Boolean(audioEl.src);
    if (iconEl) {
      iconEl.classList.toggle('is-active', Boolean(tr));
      if (tr && tr.coverUrl) {
        if (iconEl.dataset.cover !== tr.coverUrl) {
          iconEl.dataset.cover = tr.coverUrl;
          iconEl.innerHTML = '<img class="vp-player-art" data-hc-thumb="1" data-hc-kind="' + hcFallbackKind(tr) + '" src="' + esc(tr.coverUrl) + '" alt="" loading="lazy" decoding="async" />';
          hcBindThumbFallbacks(iconEl);
        }
      } else if (iconEl.dataset.cover) {
        delete iconEl.dataset.cover;
        iconEl.innerHTML = ICONS.music;
      }
    }
    playBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
    playBtn.setAttribute('aria-label', playing ? 'Pause audio' : 'Play audio');

    const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0
      ? audioEl.duration
      : (tr?.duration || 0);
    const cur = audioEl.currentTime > 0 ? audioEl.currentTime : (state.pendingResumeSec || 0);
    const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;

    if (curEl) curEl.textContent = fmtTime(cur);
    if (durEl) durEl.textContent = fmtTime(dur);
    if (!state.isScrubbing && rangeEl) {
      rangeEl.value = String(pct);
      rangeEl.style.setProperty('--pct', pct.toFixed(2) + '%');
    }

    const curSpeed = SPEEDS[state.speedIndex] || 1.0;
    const speedLabel = (curSpeed === 1 ? '1.0' : String(curSpeed)) + 'x';
    if (speedBtn) {
      speedBtn.textContent = speedLabel;
      speedBtn.setAttribute('aria-label', 'Playback speed: ' + speedLabel);
    }
    if (speedMob) {
      speedMob.textContent = speedLabel;
      speedMob.setAttribute('aria-label', 'Playback speed: ' + speedLabel);
    }

    const qDrawer = document.getElementById('vpQueueDrawer');
    if (qDrawer && !qDrawer.hidden) {
      renderQueueNowPlaying();
    }
  }

  function highlightActiveRows() {
    const activeAudioId = state.currentTrack ? state.currentTrack.id : '';
    const isPlayingAudio = !audioEl.paused && !audioEl.ended && Boolean(audioEl.src);

    document.querySelectorAll('[data-row-id]').forEach((row) => {
      const id = row.dataset.rowId;
      const isAudioActive = Boolean(activeAudioId) && id === activeAudioId;
      row.classList.toggle('is-active', isAudioActive);
      row.classList.toggle('is-playing', isAudioActive && isPlayingAudio);
    });
  }

  /* =========================
     MEDIA SESSION API (BLUETOOTH & LOCK SCREEN CONTROLS)
     ========================= */
  function getMediaSession() {
    try {
      if (typeof navigator !== 'undefined' && 'mediaSession' in navigator && navigator.mediaSession) {
        return navigator.mediaSession;
      }
    } catch (_) {}
    return null;
  }

  function buildMediaArtwork(track) {
    const list = [];
    if (track && track.coverUrl) {
      const resolved = absUrl(track.coverUrl);
      if (resolved) {
        const entry = { src: resolved, sizes: '512x512' };
        if (/\.png(\?|$)/i.test(resolved)) entry.type = 'image/png';
        else if (/\.jpe?g(\?|$)/i.test(resolved)) entry.type = 'image/jpeg';
        else if (/\.webp(\?|$)/i.test(resolved)) entry.type = 'image/webp';
        else if (/\.svg(\?|$)/i.test(resolved)) entry.type = 'image/svg+xml';
        list.push(entry);
      }
    }
    list.push(
      { src: absUrl('./icon-192.png?v=400'), sizes: '192x192', type: 'image/png' },
      { src: absUrl('./icon-512.png?v=400'), sizes: '512x512', type: 'image/png' }
    );
    return list;
  }

  function updateMediaSessionMetadata(track) {
    const ms = getMediaSession();
    if (!ms || !track) return;
    try {
      if (typeof MediaMetadata === 'function') {
        const title = String(track.title || 'HeartClear');
        const artist = String(track.artist || track.podcastShow || track.badge || 'HeartClear · VaultPlay');
        const album = String(
          track.album ||
          track.podcastShow ||
          track.playlist ||
          (track.section === 'podcasts' ? 'HeartClear Podcasts' : track.section === 'music' ? 'VaultPlay Music' : 'HeartClear Sanctuary')
        );
        ms.metadata = new MediaMetadata({
          title,
          artist,
          album,
          artwork: buildMediaArtwork(track)
        });
      }
    } catch (_) {}
  }

  function updateMediaSessionPlaybackState() {
    const ms = getMediaSession();
    if (!ms) return;
    try {
      if (!state.currentTrack || !audioEl.src) {
        ms.playbackState = 'none';
      } else {
        ms.playbackState = (!audioEl.paused && !audioEl.ended) ? 'playing' : 'paused';
      }
    } catch (_) {}
  }

  function updateMediaSessionPositionState() {
    const ms = getMediaSession();
    if (!ms || typeof ms.setPositionState !== 'function') return;
    try {
      const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : 0;
      if (dur > 0) {
        const pos = Math.min(dur, Math.max(0, audioEl.currentTime || 0));
        const rate = Number.isFinite(audioEl.playbackRate) && audioEl.playbackRate > 0 ? audioEl.playbackRate : 1;
        ms.setPositionState({ duration: dur, playbackRate: rate, position: pos });
      }
    } catch (_) {}
  }

  function registerMediaSessionHandlers() {
    const ms = getMediaSession();
    if (!ms || typeof ms.setActionHandler !== 'function') return;
    const handlers = {
      play: () => {
        if (!state.currentTrack) {
          playAllCurrentView();
          return;
        }
        if (audioEl.paused) {
          pauseAllExcept(audioEl);
          audioEl.play().catch(() => {});
          updatePlayerUI();
          highlightActiveRows();
          updateMediaSessionMetadata(state.currentTrack);
          updateMediaSessionPlaybackState();
          updateMediaSessionPositionState();
        }
      },
      pause: () => {
        if (!audioEl.paused) {
          audioEl.pause();
          updatePlayerUI();
          highlightActiveRows();
          updateMediaSessionPlaybackState();
        }
      },
      stop: () => {
        if (!audioEl.paused) {
          try { audioEl.pause(); } catch (_) {}
        }
        try { audioEl.currentTime = 0; } catch (_) {}
        saveTrackProgress(true);
        updatePlayerUI();
        highlightActiveRows();
        updateMediaSessionPlaybackState();
        updateMediaSessionPositionState();
      },
      previoustrack: () => playPrev(),
      nexttrack: () => playNext(),
      seekbackward: (details) => skipSeconds(-(details?.seekOffset || 15)),
      seekforward: (details) => skipSeconds(details?.seekOffset || 15),
      seekto: (details) => {
        if (!audioEl.src || details?.seekTime == null) return;
        const dur = Number.isFinite(audioEl.duration) ? audioEl.duration : Infinity;
        const target = Math.max(0, Math.min(dur, Number(details.seekTime)));
        if (Number.isFinite(target)) {
          try { audioEl.currentTime = target; } catch (_) {}
          saveTrackProgress(true);
          updatePlayerUI();
          updateMediaSessionPositionState();
        }
      }
    };
    Object.entries(handlers).forEach(([action, handler]) => {
      try {
        ms.setActionHandler(action, handler);
      } catch (_) {}
    });
  }

  audioEl.addEventListener('timeupdate', () => {
    saveTrackProgress(false);
    maybeTriggerMusicCrossfade();
    if (state.sleepMode === 'end') tickSleepTimer();
    updatePlayerUI();
  });
  audioEl.addEventListener('seeked', () => {
    if (state.sleepMode === 'end') tickSleepTimer();
    updateMediaSessionPositionState();
  });
  audioEl.addEventListener('ratechange', () => {
    updateMediaSessionPositionState();
  });
  audioEl.addEventListener('loadedmetadata', () => {
    const targetRate = SPEEDS[state.speedIndex] || 1.0;
    if (Math.abs((audioEl.playbackRate || 1) - targetRate) > 0.001) {
      audioEl.defaultPlaybackRate = targetRate;
      audioEl.playbackRate = targetRate;
    }
    if (state.pendingResumeSec != null) {
      const target = state.pendingResumeSec;
      state.pendingResumeSec = null;
      const dur = Number.isFinite(audioEl.duration) ? audioEl.duration : 0;
      if (target > 0 && (!dur || target < dur - 4)) {
        try { audioEl.currentTime = target; } catch (_) {}
      }
    }
    updatePlayerUI();
    if (state.sleepMode === 'end') updateAudioToolsUI(false);
    updateMediaSessionPositionState();
  });
  audioEl.addEventListener('error', () => {
    if (!state.currentTrack || !audioEl.getAttribute('src')) return;
    const curSrc = audioEl.currentSrc || audioEl.src || state.currentTrack?.url || '';
    if (audioGraph.ready && isNonCorsAudioSrc(curSrc, state.currentTrack)) {
      showAudioNotice('This stream needs direct playback. Set EQ to Flat and reload this tab to listen.');
    } else {
      showAudioNotice('Could not load this audio stream. Check connection or try another language.');
    }
    updatePlayerUI();
    highlightActiveRows();
    updateMediaSessionPlaybackState();
  });
  audioEl.addEventListener('play', () => {
    const targetRate = SPEEDS[state.speedIndex] || 1.0;
    if (Math.abs((audioEl.playbackRate || 1) - targetRate) > 0.001) {
      audioEl.defaultPlaybackRate = targetRate;
      audioEl.playbackRate = targetRate;
    }
    pauseAllExcept(audioEl);
    updatePlayerUI();
    highlightActiveRows();
    updateMediaSessionMetadata(state.currentTrack);
    updateMediaSessionPlaybackState();
    updateMediaSessionPositionState();
  });
  audioEl.addEventListener('pause', () => {
    saveTrackProgress(true);
    updatePlayerUI();
    highlightActiveRows();
    updateMediaSessionPlaybackState();
    updateMediaSessionPositionState();
  });
  audioEl.addEventListener('ended', () => {
    cancelActiveCrossfade();
    saveTrackProgress(true);
    if (state.sleepMode === 'end') {
      completeSleepTimer();
      return;
    }
    const tr = state.currentTrack;
    if (tr && tr.quranVerse && tr.quranVerse.verse < tr.quranVerse.totalVerses) {
      const nextVerse = tr.quranVerse.verse + 1;
      const nextTrack = {
        ...tr,
        title: tr.quranVerse.baseTitle + ' · Verse ' + nextVerse + '/' + tr.quranVerse.totalVerses,
        url: quranAudioUrl(tr.quranVerse.surah, tr.quranVerse.lang, nextVerse),
        quranVerse: { ...tr.quranVerse, verse: nextVerse }
      };
      playAudioTrack(nextTrack, state.queue, { resume: false });
      return;
    }
    const queuedNext = popNextFromUpNextQueue();
    if (queuedNext) {
      playAudioTrack(queuedNext, state.queue, { resume: false });
      return;
    }
    if (state.queue.length && state.queueIndex >= 0 && state.queueIndex + 1 < state.queue.length) {
      const next = state.queue[state.queueIndex + 1];
      playAudioTrack(next, state.queue, { resume: false });
    } else if (state.queue.length > 1 && tr && tr.section === 'music') {
      playAudioTrack(state.queue[0], state.queue, { resume: false });
    } else if (tr && tr.section === 'music') {
      // Fallback: if a single-item queue finished, auto-build the full Music queue and advance
      const fullMusic = getPlayableAudioQueue((state.allItems || []).filter((it) => it.section === 'music'));
      if (fullMusic.length > 1) {
        const curIdx = fullMusic.findIndex((t) => t.id === tr.id);
        const nextIdx = curIdx >= 0 ? (curIdx + 1) % fullMusic.length : 0;
        playAudioTrack(fullMusic[nextIdx], fullMusic, { resume: false });
      } else {
        updatePlayerUI();
        highlightActiveRows();
        updateMediaSessionPlaybackState();
      }
    } else {
      updatePlayerUI();
      highlightActiveRows();
      updateMediaSessionPlaybackState();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      // Cancel any in-flight crossfade timer so background tab hands off cleanly via native `ended`
      if (audioGraph.xfadeInProgress) cancelActiveCrossfade();
    } else {
      updatePlayerUI();
      highlightActiveRows();
    }
  });
  window.addEventListener('pagehide', () => saveTrackProgress(true));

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
    stopKuralTts(true);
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
    if (!box || !bodyEl) return;
    if (tradition !== 'thirukkural' && !sd) return;
    stopKuralTts(true);
    setReaderPlayBtnLabel('Listen');

    const maxNum = tradition === 'quran' ? 114 : tradition === 'bible' ? 50 : tradition === 'thirukkural' ? 133 : 18;
    const chNum = Math.max(1, Math.min(maxNum, Number(num) || 1));
    const activeMode = mode || (state.readerState?.tradition === tradition ? state.readerState.mode : (tradition === 'quran' ? 'all' : tradition === 'bible' ? 'story' : tradition === 'thirukkural' ? (state.kuralLangMode || 'both') : 'overview'));
    state.readerState = { tradition, num: chNum, mode: activeMode };

    box.hidden = false;
    if (prevBtn) { prevBtn.disabled = chNum <= 1; prevBtn.onclick = () => openScriptureReader(tradition, chNum - 1, activeMode); }
    if (nextBtn) { nextBtn.disabled = chNum >= maxNum; nextBtn.onclick = () => openScriptureReader(tradition, chNum + 1, activeMode); }
    if (playBtn) { playBtn.onclick = () => ((tradition === 'thirukkural' && !state.thirukkuralData?.chapters?.[chNum - 1]?.audioUrl) ? toggleKuralTts(chNum, activeMode) : playScriptureItem(tradition, chNum)); }

    if (tradition === 'thirukkural') {
      if (!state.thirukkuralData) {
        bodyEl.innerHTML = '<div class="vp-reader-loading">Loading Thirukkural (133 chapters · 1,330 couplets)…</div>';
        await ensureThirukkuralLoaded();
      }
      const td = state.thirukkuralData;
      const ch = td?.chapters?.[chNum - 1];
      if (!td || !ch) {
        bodyEl.innerHTML = '<div class="vp-reader-loading">Thirukkural dataset could not be loaded. Check connection and try again.</div>';
        return;
      }
      state.kuralLangMode = activeMode;
      kickerEl.textContent = 'Thirukkural · Chapter ' + ch.n + ' / 133 · ' + ch.sectionEn;
      titleEl.textContent = ch.ta + ' · ' + ch.en;
      subEl.textContent = ch.sectionTa + ' · ' + ch.groupEn + ' · Kurals ' + ch.start + '–' + ch.end;

      const secGroups = (td.sections || []).map((sec) => {
        const opts = td.chapters
          .filter((c) => c.section === sec.n)
          .map((c) => '<option value="' + c.n + '"' + (c.n === chNum ? ' selected' : '') + '>' + c.n + '. ' + esc(c.ta) + ' — ' + esc(c.en) + '</option>')
          .join('');
        return '<optgroup label="' + esc(sec.n + '. ' + sec.ta + ' · ' + sec.en) + '">' + opts + '</optgroup>';
      }).join('');

      ctrlEl.innerHTML =
        '<div class="vp-reader-pills">' +
          Object.entries(KURAL_LANG_LABELS).map(([k, lbl]) =>
            '<button type="button" class="vp-pill' + (activeMode === k ? ' is-active' : '') + '" data-reader-mode="' + k + '">' + lbl + '</button>'
          ).join('') +
        '</div>' +
        '<div class="vp-reader-tts-bar">' +
          (ch.audioUrl
            ? '<button type="button" class="vp-play-all-btn" id="vpKuralHumanPlayBtn">Play Tamil Audio' + (ch.audioDuration ? ' (' + fmtTime(ch.audioDuration) + ')' : '') + '</button>' +
              '<button type="button" class="vp-action-btn vp-save-btn' + (isSavedOffline(ch.audioUrl, 'scr-kural-' + ch.n) ? ' is-saved' : '') + '" id="vpKuralSaveBtn" data-offline-id="scr-kural-' + ch.n + '" data-offline-url="' + esc(ch.audioUrl) + '">' + (isSavedOffline(ch.audioUrl, 'scr-kural-' + ch.n) ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>' : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>') + '</button>'
            : '') +
          '<button type="button" class="vp-action-btn" id="vpKuralTtsBtn">Device Read-Aloud</button>' +
          '<span class="vp-reader-label">TTS Speed:</span>' +
          KURAL_RATES.map((r) =>
            '<button type="button" class="vp-pill vp-pill--sm' + (Number(state.kuralTtsRate) === r ? ' is-active' : '') + '" data-kural-rate="' + r + '">' + r + '×</button>'
          ).join('') +
          '<button type="button" class="vp-action-btn" id="vpKuralStopBtn">Stop</button>' +
          '<select id="vpKuralChapterSelect" class="vp-reader-select" aria-label="Jump to Thirukkural chapter">' + secGroups + '</select>' +
        '</div>' +
        '<div id="vpKuralTtsStatus" class="vp-kural-tts-status" role="status" aria-live="polite">Tap Listen / Play Tamil Audio for the full human Tamil recording (LibriVox), or Device Read-Aloud for EN/TA text-to-speech.</div>';

      wireReaderControls(ctrlEl);
      ctrlEl.querySelector('#vpKuralHumanPlayBtn')?.addEventListener('click', () => playScriptureItem('thirukkural', chNum));
      ctrlEl.querySelector('#vpKuralSaveBtn')?.addEventListener('click', () => {
        const it = state.allItems.find((x) => x.id === 'scr-kural-' + chNum);
        if (it) toggleSaveOffline(it);
      });
      ctrlEl.querySelector('#vpKuralTtsBtn')?.addEventListener('click', () => toggleKuralTts(chNum, activeMode));
      ctrlEl.querySelectorAll('[data-kural-rate]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.kuralTtsRate = Number(btn.dataset.kuralRate) || 0.95;
          ctrlEl.querySelectorAll('[data-kural-rate]').forEach((b) => b.classList.toggle('is-active', b === btn));
        });
      });
      ctrlEl.querySelector('#vpKuralStopBtn')?.addEventListener('click', () => {
        stopKuralTts(false);
        setKuralTtsStatus('Stopped.');
      });
      ctrlEl.querySelector('#vpKuralChapterSelect')?.addEventListener('change', (ev) => {
        openScriptureReader('thirukkural', Number(ev.target.value) || 1, activeMode);
      });

      const list = (td.kurals || []).slice(ch.start - 1, ch.end);
      bodyEl.innerHTML =
        '<div class="vp-verses">' +
          list.map((k, idx) => (
            '<article class="vp-verse" data-kural-idx="' + idx + '" data-kural-num="' + k.n + '">' +
              '<div class="vp-verse-head">' +
                '<div class="vp-verse-num">Kural ' + k.n + ' · குறள் ' + k.n + '</div>' +
                '<button type="button" class="vp-action-btn vp-kural-play-one" data-kural-play-idx="' + idx + '" aria-label="Listen from Kural ' + k.n + '">Listen</button>' +
              '</div>' +
              ((activeMode === 'both' || activeMode === 'ta')
                ? '<p class="vp-verse-ta vp-kural-ta" lang="ta">' + esc(k.l1) + '\n' + esc(k.l2) + '</p>' +
                  '<p class="vp-verse-tr">' + esc(k.tr1) + ' / ' + esc(k.tr2) + '</p>' : '') +
              ((activeMode === 'both' || activeMode === 'en')
                ? '<p class="vp-verse-en">' + esc(k.en) + '</p>' +
                  (k.cp ? '<p class="vp-verse-cp">&ldquo;' + esc(k.cp) + '&rdquo;</p>' : '') +
                  ((k.exp && k.exp.toLowerCase() !== (k.en || '').toLowerCase()) ? '<p class="vp-verse-exp">' + esc(k.exp) + '</p>' : '') : '') +
            '</article>'
          )).join('') +
        '</div>' +
        '<div class="vp-reader-foot">Human Tamil audio: LibriVox (tiruvalluva_1807_librivox, Public Domain Mark 1.0 · Internet Archive). Text: tk120404/thirukkural (modern Tamil commentaries mv/sp/mk omitted). Verify English translation attributions before commercial release.</div>';

      bodyEl.querySelectorAll('[data-kural-play-idx]').forEach((btn) => {
        btn.addEventListener('click', () => { toggleKuralTts(chNum, activeMode, Number(btn.dataset.kuralPlayIdx) || 0); });
      });
      box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      return;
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
    else if (tradition === 'thirukkural') state.kuralLangMode = lang;
    rebuildLibraryIndex();
    renderCurrentView();
  }

  /* =========================
     DATA LOADERS & UNIFIED AUDIO INDEX
     ========================= */
  async function loadCatalog() {
    const res = await fetch(CATALOG_URL);
    if (!res.ok) throw new Error('Failed to load catalog: ' + res.status);
    state.catalog = await res.json();
    window.HC_CATALOG = state.catalog;
    return state.catalog;
  }

  const catalogLoadPromises = {};

  function dedupeLoad(key, loaderFn) {
    if (!catalogLoadPromises[key]) {
      catalogLoadPromises[key] = Promise.resolve()
        .then(loaderFn)
        .finally(() => { delete catalogLoadPromises[key]; });
    }
    return catalogLoadPromises[key];
  }

  function scheduleIdleTask(fn, timeoutMs) {
    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(fn, { timeout: timeoutMs || 800 });
    } else {
      setTimeout(fn, Math.min(timeoutMs || 200, 200));
    }
  }

  async function ensureKitchenRadioLoaded() {
    if (state.kitchenRadio) return state.kitchenRadio;
    return dedupeLoad('kitchenRadio', async () => {
      try {
        const res = await fetch(KITCHEN_RADIO_LOCAL_URL);
        if (res.ok) state.kitchenRadio = await res.json();
      } catch (_) {}
      if (!state.kitchenRadio) {
        try {
          const res = await fetch(KITCHEN_RADIO_REMOTE_URL);
          if (res.ok) state.kitchenRadio = await res.json();
        } catch (_) {}
      }
      return state.kitchenRadio;
    });
  }

  async function ensureR2MusicLoaded() {
    if (state.r2Music && state.kitchenRadio) return state.r2Music;
    return dedupeLoad('r2Music', async () => {
      const jobs = [];
      if (!state.r2Music) {
        jobs.push((async () => {
          try {
            const res = await fetch(R2_MUSIC_URL);
            if (res.ok) state.r2Music = await res.json();
          } catch (_) {}
          if (!state.r2Music && state.catalog?.r2MusicManifestRemote) {
            try {
              const res = await fetch(state.catalog.r2MusicManifestRemote);
              if (res.ok) state.r2Music = await res.json();
            } catch (_) {}
          }
        })());
      }
      if (!state.kitchenRadio) {
        jobs.push(ensureKitchenRadioLoaded());
      }
      if (jobs.length) await Promise.all(jobs);
      return state.r2Music;
    });
  }

  async function ensureThirukkuralLoaded() {
    if (state.thirukkuralData) return state.thirukkuralData;
    return dedupeLoad('thirukkural', async () => {
      try {
        const res = await fetch(THIRUKKURAL_URL);
        if (res.ok) state.thirukkuralData = await res.json();
      } catch (_) {}
      return state.thirukkuralData;
    });
  }

  async function ensureBuddhaLoaded() {
    if (state.buddhaData) return state.buddhaData;
    return dedupeLoad('buddha', async () => {
      try {
        const res = await fetch(BUDDHA_URL);
        if (res.ok) state.buddhaData = await res.json();
      } catch (_) {}
      return state.buddhaData;
    });
  }

  async function ensurePodcastsLoaded() {
    if (state.podcastsData) return state.podcastsData;
    return dedupeLoad('podcasts', async () => {
      try {
        const res = await fetch(PODCASTS_URL);
        if (res.ok) state.podcastsData = await res.json();
      } catch (_) {}
      return state.podcastsData;
    });
  }

  async function ensureScripturesLoaded() {
    if (state.scripturesData && state.thirukkuralData && state.buddhaData) return state.scripturesData;
    return dedupeLoad('scriptures', async () => {
      const jobs = [];
      if (!state.scripturesData) {
        jobs.push(fetch(SCRIPTURES_URL).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j) state.scripturesData = j; }).catch(() => {}));
      }
      if (!state.thirukkuralData) jobs.push(ensureThirukkuralLoaded());
      if (!state.buddhaData) jobs.push(ensureBuddhaLoaded());
      if (jobs.length) await Promise.all(jobs);
      return state.scripturesData;
    });
  }

  async function ensureShadowsLoaded() {
    const ab = state.catalog?.audiobooks?.find((a) => a.id === 'ab-shadows-of-truth');
    if (!ab) return;
    if (state.shadowsEn && state.shadowsTa) return;
    return dedupeLoad('shadows', async () => {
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
    });
  }

  function rebuildLibraryIndex() {
    const cat = state.catalog;
    if (!cat) return [];
    const items = [];

    // 1. Breathwork & Meditations (includes Clean Vocal Breathing Sessions 1–10 + Breathe With Sandy R2 + Morning Adhkar)
    for (const m of (cat.meditations || [])) {
      const sub = cleanMetaSubtitle(m.meta, m.durationLabel);
      items.push({
        id: m.id,
        section: 'breathwork',
        kind: 'audio',
        subGroup: m.sessionNumber ? 'sessions' : 'guided',
        sessionNumber: m.sessionNumber || null,
        unadornedVocal: Boolean(m.unadornedVocal),
        artist: m.artist || '',
        tag: m.tag || '',
        title: m.title,
        subtitle: sub || (m.source === 'r2' ? 'Guided breathwork · R2' : 'Clean vocal breathwork'),
        categoryLabel: m.sessionNumber ? ('Session ' + m.sessionNumber) : (m.tag || 'Breathwork'),
        icon: 'breath',
        duration: m.duration || 0,
        durationLabel: m.durationLabel || fmtTime(m.duration),
        url: m.url,
        coverUrl: m.coverUrl || '',
        searchText: [m.title, m.meta, m.artist || '', m.tag || '', m.sessionLabel || '', m.lang, 'breathwork meditation breathing session', m.source].join(' ').toLowerCase()
      });
    }

    // 1b. HeartClear Sound Lab & 12 Nature Soundscapes (kept strictly in HeartClear, never in Music/VaultPlay)
    for (const t of (cat.music || [])) {
      const grpLabel = SOUNDLAB_GROUP_LABELS[t.group] || 'Sound Lab';
      const sub = cleanMetaSubtitle(t.subtitle, t.durationLabel);
      items.push({
        id: t.id,
        section: 'breathwork',
        kind: 'audio',
        subGroup: 'soundlab',
        soundLabGroup: t.group || 'ambient',
        source: t.source || 'local',
        title: t.title,
        artist: grpLabel,
        subtitle: sub || (grpLabel + ' · HeartClear Sound Lab'),
        categoryLabel: 'Sound Lab · ' + grpLabel,
        icon: 'breath',
        duration: t.duration || 0,
        durationLabel: t.durationLabel || fmtTime(t.duration),
        url: t.url,
        coverUrl: t.coverUrl || '',
        searchText: [t.title, t.subtitle, t.group, grpLabel, t.source, 'heartclear sound lab meditation nature ambient flute 432hz'].join(' ').toLowerCase()
      });
    }

    // 2. Cloudflare R2 640-Song VaultPlay Music Library (Exact release year, clean artist names, zero fake moods)
    state.externalReferenceTracks = [];
    if (state.r2Music && Array.isArray(state.r2Music.tracks)) {
      state.r2Music.tracks.forEach((rt, idx) => {
        const playableUrl = String(rt.url || rt.audioUrl || '').trim();
        const isRefOnly = Boolean(rt.referenceOnly) || !/^https?:\/\//i.test(playableUrl);
        const tasteTag = String(rt.tasteTag || '').trim();
        if (isRefOnly) {
          state.externalReferenceTracks.push({
            id: rt.id,
            title: rt.title,
            artist: cleanArtistName(rt.artist || ''),
            album: rt.album || '',
            tasteTag,
            referenceOnly: true
          });
          return;
        }
        const plList = Array.isArray(rt.playlists) ? rt.playlists : [];
        const lang = rt.language || '';
        const composer = rt.composer || '';
        const year = (typeof rt.year === 'number' && rt.year >= 1940 && rt.year <= 2030) ? rt.year : null;
        const era = rt.era || '';
        const mood = (rt.mood && rt.mood !== 'Soulful') ? rt.mood : '';
        const cleanArt = cleanArtistName(rt.artist || '');
        const rowBadge = [composer, year ? String(year) : ''].filter(Boolean).join(' · ') || lang || '';
        items.push({
          id: rt.id,
          section: 'music',
          kind: 'audio',
          subGroup: 'r2-song',
          source: 'r2',
          language: lang,
          composer: composer,
          year: year,
          era: era,
          ageGroup: rt.ageGroup || '',
          mood: mood,
          tasteTag: tasteTag,
          latestOrder: idx,
          playlists: plList,
          title: rt.title,
          artist: cleanArt,
          album: rt.album || '',
          subtitle: [cleanArt, rt.album || ''].filter(Boolean).join(' · '),
          categoryLabel: rowBadge,
          icon: 'music',
          duration: rt.duration || 0,
          durationLabel: rt.durationLabel || fmtTime(rt.duration || 0),
          url: playableUrl,
          coverUrl: rt.coverUrl || '',
          searchText: [rt.title, cleanArt, rt.album, lang, composer, year ? String(year) : '', era, mood, tasteTag, plList.join(' '), 'r2 music vaultplay song'].join(' ').toLowerCase()
        });
      });
    }
    for (const ref of (state.r2Music?.referenceOnlyTracks || [])) {
      state.externalReferenceTracks.push(ref);
    }

    // 2b. Kitchen Radio (50 curated R2 tracks, deduplicated by id, streamed directly from R2)
    if (state.kitchenRadio && Array.isArray(state.kitchenRadio.tracks)) {
      const seenMusicIds = new Set(items.filter((x) => x.section === 'music').map((x) => x.id));
      const krPlaylistFull = String(state.kitchenRadio.playlist || 'Kitchen Radio · Warm Soul & Classics').trim();
      const krOffset = state.r2Music?.tracks?.length || 0;
      state.kitchenRadio.tracks.forEach((kt, idx) => {
        const id = String(kt.id || kt.trackId || '').trim();
        const audioUrl = String(kt.audioUrl || kt.url || '').trim();
        if (!id || seenMusicIds.has(id) || !/^https:\/\//i.test(audioUrl)) return;
        seenMusicIds.add(id);
        const cleanArt = cleanArtistName(kt.artist || '');
        const album = String(kt.album || 'HeartClear Kitchen Radio').trim();
        const lang = String(kt.language || 'English').trim();
        const dur = Math.round(Number(kt.duration) || 0);
        const durLabel = String(kt.durationLabel || fmtTime(dur));
        const plList = Array.from(new Set([
          KITCHEN_RADIO_PLAYLIST,
          ...(Array.isArray(kt.playlists) ? kt.playlists : [krPlaylistFull])
        ].filter(Boolean)));
        items.push({
          id,
          section: 'music',
          kind: 'audio',
          subGroup: 'kitchen-radio',
          source: 'r2',
          language: lang,
          composer: '',
          year: null,
          era: '',
          ageGroup: '',
          mood: '',
          tasteTag: 'Kitchen Radio',
          latestOrder: krOffset + idx,
          playlists: plList,
          title: String(kt.title || 'Untitled'),
          artist: cleanArt,
          album,
          subtitle: [cleanArt, album].filter(Boolean).join(' · '),
          categoryLabel: 'Kitchen Radio',
          icon: 'music',
          duration: dur,
          durationLabel: durLabel,
          url: audioUrl,
          audioUrl,
          coverUrl: String(kt.coverUrl || '').trim(),
          searchText: [kt.title, cleanArt, album, lang, 'kitchen radio warm soul classics', plList.join(' '), 'r2 music vaultplay song'].join(' ').toLowerCase()
        });
      });
    }

    // 2c. User Imported Local Songs ("Add My Own Songs" in IndexedDB)
    for (const us of (state.userSongs || [])) {
      items.push({
        id: us.id,
        section: 'music',
        kind: 'audio',
        subGroup: 'user-songs',
        source: 'user-local',
        isUserLocal: true,
        localBlobUrl: us.audioBlobUrl,
        title: us.title,
        artist: us.artist || 'My Device',
        subtitle: 'My Device · Saved Offline in Browser',
        categoryLabel: 'My Songs',
        icon: 'music',
        duration: us.duration || 0,
        durationLabel: us.durationLabel || 'Local',
        url: us.audioBlobUrl,
        coverUrl: us.coverBlobUrl || '',
        searchText: [us.title, us.artist, 'my songs local device offline'].join(' ').toLowerCase()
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

    const td = state.thirukkuralData;
    if (td && Array.isArray(td.chapters)) {
      const kModeLabel = KURAL_LANG_LABELS[state.kuralLangMode || 'both'] || 'தமிழ் · EN';
      for (const ch of td.chapters) {
        const kText = (td.kurals || []).slice(ch.start - 1, ch.end).map((k) => k.n + ' ' + k.l1 + ' ' + k.l2 + ' ' + k.en).join(' ');
        items.push({
          id: 'scr-kural-' + ch.n, section: 'scriptures', kind: ch.audioUrl ? 'audio' : 'scripture-tts', subGroup: 'thirukkural',
          title: 'Kural Ch ' + ch.n + ' · ' + ch.ta + ' — ' + ch.en,
          subtitle: ch.sectionTa + ' · ' + ch.sectionEn + ' · ' + ch.groupEn + ' · Kurals ' + ch.start + '–' + ch.end + (ch.audioUrl ? ' · Human Tamil Audio · ' + kModeLabel : ' · ' + kModeLabel + ' Read & Listen'),
          categoryLabel: 'Thirukkural', icon: 'scripture', duration: Number(ch.audioDuration) || 0, durationLabel: ch.audioDuration ? fmtTime(ch.audioDuration) : (ch.start + '–' + ch.end), url: ch.audioUrl || '',
          scriptureRef: { tradition: 'thirukkural', num: ch.n },
          searchText: ['thirukkural', 'tirukkural', 'kural', 'திருக்குறள்', 'குறள்', 'chapter ' + ch.n, ch.ta, ch.en, ch.tr, ch.sectionTa, ch.sectionEn, ch.groupTa, ch.groupEn, ch.start + '-' + ch.end, kText].join(' ').toLowerCase()
        });
      }
    }

    const bd = state.buddhaData;
    if (bd && Array.isArray(bd.chapters)) {
      for (const ch of bd.chapters) {
        const durSec = Number(ch.duration) || 0;
        items.push({
          id: 'scr-buddha-' + ch.chapter, section: 'scriptures', kind: 'audio', subGroup: 'buddha',
          title: 'Dhammapada · ' + ch.title,
          subtitle: 'Buddha (Pāli Canon) · F. Max Müller · LibriVox English Audio',
          categoryLabel: 'Dhammapada', icon: 'scripture', duration: durSec, durationLabel: durSec ? fmtTime(durSec) : '', url: ch.audioUrl || '',
          searchText: ['buddha', 'dhammapada', 'pali', 'canon', 'chapter ' + ch.chapter, ch.title, 'muller', 'librivox'].join(' ').toLowerCase()
        });
      }
    }

    // 4. Readable Books & Letters (5 obsidian+green standalone readers)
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

    // 5. Audiobooks — Human (All 28 Chapters mapped to verified audio parts)
    const humanAb = (cat.audiobooks || []).find((a) => a.id === 'ab-human');
    if (humanAb && Array.isArray(humanAb.chapters) && humanAb.chapters.length) {
      for (const ch of humanAb.chapters) {
        const chPrefix = ch.chapter === 0 ? 'Ch 0' : ('Ch ' + ch.chapter);
        items.push({
          id: 'ab-human-ch-' + ch.chapter,
          section: 'audiobooks',
          kind: 'audio',
          subGroup: 'human',
          title: 'Human · ' + chPrefix + ' — ' + ch.title,
          subtitle: humanAb.author + ' · ' + ch.partLabel,
          categoryLabel: 'Human · 28 Ch',
          icon: 'headphones',
          duration: ch.duration || 0,
          durationLabel: ch.durationLabel || fmtTime(ch.duration),
          url: ch.src,
          readUrl: humanAb.readerEn || '',
          readLabel: 'Read',
          searchText: ['human when you are alone', 'chapter ' + ch.chapter, chPrefix, ch.title, ch.partLabel, humanAb.author, '28 chapter audiobook'].join(' ').toLowerCase()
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

    if (state.podcastsData && Array.isArray(state.podcastsData.episodes)) {
      for (const ep of state.podcastsData.episodes) {
        if (!ep || !ep.audioUrl) continue;
        const dur = Math.round(Number(ep.durationSec) || 0);
        const lang = ep.language === 'ta' ? 'ta' : 'en';
        items.push({
          id: ep.id,
          section: 'podcasts',
          kind: 'audio',
          subGroup: 'podcast',
          language: lang,
          podcastShowId: ep.showId || '',
          podcastShow: ep.show || 'Podcast',
          pubDate: ep.pubDate || '',
          description: ep.description || '',
          title: ep.title,
          artist: ep.show || '',
          subtitle: [ep.show, ep.pubDate, ep.description].filter(Boolean).join(' · '),
          categoryLabel: lang === 'ta' ? 'Podcast · தமிழ்' : 'Podcast · EN',
          icon: 'headphones',
          coverUrl: ep.artwork || '',
          duration: dur,
          durationLabel: ep.durationLabel || fmtTime(dur),
          url: ep.audioUrl,
          searchText: [ep.title, ep.show, ep.publisher, ep.description, lang === 'ta' ? 'tamil தமிழ்' : 'english', 'podcast'].filter(Boolean).join(' ').toLowerCase()
        });
      }
    }

    for (let i = 0; i < items.length; i++) {
      const st = items[i]._searchText || items[i].searchText || '';
      items[i]._searchText = st;
      items[i].searchText = st;
    }
    state.allItems = items;
    return items;
  }

  function computeSectionCounts() {
    const cat = state.catalog;
    if (!cat) return {};
    const breathCount = (cat.meditations || []).length + (cat.music || []).length;
    const r2MusicCount = state.r2Music?.tracks?.length || cat.counts?.r2Music || 0;
    const krCount = state.kitchenRadio?.tracks?.length || 0;
    const musicCount = r2MusicCount + krCount + (state.userSongs?.length || 0);
    const readCount = (cat.books || []).length;
    const scriptureCount = (state.scripturesData
      ? (state.scripturesData.quran?.surahs?.length || 0) +
        (state.scripturesData.bible?.chapters?.length || 0) +
        (state.scripturesData.gita?.chapters?.length || 0)
      : (cat.scriptures || []).reduce((sum, s) => sum + (s.chaptersCount || 0), 0)) +
      (state.thirukkuralData?.chapters?.length || 0) +
      (state.buddhaData?.chapters?.length || 0);
    const humanChCount = (cat.audiobooks || []).find((a) => a.id === 'ab-human')?.chapters?.length || 28;
    const shadowsAb = (cat.audiobooks || []).find((a) => a.id === 'ab-shadows-of-truth');
    const shadowsEnCount = state.shadowsEn?.chapters?.length || shadowsAb?.chaptersCountEn || 0;
    const shadowsTaCount = state.shadowsTa?.chapters?.length || shadowsAb?.chaptersCountTa || 0;
    const audiobookCount = humanChCount + shadowsEnCount + shadowsTaCount;
    const podcastCount = state.podcastsData?.episodes?.length || 0;
    const allLibraryTotal = breathCount + musicCount + scriptureCount + audiobookCount + readCount + podcastCount;

    return {
      all: allLibraryTotal,
      breathwork: breathCount,
      music: musicCount,
      podcasts: podcastCount,
      reels: state.reelsCatalog.length || 32,
      cinema: state.cinemaItems.length || 25,
      scriptures: scriptureCount,
      audiobooks: audiobookCount,
      read: readCount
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
     12-MONTH NATURE PALETTE & LIVE LOCAL WEATHER ATMOSPHERE
     ========================= */
  const NATURE_MONTH_PALETTE = [
    { month: 0, short: 'Jan', name: 'Frost Pine', accent: '#4ECDC4', hover: '#6EE7DF', rgb: '78, 205, 196' },
    { month: 1, short: 'Feb', name: 'Dawn Mist', accent: '#7C9EF8', hover: '#9BB5FF', rgb: '124, 158, 248' },
    { month: 2, short: 'Mar', name: 'Spring Sprout', accent: '#34D399', hover: '#5EEAD4', rgb: '52, 211, 153' },
    { month: 3, short: 'Apr', name: 'Spring Rain Leaf', accent: '#1DB954', hover: '#1ED760', rgb: '29, 185, 84' },
    { month: 4, short: 'May', name: 'Sunlit Meadow', accent: '#84CC16', hover: '#A3E635', rgb: '132, 204, 22' },
    { month: 5, short: 'Jun', name: 'Summer Canopy', accent: '#10B981', hover: '#34D399', rgb: '16, 185, 129' },
    { month: 6, short: 'Jul', name: 'Warm High Sun', accent: '#F59E0B', hover: '#FBBF24', rgb: '245, 158, 11' },
    { month: 7, short: 'Aug', name: 'Harvest Earth', accent: '#E8925A', hover: '#F4A977', rgb: '232, 146, 90' },
    { month: 8, short: 'Sep', name: 'Autumn Cedar', accent: '#D97757', hover: '#E89376', rgb: '217, 119, 87' },
    { month: 9, short: 'Oct', name: 'Monsoon Sky', accent: '#38BDF8', hover: '#67E8F9', rgb: '56, 189, 248' },
    { month: 10, short: 'Nov', name: 'Dusk Mist', accent: '#A78BFA', hover: '#C4B5FD', rgb: '167, 139, 250' },
    { month: 11, short: 'Dec', name: 'Pine & Starlight', accent: '#2DD4BF', hover: '#5EEAD4', rgb: '45, 212, 191' }
  ];

  const TZ_CITY_COORDS = {
    'Asia/Colombo': { city: 'Colombo', lat: 6.9271, lon: 79.8612 },
    'Asia/Kolkata': { city: 'Chennai', lat: 13.0827, lon: 80.2707 },
    'Asia/Calcutta': { city: 'Chennai', lat: 13.0827, lon: 80.2707 },
    'Asia/Singapore': { city: 'Singapore', lat: 1.3521, lon: 103.8198 },
    'Asia/Kuala_Lumpur': { city: 'Kuala Lumpur', lat: 3.1390, lon: 101.6869 },
    'Asia/Dubai': { city: 'Dubai', lat: 25.2048, lon: 55.2708 },
    'Asia/Riyadh': { city: 'Riyadh', lat: 24.7136, lon: 46.6753 },
    'Asia/Qatar': { city: 'Doha', lat: 25.2854, lon: 51.5310 },
    'Asia/Tokyo': { city: 'Tokyo', lat: 35.6762, lon: 139.6503 },
    'Europe/London': { city: 'London', lat: 51.5072, lon: -0.1276 },
    'Europe/Paris': { city: 'Paris', lat: 48.8566, lon: 2.3522 },
    'Europe/Berlin': { city: 'Berlin', lat: 52.5200, lon: 13.4050 },
    'Europe/Zurich': { city: 'Zurich', lat: 47.3769, lon: 8.5417 },
    'Europe/Amsterdam': { city: 'Amsterdam', lat: 52.3676, lon: 4.9041 },
    'Europe/Rome': { city: 'Rome', lat: 41.9028, lon: 12.4964 },
    'Europe/Madrid': { city: 'Madrid', lat: 40.4168, lon: -3.7038 },
    'America/New_York': { city: 'New York', lat: 40.7128, lon: -74.0060 },
    'America/Toronto': { city: 'Toronto', lat: 43.6532, lon: -79.3832 },
    'America/Chicago': { city: 'Chicago', lat: 41.8781, lon: -87.6298 },
    'America/Los_Angeles': { city: 'Los Angeles', lat: 34.0522, lon: -118.2437 },
    'Australia/Sydney': { city: 'Sydney', lat: -33.8688, lon: 151.2093 },
    'Australia/Melbourne': { city: 'Melbourne', lat: -37.8136, lon: 144.9631 },
    'Pacific/Auckland': { city: 'Auckland', lat: -36.8509, lon: 174.7645 }
  };

  const WEATHER_PREFS_KEY = 'hc:atmospherePrefs:v1';
  const WEATHER_CACHE_KEY = 'hc:weatherCache:v1';

  function loadAtmospherePrefs() {
    try {
      const raw = window.localStorage.getItem(WEATHER_PREFS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.month != null) state.atmosphereMonthOverride = String(parsed.month);
        if (parsed.weather) state.atmosphereWeatherOverride = String(parsed.weather);
      }
    } catch (_) {}
  }

  function saveAtmospherePrefs() {
    try {
      window.localStorage.setItem(WEATHER_PREFS_KEY, JSON.stringify({
        month: state.atmosphereMonthOverride,
        weather: state.atmosphereWeatherOverride
      }));
    } catch (_) {}
  }

  function mapWmoToAtmosphere(code, isDay) {
    const c = Number(code);
    if ((c >= 51 && c <= 67) || (c >= 80 && c <= 82) || (c >= 95 && c <= 99)) {
      return { mood: 'rain', desc: c >= 95 ? 'Thunderstorm' : (c >= 61 ? 'Rain' : 'Light Rain') };
    }
    if (c >= 71 && c <= 77) {
      return { mood: 'mist', desc: 'Snowfall' };
    }
    if (c === 45 || c === 48 || c === 3) {
      return { mood: 'mist', desc: c === 3 ? 'Overcast' : 'Misty' };
    }
    if (isDay === 0) {
      return { mood: 'night', desc: c <= 1 ? 'Clear Night' : 'Cloudy Night' };
    }
    return { mood: 'sun', desc: c <= 1 ? 'Clear Sun' : 'Partly Sunny' };
  }

  function resolveUserCityCoords() {
    const tz = getLocalTimezone();
    if (TZ_CITY_COORDS[tz]) return TZ_CITY_COORDS[tz];
    const cityGuess = tz.includes('/') ? tz.split('/').pop().replace(/_/g, ' ') : 'Colombo';
    return { city: cityGuess, lat: 6.9271, lon: 79.8612 };
  }

  function applyNatureAtmosphere() {
    const monthIdx = state.atmosphereMonthOverride !== 'auto'
      ? Math.max(0, Math.min(11, Number(state.atmosphereMonthOverride)))
      : new Date().getMonth();
    const base = NATURE_MONTH_PALETTE[monthIdx] || NATURE_MONTH_PALETTE[3];

    let mood = state.atmosphereWeatherOverride !== 'auto'
      ? state.atmosphereWeatherOverride
      : (state.weatherInfo?.mood || (new Date().getHours() >= 19 || new Date().getHours() < 6 ? 'night' : 'sun'));

    let accent = base.accent;
    let hover = base.hover;
    let rgb = base.rgb;

    // Gentle weather tinting (Rain shifts slightly cooler monsoon teal-blue; Sun warms slightly)
    if (mood === 'rain' && state.atmosphereMonthOverride === 'auto') {
      accent = '#38BDF8';
      hover = '#67E8F9';
      rgb = '56, 189, 248';
    } else if (mood === 'sun' && state.atmosphereWeatherOverride === 'sun') {
      accent = '#F59E0B';
      hover = '#FBBF24';
      rgb = '245, 158, 11';
    }

    const rootEl = document.documentElement;
    rootEl.style.setProperty('--vp-accent', accent);
    rootEl.style.setProperty('--vp-accent-hover', hover);
    rootEl.style.setProperty('--vp-accent-soft', 'rgba(' + rgb + ', 0.14)');
    rootEl.style.setProperty('--vp-accent-rgb', rgb);
    rootEl.dataset.natureMonth = base.short;
    rootEl.dataset.weatherMood = mood;

    const sky = document.getElementById('vpSkyAmbient');
    if (sky) sky.dataset.weather = mood;
  }

  async function ensureLocalWeatherLoaded() {
    const loc = resolveUserCityCoords();
    try {
      const cachedRaw = window.localStorage.getItem(WEATHER_CACHE_KEY);
      if (cachedRaw) {
        const cached = JSON.parse(cachedRaw);
        if (cached && cached.city === loc.city && (Date.now() - cached.fetchedAt) < 30 * 60 * 1000) {
          state.weatherInfo = cached;
          applyNatureAtmosphere();
          return cached;
        }
      }
    } catch (_) {}

    try {
      const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + loc.lat + '&longitude=' + loc.lon + '&current=temperature_2m,weather_code,is_day&timezone=auto';
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 5000) : null;
      const res = await fetch(url, { signal: ctrl ? ctrl.signal : undefined });
      if (timer) clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        const cur = json?.current;
        if (cur && cur.temperature_2m != null) {
          const mapped = mapWmoToAtmosphere(cur.weather_code, cur.is_day);
          const info = {
            city: loc.city,
            tempC: Math.round(Number(cur.temperature_2m)),
            mood: mapped.mood,
            desc: mapped.desc,
            fetchedAt: Date.now()
          };
          state.weatherInfo = info;
          try { window.localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(info)); } catch (_) {}
          applyNatureAtmosphere();
          return info;
        }
      }
    } catch (_) {}
    applyNatureAtmosphere();
    return null;
  }

  function getActiveAtmosphereBadge() {
    const monthIdx = state.atmosphereMonthOverride !== 'auto'
      ? Math.max(0, Math.min(11, Number(state.atmosphereMonthOverride)))
      : new Date().getMonth();
    const base = NATURE_MONTH_PALETTE[monthIdx] || NATURE_MONTH_PALETTE[3];
    const w = state.weatherInfo;
    const moodOverride = state.atmosphereWeatherOverride !== 'auto' ? state.atmosphereWeatherOverride : '';
    if (moodOverride) {
      const moodNames = { sun: 'Sunlit Sky', rain: 'Monsoon Rain', mist: 'Quiet Mist', night: 'Starlit Sky' };
      return base.short + ' · ' + base.name + ' · ' + (moodNames[moodOverride] || moodOverride);
    }
    if (w) {
      return w.city + ' · ' + w.tempC + '°C · ' + w.desc + ' · ' + base.short + ' ' + base.name;
    }
    return getLocalTimezone() + ' · ' + base.short + ' ' + base.name;
  }

  /* =========================
     AFFINITY-AWARE CONSCIOUS INSIGHT ENGINE & NOTIFICATIONS
     ========================= */
  const SEEN_INSIGHTS_KEY = 'hc:seenInsights:v1';

  const CONSCIOUS_INSIGHTS = {
    sufi: {
      label: 'Sufi · Ibn Arabi & Rumi',
      matchHint: 'Matched to your Quran & Islamic reflections',
      items: [
        { id: 'sufi-01', quote: 'He who knows himself knows his Lord — guilt dissolves the moment you stop mistaking the passing shadow for the mirror of the heart.', author: 'Ibn Arabi', tamil: 'உன்னை அறிந்தால் உண்மையை அறிவாய் — குற்ற உணர்வு நிழல் மட்டுமே; உள்ளம் எப்போதும் தூய்மையான கண்ணாடி.' },
        { id: 'sufi-02', quote: 'Out beyond ideas of wrongdoing and rightdoing, there is a field. Pause in one quiet breath and meet yourself there.', author: 'Rumi', tamil: 'சரி-தவறு என்ற எண்ணங்களுக்கு அப்பால் அமைதியான வெளி உள்ளது; ஒரு மூச்சில் அங்கே நில்.' },
        { id: 'sufi-03', quote: 'Do not carry yesterday’s regret as today’s identity. Let remembrance soften the heart into clarity.', author: 'Imam Ali · Letter 31', tamil: 'நேற்றைய வருத்தத்தை இன்றைய அடையாளமாக சுமக்காதே; நினைவு கூர்தல் உள்ளத்தை தெளிவாக்கும்.' },
        { id: 'sufi-04', quote: 'Knowledge without stillness makes noise; stillness without pride turns every breath into prayer.', author: 'Al-Ghazali', tamil: 'அமைதியில்லாத அறிவு சத்தம் மட்டுமே; அகந்தையில்லாத அமைதி ஒவ்வொரு மூச்சையும் பிரார்த்தனையாக்கும்.' },
        { id: 'sufi-05', quote: 'The wound is the place where the Light enters you. Do not hide from your sorrow; let it widen your awareness.', author: 'Rumi', tamil: 'காயம் ஏற்பட்ட இடத்தின் வழியாகவே ஒளி உள்ளே நுழைகிறது; துயரத்தை விழிப்புணர்வால் அரவணை.' },
        { id: 'sufi-06', quote: 'My heart has become capable of every form: a pasture for gazelles, a monastery, a temple, the Kaaba of the pilgrim — I follow the religion of Love.', author: 'Ibn Arabi', tamil: 'என் உள்ளம் அனைத்து வடிவங்களையும் ஏற்கும் அன்பின் கோவிலாக மாறிவிட்டது.' },
        { id: 'sufi-07', quote: 'If I worship You from fear of hell, burn me; if from hope of paradise, exclude me; but if for Your own sake alone, do not withhold Your beauty.', author: 'Rabia al-Adawiyya', tamil: 'பயத்தினாலோ பலனுக்காகவோ அல்ல; தூய அன்பிற்காக மட்டுமே இறைவனை நினை.' },
        { id: 'sufi-08', quote: 'Even after all this time, the sun never says to the earth, “You owe me.” Look what happens with a love like that — it lights the whole sky.', author: 'Hafiz', tamil: 'சூரியன் ஒருபோதும் பூமியிடம் கடன் கேட்பதில்லை; எதிர்பார்ப்பில்லாத அன்பு வானம் முழுவதையும் ஒளிரச் செய்யும்.' },
        { id: 'sufi-09', quote: 'Thirty birds flew across seven valleys to find their King, only to discover in the mirror that they themselves were what they sought.', author: 'Farid ud-Din Attar', tamil: 'வெளியே தேடிய உண்மை இறுதியில் நம் உள்ளுக்குள்ளேயே இருப்பதை அமைதி உணர்த்தும்.' },
        { id: 'sufi-10', quote: 'Detachment is not that you own nothing; detachment is that nothing owns you.', author: 'Imam Ali', tamil: 'பற்றின்மை என்பது எதுவும் இல்லாமல் இருப்பதல்ல; எதுவும் உன்னை அடிமைப்படுத்தாமல் இருப்பதே.' }
      ]
    },
    contemplative: {
      label: 'Contemplative · Eckhart & Weil',
      matchHint: 'Matched to your Bible & stillness path',
      items: [
        { id: 'cont-01', quote: 'Nothing in all creation is so like God as stillness. Put down the weight of guilt and listen to the silence beneath your thoughts.', author: 'Meister Eckhart', tamil: 'படைப்பில் இறைவனுக்கு மிக நெருக்கமானது அமைதி; குற்ற உணர்வின் பாரத்தை இறக்கி நிசப்தத்தை கேள்.' },
        { id: 'cont-02', quote: 'Attention is the rarest and purest form of generosity — begin by offering quiet attention to this very breath.', author: 'Simone Weil', tamil: 'முழுமையான கவனமே மிகத் தூய கருணை — இந்த ஒரு மூச்சில் இருந்து தொடங்கு.' },
        { id: 'cont-03', quote: 'Peace is not the absence of storms, but the quiet awareness that sees them pass without breaking.', author: 'Thomas Merton', tamil: 'புயல் இல்லாதது அமைதியல்ல; அது கடந்து செல்வதை அசையாமல் காணும் விழிப்புணர்வே அமைதி.' },
        { id: 'cont-04', quote: 'If the only prayer you ever say in your entire life is “thank you,” it will be enough.', author: 'Meister Eckhart', tamil: 'வாழ்நாள் முழுவதும் நீ சொல்லும் ஒரே பிரார்த்தனை “நன்றி” என்றாலும் அது போதுமானது.' },
        { id: 'cont-05', quote: 'In the dark night of confusion, the soul is not lost — it is simply being emptied of false certainty.', author: 'St. John of the Cross', tamil: 'குழப்பத்தின் இருளில் ஆன்மா தொலைந்து போகவில்லை; அது பொய்யான பிடிப்புகளில் இருந்து விடுதலை பெறுகிறது.' },
        { id: 'cont-06', quote: 'All shall be well, and all shall be well, and all manner of thing shall be well.', author: 'Julian of Norwich', tamil: 'எல்லாம் நலமாகும்; ஆழமான நம்பிக்கையில் உள்ளம் அமைதி கொள்ளும்.' },
        { id: 'cont-07', quote: 'We do not need grand acts to meet the sacred; washing a cup in quiet presence is already complete.', author: 'Brother Lawrence', tamil: 'பெரிய செயல்கள் தேவையில்லை; ஒரு கோப்பையை அமைதியான கவனத்துடன் கழுவுவதே முழுமை.' },
        { id: 'cont-08', quote: 'Start by doing what is necessary; then do what is possible; and suddenly you are doing the impossible.', author: 'St. Francis of Assisi', tamil: 'முதலில் அவசியமானதைச் செய்; பிறகு சாத்தியமானதைச் செய்; அமைதியாக அசாத்தியமும் கைகூடும்.' },
        { id: 'cont-09', quote: 'Grace enters the cracks where pride has finally grown tired of defending itself.', author: 'Simone Weil', tamil: 'அகந்தை தன்னை நியாயப்படுத்தி சோர்வடையும் விரிசல்களில்தான் அருள் நுழைகிறது.' },
        { id: 'cont-10', quote: 'Do not look for peace in another place or another year; be still and know that it is already here.', author: 'Psalm 46 · Contemplation', tamil: 'வேறொரு இடத்திலோ காலத்திலோ அமைதியைத் தேடாதே; அமைதியாய் இரு, அது இங்கேயே உள்ளது.' }
      ]
    },
    dharmic: {
      label: 'Witness · Ramana & Gita',
      matchHint: 'Matched to your Breathwork & Gita path',
      items: [
        { id: 'dhar-01', quote: 'The mind is only a bundle of thoughts. Ask quietly: to whom does this guilt appear? Rest in the silent witness.', author: 'Ramana Maharshi', tamil: 'மனம் என்பது எண்ணங்களின் தொகுப்பு மட்டுமே; இந்த குற்ற உணர்வு யாருக்கு தோன்றுகிறது என அமைதியாக கவனி.' },
        { id: 'dhar-02', quote: 'You have the right to calm action, never to the anxiety of its fruit. Return to steady breath and clear awareness.', author: 'Bhagavad Gita · Ch. 2', tamil: 'அமைதியான செயலில் மட்டுமே உனக்கு உரிமை உண்டு; பலனின் பதற்றத்தை விட்டு தெளிவான மூச்சிற்கு திரும்பு.' },
        { id: 'dhar-03', quote: 'Wisdom tells me I am nothing. Love tells me I am everything. Between the two my life flows.', author: 'Nisargadatta Maharaj', tamil: 'ஞானம் என்னை ஒன்றுமில்லை என்கிறது; அன்பு என்னை எல்லாமே என்கிறது — இரண்டிற்கும் இடையில் வாழ்வு பாய்கிறது.' },
        { id: 'dhar-04', quote: 'Love and the Supreme are not two different things; the ignorant say love and God are separate, none know that love itself is God.', author: 'Thirumoolar · Thirumanthiram', tamil: 'அன்பும் சிவமும் இரண்டென்பர் அறிவிலார்; அன்பே சிவமாவது ஆரும் அறிகிலார்.' },
        { id: 'dhar-05', quote: 'Silence is the true teaching; everything spoken is only a finger pointing back to the quiet sky within.', author: 'Ramana Maharshi', tamil: 'மௌனமே உண்மையான உபதேசம்; வார்த்தைகள் அனைத்தும் உள்ளிருக்கும் அமைதியைச் சுட்டிக்காட்டும் விரல் மட்டுமே.' },
        { id: 'dhar-06', quote: 'You will not be punished for your anger; you will be punished by your anger. Release it with one slow exhale.', author: 'Buddha', tamil: 'உன் கோபத்திற்காக நீ தண்டிக்கப்பட மாட்டாய்; உன் கோபத்தினாலேயே தண்டிக்கப்படுவாய் — மெதுவான மூச்சில் அதை விடு.' },
        { id: 'dhar-07', quote: 'Nature does not hurry, yet everything is accomplished. Let your breath return to nature’s rhythm.', author: 'Lao Tzu', tamil: 'இயற்கை ஒருபோதும் அவசரப்படுவதில்லை, ஆனாலும் எல்லாம் நிறைவேறுகிறது; மூச்சின் இயல்பான தாளத்திற்குத் திரும்பு.' },
        { id: 'dhar-08', quote: 'Guard your mind with clear awareness; a calm mind is the truest wealth no storm can steal.', author: 'Tirukkural Reflection', tamil: 'தெளிவான விழிப்புணர்வால் மனதைக் காத்திடு; எந்தப் புயலும் திருட முடியாத செல்வம் அமைதியான மனம்.' },
        { id: 'dhar-09', quote: 'Watch thoughts like clouds crossing an open mountain sky. You are the sky, never the passing weather.', author: 'Upanishadic Witness', tamil: 'மலை வானில் கடக்கும் மேகங்களைப் போல எண்ணங்களைக் கவனி; நீ வானம், கடந்து செல்லும் வானிலை அல்ல.' },
        { id: 'dhar-10', quote: 'When you stop trying to control the next moment, this moment reveals its quiet perfection.', author: 'Advaita Reflection', tamil: 'அடுத்த கணத்தைக் கட்டுப்படுத்தும் முயற்சியை நிறுத்தும்போது, இந்தக் கணத்தின் அமைதியான முழுமை புலப்படும்.' }
      ]
    },
    literary: {
      label: 'Mind · Dostoevsky & Kafka',
      matchHint: 'Matched to your Music, Books & Mind path',
      items: [
        { id: 'lit-01', quote: 'Man is unhappy only because he does not know he is free. Guilt is often the mind’s courtroom where no judge sits except your own fear.', author: 'Fyodor Dostoevsky', tamil: 'குற்ற உணர்வு என்பது நம் பயமே நீதிபதியாக அமர்ந்திருக்கும் மன நீதிமன்றம்; விழித்துப் பார்த்தால் நீ விடுதலையானவன்.' },
        { id: 'lit-02', quote: 'You do not need to leave your room. Remain sitting at your table and listen — the world will freely offer itself to be unmasked.', author: 'Franz Kafka', tamil: 'வெளியே தேட வேண்டாம்; அமைதியாக அமர்ந்து கவனித்தால் உண்மை தானாகவே வெளிப்படும்.' },
        { id: 'lit-03', quote: 'Guilt asks you to relive the past; awareness asks you only to see clearly now and walk lighter.', author: 'Human · Shadows of Truth', tamil: 'குற்ற உணர்வு கடந்த காலத்தை மீண்டும் வாழச் சொல்லும்; விழிப்புணர்வு இப்போது தெளிவாகப் பார்த்து இலகுவாக நடக்கச் சொல்லும்.' },
        { id: 'lit-04', quote: 'You have power over your mind — not outside events. Realize this, and you will find quiet strength.', author: 'Marcus Aurelius', tamil: 'வெளி நிகழ்வுகளின் மீது அல்ல, உன் மனதின் மீதுதான் உனக்கு அதிகாரம் உள்ளது; இதை உணர்ந்தால் அமைதியான வலிமை பிறக்கும்.' },
        { id: 'lit-05', quote: 'We suffer more often in imagination than in reality. Come back to what is actually here right now.', author: 'Seneca', tamil: 'உண்மையை விட கற்பனையில்தான் நாம் அதிகம் துன்பப்படுகிறோம்; இப்போது இங்கே இருப்பதற்குத் திரும்பு.' },
        { id: 'lit-06', quote: 'Between stimulus and response there is a space. In that space lies our power to choose our freedom.', author: 'Viktor Frankl', tamil: 'தூண்டுதலுக்கும் எதிர்வினைக்கும் இடையில் ஒரு அமைதியான இடைவெளி உள்ளது; அந்த இடைவெளியில்தான் நம் சுதந்திரம் உள்ளது.' },
        { id: 'lit-07', quote: 'Your pain is the breaking of the shell that encloses your understanding.', author: 'Khalil Gibran', tamil: 'உன் வலி என்பது உன் புரிதலை மூடியிருக்கும் ஓட்டை உடைக்கும் தருணம்.' },
        { id: 'lit-08', quote: 'Above all, do not lie to yourself. When you face yourself with gentle honesty, every shadow loses its power.', author: 'Fyodor Dostoevsky', tamil: 'எல்லாவற்றிற்கும் மேலாக உனக்கு நீயே பொய் சொல்லாதே; மென்மையான நேர்மையில் எல்லா நிழல்களும் வலுவிழக்கும்.' },
        { id: 'lit-09', quote: 'A cage went in search of a bird — notice which worries are only habits looking for your attention.', author: 'Franz Kafka', tamil: 'கவலைகள் வெறும் பழக்கங்கள் மட்டுமே; அவற்றுக்கு கவனத்தைக் கொடுக்காமல் அமைதியாக கடந்து செல்.' },
        { id: 'lit-10', quote: 'When you are alone and stop performing for invisible eyes, peace arrives without needing permission.', author: 'Human · When You Are Alone', tamil: 'தனிமையில் நடிப்பை நிறுத்தும்போது, எந்த அனுமதியும் இன்றி அமைதி தானாகவே வந்து சேரும்.' }
      ]
    }
  };

  function readSeenInsights() {
    try {
      const raw = window.localStorage.getItem(SEEN_INSIGHTS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveSeenInsights(map) {
    try {
      window.localStorage.setItem(SEEN_INSIGHTS_KEY, JSON.stringify(map));
    } catch (_) {}
  }

  function pickFreshInsightForPath(pathKey, forceNew) {
    const group = CONSCIOUS_INSIGHTS[pathKey] || CONSCIOUS_INSIGHTS.literary;
    const items = group.items;
    if (!forceNew && state.activeInsightPath === pathKey && state.activeInsightId) {
      const existing = items.find((x) => x.id === state.activeInsightId);
      if (existing) {
        const seenMap = readSeenInsights();
        const seenList = Array.isArray(seenMap[pathKey]) ? seenMap[pathKey] : [];
        return { pathKey, group, item: existing, seenCount: Math.min(items.length, Math.max(1, seenList.length)), totalCount: items.length };
      }
    }

    const seenMap = readSeenInsights();
    let seenList = Array.isArray(seenMap[pathKey]) ? seenMap[pathKey].filter((id) => items.some((x) => x.id === id)) : [];
    let unseen = items.filter((x) => !seenList.includes(x.id));

    if (!unseen.length) {
      // Completed full cycle of all 10 quotes: reset list while avoiding immediate back-to-back repeat
      const lastId = state.activeInsightId;
      seenList = [];
      unseen = items.filter((x) => x.id !== lastId);
      if (!unseen.length) unseen = items;
    }

    const chosen = unseen[Math.floor(Math.random() * unseen.length)] || items[0];
    seenList.push(chosen.id);
    seenMap[pathKey] = seenList;
    saveSeenInsights(seenMap);

    state.activeInsightId = chosen.id;
    state.activeInsightPath = pathKey;
    return { pathKey, group, item: chosen, seenCount: seenList.length, totalCount: items.length };
  }

  function refreshInsightForActivity() {
    state.insightPathOverride = '';
    const nextPath = detectUserAffinityPath();
    pickFreshInsightForPath(nextPath, true);
  }

  function detectUserAffinityPath() {
    if (state.insightPathOverride && CONSCIOUS_INSIGHTS[state.insightPathOverride]) {
      return state.insightPathOverride;
    }
    const history = readHistory();
    const scores = { sufi: 0, contemplative: 0, dharmic: 0, literary: 0 };
    history.slice(0, 15).forEach((h, idx) => {
      const weight = Math.max(1, 5 - Math.floor(idx / 3));
      const text = (String(h.id || '') + ' ' + String(h.title || '') + ' ' + String(h.badge || '') + ' ' + String(h.section || '')).toLowerCase();
      if (/quran|surah|ali-letter|islam|sufi/.test(text)) scores.sufi += weight * 2;
      else if (/bible|genesis|psalm|gospel/.test(text)) scores.contemplative += weight * 2;
      else if (/gita|breath|session|om |meditat/.test(text)) scores.dharmic += weight;
      else scores.literary += weight;
    });
    const best = Object.entries(scores).sort((a, b) => b[1] - a[1])[0];
    return (best && best[1] > 0) ? best[0] : 'literary';
  }

  function getTimeOfDayGreeting() {
    const hr = new Date().getHours();
    if (hr < 12) return 'Morning Conscious Insight';
    if (hr < 17) return 'Midday Clarity';
    return 'Evening Conscious Reflection';
  }

  function getCurrentInsightBundle() {
    const pathKey = detectUserAffinityPath();
    return pickFreshInsightForPath(pathKey, false);
  }

  function getLocalTimezone() {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time';
    } catch (_) {
      return 'Local Time';
    }
  }

  async function triggerConsciousNotification() {
    const { group, item } = getCurrentInsightBundle();
    const history = readHistory();
    const resumeHint = history.length ? ('Continue: ' + history[0].title) : 'Tap to return to HeartClear';
    const title = 'HeartClear · ' + item.author;
    const body = '“' + item.quote + '”\n' + resumeHint;

    if (typeof Notification === 'undefined') {
      state.notifyStatusMsg = 'Notifications are not supported in this browser (on iPhone, tap Share → Add to Home Screen first).';
      renderCurrentView();
      return;
    }

    try {
      let perm = Notification.permission;
      if (perm === 'default') {
        perm = await Notification.requestPermission();
      }
      if (perm !== 'granted') {
        state.notifyStatusMsg = 'Notification permission was not granted. Enable notifications in browser settings to test lock-screen alerts.';
        renderCurrentView();
        return;
      }

      let shown = false;
      if ('serviceWorker' in navigator) {
        try {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg && typeof reg.showNotification === 'function') {
            await reg.showNotification(title, {
              body,
              icon: './icon-192.png?v=400',
              badge: './icon-192.png?v=400',
              tag: 'heartclear-conscious-insight',
              data: { url: './index.html#home' }
            });
            shown = true;
          }
        } catch (_) {}
      }
      if (!shown) {
        new Notification(title, { body, icon: './icon-192.png?v=400' });
      }
      state.notifyStatusMsg = 'Sent conscious notification (' + group.label + ') for ' + getLocalTimezone() + '!';
    } catch (_) {
      state.notifyStatusMsg = 'Could not display system notification in this browser tab.';
    }
    renderCurrentView();
  }

  function renderConsciousInsightHtml() {
    const { pathKey, group, item, seenCount, totalCount } = getCurrentInsightBundle();
    const history = readHistory();
    const continueLabel = history.length ? ('Continue: ' + history[0].title) : 'Start 5-Min Breath';
    const pathPills = Object.entries(CONSCIOUS_INSIGHTS).map(([key, cfg]) => (
      '<button type="button" class="vp-insight-pill' + (key === pathKey ? ' is-active' : '') + '" data-insight-path="' + key + '">' +
        esc(cfg.label) +
      '</button>'
    )).join('');

    return (
      '<section class="vp-home-section" id="vpInsightSection" aria-label="Affinity-Aware Conscious Insight">' +
        '<article class="vp-insight-card" data-insight-id="' + esc(item.id) + '">' +
          '<div class="vp-insight-head">' +
            '<span class="vp-insight-kicker">' + esc(getTimeOfDayGreeting()) + ' &middot; ' + esc(group.matchHint) + '</span>' +
            '<span class="vp-insight-tz vp-weather-pill" id="vpWeatherBadge">' + esc(getActiveAtmosphereBadge()) + '</span>' +
          '</div>' +
          '<blockquote class="vp-insight-quote">&ldquo;' + esc(item.quote) + '&rdquo;</blockquote>' +
          '<p class="vp-insight-tamil">' + esc(item.tamil) + '</p>' +
          '<div class="vp-insight-author">&mdash; ' + esc(item.author) + ' <span class="vp-insight-progress">&middot; Fresh ' + seenCount + '/' + totalCount + '</span></div>' +
          '<div class="vp-insight-actions">' +
            '<button type="button" class="vp-routine-start vp-insight-continue-btn" id="vpInsightContinueBtn">' + ICONS.play + '<span>' + esc(continueLabel) + '</span></button>' +
            '<button type="button" class="vp-action-btn" id="vpInsightNextBtn">Next Insight</button>' +
          '</div>' +
          '<div class="vp-insight-paths" aria-label="Preview insight paths">' + pathPills + '</div>' +
        '</article>' +
      '</section>'
    );
  }

  async function ensureDailyNewsLoaded() {
    if (state.dailyNews) return state.dailyNews;
    return dedupeLoad('dailyNews', async () => {
      try {
        const res = await fetch(NEWS_URL, { cache: 'no-cache' });
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.items) && data.items.length) {
            state.dailyNews = data;
            return data;
          }
        }
      } catch (_) {}
      return null;
    });
  }

  function fmtRelativeTime(isoStr) {
    if (!isoStr) return '';
    const t = Date.parse(isoStr);
    if (!Number.isFinite(t)) return '';
    const diffMin = Math.max(1, Math.round((Date.now() - t) / 60000));
    if (diffMin < 60) return diffMin + 'm ago';
    const diffHr = Math.round(diffMin / 60);
    if (diffHr < 24) return diffHr + 'h ago';
    return Math.round(diffHr / 24) + 'd ago';
  }

  function getTamilSolarMonth(dateObj) {
    const m = dateObj.getMonth() + 1;
    const d = dateObj.getDate();
    if ((m === 12 && d >= 16) || (m === 1 && d <= 13)) return 'Margazhi · மார்கழி';
    if ((m === 1 && d >= 14) || (m === 2 && d <= 12)) return 'Thai · தை';
    if ((m === 2 && d >= 13) || (m === 3 && d <= 13)) return 'Maasi · மாசி';
    if ((m === 3 && d >= 14) || (m === 4 && d <= 13)) return 'Panguni · பங்குனி';
    if ((m === 4 && d >= 14) || (m === 5 && d <= 14)) return 'Chithirai · சித்திரை';
    if ((m === 5 && d >= 15) || (m === 6 && d <= 14)) return 'Vaikasi · வைகாசி';
    if ((m === 6 && d >= 15) || (m === 7 && d <= 15)) return 'Aani · ஆனி';
    if ((m === 7 && d >= 16) || (m === 8 && d <= 16)) return 'Aadi · ஆடி';
    if ((m === 8 && d >= 17) || (m === 9 && d <= 16)) return 'Avani · ஆவணி';
    if ((m === 9 && d >= 17) || (m === 10 && d <= 16)) return 'Purattasi · புரட்டாசி';
    if ((m === 10 && d >= 17) || (m === 11 && d <= 15)) return 'Aippasi · ஐப்பசி';
    return 'Karthigai · கார்த்திகை';
  }

  function getDefaultRoutineIndex(routines) {
    const hr = new Date().getHours();
    if (hr >= 5 && hr < 12) return 0;
    if (hr >= 12 && hr < 17) return Math.min(1, routines.length - 1);
    return Math.min(2, routines.length - 1);
  }

  function getCurrentSkyMood(nowDate) {
    const now = nowDate || new Date();
    const hr = now.getHours();
    if (state.atmosphereWeatherOverride && state.atmosphereWeatherOverride !== 'auto') {
      return state.atmosphereWeatherOverride;
    }
    if (state.weatherInfo && state.weatherInfo.mood) {
      if ((hr >= 19 || hr < 6) && state.weatherInfo.mood === 'sun') return 'night';
      return state.weatherInfo.mood;
    }
    return (hr >= 19 || hr < 6) ? 'night' : 'sun';
  }

  function renderHomeGreetingHtml() {
    const now = new Date();
    const hr = now.getHours();
    const greet = hr >= 5 && hr < 12 ? 'Good morning' : (hr >= 12 && hr < 17 ? 'Good afternoon' : 'Good evening');
    const tamilMonth = getTamilSolarMonth(now);
    const mood = getCurrentSkyMood(now);
    let wLabel;
    if (state.atmosphereWeatherOverride && state.atmosphereWeatherOverride !== 'auto') {
      wLabel = { sun: 'Sunlit Sky', rain: 'Monsoon Rain', mist: 'Soft Mist', night: 'Starlit Sky' }[mood] || 'Starlit Sky';
    } else if (state.weatherInfo && state.weatherInfo.desc) {
      wLabel = (mood === 'night' && /sun|clear/i.test(state.weatherInfo.desc))
        ? 'Starlit Sky'
        : state.weatherInfo.desc;
    } else {
      wLabel = mood === 'rain' ? 'Monsoon Rain' : mood === 'mist' ? 'Soft Mist' : mood === 'night' ? 'Starlit Sky' : 'Sunlit Sky';
    }
    return (
      '<div class="vp-calm-greeting" aria-label="Time of day, Tamil month and weather">' +
        '<span>' + esc(greet) + '</span>' +
        '<span class="vp-greet-dot" aria-hidden="true">&middot;</span>' +
        '<span class="vp-greet-accent">' + esc(tamilMonth) + '</span>' +
        '<span class="vp-greet-dot" aria-hidden="true">&middot;</span>' +
        '<span>' + esc(wLabel) + '</span>' +
      '</div>'
    );
  }

  function renderDailyNewsSectionHtml() {
    const news = state.dailyNews;
    if (!news) return '';
    const tabs = Array.isArray(news.tabs) && news.tabs.length
      ? news.tabs
      : (Array.isArray(news.items) && news.items.length
        ? [{ id: 'sl-ta', label: 'Sri Lanka தமிழ்', videos: news.items, headlines: [] }]
        : []);
    if (!tabs.length) return '';

    const activeTab = tabs.find((t) => t.id === state.newsTab) || tabs[0];
    const videos = activeTab.videos || [];
    const headlines = activeTab.headlines || [];
    const mode = state.newsMode === 'read' ? 'read' : 'watch';
    const curVid = videos.length ? videos[state.newsVideoIdx % videos.length] : null;

    const tabBtnsHtml = tabs.map((t) =>
      '<button type="button" class="vp-pill vp-pill--sm' + (t.id === activeTab.id ? ' is-active' : '') + '" data-news-tab="' + esc(t.id) + '">' + esc(t.label) + '</button>'
    ).join('');

    const modeBtnsHtml =
      '<div class="vp-news-mode-toggle" role="group" aria-label="Watch or Read news">' +
        '<button type="button" class="vp-pill vp-pill--sm' + (mode === 'watch' ? ' is-active' : '') + '" data-news-mode="watch">Watch / Live</button>' +
        '<button type="button" class="vp-pill vp-pill--sm' + (mode === 'read' ? ' is-active' : '') + '" data-news-mode="read">Read</button>' +
      '</div>';

    let bodyHtml = '';
    if (mode === 'watch' && curVid) {
      const mqFallback = curVid.videoId ? ('https://i.ytimg.com/vi/' + encodeURIComponent(curVid.videoId) + '/mqdefault.jpg') : '';
      const thumbHtml = curVid.thumbnail
        ? '<img data-hc-thumb="1" data-hc-kind="meditation" class="vp-news-thumb" src="' + esc(curVid.thumbnail) + '" alt="" loading="lazy" decoding="async" onerror="if(!this.dataset.fb){this.dataset.fb=1;this.src=\'' + esc(mqFallback) + '\';}else{this.style.display=\'none\';}" />'
        : '<div class="vp-news-live-poster"><span>24/7 LIVE</span><strong>' + esc(curVid.channelName || activeTab.label) + '</strong></div>';

      const facadeOrPlayer = state.newsPlayerOpen
        ? '<div class="vp-news-player-wrap">' +
            '<div class="vp-news-player-head">' +
              '<span>' + esc(curVid.channelName || curVid.title) + '</span>' +
              '<div class="vp-news-player-actions">' +
                (videos.length > 1 ? '<button type="button" class="vp-action-btn" id="vpNewsSwitchBtn">Switch Channel</button>' : '') +
                '<button type="button" class="vp-action-btn" id="vpNewsCloseBtn">Close</button>' +
              '</div>' +
            '</div>' +
            '<div class="vp-news-iframe-box">' +
              '<iframe src="' + esc(curVid.embedUrl) + '" title="' + esc(curVid.title) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>' +
            '</div>' +
          '</div>'
        : '<div class="vp-news-row">' +
            thumbHtml +
            '<div class="vp-news-copy">' +
              '<span class="vp-news-badge">' + esc(curVid.label || 'Broadcast') + ' &middot; ' + esc(curVid.channelName || activeTab.label) + '</span>' +
              '<h3 class="vp-news-title">' + esc(curVid.title) + '</h3>' +
              '<div class="vp-news-controls">' +
                '<button type="button" class="vp-routine-start" id="vpNewsPlayFacadeBtn">' +
                  ICONS.play + '<span>' + (curVid.mode === 'live' ? 'Watch Live' : 'Watch Bulletin') + '</span>' +
                '</button>' +
                (videos.length > 1 ? '<button type="button" class="vp-action-btn" id="vpNewsSwitchBtn">Switch Channel (' + ((state.newsVideoIdx % videos.length) + 1) + '/' + videos.length + ')</button>' : '') +
              '</div>' +
            '</div>' +
          '</div>';
      bodyHtml = facadeOrPlayer;
    } else {
      bodyHtml = headlines.length
        ? '<div class="vp-news-headlines">' + headlines.slice(0, 6).map((h) =>
            '<a class="vp-headline-card" href="' + esc(h.url) + '" target="_blank" rel="noopener">' +
              '<div class="vp-headline-meta">' +
                '<span>' + esc(h.source || activeTab.label) + '</span>' +
                (h.publishedAt ? '<span>' + esc(fmtRelativeTime(h.publishedAt)) + '</span>' : '') +
              '</div>' +
              '<strong class="vp-headline-title">' + esc(h.title) + '</strong>' +
              (h.summary ? '<p class="vp-headline-sum">' + esc(h.summary) + '</p>' : '') +
            '</a>'
          ).join('') + '</div>'
        : '<p class="vp-sotd-sub">No headlines available right now.</p>';
    }

    return (
      '<section class="vp-home-section" id="vpDailyNewsSection" aria-label="News Hub">' +
        '<div class="vp-home-sec-head">' +
          '<h2 class="vp-home-heading">News</h2>' +
          modeBtnsHtml +
        '</div>' +
        '<article class="vp-news-card">' +
          '<div class="vp-filters" role="tablist" aria-label="News region tabs">' + tabBtnsHtml + '</div>' +
          bodyHtml +
        '</article>' +
      '</section>'
    );
  }

  /* =========================
     WEATHER-SYNCED LIVING QUEUE, FLIGHT PACK, MEMORY PINS, LYRICS, BREATH PACER & FLOW STATE
     ========================= */
  function loadMemoryPins() {
    try {
      const raw = JSON.parse(localStorage.getItem(MEMORY_PINS_KEY) || '{}');
      return raw && typeof raw === 'object' ? raw : {};
    } catch (_) { return {}; }
  }
  function saveMemoryPins() {
    try { localStorage.setItem(MEMORY_PINS_KEY, JSON.stringify(state.memoryPins || {})); } catch (_) {}
  }

  function loadLyricsCache() {
    try {
      const raw = JSON.parse(localStorage.getItem(LYRICS_CACHE_KEY) || '{}');
      return raw && typeof raw === 'object' ? raw : {};
    } catch (_) { return {}; }
  }
  function saveLyricsCache() {
    try { localStorage.setItem(LYRICS_CACHE_KEY, JSON.stringify(state.lyricsCache || {})); } catch (_) {}
  }

  const BUILTIN_LYRICS = [
    {
      match: /munbe vaa|முன்பே வா/i,
      ta: 'முன்பே வா என் அன்பே வா\nஊனே வா உயிரே வா\nநான் நானா கேட்டேன் என்னை நானே\nநான் நீயா நெஞ்சம் சொன்னதே',
      en: 'Come before me, my love; come into my breath and life.\nI asked myself if I am still me — my heart answered that I have become you.'
    },
    {
      match: /pachai nirame|பச்சை நிறமே/i,
      ta: 'பச்சை நிறமே பச்சை நிறமே\nஇச்சை மூட்டும் பச்சை நிறமே\nபுல்லின் சிரிப்பும் பச்சை நிறமே\nஎனக்கு சம்மதம் தரும் நிறமே',
      en: 'Oh colour of emerald green, the quiet smile of grass and leaves —\nthe colour of nature that grants consent to joy and stillness.'
    },
    {
      match: /kun faya|குன் பயா/i,
      ta: 'குன் பயா குன் (ஆகுக எனில் ஆகும்)\nஉலகம் எங்கும் ஒளி நிறைந்த இறைவா\nஎன் உள்ளத்தின் இருளை நீக்கி\nஅமைதியின் பாதையில் வழிநடத்துவாய்',
      en: '“Be, and it is.” When the heart feels empty or lost in the world,\nreturn to the Source where light removes every shadow.'
    },
    {
      match: /uyire|உயிரே|poongatrile/i,
      ta: 'உயிரே உயிரே வந்து என்னோடு கலந்துவிடு\nபூங்காற்றிலே உன் சுவாசத்தை\nதனியாகத் தேடிப் பார்த்தேன்',
      en: 'O life of my life, come merge with my being;\nI searched for the trace of your breath inside the gentle breeze.'
    }
  ];

  function getLyricsForTrack(track) {
    if (!track) return { ta: '', en: '', cached: false };
    const stored = state.lyricsCache[track.id];
    if (stored && (stored.ta || stored.en)) return { ta: stored.ta || '', en: stored.en || '', cached: true };
    const titleStr = String(track.title || '');
    const preset = BUILTIN_LYRICS.find((b) => b.match.test(titleStr));
    if (preset) {
      state.lyricsCache[track.id] = { ta: preset.ta, en: preset.en, savedAt: Date.now() };
      saveLyricsCache();
      cacheLyricsInStorage(track.id, state.lyricsCache[track.id]);
      return { ta: preset.ta, en: preset.en, cached: true };
    }
    return { ta: '', en: '', cached: false };
  }

  function cacheLyricsInStorage(trackId, payload) {
    if (!('caches' in window)) return;
    try {
      const req = new Request('./offline-lyrics/' + encodeURIComponent(trackId) + '.json');
      const res = new Response(JSON.stringify(payload), { headers: { 'Content-Type': 'application/json' } });
      caches.open(MEDIA_CACHE_NAME).then((c) => c.put(req, res)).catch(() => {});
    } catch (_) {}
  }

  let activeLyricsTrack = null;
  function openLyricsDrawer(trackOpt) {
    const tr = trackOpt || state.currentTrack;
    const modal = document.getElementById('vpLyricsDrawer');
    if (!modal) return;
    activeLyricsTrack = tr;
    const titleEl = document.getElementById('vpLyricsTitle');
    const subEl = document.getElementById('vpLyricsSub');
    const bodyEl = document.getElementById('vpLyricsView');
    const taIn = document.getElementById('vpLyricsTaInput');
    const enIn = document.getElementById('vpLyricsEnInput');
    const statusEl = document.getElementById('vpLyricsStatus');

    if (!tr) {
      if (titleEl) titleEl.textContent = 'No track playing';
      if (subEl) subEl.textContent = 'Play any song to read or save offline lyrics & meaning.';
      if (bodyEl) bodyEl.innerHTML = '<p class="vp-lyrics-empty">Start playing a song first, then tap Lyrics to read or save Tamil lyrics &amp; English meaning offline.</p>';
      if (taIn) taIn.value = '';
      if (enIn) enIn.value = '';
    } else {
      const data = getLyricsForTrack(tr);
      if (titleEl) titleEl.textContent = tr.title || 'Current Track';
      if (subEl) subEl.textContent = (tr.artist || tr.badge || 'VaultPlay') + (data.cached ? ' · Cached Offline ✓' : ' · Paste & save for offline reading');
      if (taIn) taIn.value = data.ta;
      if (enIn) enIn.value = data.en;
      if (bodyEl) {
        if (data.ta || data.en) {
          bodyEl.innerHTML =
            (data.ta ? '<div class="vp-lyrics-block"><span class="vp-kicker">Tamil / Original</span><pre class="vp-lyrics-pre">' + esc(data.ta) + '</pre></div>' : '') +
            (data.en ? '<div class="vp-lyrics-block"><span class="vp-kicker">English Meaning</span><pre class="vp-lyrics-pre vp-lyrics-pre--en">' + esc(data.en) + '</pre></div>' : '');
        } else {
          bodyEl.innerHTML = '<p class="vp-lyrics-empty">No offline lyrics cached yet for this track. Paste Tamil lyrics &amp; English meaning below to save them locally for airplane-mode reading.</p>';
        }
      }
    }
    if (statusEl) statusEl.textContent = '';
    modal.hidden = false;
  }

  function saveLyricsFromDrawer() {
    if (!activeLyricsTrack) return;
    const ta = (document.getElementById('vpLyricsTaInput')?.value || '').trim();
    const en = (document.getElementById('vpLyricsEnInput')?.value || '').trim();
    const payload = { ta, en, savedAt: Date.now() };
    state.lyricsCache[activeLyricsTrack.id] = payload;
    saveLyricsCache();
    cacheLyricsInStorage(activeLyricsTrack.id, payload);
    openLyricsDrawer(activeLyricsTrack);
    const statusEl = document.getElementById('vpLyricsStatus');
    if (statusEl) statusEl.textContent = 'Saved offline on this device ✓';
  }

  let activePinTrack = null;
  function openPinModal(item) {
    if (!item) return;
    activePinTrack = item;
    const modal = document.getElementById('vpPinModal');
    const titleEl = document.getElementById('vpPinTrackTitle');
    const inputEl = document.getElementById('vpPinInput');
    if (!modal || !inputEl) return;
    if (titleEl) titleEl.textContent = item.title || 'Song Memory Pin';
    inputEl.value = state.memoryPins[item.id] || '';
    modal.hidden = false;
    setTimeout(() => inputEl.focus(), 30);
  }

  function savePinFromModal() {
    if (!activePinTrack) return;
    const val = (document.getElementById('vpPinInput')?.value || '').trim();
    if (val) state.memoryPins[activePinTrack.id] = val;
    else delete state.memoryPins[activePinTrack.id];
    saveMemoryPins();
    const modal = document.getElementById('vpPinModal');
    if (modal) modal.hidden = true;
    renderCurrentView();
  }

  function deletePinFromModal() {
    if (!activePinTrack) return;
    delete state.memoryPins[activePinTrack.id];
    saveMemoryPins();
    const modal = document.getElementById('vpPinModal');
    if (modal) modal.hidden = true;
    renderCurrentView();
  }

  function buildLivingQueueProfile() {
    const songs = state.allItems.filter((it) => it.section === 'music' && it.subGroup === 'r2-song' && it.url);
    if (!songs.length) return null;
    const weather = getCurrentSkyMood(new Date());
    const hour = new Date().getHours();
    const isRainOrLate = weather === 'rain' || hour >= 22 || hour < 5;
    const isMorning = !isRainOrLate && hour >= 5 && hour < 12;
    const isEvening = !isRainOrLate && (weather === 'mist' || hour >= 18);

    let title, subtitle, badge, pool;
    if (isRainOrLate) {
      title = 'Rainy Night Ilaiyaraaja & Rahman';
      subtitle = (weather === 'rain' ? 'Live rain outside' : 'Late night stillness') + ' · Soulful melodies, nostalgia & soft acoustics';
      badge = weather === 'rain' ? 'Rain Synced' : 'Late Night';
      pool = songs.filter((s) => s.composer === 'Ilaiyaraaja' || s.composer === 'A.R. Rahman' || s.mood === 'Melody' || s.mood === 'Soulful' || s.mood === 'Nostalgic');
    } else if (isMorning) {
      title = 'Sunny Morning Uplifting Classics';
      subtitle = 'Fresh morning light · Energizing classics & bright melodies';
      badge = 'Morning Sun';
      pool = songs.filter((s) => s.mood === 'Uplifting' || s.mood === 'Melody' || s.composer === 'A.R. Rahman' || s.era === '2000s' || s.era === '80s–90s');
    } else if (isEvening) {
      title = 'Golden Dusk & Peaceful Resonance';
      subtitle = 'Winding down · Calm acoustics, devotional & ambient scores';
      badge = weather === 'mist' ? 'Misty Dusk' : 'Evening Calm';
      pool = songs.filter((s) => s.mood === 'Peaceful' || s.mood === 'Devotional' || s.mood === 'Soulful');
    } else {
      title = 'Daylight Flow & Timeless Melodies';
      subtitle = 'Synced to your local sky · Balanced rhythm for the afternoon';
      badge = 'Live Sky';
      pool = songs.filter((s) => s.mood === 'Soulful' || s.mood === 'Melody' || s.mood === 'Uplifting');
    }

    const finalList = (pool.length >= 8 ? pool : songs).slice(0, 30);
    return { title, subtitle, badge, tracks: finalList };
  }

  function renderLivingQueueAndFlightPackHtml() {
    const lq = buildLivingQueueProfile();
    const fpReady = state.flightPackReady;
    const fpStatus = state.flightPackStatus;

    const lqHtml = lq
      ? '<article class="vp-sanctuary-card vp-living-card">' +
          '<div class="vp-sanctuary-card-head">' +
            '<span class="vp-kicker">Weather-Synced Living Queue</span>' +
            '<span class="vp-weather-pill">' + esc(lq.badge) + '</span>' +
          '</div>' +
          '<h3 class="vp-sotd-title">' + esc(lq.title) + '</h3>' +
          '<p class="vp-sotd-sub">' + esc(lq.subtitle) + ' · ' + lq.tracks.length + ' tracks</p>' +
          '<div class="vp-sanctuary-card-actions">' +
            '<button type="button" id="vpPlayLivingQueueBtn" class="vp-play-all-btn">' + ICONS.play + '<span>Play Living Queue</span></button>' +
          '</div>' +
        '</article>'
      : '';

    const fpHtml =
      '<article class="vp-sanctuary-card vp-flight-card">' +
        '<div class="vp-sanctuary-card-head">' +
          '<span class="vp-kicker">Offline Commute / Flight Pack</span>' +
          (fpReady ? '<span class="vp-offline-pill">Ready Offline ✓</span>' : '') +
        '</div>' +
        '<h3 class="vp-sotd-title">1-Tap Airplane Mode Bundle</h3>' +
        '<p class="vp-sotd-sub">' + esc(fpStatus || 'Caches next 10 songs + 2 breathwork sessions + Tamil news into offline storage.') + '</p>' +
        '<div class="vp-sanctuary-card-actions">' +
          '<button type="button" id="vpFlightPackBtn" class="vp-add-songs-btn">' + (fpReady ? 'Refresh Offline Pack' : 'Download Flight Pack') + '</button>' +
        '</div>' +
      '</article>';

    return '<section class="vp-home-section vp-sanctuary-grid" aria-label="Living Queue and Offline Flight Pack">' + lqHtml + fpHtml + '</section>';
  }

  async function runOfflineFlightPack() {
    if (!('caches' in window)) {
      state.flightPackStatus = 'Offline cache not supported in this browser.';
      renderCurrentView();
      return;
    }
    const nextMusic = (state.queue.length
      ? state.queue.filter((t) => t.section === 'music' && t.url).slice(Math.max(0, state.queueIndex), Math.max(0, state.queueIndex) + 10)
      : state.allItems.filter((it) => it.section === 'music' && it.subGroup === 'r2-song' && it.url).slice(0, 10)
    );
    const breath2 = state.allItems.filter((it) => it.section === 'breathwork' && it.kind === 'audio' && it.url).slice(0, 2);
    const urls = [
      ...nextMusic.map((x) => x.url),
      ...breath2.map((x) => x.url),
      NEWS_URL
    ].filter(Boolean);

    const total = urls.length;
    if (!total) return;
    state.flightPackReady = false;
    state.flightPackStatus = 'Caching 0 / ' + total + ' items into heartclear-media-v1…';
    renderCurrentView();

    let done = 0;
    try {
      const cache = await caches.open(MEDIA_CACHE_NAME);
      for (const u of urls) {
        try {
          const resp = await fetch(u, { mode: 'cors' });
          if (resp.ok) {
            await cache.put(u, resp.clone());
            state.offlineUrls.add(u);
          }
        } catch (_) {}
        done++;
        state.flightPackStatus = 'Caching ' + done + ' / ' + total + ' items…';
        const btn = document.getElementById('vpFlightPackBtn');
        if (btn) btn.textContent = 'Caching ' + done + '/' + total + '…';
      }
      state.flightPackReady = true;
      state.flightPackStatus = 'Ready Offline: ' + nextMusic.length + ' songs + ' + breath2.length + ' breathwork sessions + news cached.';
      try { localStorage.setItem(FLIGHT_PACK_KEY, JSON.stringify({ ready: true, at: Date.now(), count: done })); } catch (_) {}
    } catch (_) {
      state.flightPackStatus = 'Flight Pack paused — check connection and retry.';
    }
    renderCurrentView();
  }

  /* =========================
     SILENT VISUAL BREATH PACER (BREATHWORK SCREEN)
     ========================= */
  const PACER_PATTERNS = {
    '478':      { label: '4-7-8 Calm',       phases: [{ name: 'Inhale', sec: 4, scale: 1.24 }, { name: 'Hold', sec: 7, scale: 1.24 }, { name: 'Exhale', sec: 8, scale: 0.78 }] },
    'box':      { label: 'Box (4-4-4-4)',    phases: [{ name: 'Inhale', sec: 4, scale: 1.24 }, { name: 'Hold', sec: 4, scale: 1.24 }, { name: 'Exhale', sec: 4, scale: 0.78 }, { name: 'Hold', sec: 4, scale: 0.78 }] },
    'coherent': { label: '5.5s Coherent',    phases: [{ name: 'Inhale', sec: 5.5, scale: 1.24 }, { name: 'Exhale', sec: 5.5, scale: 0.78 }] }
  };
  let pacerTimerId = null;
  let pacerPhaseIdx = 0;
  let pacerPhaseStart = 0;

  function stopBreathPacer() {
    state.pacerRunning = false;
    if (pacerTimerId) {
      clearInterval(pacerTimerId);
      pacerTimerId = null;
    }
    updateBreathPacerDOM();
  }

  function startBreathPacer() {
    state.pacerRunning = true;
    pacerPhaseIdx = 0;
    pacerPhaseStart = Date.now();
    if (pacerTimerId) clearInterval(pacerTimerId);
    pacerTimerId = setInterval(tickBreathPacer, 100);
    tickBreathPacer();
  }

  function tickBreathPacer() {
    if (!state.pacerRunning) return;
    const pat = PACER_PATTERNS[state.pacerMode] || PACER_PATTERNS['478'];
    const phase = pat.phases[pacerPhaseIdx % pat.phases.length];
    const elapsed = (Date.now() - pacerPhaseStart) / 1000;
    if (elapsed >= phase.sec) {
      pacerPhaseIdx = (pacerPhaseIdx + 1) % pat.phases.length;
      pacerPhaseStart = Date.now();
    }
    updateBreathPacerDOM();
  }

  function updateBreathPacerDOM() {
    const ring = document.getElementById('vpPacerRing');
    const phaseEl = document.getElementById('vpPacerPhase');
    const countEl = document.getElementById('vpPacerCount');
    const toggleBtn = document.getElementById('vpPacerToggleBtn');
    if (!ring || !phaseEl) return;
    const pat = PACER_PATTERNS[state.pacerMode] || PACER_PATTERNS['478'];
    if (!state.pacerRunning) {
      ring.style.transform = 'scale(0.88)';
      ring.style.transitionDuration = '0.5s';
      phaseEl.textContent = 'Ready';
      if (countEl) countEl.textContent = pat.label;
      if (toggleBtn) toggleBtn.textContent = 'Start Pacer';
      return;
    }
    const phase = pat.phases[pacerPhaseIdx % pat.phases.length];
    const elapsed = (Date.now() - pacerPhaseStart) / 1000;
    const rem = Math.max(0.1, phase.sec - elapsed);
    ring.style.transitionDuration = phase.sec + 's';
    ring.style.transform = 'scale(' + phase.scale + ')';
    phaseEl.textContent = phase.name;
    if (countEl) countEl.textContent = rem.toFixed(1) + 's';
    if (toggleBtn) toggleBtn.textContent = 'Pause';
  }

  function renderBreathPacerHtml() {
    if (state.view !== 'breathwork' || state.searchQuery.trim()) return '';
    const modeBtns = Object.entries(PACER_PATTERNS).map(([k, p]) =>
      '<button type="button" class="vp-pill vp-pill--sm' + (state.pacerMode === k ? ' is-active' : '') + '" data-pacer-mode="' + k + '">' + esc(p.label) + '</button>'
    ).join('');
    return (
      '<section id="vpBreathPacer" class="vp-pacer-card" aria-label="Silent Visual Breath Pacer">' +
        '<div class="vp-pacer-visual">' +
          '<div id="vpPacerRing" class="vp-pacer-ring">' +
            '<span id="vpPacerPhase" class="vp-pacer-phase">Ready</span>' +
            '<small id="vpPacerCount" class="vp-pacer-count">' + esc((PACER_PATTERNS[state.pacerMode] || PACER_PATTERNS['478']).label) + '</small>' +
          '</div>' +
        '</div>' +
        '<div class="vp-pacer-controls">' +
          '<span class="vp-kicker">Silent Visual Breath Pacer · Zero Audio Needed</span>' +
          '<h3 class="vp-sotd-title">Follow the Living Ring</h3>' +
          '<p class="vp-sotd-sub">Colored by your live Nature Month Palette — inhale as it expands, exhale as it settles.</p>' +
          '<div class="vp-filters">' + modeBtns + '</div>' +
          '<div class="vp-sanctuary-card-actions">' +
            '<button type="button" id="vpPacerToggleBtn" class="vp-play-all-btn">' + (state.pacerRunning ? 'Pause' : 'Start Pacer') + '</button>' +
          '</div>' +
        '</div>' +
      '</section>'
    );
  }

  /* =========================
     INSTANT "FLOW STATE" MODE (25-MIN FOCUS SANCTUARY)
     ========================= */
  let flowTimerId = null;

  function updateFlowOverlayUI() {
    const overlay = document.getElementById('vpFlowOverlay');
    const timerEl = document.getElementById('vpFlowTimer');
    const metaEl = document.getElementById('vpFlowTrackMeta');
    const toggleBtn = document.getElementById('vpFlowToggleBtn');
    const fab = document.getElementById('vpFocusNowBtn');
    document.body.classList.toggle('vp-flow-mode', state.flowActive);
    if (overlay) overlay.hidden = !state.flowActive;
    if (fab) fab.hidden = state.flowActive || state.portalOpen;
    if (timerEl) timerEl.textContent = fmtTime(state.flowRemainingSec);
    if (toggleBtn) toggleBtn.textContent = state.flowRunning ? 'Pause Timer' : 'Resume Timer';
    if (metaEl) {
      metaEl.textContent = state.currentTrack
        ? ('Playing: ' + state.currentTrack.title)
        : 'Calm instrumental sanctuary active';
    }
  }

  function enterFlowState() {
    state.flowActive = true;
    state.flowRemainingSec = 1500;
    state.flowRunning = true;
    if (flowTimerId) clearInterval(flowTimerId);
    flowTimerId = setInterval(() => {
      if (!state.flowRunning) return;
      state.flowRemainingSec = Math.max(0, state.flowRemainingSec - 1);
      if (state.flowRemainingSec <= 0) {
        state.flowRunning = false;
        clearInterval(flowTimerId);
        flowTimerId = null;
        try { audioEl.pause(); } catch (_) {}
      }
      updateFlowOverlayUI();
    }, 1000);

    // Start a calm instrumental / peaceful playlist automatically if nothing is playing
    if (audioEl.paused) {
      const calmSongs = state.allItems.filter((it) =>
        it.kind === 'audio' && it.url && (it.mood === 'Peaceful' || it.composer === 'Ludovico Einaudi' || it.subGroup === 'soundlab')
      );
      if (calmSongs.length) {
        const q = getPlayableAudioQueue(calmSongs.slice(0, 25));
        if (q.length) playAudioTrack(q[0], q, { resume: false });
      }
    }
    updateFlowOverlayUI();
  }

  function exitFlowState() {
    state.flowActive = false;
    state.flowRunning = false;
    if (flowTimerId) {
      clearInterval(flowTimerId);
      flowTimerId = null;
    }
    updateFlowOverlayUI();
  }

  function resetListChunkWindow() {
    state.musicDisplayLimit = LIST_CHUNK_SIZE;
    state.renderedRowCount = 0;
  }

  let listBatchObserver = null;
  function disconnectListBatchObserver() {
    if (listBatchObserver) {
      listBatchObserver.disconnect();
      listBatchObserver = null;
    }
  }

  function renderTrackRowHtml(item, idx, progressMap) {
    const iconSvg = ICONS[item.icon] || ICONS.headphones;
    const hoverGlyph = item.kind === 'book' ? ICONS.open : ICONS.play;
    const actionsHtml = renderRowActions(item);
    const prog = progressMap[item.id];
    const resumeChip = (prog && prog.currentTime >= 5)
      ? (' <span class="vp-resume-badge">Resume ' + fmtTime(prog.currentTime) + '</span>')
      : '';
    const offlineBadge = (item.isUserLocal || state.offlineIdbMap.has(item.id))
      ? ' <span class="vp-offline-pill">Saved Offline</span>'
      : '';
    const thumbKind = hcFallbackKind(item);
    const coverHtml = item.coverUrl
      ? '<img class="vp-row-cover" data-hc-thumb="1" data-hc-kind="' + thumbKind + '" src="' + esc(item.coverUrl) + '" alt="" loading="lazy" decoding="async" />'
      : hcCoverFallbackHtml(item, 'vp-row-icon vp-row-icon--' + esc(item.icon));
    const pinNote = state.memoryPins[item.id];
    const pinHtml = pinNote
      ? '<span class="vp-pin-note" title="Private memory pin">' + esc(pinNote) + '</span>'
      : '';

    return (
      '<div class="vp-tr" role="row" tabindex="0" data-row-id="' + esc(item.id) + '" data-row-idx="' + idx + '">' +
        '<div class="vp-td vp-td--num" role="cell">' +
          '<span class="vp-num-text">' + (idx + 1) + '</span>' +
          '<span class="vp-num-hover" aria-hidden="true">' + hoverGlyph + '</span>' +
          '<span class="vp-eq" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '</div>' +
        '<div class="vp-td vp-td--title" role="cell">' +
          coverHtml +
          '<div class="vp-row-text">' +
            '<span class="vp-row-title">' + esc(item.title) + resumeChip + offlineBadge + '</span>' +
            '<span class="vp-row-sub">' + esc(item.subtitle) + '</span>' +
            pinHtml +
          '</div>' +
        '</div>' +
        '<div class="vp-td vp-td--cat" role="cell">' + esc(item.categoryLabel) + '</div>' +
        '<div class="vp-td vp-td--dur" role="cell">' + esc(item.durationLabel) + '</div>' +
        '<div class="vp-td vp-td--actions" role="cell">' + actionsHtml + '</div>' +
      '</div>'
    );
  }

  function appendNextListChunk() {
    const tbody = document.getElementById('vpTableBody');
    const items = state.visibleItems || [];
    if (!tbody || !items.length) return 0;
    const start = state.renderedRowCount || tbody.children.length;
    if (start >= items.length) {
      disconnectListBatchObserver();
      document.getElementById('vpListSentinel')?.remove();
      return 0;
    }
    const end = Math.min(start + LIST_CHUNK_SIZE, items.length);
    const progressMap = readAllProgress();
    const parts = new Array(end - start);
    for (let i = start; i < end; i++) {
      parts[i - start] = renderTrackRowHtml(items[i], i, progressMap);
    }
    const tpl = document.createElement('template');
    tpl.innerHTML = parts.join('');
    tbody.appendChild(tpl.content);
    hcBindThumbFallbacks(tbody);
    state.renderedRowCount = end;
    state.musicDisplayLimit = end;
    const table = tbody.closest('.vp-table');
    if (table) table.dataset.renderedCount = String(end);

    const remaining = items.length - end;
    const sentinel = document.getElementById('vpListSentinel');
    if (remaining <= 0) {
      disconnectListBatchObserver();
      if (sentinel) sentinel.remove();
    } else {
      const btn = document.getElementById('vpShowMoreBtn');
      if (btn) {
        btn.textContent = 'Load Next ' + Math.min(LIST_CHUNK_SIZE, remaining) + ' (' + remaining + ' remaining)';
      }
    }
    highlightActiveRows();
    return end - start;
  }

  function attachListBatchObserver(totalCount) {
    disconnectListBatchObserver();
    const sentinel = document.getElementById('vpListSentinel');
    if (!sentinel || typeof IntersectionObserver === 'undefined') return;
    listBatchObserver = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting) && (state.renderedRowCount || 0) < totalCount) {
        appendNextListChunk();
      }
    }, { rootMargin: '280px' });
    listBatchObserver.observe(sentinel);
  }

  function cleanArtistName(str) {
    return String(str || '')
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean)
      .join(', ');
  }

  const MUSIC_COMPOSERS = ['M.S.V.', 'Ilaiyaraaja', 'A.R. Rahman', 'Yuvan', 'Harris Jayaraj', 'Anirudh', 'Santhosh Narayanan'];
  const MUSIC_ERAS = ['Classic', '80s–90s', '2000s', '2010s', '2020s'];
  const MUSIC_MOODS = ['Devotional', 'Peaceful', 'Uplifting', 'Nostalgic', 'Melody'];
  const MUSIC_AGE_GROUPS = [
    ['15-35', '15–35 Trending'],
    ['35-60', '35–60 Golden Era'],
    ['60+', '60+ Classics']
  ];
  function getTrackAgeGroup(t) {
    if (!t) return '';
    if (t.ageGroup) return t.ageGroup;
    const era = String(t.era || '');
    if (era === 'Classic') return '60+';
    if (era === '80s–90s' || era === '2000s') return '35-60';
    if (era === '2020s') return '15-35';
    const y = Number(t.year || 0);
    if (y >= 2015) return '15-35';
    if (y >= 1980 && y <= 2014) return '35-60';
    if (y > 0 && y < 1980) return '60+';
    if (era === '2010s') return '15-35';
    return '';
  }

  function hashDateKey(dateKey) {
    let h = 2166136261;
    for (let i = 0; i < dateKey.length; i++) {
      h ^= dateKey.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function getDateKey(dateObj) {
    const d = dateObj || new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  const SOTD_MILESTONES = [50, 40, 30, 25, 20, 10];

  function getSongOfTheDayBundle(dateObj) {
    const songs = state.allItems.filter((it) => it.section === 'music' && it.subGroup === 'r2-song' && it.url);
    if (!songs.length) return null;
    const d = dateObj || new Date();
    const year = d.getFullYear();
    const month = d.getMonth();
    const hr = d.getHours();
    const dateKey = getDateKey(d);
    const seed = hashDateKey(dateKey);

    // 1. Prioritize milestone anniversaries (10/20/25/30/40/50 years ago)
    const milestoneMatches = [];
    for (const yrs of SOTD_MILESTONES) {
      const targetYear = year - yrs;
      const matches = songs.filter((s) => Number(s.year) === targetYear);
      if (matches.length) {
        const curated = matches.filter((s) => s.coverUrl && s.composer);
        const list = curated.length ? curated : matches;
        for (const s of list) {
          milestoneMatches.push({
            song: s,
            reason: yrs + ' Years Ago · ' + targetYear
          });
        }
      }
    }
    if (milestoneMatches.length) {
      // Sort deterministically so pick is stable across reloads for the same YYYY-MM-DD
      milestoneMatches.sort((a, b) => String(a.song.id).localeCompare(String(b.song.id)));
      return milestoneMatches[seed % milestoneMatches.length];
    }

    // 2. Fallback: seasonal / evening pick deterministically by YYYY-MM-DD
    const isEvening = hr >= 18 || hr < 5;
    const seasonLabel = (month >= 10 || month <= 1)
      ? 'Winter Classic'
      : (month >= 2 && month <= 4)
        ? 'Spring Pick'
        : (month >= 5 && month <= 7)
          ? 'Summer Pick'
          : 'Monsoon Classic';
    const curatedPool = songs.filter((s) => s.coverUrl && (isEvening
      ? (s.mood === 'Peaceful' || s.mood === 'Nostalgic' || s.mood === 'Melody' || s.mood === 'Devotional')
      : true));
    const pool = (curatedPool.length >= 6 ? curatedPool : songs)
      .slice()
      .sort((a, b) => String(a.id).localeCompare(String(b.id)));
    return {
      song: pool[seed % pool.length],
      reason: isEvening ? 'Evening Pick' : seasonLabel
    };
  }

  function getSongOfTheDay() {
    const bundle = getSongOfTheDayBundle();
    return bundle ? bundle.song : null;
  }

  function renderSongOfTheDayHtml() {
    const bundle = getSongOfTheDayBundle();
    if (!bundle || !bundle.song) return '';
    const { song, reason } = bundle;
    const isPlaying = state.currentTrack && state.currentTrack.id === song.id && !audioEl.paused;
    const cleanArt = cleanArtistName(song.artist || '');
    const metaLine = [cleanArt, song.year ? String(song.year) : ''].filter(Boolean).join(' · ');
    const coverHtml = song.coverUrl
      ? '<img class="vp-sotd-cover" data-hc-thumb="1" data-hc-kind="music" src="' + esc(song.coverUrl) + '" alt="" loading="lazy" decoding="async" />'
      : '<span class="vp-sotd-cover vp-sotd-cover--fallback">' + ICONS.music + '</span>';

    return (
      '<section class="vp-home-section vp-sotd-section" aria-label="Song of the Day">' +
        '<article class="vp-sotd-card" data-sotd-id="' + esc(song.id) + '">' +
          coverHtml +
          '<div class="vp-sotd-body">' +
            '<div class="vp-sotd-meta-row">' +
              '<span class="vp-sotd-label">Song of the Day</span>' +
              (reason ? '<span class="vp-sotd-tag vp-sotd-reason">' + esc(reason) + '</span>' : '') +
            '</div>' +
            '<h3 class="vp-sotd-title">' + esc(song.title) + '</h3>' +
            (metaLine ? '<p class="vp-sotd-sub">' + esc(metaLine) + '</p>' : '') +
          '</div>' +
          '<div class="vp-sotd-actions">' +
            '<button type="button" class="vp-play-all-btn vp-sotd-play" data-routine-track="' + esc(song.id) + '">' +
              (isPlaying ? ICONS.pause : ICONS.play) +
              '<span>' + (isPlaying ? 'Playing' : 'Play') + '</span>' +
            '</button>' +
            '<button type="button" class="vp-action-btn" data-routine-nav="music">All Music</button>' +
          '</div>' +
        '</article>' +
      '</section>'
    );
  }

  /* =========================
     HOME SCREEN: TIME-AWARE HERO ROUTINE, SONG OF THE DAY, NEWS HUB & LISTENING HISTORY
     ========================= */
  const CALM_ROUTINE_SUBS = {
    'routine-morning': 'Clear vocal breathwork to awaken',
    'routine-daily': 'Midday nervous system reset',
    'routine-evening': 'Slow exhale and restful stillness'
  };

  function renderHomeView(stage) {
    const routines = state.catalog?.routines || [];
    const history = readHistory();
    const progressMap = readAllProgress();
    const counts = computeSectionCounts();

    const activeIdx = state.activeRoutineOverride != null && routines[state.activeRoutineOverride]
      ? state.activeRoutineOverride
      : getDefaultRoutineIndex(routines);
    const activeRoutine = routines[activeIdx] || routines[0];

    const heroRoutineHtml = activeRoutine
      ? '<article class="vp-routine-card vp-routine-card--hero" data-routine-id="' + esc(activeRoutine.id) + '">' +
          '<div class="vp-routine-hero-copy">' +
            '<span class="vp-routine-period">' + esc(activeRoutine.period) + '</span>' +
            '<h2 class="vp-routine-title">' + esc(activeRoutine.title) + '</h2>' +
            '<p class="vp-routine-sub">' + esc(CALM_ROUTINE_SUBS[activeRoutine.id] || activeRoutine.subtitle) + '</p>' +
          '</div>' +
          '<button type="button" class="vp-routine-start" data-routine-track="' + esc(activeRoutine.primaryTrackId) + '">' +
            ICONS.play + '<span>' + esc(activeRoutine.primaryLabel) + '</span>' +
          '</button>' +
        '</article>'
      : '';

    const otherPillsHtml = routines.length > 1
      ? '<div class="vp-routine-switchers" role="group" aria-label="Switch daily routine">' +
          routines.map((r, i) => {
            if (i === activeIdx) return '';
            return '<button type="button" class="vp-pill vp-pill--sm vp-routine-switcher-pill" data-switch-routine="' + i + '">' + esc(r.title) + '</button>';
          }).join('') +
        '</div>'
      : '';

    const historyItemsHtml = history.length
      ? history.slice(0, 8).map((h) => {
          const prog = progressMap[h.id];
          const cur = prog?.currentTime ?? h.currentTime ?? 0;
          const dur = prog?.duration || h.duration || 0;
          const pct = dur > 0 ? Math.min(100, Math.round((cur / dur) * 100)) : 0;
          const timeNote = cur >= 5
            ? ('Resume ' + fmtTime(cur) + (dur > 0 ? ' / ' + fmtTime(dur) : ''))
            : (dur > 0 ? fmtTime(dur) : 'Recently played');
          const iconKey = h.section === 'breathwork' ? 'breath'
            : h.section === 'music' ? 'music'
            : h.section === 'scriptures' ? 'scripture'
            : h.type === 'book' ? 'book'
            : 'headphones';

          return (
            '<div class="vp-history-item" role="button" tabindex="0" data-history-id="' + esc(h.id) + '">' +
              '<button type="button" class="star-btn" data-routine-star="' + esc(h.id) + '" title="Save to Daily Routine" aria-label="Save to Daily Routine">★</button>' +
              '<span class="vp-row-icon vp-row-icon--' + iconKey + '" aria-hidden="true">' + (ICONS[iconKey] || ICONS.headphones) + '</span>' +
              '<div class="vp-history-copy">' +
                '<strong class="vp-history-title">' + esc(h.title) + '</strong>' +
                '<span class="vp-history-meta">' + esc(h.badge || h.subtitle || 'Audio') + ' &middot; ' + esc(timeNote) + '</span>' +
                (pct > 0 ? '<div class="vp-progress-mini"><span style="width:' + pct + '%"></span></div>' : '') +
              '</div>' +
              '<span class="vp-action-btn vp-history-cta">' + (cur >= 5 ? 'Resume' : 'Play') + '</span>' +
            '</div>'
          );
        }).join('')
      : '<div class="vp-history-empty">Play any session, track, scripture, or audiobook and your resume point will appear here.</div>';

    stage.innerHTML =
      renderHomeGreetingHtml() +
      '<section class="vp-home-section vp-hero-routine-section" aria-label="Active Daily Practice">' +
        '<div class="vp-hero-split">' +
          heroRoutineHtml +
          '<div class="routine-section vp-fav-hero-card" id="vpDailyRoutine" aria-label="My Favourites">' +
            '<div class="routine-header">' +
              '<div class="routine-title-row">' +
                '<h2 class="vp-home-heading">My Favourites</h2>' +
                '<button type="button" id="play-routine-btn" class="pill-btn" hidden>▶ Play All</button>' +
              '</div>' +
              '<div class="routine-tabs" role="tablist">' +
                '<button type="button" class="routine-tab" data-slot="morning" role="tab">Morning</button>' +
                '<button type="button" class="routine-tab" data-slot="evening" role="tab">Evening</button>' +
                '<button type="button" class="routine-tab" data-slot="anytime" role="tab">Anytime</button>' +
              '</div>' +
            '</div>' +
            '<div id="routine-list" class="routine-list"></div>' +
          '</div>' +
        '</div>' +
        otherPillsHtml +
      '</section>' +
      renderSongOfTheDayHtml() +
      renderConsciousInsightHtml() +
      renderLivingQueueAndFlightPackHtml() +
      renderDailyNewsSectionHtml() +
            '<section class="vp-home-section" id="vpListeningHistory" aria-label="Listening History">' +
        '<div class="vp-home-sec-head">' +
          '<h2 class="vp-home-heading">Listening History</h2>' +
          (history.length ? '<button type="button" id="vpClearHistoryBtn" class="vp-action-btn">Clear</button>' : '') +
        '</div>' +
        '<div class="vp-history-list">' + historyItemsHtml + '</div>' +
      '</section>' +
      '<section class="vp-home-section" aria-label="Explore Audio Sanctuary">' +
        '<div class="vp-home-sec-head">' +
          '<h2 class="vp-home-heading">Explore</h2>' +
        '</div>' +
        '<div class="vp-quick-grid">' +
          '<button type="button" class="vp-quick-card" data-routine-nav="breathwork">' +
            '<span class="vp-row-icon vp-row-icon--breath">' + ICONS.breath + '</span>' +
            '<div><strong>Breathwork</strong><small>Sessions 1–10 &amp; Guided · ' + (counts.breathwork || 47) + ' tracks</small></div>' +
          '</button>' +
          '<button type="button" class="vp-quick-card" data-routine-nav="music">' +
            '<span class="vp-row-icon vp-row-icon--music">' + ICONS.music + '</span>' +
            '<div><strong>VaultPlay Music</strong><small>Tamil, Hindi, English · ' + (counts.music || 640) + ' songs</small></div>' +
          '</button>' +
          '<button type="button" class="vp-quick-card" data-routine-nav="scriptures">' +
            '<span class="vp-row-icon">' + ICONS.scripture + '</span>' +
            '<div><strong>Scriptures</strong><small>Quran (114), Bible (50), Gita (18)</small></div>' +
          '</button>' +
          '<button type="button" class="vp-quick-card" data-routine-nav="audiobooks">' +
            '<span class="vp-row-icon">' + ICONS.headphones + '</span>' +
            '<div><strong>Audiobooks</strong><small>Human (28 ch) &amp; Shadows of Truth</small></div>' +
          '</button>' +
        '</div>' +
      '</section>';

    // Wire Home events
    stage.querySelectorAll('[data-switch-routine]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeRoutineOverride = Number(btn.dataset.switchRoutine);
        renderCurrentView();
      });
    });

    stage.querySelectorAll('[data-news-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.newsTab = btn.dataset.newsTab || 'sl-ta';
        state.newsVideoIdx = 0;
        state.newsPlayerOpen = false;
        try { localStorage.setItem(NEWS_TAB_KEY, state.newsTab); } catch (_) {}
        renderCurrentView();
      });
    });

    stage.querySelectorAll('[data-news-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.newsMode = btn.dataset.newsMode === 'read' ? 'read' : 'watch';
        state.newsPlayerOpen = false;
        try { localStorage.setItem(NEWS_MODE_KEY, state.newsMode); } catch (_) {}
        renderCurrentView();
      });
    });

    stage.querySelector('#vpNewsPlayFacadeBtn')?.addEventListener('click', () => {
      pauseAllExcept(null);
      updatePlayerUI();
      state.newsPlayerOpen = true;
      renderCurrentView();
    });

    stage.querySelector('#vpNewsSwitchBtn')?.addEventListener('click', () => {
      state.newsVideoIdx = (state.newsVideoIdx || 0) + 1;
      renderCurrentView();
    });

    stage.querySelector('#vpNewsCloseBtn')?.addEventListener('click', () => {
      state.newsPlayerOpen = false;
      renderCurrentView();
    });
    function formatRoutineDuration(raw) {
      if (raw == null || raw === '') return '';
      if (typeof raw === 'string' && !/^\d+(?:\.\d+)?$/.test(raw.trim())) return raw.trim();
      const sec = Number(raw);
      if (!Number.isFinite(sec) || sec <= 0) return '';
      if (sec < 60) return Math.max(1, Math.round(sec)) + 's';
      const mins = Math.round(sec / 60);
      if (mins < 60) return mins + ' min';
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      return m > 0 ? (h + 'h ' + m + 'm') : (h + 'h');
    }

    window.getRoutineItemById = (id) => {
      const it = state.allItems.find((x) => x.id === id);
      if (!it) return null;
      return {
        id: it.id,
        title: it.title || it.name || id,
        category: it.section || it.category || 'Audio',
        duration: formatRoutineDuration(it.duration),
        type: it.section === 'music' ? 'music' : 'audio'
      };
    };
    window.playTrackById = (id) => {
      const item = state.allItems.find((it) => it.id === id);
      if (!item) return;
      const queue = getPlayableAudioQueue(state.allItems.filter((x) => x.section === item.section));
      playAudioTrack(toAudioTrack(item), queue.length ? queue : [toAudioTrack(item)]);
      renderCurrentView();
    };
    window.playQueue = (ids) => {
      const tracks = ids.map((id) => state.allItems.find((it) => it.id === id)).filter(Boolean).map(toAudioTrack);
      if (tracks.length) {
        playAudioTrack(tracks[0], tracks);
        renderCurrentView();
      }
    };
    window.renderRoutineSection?.();
    stage.querySelectorAll('[data-routine-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.allItems.find((it) => it.id === btn.dataset.routineTrack);
        if (item) {
          const queue = getPlayableAudioQueue(state.allItems.filter((x) => x.section === item.section));
          playAudioTrack(toAudioTrack(item), queue.length ? queue : [toAudioTrack(item)]);
          renderCurrentView();
        }
      });
    });

    stage.querySelector('#vpPlayLivingQueueBtn')?.addEventListener('click', () => {
      const lq = buildLivingQueueProfile();
      if (lq && lq.tracks.length) {
        const q = getPlayableAudioQueue(lq.tracks);
        if (q.length) playAudioTrack(q[0], q, { resume: false });
      }
    });

    stage.querySelector('#vpFlightPackBtn')?.addEventListener('click', () => {
      runOfflineFlightPack();
    });

    stage.querySelector('#vpInsightNextBtn')?.addEventListener('click', () => {
      pickFreshInsightForPath(detectUserAffinityPath(), true);
      state.notifyStatusMsg = '';
      renderCurrentView();
    });

    stage.querySelector('#vpInsightContinueBtn')?.addEventListener('click', () => {
      const hist = readHistory();
      if (hist.length && hist[0].url && hist[0].type === 'audio') {
        const live = state.allItems.find((it) => it.id === hist[0].id);
        if (live) activateItem(live);
        else playAudioTrack(hist[0]);
      } else {
        const firstBreath = state.allItems.find((it) => it.section === 'breathwork' && it.kind === 'audio');
        if (firstBreath) activateItem(firstBreath);
      }
    });

    stage.querySelectorAll('[data-insight-path]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextPath = btn.dataset.insightPath || '';
        state.insightPathOverride = nextPath;
        pickFreshInsightForPath(nextPath || detectUserAffinityPath(), true);
        state.notifyStatusMsg = '';
        renderCurrentView();
      });
    });

    stage.querySelectorAll('[data-news-play]').forEach((btn) => {
      btn.addEventListener('click', () => {
        pauseAllExcept(null);
        updatePlayerUI();
        state.activeNewsVideoId = btn.dataset.newsPlay || '';
        renderCurrentView();
      });
    });

    stage.querySelector('#vpNewsCloseBtn')?.addEventListener('click', () => {
      state.activeNewsVideoId = '';
      renderCurrentView();
    });

    stage.querySelectorAll('[data-routine-scripture]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [trad, num] = btn.dataset.routineScripture.split(':');
        navigate('scriptures');
        openScriptureReader(trad, Number(num));
      });
    });

    stage.querySelectorAll('[data-routine-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.routineNav;
        const flt = btn.dataset.routineFilter;
        if (target === 'breathwork' && flt) state.medFilter = flt;
        navigate(target);
      });
    });

    stage.querySelectorAll('[data-history-id]').forEach((row) => {
      const launch = () => {
        const hid = row.dataset.historyId;
        const histEntry = readHistory().find((h) => h.id === hid);
        const liveItem = state.allItems.find((it) => it.id === hid);
        if (liveItem) {
          activateItem(liveItem);
        } else if (histEntry && histEntry.url && histEntry.type === 'audio') {
          playAudioTrack({
            id: histEntry.id,
            section: histEntry.section || 'all',
            subGroup: histEntry.subGroup || '',
            title: histEntry.title,
            url: histEntry.url,
            badge: histEntry.badge || 'Audio',
            duration: histEntry.duration || 0
          });
        } else if (histEntry && histEntry.url && histEntry.type === 'book') {
          window.location.href = histEntry.url;
        }
      };
      row.addEventListener('click', launch);
      row.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); launch(); }
      });
    });

    document.getElementById('vpClearHistoryBtn')?.addEventListener('click', clearHistory);
  }

  function copyShareLink(url, label) {
    const target = String(url || (window.location.origin + window.location.pathname)).trim();
    const showToast = (msg) => {
      let el = document.getElementById('vpShareToast');
      if (!el) {
        el = document.createElement('div');
        el.id = 'vpShareToast';
        el.setAttribute('role', 'status');
        el.style.cssText = 'position:fixed;bottom:92px;left:50%;transform:translateX(-50%);background:#1A1F24;color:#FFFFFF;border:1px solid rgba(255,255,255,0.16);padding:8px 16px;border-radius:999px;font-size:13px;z-index:9999;pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,0.45);transition:opacity .2s;';
        document.body.appendChild(el);
      }
      el.textContent = msg;
      el.style.opacity = '1';
      clearTimeout(el._t);
      el._t = setTimeout(() => { el.style.opacity = '0'; }, 2200);
    };
    const fallbackCopy = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = target;
        ta.style.cssText = 'position:fixed;opacity:0;';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('Copied link · ' + (label || 'HeartClear'));
      } catch (_) {
        showToast(target);
      }
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(target).then(() => showToast('Copied link · ' + (label || 'HeartClear'))).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  }

  function renderSettingsView(stage) {
    const user = state.user;
    const initials = user ? getUserInitials(user.name) : 'HC';
    const savedCount = state.savedOfflineUrls.size;
    const histCount = readHistory().length;
    const canInstall = Boolean(state.deferredInstallPrompt);

    stage.innerHTML =
      '<div class="vp-settings-grid">' +
        '<section class="vp-settings-card">' +
          '<span class="vp-kicker">Signed-In Account</span>' +
          '<div class="vp-settings-profile">' +
            '<span class="vp-avatar vp-avatar--lg" aria-hidden="true">' + esc(initials) + '</span>' +
            '<div class="vp-settings-profile-meta">' +
              '<strong>' + esc(user?.name || 'Guest') + '</strong>' +
              '<small>' + esc(user?.email || 'Local device session') + '</small>' +
            '</div>' +
          '</div>' +
          '<div class="vp-settings-actions">' +
            '<button type="button" id="vpSettingsPortalBtn" class="vp-portal-btn">Open 3-Bubble Portal</button>' +
            '<button type="button" id="vpSettingsLogoutBtn" class="vp-logout-btn vp-sheet-full">Log Out</button>' +
          '</div>' +
        '</section>' +
        '<section class="vp-settings-card">' +
          '<span class="vp-kicker">Offline Media &amp; Conscious Reminders</span>' +
          '<div class="vp-settings-stats">' +
            '<div><strong>HeartClear · HC v401</strong><small>Cache: heartclear-v401-vaultplay (Auto-update active)</small></div>' +
            '<div><strong>' + (state.offlineIdbMap.size + state.savedOfflineUrls.size) + ' Offline Saved Item(s) · ' + state.userSongs.length + ' My Device Song(s)</strong><small>Stored in IndexedDB + heartclear-media-v1 (preserved across updates)</small></div>' +
            '<div><strong>' + histCount + ' Listening History Item' + (histCount === 1 ? '' : 's') + '</strong><small>' + esc(getActiveAtmosphereBadge()) + ' · Path: ' + esc(getCurrentInsightBundle().group.label) + '</small></div>' +
          '</div>' +
          '<div class="vp-atmosphere-controls">' +
            '<label class="vp-atmo-field"><span>Nature Month Color</span>' +
              '<select id="vpAtmoMonthSel" class="vp-playlist-select">' +
                '<option value="auto"' + (state.atmosphereMonthOverride === 'auto' ? ' selected' : '') + '>Auto (Current Month)</option>' +
                NATURE_MONTH_PALETTE.map((m) => '<option value="' + m.month + '"' + (state.atmosphereMonthOverride === String(m.month) ? ' selected' : '') + '>' + m.short + ' — ' + m.name + '</option>').join('') +
              '</select>' +
            '</label>' +
            '<label class="vp-atmo-field"><span>Local Sky Atmosphere</span>' +
              '<select id="vpAtmoWeatherSel" class="vp-playlist-select">' +
                '<option value="auto"' + (state.atmosphereWeatherOverride === 'auto' ? ' selected' : '') + '>Auto (Live Weather)</option>' +
                '<option value="sun"' + (state.atmosphereWeatherOverride === 'sun' ? ' selected' : '') + '>Sunlit Sky</option>' +
                '<option value="rain"' + (state.atmosphereWeatherOverride === 'rain' ? ' selected' : '') + '>Rain / Monsoon</option>' +
                '<option value="mist"' + (state.atmosphereWeatherOverride === 'mist' ? ' selected' : '') + '>Mist / Clouds</option>' +
                '<option value="night"' + (state.atmosphereWeatherOverride === 'night' ? ' selected' : '') + '>Starlit Sky</option>' +
              '</select>' +
            '</label>' +
          '</div>' +
          '<div class="vp-settings-actions">' +
            '<button type="button" id="vpSettingsNotifyBtn" class="vp-portal-btn">Send Test Notification</button>' +
            (canInstall ? '<button type="button" id="vpSettingsInstallBtn" class="vp-play-all-btn vp-sheet-full">Install HeartClear App</button>' : '') +
            (histCount ? '<button type="button" id="vpSettingsClearHistBtn" class="vp-portal-btn">Clear Listening History</button>' : '') +
          '</div>' +
          (state.notifyStatusMsg ? '<p class="vp-insight-status" role="status">' + esc(state.notifyStatusMsg) + '</p>' : '') +
        '</section>' +
        '<section class="vp-settings-card">' +
          '<span class="vp-kicker">Family Sharing &amp; Install Guide</span>' +
          '<div class="vp-settings-stats">' +
            '<div><strong>Add to Home Screen</strong><small>iPhone (Safari): Tap Share → Add to Home Screen. Android (Chrome): Menu (⋮) → Add to Home screen.</small></div>' +
            '<div><small>ஐபோன் (Safari): Share → Add to Home Screen · ஆண்ட்ராய்டு (Chrome): Menu → Add to Home screen.</small></div>' +
          '</div>' +
          '<div class="vp-settings-actions">' +
            '<button type="button" id="vpSettingsCopyAppLinkBtn" class="vp-play-all-btn">Copy Family Share Link</button>' +
          '</div>' +
        '</section>' +
        '<section class="vp-settings-card">' +
          '<span class="vp-kicker">Say Hello (Optional)</span>' +
          '<div class="vp-settings-stats">' +
            '<div><small>Leave an optional note stored strictly on this device (or connected form endpoint when enabled).</small></div>' +
          '</div>' +
          '<div class="vp-settings-actions" style="flex-direction:column;align-items:stretch;gap:8px;">' +
            '<input id="vpGuestbookInput" class="vp-pin-input" type="text" maxlength="200" placeholder="Write a quiet hello or reflection..." />' +
            '<button type="button" id="vpGuestbookSaveBtn" class="vp-portal-btn">Save Note</button>' +
          '</div>' +
          '<div id="vpGuestbookList" class="vp-settings-stats" style="margin-top:8px;"></div>' +
        '</section>' +
      '</div>';

    document.getElementById('vpSettingsCopyAppLinkBtn')?.addEventListener('click', () => {
      copyShareLink(window.location.origin + window.location.pathname, 'HeartClear');
    });
    const renderGuestbook = () => {
      const box = document.getElementById('vpGuestbookList');
      if (!box) return;
      let notes = [];
      try { notes = JSON.parse(localStorage.getItem(GUESTBOOK_KEY) || '[]'); } catch (_) {}
      if (!Array.isArray(notes) || !notes.length) {
        box.innerHTML = '';
        return;
      }
      box.innerHTML = notes.slice(0, 5).map((n) => '<div><small>“' + esc(n.text) + '”</small></div>').join('');
    };
    renderGuestbook();
    document.getElementById('vpGuestbookSaveBtn')?.addEventListener('click', () => {
      const inp = document.getElementById('vpGuestbookInput');
      const text = String(inp?.value || '').trim();
      if (!text) return;
      let notes = [];
      try { notes = JSON.parse(localStorage.getItem(GUESTBOOK_KEY) || '[]'); } catch (_) {}
      notes.unshift({ text, ts: new Date().toISOString() });
      try { localStorage.setItem(GUESTBOOK_KEY, JSON.stringify(notes.slice(0, 20))); } catch (_) {}
      if (inp) inp.value = '';
      renderGuestbook();
    });

    document.getElementById('vpSettingsPortalBtn')?.addEventListener('click', openPortalOverlay);
    document.getElementById('vpSettingsLogoutBtn')?.addEventListener('click', performLogout);
    document.getElementById('vpSettingsNotifyBtn')?.addEventListener('click', triggerConsciousNotification);
    document.getElementById('vpAtmoMonthSel')?.addEventListener('change', (ev) => {
      state.atmosphereMonthOverride = ev.target.value || 'auto';
      saveAtmospherePrefs();
      applyNatureAtmosphere();
      renderCurrentView();
    });
    document.getElementById('vpAtmoWeatherSel')?.addEventListener('change', (ev) => {
      state.atmosphereWeatherOverride = ev.target.value || 'auto';
      saveAtmospherePrefs();
      applyNatureAtmosphere();
      renderCurrentView();
    });
    document.getElementById('vpSettingsInstallBtn')?.addEventListener('click', triggerInstallPrompt);
    document.getElementById('vpSettingsClearHistBtn')?.addEventListener('click', () => {
      clearHistory();
      renderCurrentView();
    });
  }

  /* =========================
     UNIVERSAL HEARTCLEAR BAR: LAYER 1 (MULTI-CATALOG SEARCH) + LAYER 2 (AI FEEL, $0 OFFLINE + OPTIONAL HC_AI_ENDPOINT)
     ========================= */
  const STOP_WORDS = new Set(['i', 'me', 'my', 'feel', 'feeling', 'am', 'is', 'the', 'a', 'an', 'for', 'to', 'in', 'on', 'of', 'and', 'some', 'want', 'need', 'music', 'song', 'songs', 'please', 'help', 'day']);

  function analyzeHeartClearIntent(rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase();
    if (q.length < 3) return null;

    const musicAll = state.allItems.filter((it) => it.section === 'music' && it.kind === 'audio' && it.url);
    const breathAll = state.allItems.filter((it) => it.section === 'breathwork' && it.kind === 'audio' && it.url);
    const reelsAll = state.reelsCatalog || [];

    // Detect any specific artist / composer / language mentioned inside a natural-language query
    const composerHint = MUSIC_COMPOSERS.find((c) => q.includes(c.toLowerCase()) || (c === 'A.R. Rahman' && q.includes('rahman')) || (c === 'Ilaiyaraaja' && (q.includes('raja') || q.includes('ilaiya'))));
    const langHint = q.includes('tamil') ? 'Tamil' : (q.includes('hindi') ? 'Hindi' : (q.includes('english') ? 'English' : ''));

    const pickMusic = (moodPref) => {
      let pool = musicAll;
      if (composerHint) pool = pool.filter((m) => m.composer === composerHint || m.searchText.includes(composerHint.toLowerCase()));
      else if (langHint) pool = pool.filter((m) => m.language === langHint);
      if (moodPref && pool.length > 6) {
        const mp = pool.filter((m) => m.mood === moodPref);
        if (mp.length) pool = mp;
      }
      return pool.slice(0, 6);
    };

    const pickBreath = (kwRe) => breathAll.find((b) => kwRe.test(b.searchText)) || breathAll[0] || null;

    if (/\b(sad|lonely|cry|hurt|heartbreak|grief|heavy|down|depressed|miss)\b/i.test(q)) {
      const breath = pickBreath(/nervous|release|calm|evening|gentle/);
      const songs = pickMusic('Melody');
      const reel = reelsAll.find((r) => r.category === 'wisdom' || r.category === 'consciousness') || reelsAll[0] || null;
      return {
        kind: 'emotional',
        clarityNote: 'Let the heaviness breathe without rushing it. Here is a gentle flow to sit beside you.',
        breath,
        songs,
        reel,
        openFlow: false
      };
    }

    if (/\b(anxious|anxiety|stress|stressed|panic|sleep|insomnia|overthink|restless|tired|calm)\b/i.test(q)) {
      const breath = pickBreath(/sleep|vagus|nervous|anxiety|relax|evening/);
      const songs = pickMusic('Peaceful');
      const reel = reelsAll.find((r) => r.category === 'wisdom' || r.category === 'nature') || reelsAll[0] || null;
      return {
        kind: 'emotional',
        clarityNote: 'Slow the exhale first — the mind settles naturally when the breath softens.',
        breath,
        songs,
        reel,
        openFlow: false
      };
    }

    if (/\b(cook|cooking|food|parotta|recipe|pasta|rice|ayurved|meal|eat|kitchen|rainy day food)\b/i.test(q)) {
      const cookReels = reelsAll.filter((r) => r.category === 'cooking');
      const breath = pickBreath(/morning|energy|reset/);
      return {
        kind: 'practical',
        clarityNote: 'Honest, seasonal ingredients nourish both the body and quiet attention.',
        breath,
        songs: [],
        reel: cookReels[0] || null,
        lifeReels: cookReels.slice(0, 4),
        openFlow: false
      };
    }

    if (/\b(plant|plants|indoor|garden|gardening|soil|herb|backyard|grow)\b/i.test(q)) {
      const gReels = reelsAll.filter((r) => r.category === 'gardening' || r.category === 'nature');
      const breath = pickBreath(/morning|clarity|reset/);
      return {
        kind: 'practical',
        clarityNote: 'Tending living soil is one of the quietest forms of daily presence.',
        breath,
        songs: [],
        reel: gReels[0] || null,
        lifeReels: gReels.slice(0, 4),
        openFlow: false
      };
    }

    if (/\b(clean|house|habit|discipline|focus|study|work|routine|procrastin)\b/i.test(q)) {
      const cReels = reelsAll.filter((r) => r.category === 'consciousness' || r.category === 'wisdom');
      const breath = pickBreath(/energy|morning|focus|session 1/);
      return {
        kind: 'practical',
        clarityNote: 'Begin with one clear, unhurried action for 25 minutes.',
        breath,
        songs: pickMusic('Peaceful'),
        reel: cReels[0] || null,
        lifeReels: cReels.slice(0, 4),
        openFlow: true
      };
    }

    return null;
  }

  function renderAiFeelAndUnifiedGroupsHtml() {
    const rawQ = state.searchQuery.trim();
    if (rawQ.length < 2) return '';
    const q = rawQ.toLowerCase();
    const tokens = q.split(/\s+/).filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
    const matchTokens = tokens.length ? tokens : [q];

    const feel = analyzeHeartClearIntent(rawQ);
    let html = '';

    if (feel) {
      const flowIds = [];
      if (feel.breath) flowIds.push(feel.breath.id);
      (feel.songs || []).forEach((s) => flowIds.push(s.id));
      html +=
        '<section id="vpAiFeelCard" class="vp-aifeel-card" aria-label="HeartClear Clarity Flow">' +
          '<p class="vp-aifeel-note">' + esc(feel.clarityNote) + '</p>' +
          '<div class="vp-aifeel-actions">' +
            (flowIds.length ? '<button type="button" id="vpPlayAiFlowBtn" class="vp-play-all-btn" data-flow-ids="' + esc(flowIds.join(',')) + '">' + ICONS.play + '<span>Play This Flow</span></button>' : '') +
            (feel.openFlow ? '<button type="button" id="vpAiEnterFocusBtn" class="vp-action-btn">Start 25m Focus Now</button>' : '') +
            (feel.breath ? '<button type="button" class="vp-action-btn" data-ai-track="' + esc(feel.breath.id) + '">Breath: ' + esc(feel.breath.title.slice(0, 32)) + '</button>' : '') +
            (feel.reel ? '<button type="button" class="vp-action-btn" data-ai-reel="' + esc(feel.reel.id) + '">Watch Reel</button>' : '') +
          '</div>' +
        '</section>';
    }

    // Matching Cinema films (100% in-app Theater)
    const matchingCinema = (state.cinemaItems || []).filter((f) => {
      const hay = f._searchText || (f._searchText = [f.title, f.tamilTitle, f.director, f.shelf, f.curatorNote, f.channel].join(' ').toLowerCase());
      return matchTokens.some((tok) => hay.includes(tok));
    }).slice(0, 4);

    if (matchingCinema.length) {
      html +=
        '<section class="vp-unified-group" aria-label="Matching Cinema">' +
          '<h3 class="vp-unified-group-title">Cinema (' + matchingCinema.length + ')</h3>' +
          '<div class="vp-unified-strip">' + matchingCinema.map((f) =>
            '<button type="button" class="vp-unified-mini-card" data-unified-cinema="' + esc(f.id) + '">' +
              (f.posterUrl ? '<img data-hc-thumb="1" data-hc-kind="meditation" class="vp-unified-mini-thumb" src="' + esc(f.posterUrl) + '" alt="" loading="lazy" decoding="async" />' : '') +
              '<span class="vp-unified-mini-copy"><strong>' + esc(f.title) + '</strong><small>' + esc([f.director, f.year].filter(Boolean).join(' · ')) + '</small></span>' +
            '</button>'
          ).join('') + '</div>' +
        '</section>';
    }

    // Matching Reels & Life Study (100% in-app Reels Hub)
    const matchingReels = (feel && feel.lifeReels && feel.lifeReels.length)
      ? feel.lifeReels
      : (state.reelsCatalog || []).filter((r) => {
          const hay = r._searchText || (r._searchText = [r.title, r.channel, r.category, r.language === 'ta' ? 'tamil' : 'english'].join(' ').toLowerCase());
          return matchTokens.some((tok) => hay.includes(tok));
        }).slice(0, 4);

    if (matchingReels.length) {
      html +=
        '<section class="vp-unified-group" aria-label="Matching Reels and Life Study">' +
          '<h3 class="vp-unified-group-title">Reels &amp; Life Study (' + matchingReels.length + ')</h3>' +
          '<div class="vp-unified-strip">' + matchingReels.map((r) =>
            '<button type="button" class="vp-unified-mini-card" data-ai-reel="' + esc(r.id) + '">' +
              (r.thumbnail ? '<img data-hc-thumb="1" data-hc-kind="meditation" class="vp-unified-mini-thumb" src="' + esc(r.thumbnail) + '" alt="" loading="lazy" decoding="async" />' : '') +
              '<span class="vp-unified-mini-copy"><strong>' + esc(r.title) + '</strong><small>' + esc(r.channel || r.category) + '</small></span>' +
            '</button>'
          ).join('') + '</div>' +
        '</section>';
    }

    return html;
  }

  /* =========================
     FILTERING & VIEW LOGIC
     ========================= */
  function getTrackLangGroup(track) {
    const lang = String(track?.language || '').trim().toLowerCase();
    if (lang === 'tamil') return 'tamil';
    if (lang === 'english') return 'english';
    return 'other';
  }

  function getPlaylistLangGroup(pl, r2Songs) {
    if (pl && (pl.languageGroup === 'tamil' || pl.languageGroup === 'english' || pl.languageGroup === 'other')) {
      return pl.languageGroup;
    }
    const name = String(pl?.name || '');
    const counts = { tamil: 0, english: 0, other: 0 };
    if (Array.isArray(r2Songs)) {
      for (const t of r2Songs) {
        if (Array.isArray(t.playlists) && t.playlists.includes(name)) {
          counts[getTrackLangGroup(t)] += 1;
        }
      }
    }
    const total = counts.tamil + counts.english + counts.other;
    if (total > 0) {
      if (counts.tamil >= counts.english && counts.tamil >= counts.other && counts.tamil > 0) return 'tamil';
      if (counts.english >= counts.tamil && counts.english >= counts.other && counts.english > 0) return 'english';
      return 'other';
    }
    if (/\b(tamil|ilaiyaraaja|subbulakshmi|carnatic)\b/i.test(name)) return 'tamil';
    if (/\benglish\b/i.test(name)) return 'english';
    return 'other';
  }

  function getFilteredItems() {
    const q = state.searchQuery.trim().toLowerCase();
    if (q) {
      const tokens = q.split(/\s+/).filter(Boolean);
      const exact = state.allItems.filter((it) => {
        const hay = it._searchText || it.searchText || '';
        for (let i = 0; i < tokens.length; i++) {
          if (!hay.includes(tokens[i])) return false;
        }
        return true;
      });
      if (exact.length || tokens.length === 1) return exact;
      // Multi-word natural-language / cross-section combinations (e.g., "Rahman sleep", "AR Rahman music, I feel sad")
      const meaningful = tokens.filter((t) => t.length >= 3 && !STOP_WORDS.has(t));
      if (!meaningful.length) return [];
      const scored = [];
      for (let i = 0; i < state.allItems.length; i++) {
        const it = state.allItems[i];
        const hay = it._searchText || it.searchText || '';
        let score = 0;
        for (let j = 0; j < meaningful.length; j++) {
          if (hay.includes(meaningful[j])) score++;
        }
        if (score > 0) scored.push({ it, score });
      }
      return scored.sort((a, b) => b.score - a.score).map((x) => x.it);
    }

    if (state.view === 'home') return [];

    let list = state.view === 'all'
      ? state.allItems.slice()
      : state.allItems.filter((it) => it.section === state.view);

    if (state.view === 'all' && state.allFilter === 'offline') {
      list = list.filter((it) => it.kind === 'audio' && isSavedOffline(it.url, it.id));
    } else if (state.view === 'all' && state.allFilter === 'podcasts') {
      list = list.filter((it) => it.subGroup === 'podcast');
      if (state.podcastShowFilter && state.podcastShowFilter !== 'all') {
        list = list.filter((it) => it.podcastShowId === state.podcastShowFilter);
      }
    } else if (state.view === 'podcasts') {
      if (state.podcastLangFilter === 'en' || state.podcastLangFilter === 'ta') {
        list = list.filter((it) => (it.language || 'en') === state.podcastLangFilter);
      }
      if (state.podcastShowFilter && state.podcastShowFilter !== 'all') {
        list = list.filter((it) => it.podcastShowId === state.podcastShowFilter);
      }
    } else if (state.view === 'breathwork' && state.medFilter !== 'all') {
      if (state.medFilter === 'sessions') {
        list = list.filter((m) => Boolean(m.sessionNumber));
      } else if (state.medFilter === 'soundlab') {
        list = list.filter((m) => m.subGroup === 'soundlab');
      } else if (state.medFilter === 'nature') {
        list = list.filter((m) => m.soundLabGroup === 'nature');
      } else {
        list = list.filter((m) => {
          const d = m.duration || 0;
          if (state.medFilter === 'quick') return d <= 960;
          if (state.medFilter === 'mid') return d > 960 && d <= 1860;
          if (state.medFilter === 'deep') return d >= 3540;
          return true;
        });
      }
    } else if (state.view === 'music') {
      if (state.musicFilter === 'playlist') {
        return state.myPlaylist.map((p) => {
          const live = state.allItems.find((x) => x.id === p.id);
          if (live) return live;
          return {
            id: p.id,
            section: 'music',
            kind: 'audio',
            subGroup: p.source || 'playlist',
            source: p.source || 'audius',
            title: p.title,
            artist: p.artist || '',
            subtitle: p.subtitle || p.artist || 'My Playlist',
            categoryLabel: p.source === 'audius' ? 'Audius' : 'My Playlist',
            icon: 'music',
            duration: p.duration || 0,
            durationLabel: p.durationLabel || fmtTime(p.duration || 0),
            url: p.url,
            coverUrl: p.coverUrl || '',
            _searchText: (p.title + ' ' + (p.artist || '')).toLowerCase(),
            searchText: (p.title + ' ' + (p.artist || '')).toLowerCase()
          };
        });
      }
      if (state.musicFilter === 'offline') {
        const offlineList = list.filter((t) => isSavedOffline(t.url, t.id));
        const existingIds = new Set(offlineList.map((x) => x.id));
        for (const rec of state.offlineIdbMap.values()) {
          if (!existingIds.has(rec.id) && rec.section === 'music') {
            const st = (rec.title + ' ' + (rec.artist || '')).toLowerCase();
            offlineList.push({
              id: rec.id,
              section: 'music',
              kind: 'audio',
              subGroup: rec.source || 'offline',
              source: rec.source || 'offline',
              title: rec.title,
              artist: rec.artist || '',
              subtitle: rec.subtitle || 'Saved Offline',
              categoryLabel: rec.badge || 'Saved Offline',
              icon: 'music',
              duration: rec.duration || 0,
              durationLabel: rec.durationLabel || fmtTime(rec.duration || 0),
              url: rec.url,
              coverUrl: rec.coverBlobUrl || rec.coverUrl || '',
              _searchText: st,
              searchText: st
            });
          }
        }
        return offlineList;
      }
      if (state.musicFilter === 'pinned') {
        list = list.filter((t) => Boolean(state.memoryPins[t.id]));
      } else if (state.musicFilter === 'kitchen-radio') {
        list = list.filter((t) => t.subGroup === 'kitchen-radio');
      } else if (state.musicFilter === 'user-songs') {
        list = list.filter((t) => t.subGroup === 'user-songs');
      } else if (state.musicFilter.startsWith('lang:')) {
        const targetLang = state.musicFilter.slice(5);
        list = list.filter((t) => t.language === targetLang);
      } else if (state.musicFilter === 'all') {
        list = list.slice().sort((a, b) => a.title.localeCompare(b.title));
      } else if (state.musicFilter === 'latest') {
        // Default: newest-first (R2 songs ordered by created_at DESC, user local songs at top)
        list = list.slice().sort((a, b) => {
          if (a.isUserLocal && !b.isUserLocal) return -1;
          if (!a.isUserLocal && b.isUserLocal) return 1;
          return (a.latestOrder ?? 999999) - (b.latestOrder ?? 999999);
        });
      }
      if (state.musicLangTab !== 'all' && !state.musicFilter.startsWith('lang:') && state.musicFilter !== 'kitchen-radio') {
        list = list.filter((t) => getTrackLangGroup(t) === state.musicLangTab);
      }
      if (state.musicPlaylistFilter !== 'all') {
        list = list.filter((t) => Array.isArray(t.playlists) && t.playlists.includes(state.musicPlaylistFilter));
      }
      if (state.musicComposerFilter !== 'all') {
        list = list.filter((t) => t.composer === state.musicComposerFilter);
      }
      if (state.musicEraFilter !== 'all') {
        list = list.filter((t) => t.era === state.musicEraFilter);
      }
      if (state.musicMoodFilter !== 'all') {
        list = list.filter((t) => t.mood === state.musicMoodFilter);
      }
      if (state.musicAgeFilter !== 'all') {
        list = list.filter((t) => getTrackAgeGroup(t) === state.musicAgeFilter);
      }
      if (state.musicAlbumFilter !== 'all') {
        list = list.filter((t) => (t.album || '') === state.musicAlbumFilter);
      }
    } else if (state.view === 'scriptures' && state.scriptureFilter !== 'all') {
      list = list.filter((s) => s.subGroup === state.scriptureFilter);
    } else if (state.view === 'audiobooks' && state.audiobookFilter !== 'all') {
      list = list.filter((a) => a.subGroup === state.audiobookFilter);
    }

    return list;
  }

  function renderContinueBanner() {
    if (state.searchQuery.trim()) return '';
    if (state.view !== 'scriptures' && state.view !== 'audiobooks') return '';
    const latest = getLatestSectionProgress(state.view);
    if (!latest || !latest.id || latest.currentTime < 5) return '';
    const durStr = latest.duration > 0 ? (' / ' + fmtTime(latest.duration)) : '';
    return (
      '<div class="vp-continue-card">' +
        '<div class="vp-continue-meta">' +
          '<span class="vp-kicker">Continue ' + (state.view === 'scriptures' ? 'Scriptures' : 'Audiobook') + '</span>' +
          '<strong>' + esc(latest.title) + '</strong>' +
          '<small>Saved at ' + fmtTime(latest.currentTime) + durStr + '</small>' +
        '</div>' +
        '<button type="button" class="vp-play-all-btn vp-reader-play" data-resume-id="' + esc(latest.id) + '">' +
          ICONS.play + '<span>Resume</span>' +
        '</button>' +
      '</div>'
    );
  }

  function renderFilterPills() {
    if (state.searchQuery.trim()) return '';

    if (state.view === 'all') {
      const savedCount = state.allItems.filter((it) => it.kind === 'audio' && isSavedOffline(it.url, it.id)).length;
      const podcastCount = state.allItems.filter((it) => it.subGroup === 'podcast').length;
      if (!savedCount && !podcastCount && state.allFilter === 'all') return '';

      const primaryPills = [
        '<button type="button" class="vp-pill' + (state.allFilter === 'all' ? ' is-active' : '') + '" data-filter-type="all" data-filter-val="all">All</button>'
      ];
      if (podcastCount > 0 || state.allFilter === 'podcasts') {
        primaryPills.push(
          '<button type="button" class="vp-pill' + (state.allFilter === 'podcasts' ? ' is-active' : '') + '" data-filter-type="all" data-filter-val="podcasts">Podcasts (' + podcastCount + ')</button>'
        );
      }
      if (savedCount > 0 || state.allFilter === 'offline') {
        primaryPills.push(
          '<button type="button" class="vp-pill' + (state.allFilter === 'offline' ? ' is-active' : '') + '" data-filter-type="all" data-filter-val="offline">Offline Saved (' + savedCount + ')</button>'
        );
      }

      let showRowHtml = '';
      if (state.allFilter === 'podcasts' && state.podcastsData && Array.isArray(state.podcastsData.shows) && state.podcastsData.shows.length) {
        const showPills = [
          '<button type="button" class="vp-pill vp-pill--sm' + (state.podcastShowFilter === 'all' ? ' is-active' : '') + '" data-filter-type="podcast-show" data-filter-val="all">All Shows (' + podcastCount + ')</button>'
        ].concat(
          state.podcastsData.shows.map((sh) =>
            '<button type="button" class="vp-pill vp-pill--sm' + (state.podcastShowFilter === sh.id ? ' is-active' : '') + '" data-filter-type="podcast-show" data-filter-val="' + esc(sh.id) + '">' + esc(sh.name) + ' (' + (sh.episodeCount || 0) + ')</button>'
          )
        ).join('');
        showRowHtml = '<div class="vp-music-chip-row" role="group" aria-label="Filter podcasts by show">' + showPills + '</div>';
      }

      return (
        '<div class="vp-filters" role="group" aria-label="Filter library">' +
          primaryPills.join('') +
        '</div>' +
        showRowHtml
      );
    }

    if (state.view === 'podcasts') {
      const podItems = state.allItems.filter((it) => it.subGroup === 'podcast');
      const enCount = podItems.filter((it) => (it.language || 'en') === 'en').length;
      const taCount = podItems.filter((it) => it.language === 'ta').length;
      const langPills = [
        ['all', 'All (' + podItems.length + ')'],
        ['en', 'English (' + enCount + ')'],
        ['ta', 'தமிழ் · Tamil (' + taCount + ')']
      ].map(([k, lbl]) =>
        '<button type="button" class="vp-pill' + (state.podcastLangFilter === k ? ' is-active' : '') + '" data-filter-type="podcast-lang" data-filter-val="' + k + '">' + lbl + '</button>'
      ).join('');

      let showRowHtml = '';
      if (state.podcastsData && Array.isArray(state.podcastsData.shows) && state.podcastsData.shows.length) {
        const filteredShows = state.podcastsData.shows.filter((sh) =>
          state.podcastLangFilter === 'all' || (sh.language || 'en') === state.podcastLangFilter
        );
        const scopedTotal = state.podcastLangFilter === 'en' ? enCount : (state.podcastLangFilter === 'ta' ? taCount : podItems.length);
        const showPills = [
          '<button type="button" class="vp-pill vp-pill--sm' + (state.podcastShowFilter === 'all' ? ' is-active' : '') + '" data-filter-type="podcast-show" data-filter-val="all">All Shows (' + scopedTotal + ')</button>'
        ].concat(
          filteredShows.map((sh) =>
            '<button type="button" class="vp-pill vp-pill--sm' + (state.podcastShowFilter === sh.id ? ' is-active' : '') + '" data-filter-type="podcast-show" data-filter-val="' + esc(sh.id) + '">' + esc(sh.name) + ' (' + (sh.episodeCount || 0) + ')</button>'
          )
        ).join('');
        showRowHtml = '<div class="vp-music-chip-row" role="group" aria-label="Filter podcasts by show">' + showPills + '</div>';
      }

      return (
        '<div class="vp-filters" role="group" aria-label="Filter podcasts by language">' +
          langPills +
        '</div>' +
        showRowHtml
      );
    }

    if (state.view === 'breathwork') {
      const soundLabCount = state.allItems.filter((it) => it.section === 'breathwork' && it.subGroup === 'soundlab').length;
      const natureCount = state.allItems.filter((it) => it.section === 'breathwork' && it.soundLabGroup === 'nature').length;
      const pills = [
        ['all', 'All'],
        ['sessions', 'Sessions 1–10 (Clean Vocal)'],
        ['soundlab', 'Sound Lab (' + soundLabCount + ')'],
        ['nature', 'Nature (' + natureCount + ')'],
        ['quick', '≤15m'],
        ['mid', '16–30m'],
        ['deep', '60m+']
      ];
      return (
        '<div class="vp-filters" role="group" aria-label="Filter breathwork and sound lab">' +
          pills.map(([k, lbl]) =>
            '<button type="button" class="vp-pill' + (state.medFilter === k ? ' is-active' : '') + '" data-filter-type="med" data-filter-val="' + k + '">' + lbl + '</button>'
          ).join('') +
        '</div>'
      );
    }

    if (state.view === 'music') {
      const musicItems = state.allItems.filter((it) => it.section === 'music');
      const r2Songs = musicItems.filter((m) => m.subGroup === 'r2-song' || m.subGroup === 'kitchen-radio');
      const krSongs = musicItems.filter((m) => m.subGroup === 'kitchen-radio');
      const savedCount = musicItems.filter((m) => isSavedOffline(m.url, m.id)).length +
        Array.from(state.offlineIdbMap.values()).filter((r) => r.section === 'music' && !musicItems.some((m) => m.id === r.id)).length;
      const mySongsCount = state.userSongs.length;
      const myPlCount = state.myPlaylist.length;

      const pills = [
        ['latest', 'Latest'],
        ['all', 'All Songs (' + musicItems.length + ')']
      ];
      if (krSongs.length > 0) {
        pills.push(['kitchen-radio', 'Kitchen Radio (' + krSongs.length + ')']);
      }
      for (const lang of MUSIC_LANGUAGES) {
        const count = r2Songs.filter((m) => m.language === lang).length;
        if (count > 0) pills.push(['lang:' + lang, lang + ' (' + count + ')']);
      }
      const pinnedCount = musicItems.filter((m) => Boolean(state.memoryPins[m.id])).length;
      pills.push(['pinned', 'Pinned (' + pinnedCount + ')']);
      pills.push(['playlist', 'My Playlist (' + myPlCount + ')']);
      pills.push(['user-songs', 'My Songs (' + mySongsCount + ')']);
      pills.push(['offline', 'Saved Offline (' + savedCount + ')']);

      const r2Playlists = (state.r2Music?.playlists || []).slice();
      if (krSongs.length > 0 && !r2Playlists.some((p) => p && p.name === KITCHEN_RADIO_PLAYLIST)) {
        r2Playlists.push({
          name: KITCHEN_RADIO_PLAYLIST,
          count: krSongs.length,
          languageGroup: 'english'
        });
      }
      const classifiedPlaylists = r2Playlists.map((pl) => ({
        pl,
        langGroup: getPlaylistLangGroup(pl, r2Songs)
      }));
      const plCountsByLang = {
        all: classifiedPlaylists.length,
        tamil: classifiedPlaylists.filter((x) => x.langGroup === 'tamil').length,
        english: classifiedPlaylists.filter((x) => x.langGroup === 'english').length,
        other: classifiedPlaylists.filter((x) => x.langGroup === 'other').length
      };
      const visiblePlaylists = state.musicLangTab === 'all'
        ? classifiedPlaylists.map((x) => x.pl)
        : classifiedPlaylists.filter((x) => x.langGroup === state.musicLangTab).map((x) => x.pl);

      const langTabLabels = [
        ['all', 'All (' + plCountsByLang.all + ')'],
        ['tamil', 'Tamil (' + plCountsByLang.tamil + ')'],
        ['english', 'English (' + plCountsByLang.english + ')'],
        ['other', 'Other (' + plCountsByLang.other + ')']
      ];
      const musicLangTabsHtml =
        '<div class="vp-music-lang-tabs" role="tablist" aria-label="Filter VaultPlay playlists by language">' +
          langTabLabels.map(([k, lbl]) =>
            '<button type="button" role="tab" aria-selected="' + (state.musicLangTab === k ? 'true' : 'false') + '" class="vp-pill' + (state.musicLangTab === k ? ' is-active' : '') + '" data-filter-type="music-lang" data-filter-val="' + k + '">' + lbl + '</button>'
          ).join('') +
        '</div>';

      const playlistChipsHtml = (state.musicLangTab !== 'all' && visiblePlaylists.length)
        ? '<div class="vp-music-chip-row vp-music-playlist-chips" role="group" aria-label="Filtered playlists">' +
            '<button type="button" class="vp-pill vp-pill--sm' + (state.musicPlaylistFilter === 'all' ? ' is-active' : '') + '" data-filter-type="music-playlist" data-filter-val="all">All ' + esc(state.musicLangTab.charAt(0).toUpperCase() + state.musicLangTab.slice(1)) + ' (' + visiblePlaylists.length + ')</button>' +
            visiblePlaylists.map((pl) =>
              '<button type="button" class="vp-pill vp-pill--sm' + (state.musicPlaylistFilter === pl.name ? ' is-active' : '') + '" data-filter-type="music-playlist" data-filter-val="' + esc(pl.name) + '">' + esc(pl.name) + ' (' + pl.count + ')</button>'
            ).join('') +
          '</div>'
        : '';

      const scopedAllLabel = state.musicLangTab === 'all'
        ? 'All ' + visiblePlaylists.length + ' Playlists'
        : 'All ' + visiblePlaylists.length + ' ' + state.musicLangTab.charAt(0).toUpperCase() + state.musicLangTab.slice(1) + ' Playlists';
      const plSelectHtml = visiblePlaylists.length
        ? '<select id="vpMusicPlaylistSelect" class="vp-select" aria-label="Filter by playlist">' +
            '<option value="all"' + (state.musicPlaylistFilter === 'all' ? ' selected' : '') + '>' + esc(scopedAllLabel) + '</option>' +
            visiblePlaylists.map((pl) =>
              '<option value="' + esc(pl.name) + '"' + (state.musicPlaylistFilter === pl.name ? ' selected' : '') + '>' + esc(pl.name) + ' (' + pl.count + ')</option>'
            ).join('') +
          '</select>'
        : '';

      const albumCounts = new Map();
      r2Songs.forEach((m) => {
        const alb = String(m.album || '').trim();
        if (alb) albumCounts.set(alb, (albumCounts.get(alb) || 0) + 1);
      });
      const albumList = Array.from(albumCounts.entries()).sort((a, b) => (b[1] - a[1]) || a[0].localeCompare(b[0]));
      const albumSelectHtml = albumList.length
        ? '<select id="vpMusicAlbumSelect" class="vp-select" aria-label="Filter by album">' +
            '<option value="all"' + (state.musicAlbumFilter === 'all' ? ' selected' : '') + '>All ' + albumList.length + ' Albums</option>' +
            albumList.map(([alb, cnt]) =>
              '<option value="' + esc(alb) + '"' + (state.musicAlbumFilter === alb ? ' selected' : '') + '>' + esc(alb) + ' (' + cnt + ')</option>'
            ).join('') +
          '</select>'
        : '';

      const ageGroupPills = [
        '<span class="vp-chip-group-label">Generation</span>',
        '<button type="button" class="vp-pill vp-pill--sm' + (state.musicAgeFilter === 'all' ? ' is-active' : '') + '" data-filter-type="age" data-filter-val="all">All Ages</button>'
      ].concat(MUSIC_AGE_GROUPS.map(([val, lbl]) => {
        const cnt = r2Songs.filter((m) => getTrackAgeGroup(m) === val).length;
        return '<button type="button" class="vp-pill vp-pill--sm' + (state.musicAgeFilter === val ? ' is-active' : '') + '" data-filter-type="age" data-filter-val="' + esc(val) + '">' + esc(lbl) + (cnt ? ' (' + cnt + ')' : '') + '</button>';
      })).join('');

      const composerPills = [
        '<button type="button" class="vp-pill vp-pill--sm' + (state.musicComposerFilter === 'all' ? ' is-active' : '') + '" data-filter-type="composer" data-filter-val="all">All Composers</button>'
      ].concat(MUSIC_COMPOSERS.map((comp) => {
        const cnt = r2Songs.filter((m) => m.composer === comp).length;
        return '<button type="button" class="vp-pill vp-pill--sm' + (state.musicComposerFilter === comp ? ' is-active' : '') + '" data-filter-type="composer" data-filter-val="' + esc(comp) + '">' + esc(comp) + (cnt ? ' (' + cnt + ')' : '') + '</button>';
      })).join('');

      const eraMoodPills = [
        '<span class="vp-chip-group-label">Era</span>',
        '<button type="button" class="vp-pill vp-pill--sm' + (state.musicEraFilter === 'all' ? ' is-active' : '') + '" data-filter-type="era" data-filter-val="all">All</button>'
      ].concat(MUSIC_ERAS.map((era) => {
        const cnt = r2Songs.filter((m) => m.era === era).length;
        return '<button type="button" class="vp-pill vp-pill--sm' + (state.musicEraFilter === era ? ' is-active' : '') + '" data-filter-type="era" data-filter-val="' + esc(era) + '">' + esc(era) + (cnt ? ' (' + cnt + ')' : '') + '</button>';
      })).concat([
        '<span class="vp-chip-group-label">Mood</span>',
        '<button type="button" class="vp-pill vp-pill--sm' + (state.musicMoodFilter === 'all' ? ' is-active' : '') + '" data-filter-type="mood" data-filter-val="all">All</button>'
      ]).concat(MUSIC_MOODS.map((mood) => {
        const cnt = r2Songs.filter((m) => m.mood === mood).length;
        return '<button type="button" class="vp-pill vp-pill--sm' + (state.musicMoodFilter === mood ? ' is-active' : '') + '" data-filter-type="mood" data-filter-val="' + esc(mood) + '">' + esc(mood) + (cnt ? ' (' + cnt + ')' : '') + '</button>';
      })).join('');

      return (
        '<div class="vp-music-toolbar">' +
          musicLangTabsHtml +
          playlistChipsHtml +
          '<div class="vp-filters" role="group" aria-label="Filter Music by latest, language, or playlist">' +
            pills.map(([k, lbl]) =>
              '<button type="button" class="vp-pill' + (state.musicFilter === k ? ' is-active' : '') + '" data-filter-type="music" data-filter-val="' + k + '">' + lbl + '</button>'
            ).join('') +
          '</div>' +
          '<details class="vp-music-filters-drawer">' +
            '<summary class="vp-pill vp-pill--sm vp-music-filters-toggle">Filters &middot; Composer &middot; Era &middot; Mood</summary>' +
            '<div class="vp-music-filters-body">' +
              '<div class="vp-music-chip-row" role="group" aria-label="Filter by listener generation">' + ageGroupPills + '</div>' +
              '<div class="vp-music-chip-row" role="group" aria-label="Filter by composer">' + composerPills + '</div>' +
              '<div class="vp-music-chip-row" role="group" aria-label="Filter by era and mood">' + eraMoodPills + '</div>' +
            '</div>' +
          '</details>' +
          '<div class="vp-music-toolbar-actions">' +
            plSelectHtml +
            albumSelectHtml +
            '<button type="button" id="vpAddSongsBtn" class="vp-add-songs-btn">+ Add My Own Songs</button>' +
          '</div>' +
        '</div>'
      );
    }

    if (state.view === 'scriptures') {
      const qCount = state.scripturesData?.quran?.surahs?.length || 114;
      const bCount = state.scripturesData?.bible?.chapters?.length || 50;
      const gCount = state.scripturesData?.gita?.chapters?.length || 18;
      const kCount = state.thirukkuralData?.chapters?.length || 133;
      const dCount = state.buddhaData?.chapters?.length || 26;
      const pills = [
        ['all', 'All (' + (qCount + bCount + gCount + kCount + dCount) + ')'],
        ['quran', 'Quran (' + qCount + ')'],
        ['bible', 'Bible (' + bCount + ')'],
        ['gita', 'Gita (' + gCount + ')'],
        ['thirukkural', 'Thirukkural (' + kCount + ')'],
        ['buddha', 'Buddha (' + dCount + ')']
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
      } else if (state.scriptureFilter === 'thirukkural') {
        langBar =
          '<div class="vp-lang-bar" role="group" aria-label="Thirukkural listen language">' +
            '<span class="vp-lang-label">Human Tamil Audio (133 ch) · Text:</span>' +
            Object.entries(KURAL_LANG_LABELS).map(([k, lbl]) =>
              '<button type="button" class="vp-pill vp-pill--sm' + ((state.kuralLangMode || 'both') === k ? ' is-active' : '') + '" data-scripture-audio="thirukkural:' + k + '">' + lbl + '</button>'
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
        ['human', 'Human (' + counts.human + ' Ch)'],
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
      const meta = SECTION_META[state.view] || SECTION_META.home;
      const counts = computeSectionCounts();
      if (titleEl) titleEl.textContent = meta.title;
      if (subEl) {
        if (state.view === 'home') {
          subEl.textContent = (counts.all || 0) + ' audio tracks, scriptures & books ready';
        } else if (state.view === 'all') {
          subEl.textContent = (counts.all || items.length) + ' items in your private audio library';
        } else if (state.view === 'settings') {
          subEl.textContent = meta.desc;
        } else {
          subEl.textContent = items.length + ' ' + meta.desc;
        }
      }
    }

    if (playAllBtn) {
      const hasAudio = state.view === 'home' ? state.allItems.some((it) => it.kind === 'audio') : items.some((it) => it.kind === 'audio');
      playAllBtn.disabled = !hasAudio && state.view !== 'read';
    }
  }

  /* =========================
     SLEEK BORDERLESS AUDIO LIST RENDERER
     ========================= */
  function renderRowActions(item) {
    const parts = [];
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
    if (item.kind === 'audio' && (item.url || item.localBlobUrl)) {
      parts.push(
        '<button type="button" class="vp-action-btn vp-queue-add-btn" data-queue-add-id="' + esc(item.id) + '" aria-label="Add ' + esc(item.title) + ' to queue" title="Add to Queue">+ Queue</button>'
      );
    }
    if (item.kind === 'audio' && item.section === 'music') {
      const hasPin = Boolean(state.memoryPins[item.id]);
      parts.push(
        '<button type="button" class="vp-action-btn vp-pin-btn' + (hasPin ? ' is-saved' : '') + '" data-pin-id="' + esc(item.id) + '" title="' + (hasPin ? 'Edit private memory pin' : 'Attach private memory pin') + '">' + (hasPin ? 'Pinned' : 'Pin') + '</button>'
      );
      const inPl = isInMyPlaylist(item.id);
      parts.push(
        '<button type="button" class="star-btn" data-routine-star="' + esc(item.id) + '" title="Save to Daily Routine" aria-label="Save to Daily Routine">★</button>' +
        '<button type="button" class="vp-action-btn vp-pl-btn' + (inPl ? ' is-saved' : '') + '" data-playlist-id="' + esc(item.id) + '" aria-pressed="' + (inPl ? 'true' : 'false') + '">' + (inPl ? 'In Playlist ✓' : '+ Playlist') + '</button>'
      );
    }
    if (item.isUserLocal) {
      parts.push(
        '<button type="button" class="vp-action-btn" data-delete-user-song="' + esc(item.id) + '" title="Remove local song">Remove</button>'
      );
    } else if (item.kind === 'audio' && item.url) {
      const saved = isSavedOffline(item.url, item.id);
      parts.push(
        '<button type="button" class="vp-action-btn vp-save-btn' + (saved ? ' is-saved' : '') + '" data-offline-id="' + esc(item.id) + '" data-offline-url="' + esc(item.url) + '" aria-pressed="' + (saved ? 'true' : 'false') + '">' + (saved ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>' : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>') + '</button>'
      );
    }
    return parts.join('');
  }

  function renderAudiusBlockHtml() {
    const q = state.searchQuery.trim();
    if (q.length < 2) return '';
    if (state.audiusLoading) {
      return (
        '<section id="vpAudiusSection" class="vp-audius-section" aria-label="Discover Free on Audius">' +
          '<div class="vp-home-sec-head"><div><span class="vp-kicker">Free Public API · No Key Needed</span><h2 class="vp-home-heading">Discover Free on Audius</h2></div></div>' +
          '<div class="vp-reader-loading">Searching Audius for "' + esc(q) + '"…</div>' +
        '</section>'
      );
    }
    if (state.audiusError) {
      return (
        '<section id="vpAudiusSection" class="vp-audius-section" aria-label="Discover Free on Audius">' +
          '<div class="vp-home-sec-head"><div><span class="vp-kicker">Free Public API</span><h2 class="vp-home-heading">Discover Free on Audius</h2></div></div>' +
          '<div class="vp-history-empty">' + esc(state.audiusError) + '</div>' +
        '</section>'
      );
    }
    if (!state.audiusResults.length) return '';

    const rowsHtml = state.audiusResults.map((tr, idx) => {
      const saved = isSavedOffline(tr.url, tr.id);
      const inPl = isInMyPlaylist(tr.id);
      const thumbHtml = tr.coverUrl
        ? '<img class="vp-row-cover" data-hc-thumb="1" data-hc-kind="music" src="' + esc(tr.coverUrl) + '" alt="" loading="lazy" decoding="async" />'
        : '<span class="vp-row-icon vp-row-icon--music" aria-hidden="true">' + ICONS.music + '</span>';
      return (
        '<div class="vp-tr" role="row" tabindex="0" data-row-id="' + esc(tr.id) + '" data-audius-idx="' + idx + '">' +
          '<div class="vp-td vp-td--num" role="cell">' +
            '<span class="vp-num-text">' + (idx + 1) + '</span>' +
            '<span class="vp-num-hover" aria-hidden="true">' + ICONS.play + '</span>' +
            '<span class="vp-eq" aria-hidden="true"><i></i><i></i><i></i></span>' +
          '</div>' +
          '<div class="vp-td vp-td--title" role="cell">' +
            thumbHtml +
            '<div class="vp-row-text">' +
              '<span class="vp-row-title">' + esc(tr.title) + (saved ? ' <span class="vp-resume-badge">Saved Offline</span>' : '') + '</span>' +
              '<span class="vp-row-sub">' + esc(tr.subtitle) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="vp-td vp-td--cat" role="cell">Audius</div>' +
          '<div class="vp-td vp-td--dur" role="cell">' + esc(tr.durationLabel) + '</div>' +
          '<div class="vp-td vp-td--actions" role="cell">' +
            '<button type="button" class="vp-action-btn" data-audius-play="' + idx + '">Play</button>' +
            '<button type="button" class="vp-action-btn vp-queue-add-btn" data-audius-queue="' + idx + '" aria-label="Add ' + esc(tr.title) + ' to queue" title="Add to Queue">+ Queue</button>' +
            '<button type="button" class="vp-action-btn vp-pl-btn' + (inPl ? ' is-saved' : '') + '" data-playlist-id="' + esc(tr.id) + '" data-audius-pl="' + idx + '" aria-pressed="' + (inPl ? 'true' : 'false') + '">' + (inPl ? 'In Playlist ✓' : '+ Playlist') + '</button>' +
            '<button type="button" class="vp-action-btn vp-save-btn' + (saved ? ' is-saved' : '') + '" data-offline-id="' + esc(tr.id) + '" data-offline-url="' + esc(tr.url) + '" data-audius-save="' + idx + '" aria-pressed="' + (saved ? 'true' : 'false') + '">' + (saved ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>' : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>') + '</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    return (
      '<section id="vpAudiusSection" class="vp-audius-section" aria-label="Discover Free on Audius">' +
        '<div class="vp-home-sec-head"><div><span class="vp-kicker">Live Free Streaming · Audius Public API</span><h2 class="vp-home-heading">Discover Free on Audius (' + state.audiusResults.length + ')</h2></div></div>' +
        '<div class="vp-table" role="table" aria-label="Audius free tracks">' +
          '<div class="vp-table-body" role="rowgroup">' + rowsHtml + '</div>' +
        '</div>' +
      '</section>'
    );
  }

  function renderAudiusSearchBlock() {
    const stage = document.getElementById('vpStage');
    if (!stage || state.searchQuery.trim().length < 2) return;
    const existing = document.getElementById('vpAudiusSection');
    const html = renderAudiusBlockHtml();
    if (existing) {
      if (html) {
        const tmp = document.createElement('div');
        tmp.innerHTML = html;
        existing.replaceWith(tmp.firstElementChild);
      } else {
        existing.remove();
      }
    } else if (html) {
      stage.insertAdjacentHTML('beforeend', html);
    }
    const sec = document.getElementById('vpAudiusSection');
    if (sec) wireAudiusEvents(sec);
    highlightActiveRows();
  }

  function wireAudiusEvents(root) {
    const audiusQueue = state.audiusResults.map(toAudioTrack);
    root.querySelectorAll('[data-audius-idx]').forEach((row) => {
      row.addEventListener('click', () => {
        const tr = state.audiusResults[Number(row.dataset.audiusIdx)];
        if (tr) playAudioTrack(toAudioTrack(tr), audiusQueue);
      });
    });
    root.querySelectorAll('[data-audius-play]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const tr = state.audiusResults[Number(btn.dataset.audiusPlay)];
        if (tr) playAudioTrack(toAudioTrack(tr), audiusQueue);
      });
    });
    root.querySelectorAll('[data-audius-queue]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const tr = state.audiusResults[Number(btn.dataset.audiusQueue)];
        if (tr) addToUpNextQueue(tr);
      });
    });
    root.querySelectorAll('[data-audius-pl]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const tr = state.audiusResults[Number(btn.dataset.audiusPl)];
        if (tr) toggleMyPlaylist(tr);
      });
    });
    root.querySelectorAll('[data-audius-save]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const tr = state.audiusResults[Number(btn.dataset.audiusSave)];
        if (tr) toggleSaveOffline(tr);
      });
    });
  }

  /* =========================
     LEGAL HD CINEMA (FACADE GRID, DUAL THEATER MODAL & SAFEGUARDED hc_cinema_state_v1)
     ========================= */
  function normalizeCinemaState(raw) {
    const out = { watchlist: {}, watched: {}, notes: {} };
    if (!raw || typeof raw !== 'object') return out;
    if (raw.watchlist && typeof raw.watchlist === 'object') {
      for (const [k, v] of Object.entries(raw.watchlist)) {
        if (v) out.watchlist[String(k)] = true;
      }
    }
    if (raw.watched && typeof raw.watched === 'object') {
      for (const [k, v] of Object.entries(raw.watched)) {
        if (v) out.watched[String(k)] = true;
      }
    }
    if (raw.notes && typeof raw.notes === 'object') {
      for (const [k, v] of Object.entries(raw.notes)) {
        const s = String(v || '').trim().slice(0, 160);
        if (s) out.notes[String(k)] = s;
      }
    }
    return out;
  }

  function readCinemaState() {
    try {
      const parsed = JSON.parse(localStorage.getItem(CINEMA_STATE_KEY) || 'null');
      return normalizeCinemaState(parsed);
    } catch (_) {
      return { watchlist: {}, watched: {}, notes: {} };
    }
  }

  function saveCinemaState() {
    try {
      const clean = normalizeCinemaState(state.cinemaState);
      state.cinemaState = clean;
      localStorage.setItem(CINEMA_STATE_KEY, JSON.stringify(clean));
    } catch (_) {
      // Safeguarded against QuotaExceededError or private browsing storage restrictions
    }
  }

  async function ensureCinemaLoaded() {
    if (state.cinemaItems.length) return state.cinemaItems;
    return dedupeLoad('cinema', async () => {
      try {
        const res = await fetch(CINEMA_URL);
        if (res.ok) {
          const data = await res.json();
          const list = Array.isArray(data?.items) ? data.items : [];
          for (let i = 0; i < list.length; i++) {
            const f = list[i];
            f._searchText = [f.title, f.tamilTitle, f.director, f.shelf, f.curatorNote, f.channel].join(' ').toLowerCase();
          }
          state.cinemaItems = list;
        }
      } catch (_) {}
      return state.cinemaItems;
    });
  }

  function getCinemaSeriesPeers(film) {
    if (!film || !film.playlistGroup) return [];
    const peers = (state.cinemaItems || []).filter((x) => x.playlistGroup === film.playlistGroup);
    return peers.length > 1 ? peers : [];
  }

  let cinemaHudTimer = null;
  function flashCinemaHud() {
    const dlg = document.getElementById('vpCinemaDialog');
    if (!dlg) return;
    dlg.classList.add('is-hud-visible');
    if (cinemaHudTimer) clearTimeout(cinemaHudTimer);
    cinemaHudTimer = setTimeout(() => dlg.classList.remove('is-hud-visible'), 3200);
  }

  function postCinemaYtCommand(funcName) {
    const iframe = document.querySelector('#vpCinemaStage iframe');
    if (!iframe || !iframe.contentWindow) return;
    try {
      iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: funcName, args: '' }), '*');
    } catch (_) {}
  }

  function updateCinemaModalStateUI() {
    const film = state.activeCinemaFilm;
    if (!film) return;
    const wlBtn = document.getElementById('vpCinemaWatchlistBtn');
    const playBtn = document.getElementById('vpCinemaPlayToggleBtn');
    const prevBtn = document.getElementById('vpCinemaPrevPartBtn');
    const nextBtn = document.getElementById('vpCinemaNextPartBtn');
    const inWl = Boolean(state.cinemaState.watchlist[film.id]);
    if (wlBtn) {
      wlBtn.classList.toggle('is-active', inWl);
      wlBtn.setAttribute('aria-pressed', inWl ? 'true' : 'false');
    }
    if (playBtn) {
      playBtn.innerHTML = state.cinemaPaused ? ICONS.play : ICONS.pause;
    }
    const peers = getCinemaSeriesPeers(film);
    const pIdx = peers.findIndex((x) => x.id === film.id);
    if (prevBtn) prevBtn.hidden = !(peers.length > 1 && pIdx > 0);
    if (nextBtn) nextBtn.hidden = !(peers.length > 1 && pIdx >= 0 && pIdx < peers.length - 1);
  }

  function openCinemaTheater(film) {
    if (!film) return;
    const modal = document.getElementById('vpCinemaModal');
    const stageEl = document.getElementById('vpCinemaStage');
    if (!modal || !stageEl) return;

    pauseAllExcept(null);
    updatePlayerUI();

    state.activeCinemaFilm = film;
    state.cinemaPaused = false;

    // Mount clean full-bleed player ONLY on user click (Facade Pattern, zero text clutter)
    stageEl.innerHTML = '';
    const srcMp4 = film.streamUrl || film.mp4Url || '';
    if (film.sourceType === 'mp4' && srcMp4) {
      const vid = document.createElement('video');
      vid.controls = true;
      vid.autoplay = true;
      vid.playsInline = true;
      vid.src = srcMp4;
      stageEl.appendChild(vid);
    } else if (film.sourceType === 'vimeo' && film.vimeoId) {
      const iframe = document.createElement('iframe');
      iframe.src = 'https://player.vimeo.com/video/' + encodeURIComponent(film.vimeoId) + '?autoplay=1&dnt=1';
      iframe.title = film.title || 'Ad-Free Conscious Cinema';
      iframe.allow = 'autoplay; fullscreen; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      stageEl.appendChild(iframe);
    } else if (film.youtubeId) {
      const iframe = document.createElement('iframe');
      const originParam = (window.location && window.location.origin && window.location.origin.startsWith('http'))
        ? ('&origin=' + encodeURIComponent(window.location.origin))
        : '';
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(film.youtubeId) + '?autoplay=1&rel=0&playsinline=1&iv_load_policy=3&enablejsapi=1' + originParam;
      iframe.title = film.title || 'Legal HD Cinema';
      iframe.allow = 'autoplay; fullscreen; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      stageEl.appendChild(iframe);
    }

    updateCinemaModalStateUI();
    modal.hidden = false;
    flashCinemaHud();
  }

  function closeCinemaTheater() {
    const modal = document.getElementById('vpCinemaModal');
    const stageEl = document.getElementById('vpCinemaStage');
    if (cinemaHudTimer) { clearTimeout(cinemaHudTimer); cinemaHudTimer = null; }
    if (stageEl) {
      stageEl.querySelectorAll('video').forEach((v) => { try { v.pause(); v.src = ''; } catch (_) {} });
      stageEl.innerHTML = '';
    }
    if (modal) modal.hidden = true;
    state.activeCinemaFilm = null;
    if (state.view === 'cinema') renderCurrentView();
  }

  function renderCinemaView(stage) {
    const items = state.cinemaItems || [];
    const q = state.searchQuery.trim().toLowerCase();
    const wlCount = items.filter((f) => state.cinemaState.watchlist[f.id]).length;
    const afCount = items.filter((f) => Boolean(f.adFree)).length;

    const langTabs = [
      ['all', 'All'],
      ['en', 'English'],
      ['ta', 'தமிழ்']
    ];
    const shelfTabs = [
      ['all', 'All (' + items.length + ')'],
      ['ad-free', 'Ad-Free Only (' + afCount + ')'],
      ['Society, Truth & Freedom', 'Society, Truth & Freedom'],
      ['Identity & The Human Mind', 'Identity & The Human Mind'],
      ['Deep Inquiry & Consciousness', 'Deep Inquiry & Consciousness'],
      ['Time, Love & Human Stories', 'Time, Love & Human Stories'],
      ['Sufi & Qawwali', 'Sufi & Qawwali'],
      ['watchlist', 'My Watchlist (' + wlCount + ')']
    ];

    let filtered = items.slice();
    if (state.cinemaLangFilter !== 'all') {
      filtered = filtered.filter((f) => f.language === state.cinemaLangFilter);
    }
    if (state.cinemaFilter === 'watchlist') {
      filtered = filtered.filter((f) => Boolean(state.cinemaState.watchlist[f.id]));
    } else if (state.cinemaFilter === 'ad-free') {
      filtered = filtered.filter((f) => Boolean(f.adFree));
    } else if (state.cinemaFilter !== 'all') {
      filtered = filtered.filter((f) => (f.shelf || f.category) === state.cinemaFilter);
    }
    if (q) {
      filtered = filtered.filter((f) =>
        [f.title, f.tamilTitle, f.director, f.channel, f.shelf, f.curatorNote, f.playlistGroup].join(' ').toLowerCase().includes(q)
      );
    }

    const tabsHtml =
      '<div class="vp-cinema-filter-stack">' +
        '<div class="vp-filters" role="group" aria-label="Filter Cinema by language">' +
          langTabs.map(([k, lbl]) =>
            '<button type="button" class="vp-pill vp-pill--sm' + (state.cinemaLangFilter === k ? ' is-active' : '') + '" data-cinema-lang="' + esc(k) + '">' + esc(lbl) + '</button>'
          ).join('') +
        '</div>' +
        '<div class="vp-filters" role="group" aria-label="Filter Cinema by shelf">' +
          shelfTabs.map(([k, lbl]) =>
            '<button type="button" class="vp-pill' + (state.cinemaFilter === k ? ' is-active' : '') + '" data-cinema-filter="' + esc(k) + '">' + esc(lbl) + '</button>'
          ).join('') +
        '</div>' +
      '</div>';

    const cardsHtml = filtered.length
      ? '<div class="vp-cinema-grid">' + filtered.map((f) => {
          const posterUrl = f.posterUrl || (f.sourceType === 'youtube' && f.youtubeId
            ? ('https://i.ytimg.com/vi/' + encodeURIComponent(f.youtubeId) + '/hqdefault.jpg')
            : '');
          const inWl = Boolean(state.cinemaState.watchlist[f.id]);
          const langLabel = f.language === 'ta' ? 'தமிழ்' : ({ pa: 'ਪੰਜਾਬੀ', ur: 'اردو', hi: 'हिन्दी' }[f.language] || 'EN');
          const metaLine = [f.director || f.channel, f.year ? String(f.year) : '', f.durationMin ? (f.durationMin + ' min') : ''].filter(Boolean).join(' · ');

          return (
            '<article class="vp-cinema-card" data-cinema-id="' + esc(f.id) + '">' +
              '<button type="button" class="vp-cinema-poster-btn" data-cinema-play="' + esc(f.id) + '" aria-label="Play ' + esc(f.title) + '">' +
                (posterUrl ? '<img class="vp-cinema-poster" data-hc-thumb="1" data-hc-kind="meditation" src="' + esc(posterUrl) + '" alt="" loading="lazy" decoding="async" />' : '') +
                '<span class="vp-cinema-lang-pill">' + langLabel + '</span>' +
                (f.adFree
                  ? '<span class="vp-cinema-hd-pill vp-cinema-adfree-pill">Ad-Free</span>'
                  : '<span class="vp-cinema-hd-pill">' + esc(f.resolution || 'HD') + '</span>') +
                '<span class="vp-cinema-play-badge" aria-hidden="true"><span>' + ICONS.play + '</span></span>' +
              '</button>' +
              '<div class="vp-cinema-body">' +
                '<div class="vp-cinema-group-row">' +
                  '<span class="vp-cinema-group">' + esc(f.shelf || f.playlistGroup || 'Cinema') + '</span>' +
                '</div>' +
                '<h3 class="vp-cinema-title">' + esc(f.title) + '</h3>' +
                (f.tamilTitle ? '<div class="vp-cinema-ta">' + esc(f.tamilTitle) + '</div>' : '') +
                (metaLine ? '<div class="vp-cinema-meta">' + esc(metaLine) + '</div>' : '') +
                (f.curatorNote ? '<p class="vp-cinema-note">' + esc(f.curatorNote) + '</p>' : '') +
                '<div class="vp-cinema-card-actions">' +
                  '<button type="button" class="vp-action-btn" data-cinema-play="' + esc(f.id) + '">Play Now</button>' +
                  '<button type="button" class="vp-action-btn' + (inWl ? ' is-saved' : '') + '" data-cinema-wl="' + esc(f.id) + '">' + (inWl ? 'Watchlist ✓' : '+ Watchlist') + '</button>' +
                  '<button type="button" class="vp-action-btn" data-cinema-share="' + esc(f.id) + '">Copy Link</button>' +
                '</div>' +
              '</div>' +
            '</article>'
          );
        }).join('') + '</div>'
      : '<div class="vp-empty">' +
          '<p>No films match this filter combination.</p>' +
          '<button type="button" id="vpCinemaResetBtn" class="vp-play-all-btn" style="margin-top:10px;">Reset Filters</button>' +
        '</div>';

    stage.innerHTML = tabsHtml + cardsHtml;
    hcBindThumbFallbacks(stage);

    stage.querySelectorAll('[data-cinema-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextLang = btn.dataset.cinemaLang || 'all';
        state.cinemaLangFilter = nextLang;
        if (nextLang === 'ta' && state.cinemaFilter === 'ad-free') state.cinemaFilter = 'all';
        renderCurrentView();
      });
    });
    stage.querySelectorAll('[data-cinema-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextShelf = btn.dataset.cinemaFilter || 'all';
        state.cinemaFilter = nextShelf;
        if (nextShelf === 'ad-free' && state.cinemaLangFilter === 'ta') state.cinemaLangFilter = 'all';
        renderCurrentView();
      });
    });
    stage.querySelector('#vpCinemaResetBtn')?.addEventListener('click', () => {
      state.cinemaLangFilter = 'all';
      state.cinemaFilter = 'all';
      renderCurrentView();
    });
    stage.querySelectorAll('[data-cinema-share]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const film = films.find((x) => x.id === btn.dataset.cinemaShare);
        const shareUrl = window.location.origin + window.location.pathname + '#cinema';
        copyShareLink(shareUrl, film ? film.title : 'Cinema');
      });
    });
    stage.querySelectorAll('[data-cinema-play]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const film = state.cinemaItems.find((x) => x.id === btn.dataset.cinemaPlay);
        if (film) openCinemaTheater(film);
      });
    });
    stage.querySelectorAll('[data-cinema-wl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fid = btn.dataset.cinemaWl;
        if (!fid) return;
        if (state.cinemaState.watchlist[fid]) delete state.cinemaState.watchlist[fid];
        else state.cinemaState.watchlist[fid] = true;
        saveCinemaState();
        renderCurrentView();
      });
    });
  }

  function renderCurrentView() {
    const stage = document.getElementById('vpStage');
    if (!stage || !state.catalog) return;
    disconnectListBatchObserver();

    if (state.view === 'human-tamil') {
      state.visibleItems = [];
      state.renderedRowCount = 0;
      updateHeader([]);
      const tamilTrack = {
        id: 'ab-human-ta-full',
        title: 'மனிதன் — நீ தனியாக இருக்கும்போது (Tamil Audiobook)',
        subtitle: 'அக்மல் முகமது ஜாபிர் · 3:27:16 · தமிழ் ஒலிப்புத்தகம்',
        badge: 'Human Tamil',
        section: 'audiobooks',
        subGroup: 'human-tamil',
        kind: 'audio',
        duration: 12436,
        durationLabel: '3:27:16',
        url: 'https://pub-c3d247a37d0849739b34019b16e6492a.r2.dev/audiobooks/the_human_tamil_192k_tagged.mp3'
      };
      stage.innerHTML =
        '<section class="vp-embedded-reader-wrap vp-tamil-reader-shell" aria-label="Human Tamil">' +
          '<div class="vp-tamil-hero">' +
            '<img class="vp-tamil-hero-cover" src="./books/human-cover.svg" alt="மனிதன் — தமிழ் நூல் அட்டை" />' +
            '<div class="vp-tamil-hero-copy">' +
              '<span class="vp-tamil-hero-badge">27 தமிழ் அத்தியாயங்கள் · 3:27:16 தமிழ் ஒலிப்புத்தகம்</span>' +
              '<h3>மனிதன் — நீ தனியாக இருக்கும்போது (Human Tamil)</h3>' +
              '<p>அக்மல் முகமது ஜாபிர் · Pure Tamil Audiobook &amp; Interactive Reader</p>' +
              '<div class="vp-tamil-hero-actions">' +
                '<button type="button" class="vp-routine-start" id="vpHumanTamilPlayBtn">' + ICONS.play + '<span>Play Tamil Audio</span></button>' +
                '<a class="vp-action-btn" href="./books/human-when-you-are-alone-tamil.html">Open Full Page</a>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<iframe class="vp-embedded-reader" src="./books/human-when-you-are-alone-tamil.html" title="Human Tamil Reader"></iframe>' +
        '</section>';
      const playBtn = document.getElementById('vpHumanTamilPlayBtn');
      if (playBtn) {
        playBtn.addEventListener('click', () => {
          playAudioTrack(tamilTrack, [tamilTrack]);
        });
      }
      return;
    }

    if (state.view === 'letter-to-son') {
      state.visibleItems = [];
      state.renderedRowCount = 0;
      updateHeader([]);
      stage.innerHTML =
        '<section class="vp-embedded-reader-wrap" aria-label="Letter to Son">' +
          '<div class="vp-embedded-reader-bar">' +
            '<div>' +
              '<h3>Imam Ali\'s Letter 31 — Letter to Son</h3>' +
              '<p>Arabic, English &amp; Tamil reader with English audiobook</p>' +
            '</div>' +
            '<a class="vp-action-btn" href="./human-knowledge/ali-letter-31.html">Open Full Page</a>' +
          '</div>' +
          '<iframe class="vp-embedded-reader" src="./human-knowledge/ali-letter-31.html" title="Imam Ali Letter 31 — Letter to Son"></iframe>' +
        '</section>';
      return;
    }

    if (state.view === 'home' && !state.searchQuery.trim()) {
      state.visibleItems = state.allItems.filter((it) => it.section === 'breathwork');
      state.renderedRowCount = 0;
      updateHeader(state.visibleItems);
      renderHomeView(stage);
      hcBindThumbFallbacks(stage);
      highlightActiveRows();
      return;
    }

    if (state.view === 'cinema' && !state.searchQuery.trim()) {
      state.visibleItems = [];
      state.renderedRowCount = 0;
      updateHeader(state.cinemaItems);
      renderCinemaView(stage);
      return;
    }

    if (state.view === 'settings' && !state.searchQuery.trim()) {
      state.visibleItems = [];
      state.renderedRowCount = 0;
      updateHeader(state.visibleItems);
      renderSettingsView(stage);
      return;
    }

    const items = getFilteredItems();
    state.visibleItems = items;
    updateHeader(items);

    const continueHtml = renderContinueBanner();
    const aiFeelHtml = renderAiFeelAndUnifiedGroupsHtml();
    const filtersHtml = renderFilterPills();
    const audiusHtml = renderAudiusBlockHtml();

    if (!items.length) {
      state.renderedRowCount = 0;
      stage.innerHTML =
        continueHtml +
        aiFeelHtml +
        filtersHtml +
        (aiFeelHtml ? '' : '<div class="vp-empty">' +
          (state.searchQuery.trim()
            ? 'No HeartClear tracks, surahs, or chapters match "' + esc(state.searchQuery.trim()) + '".'
            : (state.view === 'music' && state.musicFilter === 'user-songs'
              ? 'No local songs imported yet. Tap "+ Add My Own Songs" above to import MP3/M4A files from your phone.'
              : 'No items match this filter.')) +
        '</div>') +
        audiusHtml;
      wireStageEvents(stage);
      const asec = document.getElementById('vpAudiusSection');
      if (asec) wireAudiusEvents(asec);
      return;
    }

    const initialLimit = Math.max(LIST_CHUNK_SIZE, state.musicDisplayLimit || LIST_CHUNK_SIZE);
    const displayedItems = items.length > initialLimit ? items.slice(0, initialLimit) : items;
    state.renderedRowCount = displayedItems.length;
    const progressMap = readAllProgress();
    const rowsHtml = displayedItems.map((item, idx) => renderTrackRowHtml(item, idx, progressMap)).join('');

    const remaining = items.length - displayedItems.length;
    const showMoreHtml = remaining > 0
      ? '<div id="vpListSentinel" class="vp-show-more-wrap"><button type="button" id="vpShowMoreBtn" class="vp-portal-btn">Load Next ' + Math.min(LIST_CHUNK_SIZE, remaining) + ' (' + remaining + ' remaining)</button></div>'
      : '';
    const pacerHtml = renderBreathPacerHtml();

    stage.innerHTML =
      continueHtml +
      aiFeelHtml +
      pacerHtml +
      filtersHtml +
      '<div class="vp-table" role="table" aria-label="Library items" data-total-count="' + items.length + '" data-rendered-count="' + displayedItems.length + '">' +
        '<div class="vp-table-head" role="row">' +
          '<div class="vp-th vp-th--num" role="columnheader">#</div>' +
          '<div class="vp-th vp-th--title" role="columnheader">Title</div>' +
          '<div class="vp-th vp-th--cat" role="columnheader">Category</div>' +
          '<div class="vp-th vp-th--dur" role="columnheader">Duration</div>' +
          '<div class="vp-th vp-th--actions" role="columnheader">Actions</div>' +
        '</div>' +
        '<div id="vpTableBody" class="vp-table-body" role="rowgroup">' + rowsHtml + '</div>' +
      '</div>' +
      showMoreHtml +
      audiusHtml;

    wireStageEvents(stage);
    hcBindThumbFallbacks(stage);
    attachListBatchObserver(items.length);
    if (pacerHtml) updateBreathPacerDOM();
    const asec = document.getElementById('vpAudiusSection');
    if (asec) wireAudiusEvents(asec);
    highlightActiveRows();
  }

  function activateItem(item) {
    if (!item) return;
    if (item.kind === 'audio' && item.url) {
      const queue = getPlayableAudioQueue(state.visibleItems.length ? state.visibleItems : state.allItems.filter((x) => x.section === item.section));
      const track = toAudioTrack(item);
      if (state.currentTrack && state.currentTrack.id === track.id && audioEl.src) {
        togglePlayPause();
        return;
      }
      playAudioTrack(track, queue.length ? queue : [track]);
    } else if (item.kind === 'book' && item.url) {
      recordHistory({
        id: item.id,
        type: 'book',
        section: 'read',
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
        resetListChunkWindow();
        if (type === 'all') {
          state.allFilter = val;
          if (val !== 'podcasts') state.podcastShowFilter = 'all';
        }
        else if (type === 'podcast-lang') {
          state.podcastLangFilter = val;
          state.podcastShowFilter = 'all';
        }
        else if (type === 'podcast-show') state.podcastShowFilter = val;
        else if (type === 'med') state.medFilter = val;
        else if (type === 'music-lang') {
          state.musicLangTab = val;
          state.musicPlaylistFilter = 'all';
          if (state.musicFilter !== 'latest' && state.musicFilter !== 'all') {
            state.musicFilter = 'latest';
          }
        }
        else if (type === 'music-playlist') {
          state.musicPlaylistFilter = val;
          if (val !== 'all') state.musicFilter = 'latest';
        }
        else if (type === 'music') {
          state.musicFilter = val;
          if (val === 'lang:Tamil') state.musicLangTab = 'tamil';
          else if (val === 'lang:English') state.musicLangTab = 'english';
          else if (val === 'lang:Hindi' || val === 'lang:Soundtracks') state.musicLangTab = 'other';
          else if (val === 'latest' || val === 'all' || val === 'kitchen-radio') state.musicLangTab = 'all';
          if (val !== 'latest' && val !== 'all') state.musicPlaylistFilter = 'all';
        }
        else if (type === 'composer') {
          state.musicComposerFilter = val;
          if (state.musicFilter === 'playlist' || state.musicFilter === 'offline' || state.musicFilter === 'user-songs') {
            state.musicFilter = 'latest';
          }
        }
        else if (type === 'era') {
          state.musicEraFilter = val;
          if (state.musicFilter === 'playlist' || state.musicFilter === 'offline' || state.musicFilter === 'user-songs') {
            state.musicFilter = 'latest';
          }
        }
        else if (type === 'mood') {
          state.musicMoodFilter = val;
          if (state.musicFilter === 'playlist' || state.musicFilter === 'offline' || state.musicFilter === 'user-songs') {
            state.musicFilter = 'latest';
          }
        }
        else if (type === 'age') {
          state.musicAgeFilter = val;
          if (state.musicFilter === 'playlist' || state.musicFilter === 'offline' || state.musicFilter === 'user-songs') {
            state.musicFilter = 'latest';
          }
        }
        else if (type === 'scripture') state.scriptureFilter = val;
        else if (type === 'audiobook') state.audiobookFilter = val;
        renderCurrentView();
      });
    });

    const plSelect = document.getElementById('vpMusicPlaylistSelect');
    if (plSelect) {
      plSelect.addEventListener('change', () => {
        state.musicPlaylistFilter = plSelect.value || 'all';
        if (state.musicPlaylistFilter !== 'all') state.musicFilter = 'latest';
        resetListChunkWindow();
        renderCurrentView();
      });
    }

    const albSelect = document.getElementById('vpMusicAlbumSelect');
    if (albSelect) {
      albSelect.addEventListener('change', () => {
        state.musicAlbumFilter = albSelect.value || 'all';
        if (state.musicAlbumFilter !== 'all') state.musicFilter = 'latest';
        resetListChunkWindow();
        renderCurrentView();
      });
    }

    document.getElementById('vpAddSongsBtn')?.addEventListener('click', () => {
      document.getElementById('vpAddSongsInput')?.click();
    });

    document.getElementById('vpShowMoreBtn')?.addEventListener('click', () => {
      appendNextListChunk();
    });

    root.querySelectorAll('[data-pacer-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.pacerMode = btn.dataset.pacerMode || '478';
        pacerPhaseIdx = 0;
        pacerPhaseStart = Date.now();
        renderCurrentView();
      });
    });

    document.getElementById('vpPacerToggleBtn')?.addEventListener('click', () => {
      if (state.pacerRunning) stopBreathPacer();
      else startBreathPacer();
    });

    // Universal HeartClear Bar: AI Feel & Unified Cinema/Reels handlers (100% in-app)
    root.querySelector('#vpPlayAiFlowBtn')?.addEventListener('click', (ev) => {
      const ids = (ev.currentTarget.dataset.flowIds || '').split(',').filter(Boolean);
      const tracks = ids.map((id) => state.allItems.find((x) => x.id === id)).filter(Boolean).map(toAudioTrack);
      if (tracks.length) playAudioTrack(tracks[0], tracks, { resume: false });
    });
    root.querySelector('#vpAiEnterFocusBtn')?.addEventListener('click', enterFlowState);
    root.querySelectorAll('[data-ai-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const it = state.allItems.find((x) => x.id === btn.dataset.aiTrack);
        if (it) activateItem(it);
      });
    });
    root.querySelectorAll('[data-unified-cinema]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const film = (state.cinemaItems || []).find((x) => x.id === btn.dataset.unifiedCinema);
        if (film) openCinemaTheater(film);
      });
    });
    root.querySelectorAll('[data-ai-reel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rid = btn.dataset.aiReel;
        state.reelsLangFilter = 'all';
        state.reelsCatFilter = 'all';
        navigate('reels');
        if (rid) {
          setTimeout(() => {
            const target = document.querySelector('#vpReelsFeed .vp-reel-slide[data-reel-id="' + CSS.escape(rid) + '"]');
            if (target) target.scrollIntoView({ behavior: 'smooth' });
          }, 120);
        }
      });
    });

    root.querySelectorAll('[data-resume-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.allItems.find((x) => x.id === btn.dataset.resumeId);
        if (item) activateItem(item);
      });
    });

    root.querySelectorAll('[data-scripture-audio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [trad, lang] = btn.dataset.scriptureAudio.split(':');
        setScriptureAudioLang(trad, lang);
      });
    });

    // Single delegated listener on #vpTableBody so incremental 40-row appends need zero per-row listener wiring
    const tbody = document.getElementById('vpTableBody');
    if (tbody) {
      tbody.addEventListener('click', (ev) => {
        const target = ev.target;
        if (!target || typeof target.closest !== 'function') return;
        if (target.closest('[data-routine-star]')) return;
        if (target.closest('[data-row-link]')) {
          ev.stopPropagation();
          return;
        }
        const pinBtn = target.closest('[data-pin-id]');
        if (pinBtn) {
          ev.stopPropagation();
          const item = state.visibleItems.find((x) => x.id === pinBtn.dataset.pinId) || state.allItems.find((x) => x.id === pinBtn.dataset.pinId);
          if (item) openPinModal(item);
          return;
        }
        const queueBtn = target.closest('[data-queue-add-id]');
        if (queueBtn) {
          ev.stopPropagation();
          const item = state.visibleItems.find((x) => x.id === queueBtn.dataset.queueAddId) || state.allItems.find((x) => x.id === queueBtn.dataset.queueAddId);
          if (item) addToUpNextQueue(item);
          return;
        }
        const plBtn = target.closest('[data-playlist-id]');
        if (plBtn && plBtn.dataset.audiusPl == null) {
          ev.stopPropagation();
          const item = state.visibleItems.find((x) => x.id === plBtn.dataset.playlistId) || state.allItems.find((x) => x.id === plBtn.dataset.playlistId);
          if (item) toggleMyPlaylist(item);
          return;
        }
        const delBtn = target.closest('[data-delete-user-song]');
        if (delBtn) {
          ev.stopPropagation();
          deleteUserSong(delBtn.dataset.deleteUserSong);
          return;
        }
        const readBtn = target.closest('[data-read-scripture]');
        if (readBtn) {
          ev.stopPropagation();
          const [trad, num] = readBtn.dataset.readScripture.split(':');
          openScriptureReader(trad, Number(num));
          return;
        }
        const offlineBtn = target.closest('[data-offline-id]');
        if (offlineBtn && offlineBtn.dataset.audiusSave == null) {
          ev.stopPropagation();
          const id = offlineBtn.dataset.offlineId;
          const item = state.visibleItems.find((x) => x.id === id) || state.allItems.find((x) => x.id === id);
          toggleSaveOffline(item || offlineBtn.dataset.offlineUrl);
          return;
        }
        const row = target.closest('[data-row-idx]');
        if (row && tbody.contains(row)) {
          const item = state.visibleItems[Number(row.dataset.rowIdx)];
          activateItem(item);
        }
      });

      tbody.addEventListener('keydown', (ev) => {
        if (ev.key !== 'Enter' && ev.key !== ' ') return;
        const row = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-row-idx]') : null;
        if (row && ev.target === row && tbody.contains(row)) {
          ev.preventDefault();
          const item = state.visibleItems[Number(row.dataset.rowIdx)];
          activateItem(item);
        }
      });
    }
  }

  /* =========================
     CONSCIOUS REELS VERTICAL SWIPE PLAYER
     ========================= */
  function readWatchedReels() {
    try {
      const raw = window.localStorage.getItem(WATCHED_REELS_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.filter((x) => typeof x === 'string' && x) : [];
    } catch (_) {
      return [];
    }
  }

  function saveWatchedReels(ids) {
    try {
      window.localStorage.setItem(WATCHED_REELS_KEY, JSON.stringify(Array.from(new Set(ids))));
    } catch (_) {}
    try { window.dispatchEvent(new CustomEvent('hc:watchedReelsChanged')); } catch (_) {}
  }

  function markReelWatched(reelId) {
    if (!reelId) return;
    const current = readWatchedReels();
    if (!current.includes(reelId)) {
      current.push(reelId);
      saveWatchedReels(current);
    }
  }

  function clearWatchedReels() {
    try {
      // Explicit user reset only: record the reset time so cloud sync cannot resurrect old watched IDs.
      window.localStorage.setItem(WATCHED_REELS_RESET_KEY, String(Date.now()));
      window.localStorage.removeItem(WATCHED_REELS_KEY);
    } catch (_) {}
    try { window.dispatchEvent(new CustomEvent('hc:watchedReelsChanged')); } catch (_) {}
  }

  function shuffleArray(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  const REEL_CATEGORIES = ['meditation', 'consciousness', 'awareness', 'life', 'nature', 'wisdom', 'gardening', 'cooking', 'wit'];
  const REEL_CAT_LABELS = {
    meditation: 'Meditation',
    consciousness: 'Consciousness & Mind',
    awareness: 'Awareness',
    life: 'Life',
    nature: 'Nature & Wonders',
    wisdom: 'Inner Wisdom',
    gardening: 'Gardening & DIY',
    cooking: 'Authentic Cooking',
    wit: 'Lightness & Wit'
  };
  const REEL_LANG_LABELS = {
    en: 'English',
    ta: 'தமிழ்'
  };

  function normalizeReelCategory(rawCat, title) {
    const clean = String(rawCat || '').toLowerCase().trim();
    if (REEL_CATEGORIES.includes(clean)) return clean;
    const t = String(title || '').toLowerCase();
    if (/meditat|breath|stillness|silence|calm/.test(t)) return 'meditation';
    if (/nature|ocean|forest|rain|bird|river|mountain/.test(t)) return 'nature';
    if (/aware|mindful|present|presence|now/.test(t)) return 'awareness';
    if (/life|wisdom|truth|human|peace/.test(t)) return 'life';
    return 'consciousness';
  }

  function normalizeReelLanguage(rawLang, title) {
    const clean = String(rawLang || '').toLowerCase().trim();
    if (clean === 'ta' || clean === 'tamil') return 'ta';
    if (clean === 'en' || clean === 'english') return 'en';
    if (/[\u0B80-\u0BFF]/.test(String(title || ''))) return 'ta';
    return 'en';
  }

  const QUARANTINED_REEL_RE = /(?:^|(?<!reels-v2)\/)(?:reel-0(?:0[1-9]|[12]\d|3[0-2])(?:\.mp4)?$)|01_reel_10_car|white[-_\s]?shirt|VID[-_ ]202608(?:19|20)|lv[-_ ]0[-_ ]20260822|my-talks\//i;

  function normalizeReelsList(raw) {
    const list = Array.isArray(raw) ? raw : (Array.isArray(raw?.items) ? raw.items : (Array.isArray(raw?.reels) ? raw.reels : []));
    const seenUrls = new Set();
    const out = [];
    for (let idx = 0; idx < list.length; idx += 1) {
      const item = list[idx];
      if (!item || !item.url || !/^https?:\/\//i.test(String(item.url))) continue;
      const url = String(item.url).trim();
      const id = String(item.id || ('reel-' + String(idx + 101).padStart(3, '0'))).trim();
      const title = String(item.title || ('Conscious Reel ' + (idx + 1))).replace(/_/g, ' ').trim();
      if (seenUrls.has(url)) continue;
      if (QUARANTINED_REEL_RE.test(id) || QUARANTINED_REEL_RE.test(url) || QUARANTINED_REEL_RE.test(title)) continue;
      seenUrls.add(url);
      out.push({
        id,
        title,
        category: normalizeReelCategory(item.category, title),
        language: normalizeReelLanguage(item.language, title),
        url,
        type: String(item.type || 'video/mp4')
      });
    }
    return out;
  }

  function syncReelsFilterPills() {
    document.querySelectorAll('[data-reels-lang]').forEach((btn) => {
      const active = btn.dataset.reelsLang === state.reelsLangFilter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.querySelectorAll('[data-reels-cat]').forEach((btn) => {
      const active = btn.dataset.reelsCat === state.reelsCatFilter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  const FAV_TOPICS_KEY = 'hc_fav_topics';
  const SAVED_REELS_META_KEY = 'hc_saved_reels';

  function loadFavTopics() {
    try {
      const arr = JSON.parse(localStorage.getItem(FAV_TOPICS_KEY) || '[]');
      return Array.isArray(arr) ? arr.map((s) => String(s || '').trim()).filter(Boolean) : [];
    } catch (_) { return []; }
  }
  function saveFavTopics(arr) {
    try { localStorage.setItem(FAV_TOPICS_KEY, JSON.stringify(Array.from(new Set(arr)))); } catch (_) {}
  }
  function loadSavedReelsMeta() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVED_REELS_META_KEY) || '{}');
      return raw && typeof raw === 'object' ? raw : {};
    } catch (_) { return {}; }
  }
  function saveSavedReelsMeta(map) {
    try { localStorage.setItem(SAVED_REELS_META_KEY, JSON.stringify(map || {})); } catch (_) {}
  }

  function loadSavedReels() {
    try {
      const raw = JSON.parse(localStorage.getItem(SAVED_REELS_KEY) || '{}');
      const base = raw && typeof raw === 'object' ? raw : {};
      const meta = loadSavedReelsMeta();
      for (const k of Object.keys(meta)) base[k] = true;
      return base;
    } catch (_) { return {}; }
  }
  function saveSavedReels() {
    try { localStorage.setItem(SAVED_REELS_KEY, JSON.stringify(state.savedReels || {})); } catch (_) {}
  }

  async function runLiveShortsSearch(query) {
    const q = String(query || '').trim();
    state.reelsSearchQuery = q;
    state.reelsLiveResults = [];
    if (!q) {
      renderReelsFeed();
      return;
    }
    state.reelsSearchLoading = true;
    renderReelsDynamicFilterBar();
    const bases = ['http://100.101.165.101:3001', 'http://localhost:3001'];
    let fetched = [];
    for (const base of bases) {
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 12000);
        const res = await fetch(base + '/api/shorts/search?q=' + encodeURIComponent(q), { signal: ctrl.signal });
        clearTimeout(t);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data?.shorts)) {
            fetched = data.shorts.map((s) => ({
              id: 'yt-search-' + s.id,
              youtubeId: s.id,
              title: s.title || 'Short',
              channel: s.channel || 'YouTube',
              category: 'search',
              topic: q,
              language: state.reelsLangFilter === 'ta' ? 'ta' : 'en',
              thumbnail: s.thumbnail || '',
              uploadDate: s.uploadDate || '',
              watchUrl: s.watchUrl || ('https://www.youtube.com/shorts/' + s.id),
            }));
            break;
          }
        }
      } catch (_) {}
    }
    state.reelsSearchLoading = false;
    state.reelsLiveResults = fetched;
    renderReelsFeed();
  }

  function ensureReelsSearchRow(bar) {
    let row = document.getElementById('vpReelsSearchRow');
    if (!row) {
      row = document.createElement('div');
      row.id = 'vpReelsSearchRow';
      row.style.cssText = 'display:flex;align-items:center;gap:6px;padding:0 12px 6px;width:100%;max-width:520px;';
      row.innerHTML =
        '<div style="flex:1;display:flex;align-items:center;background:rgba(20,22,26,.88);border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:4px 10px;gap:6px;">' +
          '<input id="vpReelsSearchInput" type="search" placeholder="Search Shorts..." autocomplete="off" style="flex:1;background:transparent;border:0;outline:0;color:#f3f4f6;font-size:13px;min-width:0;" />' +
          '<button type="button" id="vpReelsSearchClear" aria-label="Clear search" style="display:none;background:transparent;border:0;color:#9ca3af;cursor:pointer;font-size:13px;padding:0 4px;">✕</button>' +
          '<button type="button" id="vpReelsSearchGo" aria-label="Search live Shorts" style="background:#10b981;color:#04120c;border:0;border-radius:999px;padding:3px 9px;font-size:11px;font-weight:700;cursor:pointer;">Search</button>' +
        '</div>' +
        '<button type="button" id="vpReelsPinBtn" style="display:none;background:rgba(16,185,129,.18);color:#10b981;border:1px solid rgba(16,185,129,.45);border-radius:999px;padding:5px 10px;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;">+ Pin</button>';
      bar.parentNode.insertBefore(row, bar);
      const inp = document.getElementById('vpReelsSearchInput');
      const clr = document.getElementById('vpReelsSearchClear');
      const go = document.getElementById('vpReelsSearchGo');
      const pin = document.getElementById('vpReelsPinBtn');
      inp.addEventListener('input', () => {
        state.reelsSearchQuery = inp.value.trim();
        state.reelsLiveResults = [];
        clr.style.display = state.reelsSearchQuery ? 'inline-block' : 'none';
        pin.style.display = state.reelsSearchQuery ? 'inline-block' : 'none';
        renderReelsFeed();
      });
      inp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          runLiveShortsSearch(inp.value);
        }
      });
      go.addEventListener('click', () => runLiveShortsSearch(inp.value));
      clr.addEventListener('click', () => {
        inp.value = '';
        state.reelsSearchQuery = '';
        state.reelsLiveResults = [];
        clr.style.display = 'none';
        pin.style.display = 'none';
        renderReelsFeed();
      });
      pin.addEventListener('click', () => {
        const q = (state.reelsSearchQuery || inp.value || '').trim();
        if (!q) return;
        const favs = loadFavTopics();
        if (!favs.includes(q)) {
          favs.unshift(q);
          saveFavTopics(favs);
        }
        renderReelsDynamicFilterBar();
      });
    }
    const inp = document.getElementById('vpReelsSearchInput');
    const clr = document.getElementById('vpReelsSearchClear');
    const go = document.getElementById('vpReelsSearchGo');
    const pin = document.getElementById('vpReelsPinBtn');
    const q = state.reelsSearchQuery || '';
    if (inp && document.activeElement !== inp && inp.value !== q) inp.value = q;
    if (clr) clr.style.display = q ? 'inline-block' : 'none';
    if (pin) pin.style.display = q ? 'inline-block' : 'none';
    if (go) go.textContent = state.reelsSearchLoading ? '...' : 'Search';
  }

  function postReelYtCommand(slideEl, funcName) {
    const iframe = slideEl?.querySelector('iframe');
    if (!iframe || !iframe.contentWindow) return;
    try {
      iframe.contentWindow.postMessage(JSON.stringify({ event: 'command', func: funcName, args: '' }), '*');
    } catch (_) {}
  }

  function renderReelsDynamicFilterBar() {
    const bar = document.getElementById('vpReelsFilterBar');
    if (!bar || !state.reelsTopics.length) return;
    ensureReelsSearchRow(bar);
    const favs = loadFavTopics();
    const langHtml =
      '<button type="button" class="vp-reels-filter-pill' + (state.reelsLangFilter === 'all' ? ' is-active' : '') + '" data-reels-lang="all">All</button>' +
      '<button type="button" class="vp-reels-filter-pill' + (state.reelsLangFilter === 'en' ? ' is-active' : '') + '" data-reels-lang="en">English</button>' +
      '<button type="button" class="vp-reels-filter-pill' + (state.reelsLangFilter === 'ta' ? ' is-active' : '') + '" data-reels-lang="ta">தமிழ்</button>' +
      '<button type="button" class="vp-reels-filter-pill' + (state.reelsCatFilter === 'saved' ? ' is-active' : '') + '" data-reels-cat="saved">★ Saved</button>' +
      '<span class="vp-reels-filter-sep" aria-hidden="true"></span>';
    const favHtml = favs.map((term) =>
      '<button type="button" class="vp-reels-filter-pill' + ((state.reelsSearchQuery || '').toLowerCase() === term.toLowerCase() ? ' is-active' : '') + '" data-fav-topic="' + esc(term) + '">📌 ' + esc(term) + ' <span data-unpin-topic="' + esc(term) + '" style="margin-left:4px;opacity:.7">×</span></button>'
    ).join('');
    const isTa = state.reelsLangFilter === 'ta';
    const topicHtml =
      '<button type="button" class="vp-reels-filter-pill' + (state.reelsCatFilter === 'all' && !state.reelsSearchQuery ? ' is-active' : '') + '" data-reels-cat="all">' + (isTa ? 'அனைத்தும்' : 'All Topics') + '</button>' +
      '<button type="button" class="vp-reels-filter-pill" id="vpReelsShuffleBtn" title="Shuffle reels">' + (isTa ? '↻ கலக்கு' : '↻ Shuffle') + '</button>' +
      favHtml +
      state.reelsTopics.map((t) =>
        '<button type="button" class="vp-reels-filter-pill' + (state.reelsCatFilter === t.id ? ' is-active' : '') + '" data-reels-cat="' + esc(t.id) + '">' + esc(isTa && t.tamilLabel ? t.tamilLabel : t.label) + '</button>'
      ).join('');
    bar.innerHTML = langHtml + topicHtml;
    bar.querySelector('#vpReelsShuffleBtn')?.addEventListener('click', () => {
      renderReelsFeed();
    });
    bar.querySelectorAll('[data-reels-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reelsLangFilter = btn.dataset.reelsLang || 'all';
        renderReelsFeed();
      });
    });
    bar.querySelectorAll('[data-reels-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reelsCatFilter = btn.dataset.reelsCat || 'all';
        state.reelsSearchQuery = '';
        state.reelsLiveResults = [];
        renderReelsFeed();
      });
    });
    bar.querySelectorAll('[data-unpin-topic]').forEach((xBtn) => {
      xBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const term = xBtn.dataset.unpinTopic;
        saveFavTopics(loadFavTopics().filter((t) => t !== term));
        renderReelsDynamicFilterBar();
      });
    });
    bar.querySelectorAll('[data-fav-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const term = btn.dataset.favTopic || '';
        state.reelsCatFilter = 'all';
        runLiveShortsSearch(term);
      });
    });
  }

  async function ensureReelsLoaded() {
    if (state.reelsLoaded && state.reelsCatalog.length) return state.reelsCatalog;
    return dedupeLoad('reels', async () => {
      let items = [];
      // 1. Primary: Zero-Storage Auto-Refreshing RSS Reels Hub (reels-catalog.json, 0 MB R2)
      try {
        const res = await fetch(REELS_CATALOG_URL, { cache: 'no-cache' });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data?.topics) && data.topics.length) state.reelsTopics = data.topics;
          if (Array.isArray(data?.items) && data.items.length) {
            items = data.items.map((r) => ({
              id: r.id || ('yt-reel-' + r.youtubeId),
              youtubeId: r.youtubeId || '',
              title: r.title || 'Conscious Short',
              channel: r.channel || '',
              category: r.topic || r.category || 'consciousness',
              language: r.language === 'ta' ? 'ta' : 'en',
              thumbnail: r.thumbnail || ('https://i.ytimg.com/vi/' + r.youtubeId + '/hqdefault.jpg'),
              published: r.published || '',
              sourceType: 'youtube'
            })).filter((r) => r.youtubeId);
          }
        }
      } catch (_) {}

      // 2. Fallback: R2 / local direct manifest if reels-catalog.json unavailable
      if (!items.length) {
        try {
          const fbRes = await fetch(REELS_FALLBACK_URL, { cache: 'no-cache' });
          if (fbRes.ok) {
            const fbJson = await fbRes.json();
            items = normalizeReelsList(fbJson);
          }
        } catch (_) {}
      }

      for (let i = 0; i < items.length; i++) {
        const r = items[i];
        r._searchText = [r.title, r.channel, r.category, r.language === 'ta' ? 'tamil' : 'english'].join(' ').toLowerCase();
      }
      state.reelsCatalog = items;
      state.reelsLoaded = true;
      renderReelsDynamicFilterBar();
      updateSidebarCounts();
      return items;
    });
  }

  function clearReelsWatchTimer() {
    if (state.reelsWatchTimer) {
      clearTimeout(state.reelsWatchTimer);
      state.reelsWatchTimer = null;
    }
  }

  function pauseAllReelsVideos() {
    clearReelsWatchTimer();
    if (state.reelsObserver) {
      try { state.reelsObserver.disconnect(); } catch (_) {}
      state.reelsObserver = null;
    }
    const feed = document.getElementById('vpReelsFeed');
    if (feed) {
      feed.querySelectorAll('video').forEach((v) => {
        try { v.pause(); } catch (_) {}
      });
      feed.querySelectorAll('.vp-reel-iframe-slot').forEach((slot) => {
        slot.innerHTML = '';
      });
    }
  }

  function closeReelsScreen() {
    pauseAllReelsVideos();
    const screen = document.getElementById('vpReelsScreen');
    if (screen) screen.hidden = true;
    document.body.classList.remove('is-reels-open');
  }

  function syncReelMuteButtons() {
    const feed = document.getElementById('vpReelsFeed');
    if (!feed) return;
    feed.querySelectorAll('.vp-reel-video').forEach((v) => {
      v.muted = state.reelsMuted;
    });
    feed.querySelectorAll('.vp-reel-mute-btn').forEach((btn) => {
      btn.classList.toggle('is-active', !state.reelsMuted);
      btn.setAttribute('aria-label', state.reelsMuted ? 'Unmute reel' : 'Mute reel');
      const iconWrap = btn.querySelector('.vp-reel-rail-icon');
      const labelEl = btn.querySelector('.vp-reel-rail-label');
      if (iconWrap) iconWrap.innerHTML = state.reelsMuted ? ICONS.volMute : ICONS.volHigh;
      if (labelEl) labelEl.textContent = state.reelsMuted ? 'Muted' : 'Sound';
    });
  }

  function updateReelsCounter(index, total) {
    const el = document.getElementById('vpReelsCounter');
    if (!el) return;
    if (!total) {
      el.textContent = 'Shuffle · 0';
    } else if (index >= total) {
      el.textContent = 'Shuffle · Reshuffling ' + total;
    } else {
      const remaining = Math.max(0, total - index);
      el.textContent = 'Shuffle · ' + (index + 1) + ' / ' + total + ' (' + remaining + ' unseen)';
    }
  }

  function attachReelSrc(videoEl, preloadMode) {
    if (!videoEl) return;
    const src = videoEl.dataset.src;
    if (src && !videoEl.getAttribute('src')) {
      videoEl.setAttribute('src', src);
    }
    if (preloadMode) videoEl.preload = preloadMode;
  }

  function activateReelSlide(slideEl) {
    const feed = document.getElementById('vpReelsFeed');
    if (!feed || !slideEl) return;
    clearReelsWatchTimer();

    const idx = Number(slideEl.dataset.reelIdx);
    const total = state.reelsQueue.length;
    state.reelsActiveIdx = Number.isFinite(idx) ? idx : total;
    updateReelsCounter(state.reelsActiveIdx, total);

    // Destroy ALL off-screen iframes & pause off-screen videos immediately (Facade Pattern)
    feed.querySelectorAll('.vp-reel-slide').forEach((other) => {
      if (other === slideEl) return;
      const ov = other.querySelector('video');
      if (ov && !ov.paused) { try { ov.pause(); } catch (_) {} }
      const oslot = other.querySelector('.vp-reel-iframe-slot');
      if (oslot && oslot.firstChild) oslot.innerHTML = '';
      other.classList.remove('is-paused');
    });

    if (slideEl.dataset.caughtUp === '1') return;

    const reelId = slideEl.dataset.reelId || '';
    if (reelId) reelsShownThisSession.add(reelId);
    const ytId = slideEl.dataset.ytId || '';
    const slot = slideEl.querySelector('.vp-reel-iframe-slot');

    if (ytId && slot) {
      if (!slot.querySelector('iframe')) {
        const originParam = (window.location && window.location.origin && window.location.origin.startsWith('http'))
          ? ('&origin=' + encodeURIComponent(window.location.origin))
          : '';
        const iframe = document.createElement('iframe');
        iframe.className = 'vp-reel-iframe';
        iframe.src =
          'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(ytId) +
          '?autoplay=1&mute=' + (state.reelsMuted ? '1' : '0') +
          '&playsinline=1&controls=0&rel=0&iv_load_policy=3&loop=1&playlist=' + encodeURIComponent(ytId) +
          '&enablejsapi=1' + originParam;
        iframe.title = slideEl.dataset.reelTitle || 'Conscious Short';
        iframe.allow = 'autoplay; fullscreen; picture-in-picture';
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        slot.appendChild(iframe);
      }
      state.reelsWatchTimer = setTimeout(() => {
        if (state.view === 'reels') markReelWatched(reelId);
      }, 3000);
      return;
    }

    const video = slideEl.querySelector('video');
    if (!video) return;
    attachReelSrc(video, 'auto');
    video.muted = state.reelsMuted;
    slideEl.classList.remove('is-paused');
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        state.reelsMuted = true;
        video.muted = true;
        syncReelMuteButtons();
        video.play().catch(() => slideEl.classList.add('is-paused'));
      });
    }
    state.reelsWatchTimer = setTimeout(() => {
      if (state.view === 'reels' && !video.paused) markReelWatched(reelId);
    }, 3000);

    // Preload next 2 video reels so auto-advance and swiping never stall
    const curIdx = Number(slideEl.dataset.reelIdx);
    for (let offset = 1; offset <= 2; offset++) {
      const nextSlide = feed.querySelector('.vp-reel-slide[data-reel-idx="' + (curIdx + offset) + '"]');
      const nextVid = nextSlide?.querySelector('.vp-reel-video');
      if (nextVid) attachReelSrc(nextVid, offset === 1 ? 'auto' : 'metadata');
    }
  }

  function renderReelsFeed() {
    const feed = document.getElementById('vpReelsFeed');
    if (!feed) return;
    pauseAllReelsVideos();
    syncReelsFilterPills();

    const catalog = state.reelsCatalog || [];
    if (!catalog.length) {
      updateReelsCounter(0, 0);
      feed.innerHTML =
        '<div class="vp-reel-slide" data-caught-up="1">' +
          '<div class="vp-reel-caught-up">' +
            '<div class="vp-reel-caught-icon">' + ICONS.reels + '</div>' +
            '<h2>Loading Conscious Reels</h2>' +
            '<p>Unable to reach the R2 reels manifest right now. Check your connection and try again.</p>' +
            '<div class="vp-reel-caught-actions">' +
              '<button type="button" class="vp-play-all-btn" id="vpReelsRetryBtn">Retry</button>' +
              '<button type="button" class="vp-action-btn" id="vpReelsEmptyPortalBtn">Back to Portal</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      document.getElementById('vpReelsRetryBtn')?.addEventListener('click', async () => {
        state.reelsLoaded = false;
        await ensureReelsLoaded();
        renderReelsFeed();
      });
      document.getElementById('vpReelsEmptyPortalBtn')?.addEventListener('click', openPortalOverlay);
      return;
    }

    renderReelsDynamicFilterBar();

    const savedMetaMap = loadSavedReelsMeta();
    const searchQ = String(state.reelsSearchQuery || '').trim().toLowerCase();
    let matching = [];
    if (state.reelsCatFilter === 'saved') {
      const seenSaved = new Set();
      for (const r of catalog) {
        if (state.savedReels[r.id] && !seenSaved.has(r.id)) {
          seenSaved.add(r.id);
          matching.push(r);
        }
      }
      for (const [sid, meta] of Object.entries(savedMetaMap)) {
        if (state.savedReels[sid] && !seenSaved.has(sid) && meta && typeof meta === 'object') {
          seenSaved.add(sid);
          matching.push(meta);
        }
      }
    } else if (searchQ) {
      const localHits = catalog.filter((r) => {
        if (state.reelsLangFilter !== 'all' && r.language !== state.reelsLangFilter) return false;
        const blob = [r.title, r.channel, r.category, r.topic, r.language].join(' ').toLowerCase();
        return blob.includes(searchQ);
      });
      const seenSearch = new Set();
      for (const item of [...(state.reelsLiveResults || []), ...localHits]) {
        const k = item.youtubeId || item.id;
        if (!k || seenSearch.has(k)) continue;
        seenSearch.add(k);
        matching.push(item);
      }
    } else {
      matching = catalog.filter((r) => {
        if (state.reelsLangFilter !== 'all' && r.language !== state.reelsLangFilter) return false;
        if (state.reelsCatFilter !== 'all' && r.category !== state.reelsCatFilter) return false;
        return true;
      });
    }

    if (!matching.length) {
      state.reelsQueue = [];
      state.reelsActiveIdx = 0;
      updateReelsCounter(0, 0);
      const langLbl = state.reelsLangFilter === 'all' ? '' : (REEL_LANG_LABELS[state.reelsLangFilter] || state.reelsLangFilter);
      const catLbl = state.reelsCatFilter === 'all' ? '' : (REEL_CAT_LABELS[state.reelsCatFilter] || state.reelsCatFilter);
      const filterDesc = [langLbl, catLbl].filter(Boolean).join(' · ') || 'this filter';
      feed.innerHTML =
        '<div class="vp-reel-slide" data-caught-up="1">' +
          '<div class="vp-reel-caught-up">' +
            '<div class="vp-reel-caught-icon">' + ICONS.reels + '</div>' +
            '<h2>No reels yet in ' + esc(filterDesc) + '</h2>' +
            '<p>Approve &amp; upload new ' + esc(filterDesc) + ' shorts via the local Reels Curator, or view all live reels now.</p>' +
            '<div class="vp-reel-caught-actions">' +
              '<button type="button" class="vp-play-all-btn" id="vpReelsShowAllBtn">Show All</button>' +
              '<button type="button" class="vp-action-btn" id="vpReelsEmptyPortalBtn">Back to Portal</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      document.getElementById('vpReelsShowAllBtn')?.addEventListener('click', () => {
        state.reelsLangFilter = 'all';
        state.reelsCatFilter = 'all';
        renderReelsFeed();
      });
      document.getElementById('vpReelsEmptyPortalBtn')?.addEventListener('click', openPortalOverlay);
      return;
    }

  function orderReelsFreshFirst(list) {
    // Fresh RSS items (published within 3 days of the newest unseen item) lead, then everything else;
    // reels already shown this session sink within each tier. Diversity shuffling is kept inside each tier.
    const seen = new Set();
    const uniq = (list || []).filter((r) => r && r.id && !seen.has(r.id) && seen.add(r.id));
    const ts = (r) => { const t = Date.parse(r.published || ''); return Number.isFinite(t) ? t : 0; };
    const newest = uniq.reduce((m, r) => Math.max(m, ts(r)), 0);
    const cutoff = newest ? newest - 3 * 86400000 : 0;
    const tiers = [[], [], [], []];
    for (const r of uniq) {
      const fresh = cutoff && ts(r) >= cutoff;
      tiers[(fresh ? 0 : 2) + (reelsShownThisSession.has(r.id) ? 1 : 0)].push(r);
    }
    return tiers.flatMap((t) => diversityShuffleReels(t));
  }

  function diversityShuffleReels(list) {
    // True randomized Fisher-Yates category & channel interleaved shuffle: never starts in deterministic order
    // and avoids repeating either the same category or same creator back-to-back.
    const byCat = new Map();
    for (const r of shuffleArray(list || [])) {
      const cat = String(r.category || r.topic || 'general').toLowerCase();
      if (!byCat.has(cat)) byCat.set(cat, []);
      byCat.get(cat).push(r);
    }
    const result = [];
    let lastCat = '';
    let lastCh = '';
    while (byCat.size > 0) {
      const candidates = shuffleArray(Array.from(byCat.entries()));
      const pick =
        candidates.find(([cat, items]) => cat !== lastCat && String(items[0].channel || '') !== lastCh) ||
        candidates.find(([cat]) => cat !== lastCat) ||
        candidates.find(([, items]) => String(items[0].channel || '') !== lastCh) ||
        candidates[0];
      const [catKey, arr] = pick;
      const item = arr.shift();
      result.push(item);
      lastCat = catKey;
      lastCh = String(item.channel || '');
      if (!arr.length) byCat.delete(catKey);
    }
    return result;
  }

    const watchedSet = new Set(readWatchedReels());
    let unwatched = matching.filter((r) => !watchedSet.has(r.id));
    // Never auto-clear watched history: when nothing is unwatched, the "All caught up" card
    // offers an explicit reset/replay button instead.
    state.reelsQueue = orderReelsFreshFirst(unwatched);
    state.reelsActiveIdx = 0;

    renderReelsDynamicFilterBar();
    const slidesHtml = state.reelsQueue.map((reel, idx) => {
      const topicObj = state.reelsTopics.find((t) => t.id === reel.category);
      const catLabel = topicObj ? topicObj.label : (REEL_CAT_LABELS[reel.category] || reel.category || 'Consciousness');
      const langLabel = reel.language === 'ta' ? 'தமிழ்' : 'EN';
      const isSaved = Boolean(state.savedReels[reel.id]);
      const mediaHtml = reel.youtubeId
        ? '<img data-hc-thumb="1" data-hc-kind="meditation" class="vp-reel-thumb" src="' + esc(reel.thumbnail || ('https://i.ytimg.com/vi/' + reel.youtubeId + '/hqdefault.jpg')) + '" alt="" loading="lazy" decoding="async" />' +
          '<div class="vp-reel-iframe-slot"></div>'
        : '<video class="vp-reel-video" data-src="' + esc(reel.url) + '" preload="metadata" playsinline webkit-playsinline></video>';
      return (
        '<article class="vp-reel-slide" data-reel-idx="' + idx + '" data-reel-id="' + esc(reel.id) + '" data-yt-id="' + esc(reel.youtubeId || '') + '" data-reel-title="' + esc(reel.title) + '">' +
          '<div class="vp-reel-stage">' +
            mediaHtml +
            '<div class="vp-reel-scrim" aria-hidden="true"></div>' +
            '<div class="vp-reel-rail">' +
              '<button type="button" class="vp-reel-rail-btn vp-reel-play-btn" aria-label="Play or pause reel">' +
                '<span class="vp-reel-rail-icon">' + ICONS.pause + '</span>' +
                '<span class="vp-reel-rail-label">Pause</span>' +
              '</button>' +
              '<button type="button" class="vp-reel-rail-btn vp-reel-mute-btn' + (state.reelsMuted ? '' : ' is-active') + '" aria-label="' + (state.reelsMuted ? 'Unmute reel' : 'Mute reel') + '">' +
                '<span class="vp-reel-rail-icon">' + (state.reelsMuted ? ICONS.volMute : ICONS.volHigh) + '</span>' +
                '<span class="vp-reel-rail-label">' + (state.reelsMuted ? 'Muted' : 'Sound') + '</span>' +
              '</button>' +
              '<button type="button" class="vp-reel-rail-btn vp-reel-save-btn' + (isSaved ? ' is-active' : '') + '" aria-label="Save reel">' +
                '<span class="vp-reel-rail-icon">' + ICONS.open + '</span>' +
                '<span class="vp-reel-rail-label">' + (isSaved ? 'Saved' : 'Save') + '</span>' +
              '</button>' +
              '<button type="button" class="vp-reel-rail-btn vp-reel-share-btn" aria-label="Copy link to share reel">' +
                '<span class="vp-reel-rail-label">Copy</span>' +
              '</button>' +
              '<button type="button" class="vp-reel-rail-btn vp-reel-prev-btn" aria-label="Previous reel">' +
                '<span class="vp-reel-rail-label">Prev</span>' +
              '</button>' +
              '<button type="button" class="vp-reel-rail-btn vp-reel-next-btn" aria-label="Next reel">' +
                '<span class="vp-reel-rail-label">Next</span>' +
              '</button>' +
            '</div>' +
            '<div class="vp-reel-bottom">' +
              '<div class="vp-reel-tags">' +
                '<span class="vp-reel-tag">' + esc(catLabel) + '</span>' +
                '<span class="vp-reel-lang-badge">' + esc(langLabel) + '</span>' +
              '</div>' +
              '<h2 class="vp-reel-title">' + esc(reel.title) + '</h2>' +
              (reel.channel ? '<p class="vp-reel-sub">' + esc(reel.channel) + '</p>' : '') +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('');

    const caughtUpCard =
      '<article class="vp-reel-slide" data-reel-idx="' + state.reelsQueue.length + '" data-caught-up="1">' +
        '<div class="vp-reel-caught-up">' +
          '<div class="vp-reel-caught-icon">' + ICONS.reels + '</div>' +
          '<h2>All caught up</h2>' +
          '<p>' + (state.reelsQueue.length
            ? 'You reached the end of your unwatched conscious reels (' + matching.length + ' in this view).'
            : 'You have watched all ' + matching.length + ' conscious reels in this view.') + '</p>' +
          '<div class="vp-reel-caught-actions">' +
            '<button type="button" class="vp-play-all-btn" id="vpReelsReplayAllBtn">Reset watched &amp; replay all</button>' +
            '<button type="button" class="vp-action-btn" id="vpReelsCaughtPortalBtn">Back to Portal</button>' +
          '</div>' +
        '</div>' +
      '</article>';

    feed.innerHTML = slidesHtml + caughtUpCard;
    feed.scrollTop = 0;
    updateReelsCounter(0, state.reelsQueue.length);

    // Wire video tap, mute, replay, timeupdate/ended watched tracking
    feed.querySelectorAll('.vp-reel-slide').forEach((slideEl) => {
      const video = slideEl.querySelector('.vp-reel-video');
      const reelId = slideEl.dataset.reelId || '';
      if (video) {
        video.muted = state.reelsMuted;
        video.addEventListener('click', () => {
          if (video.paused) {
            attachReelSrc(video, 'auto');
            video.play().then(() => slideEl.classList.remove('is-paused')).catch(() => {});
          } else {
            video.pause();
            slideEl.classList.add('is-paused');
          }
        });
        video.addEventListener('timeupdate', () => {
          if (video.currentTime >= 3) markReelWatched(reelId);
        });
        video.addEventListener('ended', () => {
          markReelWatched(reelId);
          const nextIdx = Number(slideEl.dataset.reelIdx) + 1;
          if (nextIdx < state.reelsQueue.length) {
            const nextSlide = feed.querySelector('.vp-reel-slide[data-reel-idx="' + nextIdx + '"]');
            if (nextSlide) nextSlide.scrollIntoView({ behavior: 'smooth' });
          } else {
            // End of queue: glide to the calm "All caught up" card; history is only reset by the user.
            const doneSlide = feed.querySelector('.vp-reel-slide[data-caught-up="1"]');
            if (doneSlide) doneSlide.scrollIntoView({ behavior: 'smooth' });
          }
        });
      }

      slideEl.querySelector('.vp-reel-play-btn')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const isPaused = slideEl.classList.toggle('is-paused');
        const btn = ev.currentTarget;
        const iconEl = btn.querySelector('.vp-reel-rail-icon');
        const lblEl = btn.querySelector('.vp-reel-rail-label');
        if (iconEl) iconEl.innerHTML = isPaused ? ICONS.play : ICONS.pause;
        if (lblEl) lblEl.textContent = isPaused ? 'Play' : 'Pause';
        if (video) {
          if (isPaused) video.pause();
          else video.play().catch(() => {});
        } else {
          postReelYtCommand(slideEl, isPaused ? 'pauseVideo' : 'playVideo');
        }
      });

      slideEl.querySelector('.vp-reel-mute-btn')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        state.reelsMuted = !state.reelsMuted;
        syncReelMuteButtons();
        postReelYtCommand(slideEl, state.reelsMuted ? 'mute' : 'unMute');
      });

      slideEl.querySelector('.vp-reel-save-btn')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const metaMap = loadSavedReelsMeta();
        if (state.savedReels[reelId]) {
          delete state.savedReels[reelId];
          delete metaMap[reelId];
        } else {
          state.savedReels[reelId] = true;
          const fullReel = state.reelsQueue.find((x) => x.id === reelId);
          if (fullReel) metaMap[reelId] = fullReel;
        }
        saveSavedReels();
        saveSavedReelsMeta(metaMap);
        const saved = Boolean(state.savedReels[reelId]);
        ev.currentTarget.classList.toggle('is-active', saved);
        const lblEl = ev.currentTarget.querySelector('.vp-reel-rail-label');
        if (lblEl) lblEl.textContent = saved ? 'Saved' : 'Save';
      });

      slideEl.querySelector('.vp-reel-share-btn')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const shareUrl = window.location.origin + window.location.pathname + '#reels';
        copyShareLink(shareUrl, slideEl.dataset.reelTitle || 'Conscious Reel');
      });

      slideEl.querySelector('.vp-reel-prev-btn')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const idx = Number(slideEl.dataset.reelIdx) - 1;
        const prev = feed.querySelector('.vp-reel-slide[data-reel-idx="' + idx + '"]');
        if (prev) prev.scrollIntoView({ behavior: 'smooth' });
      });

      slideEl.querySelector('.vp-reel-next-btn')?.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const idx = Number(slideEl.dataset.reelIdx) + 1;
        const next = feed.querySelector('.vp-reel-slide[data-reel-idx="' + idx + '"]');
        if (next) next.scrollIntoView({ behavior: 'smooth' });
      });
    });

    document.getElementById('vpReelsReplayAllBtn')?.addEventListener('click', () => {
      clearWatchedReels();
      renderReelsFeed();
    });
    document.getElementById('vpReelsCaughtPortalBtn')?.addEventListener('click', openPortalOverlay);

    // IntersectionObserver for smooth snap autoplay + offscreen pause + next preload
    if (typeof IntersectionObserver !== 'undefined') {
      state.reelsObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            activateReelSlide(entry.target);
          } else if (!entry.isIntersecting) {
            const v = entry.target.querySelector('video');
            if (v && !v.paused) {
              try { v.pause(); } catch (_) {}
            }
          }
        });
      }, { root: feed, threshold: [0.25, 0.65] });

      feed.querySelectorAll('.vp-reel-slide').forEach((s) => state.reelsObserver.observe(s));
    }

    const firstSlide = feed.querySelector('.vp-reel-slide');
    if (firstSlide) activateReelSlide(firstSlide);
  }

  async function openReelsScreen() {
    // Audio Handoff: pause global HeartClear / Music mini-player immediately so audio never clashes!
    pauseAllExcept(null);
    updatePlayerUI();
    highlightActiveRows();

    const screen = document.getElementById('vpReelsScreen');
    if (screen) screen.hidden = false;
    document.body.classList.add('is-reels-open');

    if (!state.reelsLoaded) {
      const feed = document.getElementById('vpReelsFeed');
      if (feed) {
        feed.innerHTML = '<div class="vp-reel-slide"><div class="vp-reel-caught-up"><h2>Loading Conscious Reels…</h2><p>Preparing your shuffled awareness stream.</p></div></div>';
      }
      await ensureReelsLoaded();
    }
    if (state.view === 'reels') {
      renderReelsFeed();
    }
  }

  /* =========================
     NAVIGATION & PORTAL MODE SWITCHING
     ========================= */
  function openSidebarAccordion(accId, submenuId, toggleId) {
    const acc = document.getElementById(accId);
    if (!acc) return;
    acc.classList.add('is-open');
    const sub = document.getElementById(submenuId);
    const tgl = document.getElementById(toggleId);
    const trig = acc.querySelector('.vp-nav-accordion-trigger');
    if (sub) sub.hidden = false;
    if (tgl) tgl.setAttribute('aria-expanded', 'true');
    if (trig) trig.setAttribute('aria-expanded', 'true');
  }

  function updateActiveNav() {
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      const target = btn.dataset.nav;
      const scFilter = btn.dataset.scriptureFilter;
      const active = scFilter
        ? (state.view === 'scriptures' && state.scriptureFilter === scFilter)
        : target === 'audiobooks'
          ? (state.view === 'audiobooks' || state.view === 'human-tamil')
          : target === state.view;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    });
    document.querySelectorAll('[data-audiobook-route]').forEach((btn) => {
      const active = state.view === 'audiobooks' && state.audiobookFilter === btn.dataset.audiobookRoute;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    });
    if (state.view === 'audiobooks' || state.view === 'human-tamil') {
      openSidebarAccordion('vpAudiobooksAccordion', 'vpAudiobooksSubmenu', 'vpAudiobooksToggle');
    }
    if (state.view === 'scriptures') {
      openSidebarAccordion('vpScripturesAccordion', 'vpScripturesSubmenu', 'vpScripturesToggle');
    }

    const activeMode = state.view === 'music' ? 'vaultplay' : (state.view === 'reels' ? 'reels' : 'heartclear');
    document.querySelectorAll('[data-mode-switch]').forEach((btn) => {
      const isActive = btn.dataset.modeSwitch === activeMode;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    // Update persistent 1-click topbar Switch pill ("HeartClear" inside Music, "Music" inside HeartClear)
    const quickBtn = document.getElementById('vpQuickSwitchBtn');
    const quickLbl = document.getElementById('vpQuickSwitchLabel');
    const quickIcon = document.getElementById('vpQuickSwitchIcon');
    if (quickBtn && quickLbl) {
      if (state.view === 'music') {
        quickLbl.textContent = 'HeartClear';
        quickBtn.setAttribute('aria-label', 'Switch to HeartClear');
        if (quickIcon) quickIcon.innerHTML = ICONS.heart;
      } else {
        quickLbl.textContent = 'Music';
        quickBtn.setAttribute('aria-label', 'Switch to Music');
        if (quickIcon) quickIcon.innerHTML = ICONS.music;
      }
    }

    const activeChip = document.querySelector('.vp-mobile-sections .vp-mob-chip.is-active');
    if (activeChip && typeof activeChip.scrollIntoView === 'function') {
      try { activeChip.scrollIntoView({ inline: 'nearest', block: 'nearest' }); } catch (_) {}
    }
  }

  function viewFromHash() {
    const raw = String(window.location.hash || '').replace(/^#\/?/, '').trim().toLowerCase();
    if (!raw) return null;
    if (raw === 'vaultplay') return 'music';
    return SECTION_META[raw] ? raw : null;
  }

  function isReelsLocallyEnabled() {
    return true;
  }

  function applyReelsGateUI() {
    document.querySelectorAll('#vpBubbleReels, [data-nav="reels"], [data-mode-switch="reels"]').forEach((el) => {
      el.hidden = false;
    });
  }

  function getLoadersForView(view) {
    if (view === 'home') return [ensureDailyNewsLoaded, ensureLocalWeatherLoaded, ensureR2MusicLoaded];
    if (view === 'music') return [ensureR2MusicLoaded];
    if (view === 'podcasts') return [ensurePodcastsLoaded];
    if (view === 'scriptures') return [ensureScripturesLoaded];
    if (view === 'audiobooks') return [ensureShadowsLoaded];
    if (view === 'cinema') return [ensureCinemaLoaded];
    if (view === 'reels') return [ensureReelsLoaded];
    if (view === 'all') return [ensureR2MusicLoaded, ensurePodcastsLoaded, ensureScripturesLoaded, ensureShadowsLoaded];
    return [];
  }

  function isViewCatalogReady(view) {
    if (view === 'home') return Boolean(state.dailyNews && state.r2Music && state.kitchenRadio);
    if (view === 'music') return Boolean(state.r2Music && state.kitchenRadio);
    if (view === 'podcasts') return Boolean(state.podcastsData);
    if (view === 'scriptures') return Boolean(state.scripturesData && state.thirukkuralData && state.buddhaData);
    if (view === 'audiobooks') return Boolean(state.shadowsEn && state.shadowsTa);
    if (view === 'cinema') return state.cinemaItems.length > 0;
    if (view === 'reels') return state.reelsLoaded;
    if (view === 'all') return Boolean(state.r2Music && state.kitchenRadio && state.podcastsData && state.scripturesData && state.thirukkuralData && state.buddhaData && state.shadowsEn && state.shadowsTa);
    return true;
  }

  function ensureViewCatalogsOnDemand(view) {
    if (isViewCatalogReady(view)) return Promise.resolve();
    const loaders = getLoadersForView(view);
    if (!loaders.length) return Promise.resolve();
    return Promise.all(loaders.map((fn) => fn())).then(() => {
      rebuildLibraryIndex();
      updateSidebarCounts();
      if (state.view === view && view !== 'reels') {
        renderCurrentView();
      } else if (state.view === 'home' && !state.searchQuery.trim()) {
        updateHeader(state.visibleItems);
      }
    });
  }

  function ensureAllCatalogsForSearch() {
    const missing = [];
    if (!state.r2Music || !state.kitchenRadio) missing.push(ensureR2MusicLoaded);
    if (!state.podcastsData) missing.push(ensurePodcastsLoaded);
    if (!state.scripturesData || !state.thirukkuralData || !state.buddhaData) missing.push(ensureScripturesLoaded);
    if (!state.shadowsEn || !state.shadowsTa) missing.push(ensureShadowsLoaded);
    if (!state.cinemaItems.length) missing.push(ensureCinemaLoaded);
    if (!state.reelsLoaded) missing.push(ensureReelsLoaded);
    if (!missing.length) return Promise.resolve();
    return Promise.all(missing.map((fn) => fn())).then(() => {
      rebuildLibraryIndex();
      updateSidebarCounts();
      if (state.searchQuery.trim()) {
        renderCurrentView();
      }
    });
  }

  let searchRenderTimer = null;

  function navigate(nextView, options) {
    let normalized = nextView === 'vaultplay' ? 'music' : nextView;
    if (normalized === 'reels' && !isReelsLocallyEnabled()) {
      normalized = 'home';
    }
    if (!SECTION_META[normalized]) return;
    closePortalOverlay();
    closeScriptureReader();
    resetListChunkWindow();
    if (searchRenderTimer) {
      clearTimeout(searchRenderTimer);
      searchRenderTimer = null;
    }
    if (normalized !== 'music' && normalized !== 'reels' && normalized !== 'settings') {
      state.lastHeartClearView = normalized;
    }
    if (normalized === 'home' && state.view !== 'home') {
      pickFreshInsightForPath(detectUserAffinityPath(), true);
    }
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
        window.history.replaceState(null, '', normalized === 'home' ? window.location.pathname + window.location.search : '#' + normalized);
      } catch (_) {}
    }
    updateActiveNav();
    if (normalized === 'reels') {
      openReelsScreen();
    } else {
      closeReelsScreen();
      renderCurrentView();
      ensureViewCatalogsOnDemand(normalized);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  /* =========================
     SHELL CONTROLS & BOOT
     ========================= */
  function wireAccordionToggle(toggleId, accId, submenuId) {
    const toggle = document.getElementById(toggleId);
    if (!toggle) return;
    toggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const acc = document.getElementById(accId);
      const sub = document.getElementById(submenuId);
      const trig = acc?.querySelector('.vp-nav-accordion-trigger');
      if (!acc || !sub) return;
      const nextOpen = !acc.classList.contains('is-open');
      acc.classList.toggle('is-open', nextOpen);
      sub.hidden = !nextOpen;
      toggle.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      if (trig) trig.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    });
  }

  function wireShellControls() {
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.nav === 'audiobooks') {
          state.audiobookFilter = 'all';
        } else if (btn.dataset.nav === 'scriptures') {
          state.scriptureFilter = btn.dataset.scriptureFilter || 'all';
        }
        navigate(btn.dataset.nav);
      });
    });

    document.querySelectorAll('[data-audiobook-route]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.audiobookFilter = btn.dataset.audiobookRoute || 'all';
        navigate('audiobooks');
      });
    });

    wireAccordionToggle('vpAudiobooksToggle', 'vpAudiobooksAccordion', 'vpAudiobooksSubmenu');
    wireAccordionToggle('vpScripturesToggle', 'vpScripturesAccordion', 'vpScripturesSubmenu');

    document.querySelectorAll('[data-mode-switch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.modeSwitch;
        if (mode === 'vaultplay') navigate('music');
        else if (mode === 'reels') navigate('reels');
        else navigate(state.lastHeartClearView || 'home');
      });
    });

    // Persistent topbar 1-click Switch pill (Music <-> HeartClear, audio stays running!)
    document.getElementById('vpQuickSwitchBtn')?.addEventListener('click', () => {
      if (state.view === 'music') {
        navigate(state.lastHeartClearView || 'home');
      } else {
        navigate('music');
      }
    });

    // Persistent 3-Bubble Portal triggers (audio keeps playing seamlessly!)
    document.querySelectorAll('[data-open-portal]').forEach((btn) => {
      btn.addEventListener('click', openPortalOverlay);
    });
    document.getElementById('vpPortalCloseBtn')?.addEventListener('click', closePortalOverlay);
    document.getElementById('vpBubbleHeart')?.addEventListener('click', () => navigate(state.lastHeartClearView || 'home'));
    document.getElementById('vpBubbleMusic')?.addEventListener('click', () => navigate('music'));
    document.getElementById('vpBubbleReels')?.addEventListener('click', () => navigate('reels'));
    document.getElementById('vpBubbleCinema')?.addEventListener('click', () => navigate('cinema'));

    // Minimalist Cinema Theater HUD controls
    document.getElementById('vpCinemaCloseBtn')?.addEventListener('click', closeCinemaTheater);
    document.getElementById('vpCinemaModal')?.addEventListener('click', (ev) => {
      if (ev.target === ev.currentTarget) closeCinemaTheater();
    });
    document.getElementById('vpCinemaDialog')?.addEventListener('mousemove', flashCinemaHud);
    document.getElementById('vpCinemaDialog')?.addEventListener('touchstart', flashCinemaHud, { passive: true });
    document.getElementById('vpCinemaPlayToggleBtn')?.addEventListener('click', () => {
      state.cinemaPaused = !state.cinemaPaused;
      const vid = document.querySelector('#vpCinemaStage video');
      if (vid) {
        if (state.cinemaPaused) vid.pause();
        else vid.play().catch(() => {});
      } else {
        postCinemaYtCommand(state.cinemaPaused ? 'pauseVideo' : 'playVideo');
      }
      updateCinemaModalStateUI();
      flashCinemaHud();
    });
    document.getElementById('vpCinemaPrevPartBtn')?.addEventListener('click', () => {
      const peers = getCinemaSeriesPeers(state.activeCinemaFilm);
      const i = peers.findIndex((x) => x.id === state.activeCinemaFilm?.id);
      if (i > 0) openCinemaTheater(peers[i - 1]);
    });
    document.getElementById('vpCinemaNextPartBtn')?.addEventListener('click', () => {
      const peers = getCinemaSeriesPeers(state.activeCinemaFilm);
      const i = peers.findIndex((x) => x.id === state.activeCinemaFilm?.id);
      if (i >= 0 && i < peers.length - 1) openCinemaTheater(peers[i + 1]);
    });
    document.getElementById('vpCinemaFullscreenBtn')?.addEventListener('click', () => {
      const stageEl = document.getElementById('vpCinemaStage');
      if (!stageEl) return;
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      } else {
        stageEl.requestFullscreen?.().catch(() => {});
      }
    });
    document.getElementById('vpCinemaWatchlistBtn')?.addEventListener('click', () => {
      const f = state.activeCinemaFilm;
      if (!f) return;
      if (state.cinemaState.watchlist[f.id]) delete state.cinemaState.watchlist[f.id];
      else state.cinemaState.watchlist[f.id] = true;
      saveCinemaState();
      updateCinemaModalStateUI();
      flashCinemaHud();
    });

    // Conscious Reels topbar & category/language filter controls
    document.getElementById('vpReelsPortalBtn')?.addEventListener('click', () => {
      pauseAllReelsVideos();
      openPortalOverlay();
    });
    document.getElementById('vpReelsToHeartBtn')?.addEventListener('click', () => navigate(state.lastHeartClearView || 'home'));
    document.getElementById('vpReelsToMusicBtn')?.addEventListener('click', () => navigate('music'));
    document.querySelectorAll('[data-reels-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reelsLangFilter = btn.dataset.reelsLang || 'all';
        renderReelsFeed();
      });
    });
    document.querySelectorAll('[data-reels-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reelsCatFilter = btn.dataset.reelsCat || 'all';
        renderReelsFeed();
      });
    });

    // Clear Log Out triggers (Top header, Portal header, Profile sheet)
    document.getElementById('vpTopLogoutBtn')?.addEventListener('click', performLogout);
    document.getElementById('vpPortalLogoutBtn')?.addEventListener('click', performLogout);
    document.getElementById('vpSheetSettingsBtn')?.addEventListener('click', () => {
      closeProfileModal();
      navigate('settings');
    });

    const searchInput = document.getElementById('vpSearchInput');
    const searchClear = document.getElementById('vpSearchClear');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        const rawVal = searchInput.value || '';
        if (searchClear) searchClear.hidden = !rawVal.length;
        if (searchRenderTimer) {
          clearTimeout(searchRenderTimer);
          searchRenderTimer = null;
        }
        if (!rawVal.trim()) {
          state.searchQuery = '';
          state.audiusResults = [];
          state.audiusLoading = false;
          state.audiusError = '';
          resetListChunkWindow();
          renderCurrentView();
          return;
        }
        ensureAllCatalogsForSearch();
        scheduleAudiusSearch(rawVal);
        searchRenderTimer = setTimeout(() => {
          searchRenderTimer = null;
          state.searchQuery = searchInput.value || '';
          resetListChunkWindow();
          renderCurrentView();
        }, SEARCH_DEBOUNCE_MS);
      });
    }
    if (searchClear) {
      searchClear.addEventListener('click', () => {
        if (searchRenderTimer) {
          clearTimeout(searchRenderTimer);
          searchRenderTimer = null;
        }
        state.searchQuery = '';
        state.audiusResults = [];
        state.audiusLoading = false;
        state.audiusError = '';
        if (searchInput) searchInput.value = '';
        searchClear.hidden = true;
        resetListChunkWindow();
        renderCurrentView();
        searchInput?.focus();
      });
    }

    const addSongsInput = document.getElementById('vpAddSongsInput');
    if (addSongsInput) {
      addSongsInput.addEventListener('change', async () => {
        if (addSongsInput.files && addSongsInput.files.length) {
          await importUserSongs(addSongsInput.files);
          addSongsInput.value = '';
        }
      });
    }

    document.addEventListener('keydown', (ev) => {
      if (ev.key === '/' && document.activeElement !== searchInput && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) {
        ev.preventDefault();
        searchInput?.focus();
      } else if (ev.key === 'Escape' && document.activeElement === searchInput && (state.searchQuery || searchInput.value)) {
        if (searchRenderTimer) {
          clearTimeout(searchRenderTimer);
          searchRenderTimer = null;
        }
        state.searchQuery = '';
        searchInput.value = '';
        if (searchClear) searchClear.hidden = true;
        resetListChunkWindow();
        renderCurrentView();
      }
    });

    document.getElementById('vpPlayAllBtn')?.addEventListener('click', playAllCurrentView);
    document.getElementById('vpReaderCloseBtn')?.addEventListener('click', closeScriptureReader);
    document.getElementById('vpBtnSaveOffline')?.addEventListener('click', () => {
      if (state.currentTrack) toggleSaveOffline(state.currentTrack);
    });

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
        saveTrackProgress(true);
        updatePlayerUI();
      });
    }

    const volSlider = document.getElementById('vpVolume');
    if (volSlider) {
      volSlider.addEventListener('input', () => setVolume(volSlider.value));
    }
    document.getElementById('vpBtnMute')?.addEventListener('click', toggleMute);

    setVolume(loadSavedVolume());
    registerMediaSessionHandlers();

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
        if (state.view === 'home') renderCurrentView();
      });
    }

    // Profile & Install Controls
    document.getElementById('vpProfileBtn')?.addEventListener('click', openProfileModal);
    document.getElementById('vpMobileAvatar')?.addEventListener('click', openProfileModal);
    document.getElementById('vpShareTrackBtn')?.addEventListener('click', () => {
      const cur = state.currentTrack;
      const hash = state.view && state.view !== 'home' ? ('#' + state.view) : '#home';
      copyShareLink(window.location.origin + window.location.pathname + hash, cur ? cur.title : 'HeartClear');
    });
    document.getElementById('vpQueueBtn')?.addEventListener('click', (ev) => {
      const drawer = document.getElementById('vpQueueDrawer');
      if (drawer && !drawer.hidden) closeQueueDrawer();
      else openQueueDrawer(ev.currentTarget);
    });
    document.getElementById('vpQueueBtnMobile')?.addEventListener('click', (ev) => {
      const drawer = document.getElementById('vpQueueDrawer');
      if (drawer && !drawer.hidden) closeQueueDrawer();
      else openQueueDrawer(ev.currentTarget);
    });
    document.getElementById('vpQueueCloseBtn')?.addEventListener('click', closeQueueDrawer);
    document.getElementById('vpQueueClearBtn')?.addEventListener('click', clearUpNextQueue);
    document.getElementById('vpQueueDrawer')?.addEventListener('click', (ev) => {
      if (ev.target === ev.currentTarget) closeQueueDrawer();
    });
    document.addEventListener('keydown', (ev) => {
      if (ev.key !== 'Escape') return;
      const drawer = document.getElementById('vpQueueDrawer');
      if (drawer && !drawer.hidden) { closeQueueDrawer(); return; }
      const lyrics = document.getElementById('vpLyricsDrawer');
      if (lyrics && !lyrics.hidden) { lyrics.hidden = true; return; }
      const tools = document.getElementById('vpAudioToolsModal');
      if (tools && !tools.hidden) { tools.hidden = true; return; }
      const pin = document.getElementById('vpPinModal');
      if (pin && !pin.hidden) { pin.hidden = true; return; }
      const prof = document.getElementById('vpProfileModal');
      if (prof && !prof.hidden) { closeProfileModal(); return; }
      const cinema = document.getElementById('vpCinemaModal');
      if (cinema && !cinema.hidden) { closeCinemaTheater(); return; }
      if (state.flowActive) { exitFlowState(); return; }
      if (state.portalOpen) { closePortalOverlay(); return; }
      const reader = document.getElementById('vpScriptureReader');
      if (reader && !reader.hidden) { closeScriptureReader(); return; }
    });

    document.getElementById('vpLyricsBtn')?.addEventListener('click', () => openLyricsDrawer());
    document.getElementById('vpLyricsCloseBtn')?.addEventListener('click', () => {
      const m = document.getElementById('vpLyricsDrawer');
      if (m) m.hidden = true;
    });
    document.getElementById('vpLyricsDrawer')?.addEventListener('click', (ev) => {
      if (ev.target === ev.currentTarget) ev.currentTarget.hidden = true;
    });
    document.getElementById('vpLyricsSaveBtn')?.addEventListener('click', saveLyricsFromDrawer);

    document.getElementById('vpAudioToolsBtn')?.addEventListener('click', () => {
      const m = document.getElementById('vpAudioToolsModal');
      if (m) {
        m.hidden = false;
        updateAudioToolsUI();
      }
    });
    document.getElementById('vpAudioToolsCloseBtn')?.addEventListener('click', () => {
      const m = document.getElementById('vpAudioToolsModal');
      if (m) m.hidden = true;
    });
    document.getElementById('vpAudioToolsModal')?.addEventListener('click', (ev) => {
      if (ev.target === ev.currentTarget) ev.currentTarget.hidden = true;
    });
    document.querySelectorAll('[data-eq-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyEqPreset(btn.dataset.eqPreset, true);
      });
    });
    document.getElementById('vpCrossfadeToggle')?.addEventListener('change', (ev) => {
      state.crossfadeEnabled = Boolean(ev.target.checked);
      try { localStorage.setItem(CROSSFADE_KEY, state.crossfadeEnabled ? '1' : '0'); } catch (_) {}
    });
    document.querySelectorAll('#vpSleepTimerGrid [data-sleep-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.sleepMode || 'off';
        const mins = Number(btn.dataset.sleepMin || 0);
        setSleepTimer(mode, mins);
      });
    });
    document.getElementById('vpSleepCancelBtn')?.addEventListener('click', () => {
      setSleepTimer('off', 0);
    });

    document.getElementById('vpPinCloseBtn')?.addEventListener('click', () => {
      const m = document.getElementById('vpPinModal');
      if (m) m.hidden = true;
    });
    document.getElementById('vpPinModal')?.addEventListener('click', (ev) => {
      if (ev.target === ev.currentTarget) ev.currentTarget.hidden = true;
    });
    document.getElementById('vpPinSaveBtn')?.addEventListener('click', savePinFromModal);
    document.getElementById('vpPinDeleteBtn')?.addEventListener('click', deletePinFromModal);

    document.getElementById('vpFocusNowBtn')?.addEventListener('click', enterFlowState);
    document.getElementById('vpFlowExitBtn')?.addEventListener('click', exitFlowState);
    document.getElementById('vpFlowToggleBtn')?.addEventListener('click', () => {
      state.flowRunning = !state.flowRunning;
      updateFlowOverlayUI();
    });
    document.getElementById('vpFlowResetBtn')?.addEventListener('click', () => {
      state.flowRemainingSec = 1500;
      state.flowRunning = true;
      updateFlowOverlayUI();
    });

    document.getElementById('vpSheetClose')?.addEventListener('click', closeProfileModal);
    document.getElementById('vpProfileModal')?.addEventListener('click', (ev) => {
      if (ev.target === ev.currentTarget) closeProfileModal();
    });
    document.getElementById('vpSheetSwitchBtn')?.addEventListener('click', performLogout);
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
    // Desktop keyboard shortcuts: '/' or Cmd/Ctrl+K (search), Space (play/pause), ArrowLeft/ArrowRight (±15s), M (mute)
    function isEditableKeyboardTarget(el) {
      if (!el || el === document.body || el === document.documentElement) return false;
      const tag = (el.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
      if (el.isContentEditable) return true;
      if (typeof el.closest === 'function' && el.closest('[contenteditable="true"], [contenteditable=""]')) return true;
      return false;
    }

    function isInteractiveSpaceTarget(el) {
      if (!el || el === document.body || el === document.documentElement) return false;
      const tag = (el.tagName || '').toUpperCase();
      if (tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY' || tag === 'OPTION') return true;
      if (typeof el.closest === 'function') {
        if (el.closest('button, a[href], summary, [data-row-idx], [data-history-id]')) return true;
        const roleEl = el.closest('[role]');
        if (roleEl && /^(button|link|tab|switch|checkbox|radio|menuitem|slider|option)$/i.test(roleEl.getAttribute('role') || '')) {
          return true;
        }
      }
      return false;
    }

    function isAudioShortcutBlockedByOverlay() {
      const loginGate = document.getElementById('vpLoginGate');
      if (loginGate && !loginGate.hidden) return true;
      const reelsScreen = document.getElementById('vpReelsScreen');
      if (reelsScreen && !reelsScreen.hidden) return true;
      const cinemaModal = document.getElementById('vpCinemaModal');
      if (cinemaModal && !cinemaModal.hidden) return true;
      const sanctuary = document.getElementById('hc-sanctuary-overlay');
      if (sanctuary && sanctuary.classList.contains('is-open')) return true;
      return false;
    }

    document.addEventListener('keydown', (ev) => {
      if (ev.defaultPrevented || ev.isComposing) return;
      const activeEl = document.activeElement;
      const inField = isEditableKeyboardTarget(ev.target) || isEditableKeyboardTarget(activeEl);
      if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k') {
        ev.preventDefault();
        const inp = document.getElementById('vpSearchInput');
        if (inp) { inp.focus(); inp.select(); }
        return;
      }
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      if (!inField && ev.key === '/') {
        ev.preventDefault();
        const inp = document.getElementById('vpSearchInput');
        if (inp) inp.focus();
        return;
      }
      if (inField || isAudioShortcutBlockedByOverlay()) return;

      if (ev.code === 'Space' || ev.key === ' ') {
        if (ev.repeat || isInteractiveSpaceTarget(ev.target) || isInteractiveSpaceTarget(activeEl)) return;
        ev.preventDefault();
        togglePlayPause();
        return;
      }

      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
        const role = (activeEl && activeEl.getAttribute && activeEl.getAttribute('role')) || '';
        if (/^(slider|spinbutton)$/i.test(role)) return;
        if (!audioEl.src && !state.currentTrack) return;
        ev.preventDefault();
        skipSeconds(ev.key === 'ArrowRight' ? 15 : -15);
        return;
      }

      if (ev.key === 'm' || ev.key === 'M') {
        if (ev.repeat) return;
        ev.preventDefault();
        toggleMute();
      }
    });

    window.addEventListener('hashchange', () => {
      const target = viewFromHash();
      if (target && target !== state.view) navigate(target, { skipHash: true });
    });
  }

  function requestDurableStorage() {
    try {
      if (typeof navigator === 'undefined' || !navigator.storage || typeof navigator.storage.persist !== 'function') {
        return;
      }
      const check = typeof navigator.storage.persisted === 'function'
        ? navigator.storage.persisted().catch(() => false)
        : Promise.resolve(false);
      check.then((alreadyPersisted) => {
        if (alreadyPersisted) {
          state.storagePersisted = true;
          return true;
        }
        return navigator.storage.persist().then((granted) => {
          state.storagePersisted = Boolean(granted);
          return granted;
        });
      }).catch(() => {});
    } catch (_) {}
  }

  async function init() {
    requestDurableStorage();
    state.user = readUnifiedUser();
    state.spokenSpeedIndex = loadSavedSpokenSpeedIndex();
    state.myPlaylist = loadMyPlaylist();
    state.upNextQueue = loadUpNextQueue();
    state.memoryPins = loadMemoryPins();
    state.lyricsCache = loadLyricsCache();
    state.cinemaState = readCinemaState();
    state.savedReels = loadSavedReels();
    try {
      const savedEq = localStorage.getItem(EQ_PRESET_KEY);
      if (savedEq && EQ_PRESETS[savedEq]) state.eqPreset = savedEq;
      const savedXf = localStorage.getItem(CROSSFADE_KEY);
      if (savedXf === '0') state.crossfadeEnabled = false;
      const savedFp = JSON.parse(localStorage.getItem(FLIGHT_PACK_KEY) || 'null');
      if (savedFp && savedFp.ready) state.flightPackReady = true;
      const savedNt = localStorage.getItem(NEWS_TAB_KEY);
      if (savedNt) state.newsTab = savedNt;
      const savedNm = localStorage.getItem(NEWS_MODE_KEY);
      if (savedNm === 'read' || savedNm === 'watch') state.newsMode = savedNm;
    } catch (_) {}
    loadAtmospherePrefs();
    applyNatureAtmosphere();
    updateAudioToolsUI();
    updateQueueBadgeUI();
    const initialHashView = viewFromHash();
    if (initialHashView) state.view = (initialHashView === 'reels' && !isReelsLocallyEnabled()) ? 'home' : initialHashView;
    applyReelsGateUI();
    wireShellControls();
    renderProfileUI();
    try {
      await loadCatalog();
      rebuildLibraryIndex();
      updateSidebarCounts();

      // Restore last played audio track metadata (paused, with exact saved timestamp ready)
      const lastAudio = readHistory().find((x) => x.type === 'audio' && x.url);
      if (lastAudio) {
        const prog = getTrackProgress(lastAudio.id);
        state.currentTrack = {
          id: lastAudio.id,
          section: lastAudio.section || 'all',
          subGroup: lastAudio.subGroup || '',
          podcastShow: lastAudio.podcastShow || '',
          artist: cleanArtistName(lastAudio.artist || lastAudio.podcastShow || ''),
          album: lastAudio.album || '',
          title: lastAudio.title,
          url: lastAudio.url,
          coverUrl: lastAudio.coverUrl || '',
          badge: lastAudio.badge || 'Audio',
          duration: lastAudio.duration || 0
        };
        if (prog && prog.currentTime >= 5) {
          state.pendingResumeSec = prog.currentTime;
        }
        applyAudioCorsMode(audioEl, lastAudio.url, false, state.currentTrack);
        applyPlaybackSpeedForTrack(state.currentTrack);
        audioEl.src = lastAudio.url;
        const restoredRate = SPEEDS[state.speedIndex] || 1.0;
        audioEl.defaultPlaybackRate = restoredRate;
        audioEl.playbackRate = restoredRate;
        updateMediaSessionMetadata(state.currentTrack);
        updateMediaSessionPlaybackState();
      }

      updateActiveNav();
      if (state.view === 'reels') {
        openReelsScreen();
      } else {
        renderCurrentView();
      }
      updatePlayerUI();
      hydrateOfflineStores();

      // Load only the active view's data first to keep Home / first paint fast,
      // then defer heavy non-active catalogs (Scriptures, Audiobooks, Podcasts, Cinema, Reels) to browser idle time.
      const initialView = state.view;
      ensureViewCatalogsOnDemand(initialView);

      scheduleIdleTask(() => {
        const deferredLoaders = [
          ensureR2MusicLoaded,
          ensurePodcastsLoaded,
          ensureScripturesLoaded,
          ensureShadowsLoaded,
          ensureCinemaLoaded,
          ensureReelsLoaded,
          ensureDailyNewsLoaded,
          ensureLocalWeatherLoaded
        ];
        Promise.all(deferredLoaders.map((fn) => fn())).then(() => {
          const prevViewCount = state.visibleItems.length;
          rebuildLibraryIndex();
          updateSidebarCounts();
          if (state.view === 'home' && !state.searchQuery.trim()) {
            updateHeader(state.visibleItems);
          } else if (state.searchQuery.trim() || state.view === 'all') {
            if (getFilteredItems().length !== prevViewCount) renderCurrentView();
          } else if (state.view !== 'reels' && getFilteredItems().length !== prevViewCount) {
            renderCurrentView();
          }
        });
      }, 600);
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

  window.hcApp = {
    navigate,
    openPortalOverlay,
    closePortalOverlay,
    openReelsScreen,
    closeReelsScreen,
    clearWatchedReels,
    performLogout,
    playAudioTrack,
    togglePlayPause,
    playPrev,
    playNext,
    skipSeconds,
    cycleSpeed,
    toggleMute,
    setSleepTimer,
    setSleepTimerMinutes,
    addToUpNextQueue,
    removeFromUpNextQueue,
    clearUpNextQueue,
    reorderUpNextQueue,
    openQueueDrawer,
    closeQueueDrawer,
    openScriptureReader,
    closeScriptureReader,
    toggleSaveOffline,
    toggleMyPlaylist,
    importUserSongs,
    fetchAudiusResults,
    getSongOfTheDayBundle,
    getTrackProgress,
    saveTrackProgress,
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
