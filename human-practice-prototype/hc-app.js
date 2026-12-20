/* HeartClear — Unified VaultPlay Runtime (hc-app.js) */
(function () {
  'use strict';
  if (window.__hcVaultPlayAppLoaded) return;
  window.__hcVaultPlayAppLoaded = true;

  const CATALOG_URL = './hc-content-catalog.json?v=325';
  const HISTORY_KEY = 'hc:vaultplay:history:v1';
  const LAST_MEDIA_KEY = 'hc:lastMedia';
  const SPEEDS = [1.0, 1.25, 1.5];

  const ICONS = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5.5v13l11-6.5-11-6.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 5h4v14h-4zm7 0h4v14h-4z"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    breath: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2.5-6 4 12 2.5-6H21"/></svg>',
    scripture: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
    headphones: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>',
    video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="15" height="14" rx="2.5"/><path d="m17 10 5-3v10l-5-3z"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H12v18H4.5A2.5 2.5 0 0 1 2 18.5z"/><path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H12v18h7.5a2.5 2.5 0 0 0 2.5-2.5z"/></svg>',
    reels: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="m10 8.5 6 3.5-6 3.5z"/></svg>',
    library: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5"/><path d="M9 19V5"/><path d="m14 5 6 14"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.572 12 20l-7.5-7.428A5 5 0 1 1 12 6.006a5 5 0 1 1 7.5 6.566Z"/></svg>'
  };

  const state = {
    catalog: null,
    reels: null,
    shadowsEn: null,
    shadowsTa: null,
    view: 'home',
    librarySubTab: 'breathwork',
    watchSubTab: 'videos',
    medFilter: 'all',
    reelFilter: 'all',
    shadowsLang: 'en',
    searchQuery: '',
    currentTrack: null,
    queue: [],
    queueIndex: -1,
    speedIndex: 0,
    activeVideo: null,
    isScrubbing: false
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

  function readPortalUser() {
    try {
      const raw = window.localStorage.getItem('hc_portal_user');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.name ? String(parsed.name).trim() : null;
    } catch (_) {
      return null;
    }
  }

  function greetingText() {
    const h = new Date().getHours();
    const base = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    const name = readPortalUser();
    return name ? base + ', ' + name : base;
  }

  /* =========================
     HISTORY / JUMP BACK IN
     ========================= */
  function readHistory() {
    const list = [];
    try {
      const saved = JSON.parse(window.localStorage.getItem(HISTORY_KEY) || '[]');
      if (Array.isArray(saved)) list.push(...saved);
    } catch (_) {}

    // Merge legacy / standalone reader progress seamlessly
    try {
      const hab = JSON.parse(window.localStorage.getItem('hc:human-audiobook-v1') || 'null');
      if (hab && Number.isInteger(hab.part) && !list.some((x) => x.id === 'ab-human-part-' + hab.part)) {
        list.push({
          id: 'ab-human-part-' + hab.part,
          type: 'audiobook-human',
          title: 'Human — Part ' + hab.part,
          subtitle: 'Audiobook · Resume',
          part: hab.part,
          cover: './books/human-cover.svg',
          updatedAt: hab.updatedAt || 10
        });
      }
    } catch (_) {}

    try {
      const hr = JSON.parse(window.localStorage.getItem('hc:human-reader1.5') || 'null');
      if (hr && Number.isInteger(hr.chapter) && !list.some((x) => x.id === 'book-human-en')) {
        list.push({
          id: 'book-human-en',
          type: 'book',
          title: 'Human (English)',
          subtitle: 'Chapter ' + (hr.chapter + 1) + ' · Page ' + ((hr.page || 0) + 1),
          url: './books/human-when-you-are-alone.html',
          cover: './books/human-cover.svg',
          updatedAt: 5
        });
      }
    } catch (_) {}

    try {
      const htr = JSON.parse(window.localStorage.getItem('hc:human-tamil-reader1.6') || 'null');
      if (htr && Number.isInteger(htr.chapter) && !list.some((x) => x.id === 'book-human-ta')) {
        list.push({
          id: 'book-human-ta',
          type: 'book',
          title: 'மனிதன் (தமிழ்)',
          subtitle: 'Section ' + (htr.chapter + 1) + ' · Page ' + ((htr.page || 0) + 1),
          url: './books/human-when-you-are-alone-tamil.html',
          cover: './books/human-cover.svg',
          updatedAt: 4
        });
      }
    } catch (_) {}

    list.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    return list;
  }

  function recordHistory(entry) {
    if (!entry || !entry.id) return;
    try {
      const existing = JSON.parse(window.localStorage.getItem(HISTORY_KEY) || '[]');
      const next = [
        { ...entry, updatedAt: Date.now() },
        ...(Array.isArray(existing) ? existing.filter((x) => x.id !== entry.id) : [])
      ].slice(0, 6);
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
      window.localStorage.setItem(LAST_MEDIA_KEY, JSON.stringify({ ...entry, updatedAt: Date.now() }));
    } catch (_) {}
    if (state.view === 'home' && !state.searchQuery.trim()) {
      renderJumpBackIn();
    }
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
    }
  }, true);

  /* =========================
     AUDIO MINI-PLAYER ENGINE
     ========================= */
  function playAudioTrack(track, queueList) {
    if (!track || !track.url) return;
    pauseAllExcept(audioEl);

    if (Array.isArray(queueList) && queueList.length) {
      state.queue = queueList;
      state.queueIndex = queueList.findIndex((t) => t.id === track.id);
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
      subtitle: track.badge || track.meta || 'Audio',
      url: track.url,
      badge: track.badge || 'Audio',
      duration: track.duration || 0
    });

    updatePlayerUI();
    highlightPlayingRows();
  }

  function togglePlayPause() {
    if (!state.currentTrack) {
      const firstMed = state.catalog?.meditations?.[0];
      if (firstMed) {
        playAudioTrack({
          id: firstMed.id,
          title: firstMed.title,
          url: firstMed.url,
          badge: 'Breathwork',
          duration: firstMed.duration
        });
      }
      return;
    }
    if (audioEl.paused) {
      pauseAllExcept(audioEl);
      audioEl.play().catch(() => {});
    } else {
      audioEl.pause();
    }
    updatePlayerUI();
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

  function updatePlayerUI() {
    const titleEl = document.getElementById('vpPlayerTitle');
    const badgeEl = document.getElementById('vpPlayerBadge');
    const playBtn = document.getElementById('vpBtnPlay');
    const curEl = document.getElementById('vpTimeCur');
    const durEl = document.getElementById('vpTimeDur');
    const rangeEl = document.getElementById('vpRange');
    const speedBtn = document.getElementById('vpBtnSpeed');
    const speedMob = document.getElementById('vpBtnSpeedMobile');
    if (!titleEl || !playBtn) return;

    const tr = state.currentTrack;
    titleEl.textContent = tr ? tr.title : 'Ready to listen · Pick any track';
    badgeEl.textContent = tr ? (tr.badge || 'Audio') : 'HeartClear';

    const playing = !audioEl.paused && !audioEl.ended && Boolean(audioEl.src);
    playBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
    playBtn.setAttribute('aria-label', playing ? 'Pause audio' : 'Play audio');

    const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0
      ? audioEl.duration
      : (tr?.duration || 0);
    const cur = audioEl.currentTime || 0;
    const pct = dur > 0 ? Math.min(100, Math.max(0, (cur / dur) * 100)) : 0;

    curEl.textContent = fmtTime(cur);
    durEl.textContent = fmtTime(dur);
    if (!state.isScrubbing && rangeEl) {
      rangeEl.value = String(pct);
      rangeEl.style.setProperty('--pct', pct.toFixed(2) + '%');
    }

    const curSpeed = SPEEDS[state.speedIndex];
    const speedLabel = (curSpeed === 1 ? '1.0' : String(curSpeed)) + 'x';
    if (speedBtn) speedBtn.textContent = speedLabel;
    if (speedMob) speedMob.textContent = speedLabel;
  }

  function highlightPlayingRows() {
    const activeId = state.currentTrack ? state.currentTrack.id : '';
    document.querySelectorAll('[data-track-row]').forEach((row) => {
      row.classList.toggle('is-playing', row.dataset.trackRow === activeId);
    });
  }

  audioEl.addEventListener('timeupdate', updatePlayerUI);
  audioEl.addEventListener('loadedmetadata', updatePlayerUI);
  audioEl.addEventListener('play', () => {
    pauseAllExcept(audioEl);
    updatePlayerUI();
    highlightPlayingRows();
  });
  audioEl.addEventListener('pause', updatePlayerUI);
  audioEl.addEventListener('ended', () => {
    if (state.queue.length && state.queueIndex >= 0 && state.queueIndex + 1 < state.queue.length) {
      const next = state.queue[state.queueIndex + 1];
      playAudioTrack(next, state.queue);
    } else {
      updatePlayerUI();
    }
  });

  /* =========================
     VIDEO THEATER ENGINE
     ========================= */
  function openVideoTheater(videoItem, autoplay) {
    if (!videoItem) return;
    state.activeVideo = videoItem;
    const box = document.getElementById('vpVideoTheater');
    const videoEl = document.getElementById('vpTheaterVideo');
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
          videoEl.pause();
          box.hidden = true;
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

    if (videoEl.getAttribute('src') !== videoItem.url) {
      videoEl.pause();
      videoEl.setAttribute('src', videoItem.url);
      videoEl.load();
    }

    recordHistory({
      id: videoItem.id,
      type: 'video',
      title: videoItem.title,
      subtitle: 'Video · ' + (videoItem.durationLabel || 'Watch'),
      videoId: videoItem.id,
      url: videoItem.url
    });

    if (autoplay) {
      pauseAllExcept(videoEl);
      videoEl.play().catch(() => {});
    }
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function closeVideoTheater() {
    const box = document.getElementById('vpVideoTheater');
    const videoEl = document.getElementById('vpTheaterVideo');
    if (videoEl) videoEl.pause();
    if (box) box.hidden = true;
    state.activeVideo = null;
  }

  /* =========================
     DATA LOADERS
     ========================= */
  async function loadCatalog() {
    const res = await fetch(CATALOG_URL);
    if (!res.ok) throw new Error('Failed to load catalog: ' + res.status);
    state.catalog = await res.json();
    window.HC_CATALOG = state.catalog;
    return state.catalog;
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
    if (!state.shadowsEn && ab.manifestEn) {
      try {
        const r = await fetch(ab.manifestEn);
        if (r.ok) state.shadowsEn = await r.json();
      } catch (_) {}
    }
    if (!state.shadowsTa && ab.manifestTa) {
      try {
        const r = await fetch(ab.manifestTa);
        if (r.ok) state.shadowsTa = await r.json();
      } catch (_) {}
    }
  }

  /* =========================
     CARD RENDERERS
     ========================= */
  function renderMeditationCard(m) {
    return (
      '<article class="vp-card" data-med-card="' + esc(m.id) + '">' +
        '<div class="vp-card-art vp-card-art--compact">' +
          '<span class="vp-art-tag">' + (m.source === 'r2' ? 'R2 Audio' : m.unadornedVocal ? 'Vocal' : 'Breathwork') + '</span>' +
          '<div class="vp-art-glyph">' + ICONS.breath + '</div>' +
          '<span class="vp-art-dur">' + esc(m.durationLabel) + '</span>' +
          '<button type="button" class="vp-play-fab" data-play-med="' + esc(m.id) + '" aria-label="Play ' + esc(m.title) + '">' + ICONS.play + '</button>' +
        '</div>' +
        '<div class="vp-card-body">' +
          '<div class="vp-card-title">' + esc(m.title) + '</div>' +
          '<div class="vp-card-sub">' + esc(m.meta || m.durationLabel) + '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function renderVideoCard(v) {
    return (
      '<article class="vp-card vp-card--video" data-vid-card="' + esc(v.id) + '">' +
        '<div class="vp-card-art vp-card-art--wide">' +
          '<span class="vp-art-tag">R2 Video</span>' +
          '<div class="vp-art-glyph">' + ICONS.video + '</div>' +
          '<span class="vp-art-dur">' + esc(v.durationLabel) + '</span>' +
          '<button type="button" class="vp-play-fab" data-play-vid="' + esc(v.id) + '" aria-label="Watch ' + esc(v.title) + '">' + ICONS.play + '</button>' +
        '</div>' +
        '<div class="vp-card-body">' +
          '<div class="vp-card-title">' + esc(v.title) + '</div>' +
          '<div class="vp-card-sub">' + esc(v.subtitle) + '</div>' +
        '</div>' +
        '<div class="vp-card-actions">' +
          '<button type="button" class="vp-btn-primary" data-play-vid="' + esc(v.id) + '">Watch</button>' +
          (v.audioUrl ? '<button type="button" class="vp-btn-ghost" data-audio-vid="' + esc(v.id) + '">Audio Only</button>' : '') +
        '</div>' +
      '</article>'
    );
  }

  function renderScriptureCard(s) {
    const hasTracks = Array.isArray(s.tracks) && s.tracks.length > 0;
    const trackCountLabel = hasTracks
      ? s.tracks.length + (s.tracks.length === 1 ? ' audio track' : ' audio tracks')
      : 'R2 audio ready';
    return (
      '<article class="vp-card vp-card--scripture">' +
        '<div class="vp-card-art vp-card-art--compact">' +
          '<span class="vp-art-tag">' + esc(s.lang.toUpperCase()) + '</span>' +
          '<div class="vp-art-glyph">' + ICONS.scripture + '</div>' +
          '<span class="vp-art-dur">' + esc(trackCountLabel) + '</span>' +
          '<button type="button" class="vp-play-fab" data-open-scripture="' + esc(s.id) + '" aria-label="Open ' + esc(s.title) + '">' + ICONS.play + '</button>' +
        '</div>' +
        '<div class="vp-card-body">' +
          '<div class="vp-card-title">' + esc(s.title) + '</div>' +
          '<div class="vp-card-sub">' + esc(s.subtitle) + '</div>' +
        '</div>' +
        '<div class="vp-card-actions">' +
          (hasTracks
            ? '<button type="button" class="vp-btn-primary" data-play-scripture="' + esc(s.id) + '">Play</button>'
            : '<button type="button" class="vp-btn-ghost" data-open-scripture="' + esc(s.id) + '">Open Shelf</button>') +
          (s.companionUrl ? '<a class="vp-btn-ghost" href="' + esc(s.companionUrl) + '">Read</a>' : '') +
        '</div>' +
      '</article>'
    );
  }

  function renderBookOrAudiobookCard(item) {
    if (item.kind === 'audiobook') {
      return (
        '<article class="vp-card vp-card--book">' +
          '<div class="vp-card-art vp-card-art--book">' +
            '<span class="vp-art-tag">Audiobook</span>' +
            '<img src="' + esc(item.cover) + '" alt="' + esc(item.title) + '" loading="lazy">' +
            '<button type="button" class="vp-play-fab" data-play-ab="' + esc(item.id) + '" aria-label="Play ' + esc(item.title) + '">' + ICONS.play + '</button>' +
          '</div>' +
          '<div class="vp-card-body">' +
            '<div class="vp-card-title">' + esc(item.title) + '</div>' +
            '<div class="vp-card-sub">' + esc(item.subtitle) + '</div>' +
          '</div>' +
          '<div class="vp-card-actions">' +
            '<button type="button" class="vp-btn-primary" data-open-ab="' + esc(item.id) + '">Chapters</button>' +
            (item.readerEn ? '<a class="vp-btn-ghost" href="' + esc(item.readerEn) + '">EN</a>' : '') +
            (item.readerTa ? '<a class="vp-btn-ghost" href="' + esc(item.readerTa) + '" lang="ta">தமிழ்</a>' : '') +
            (item.readerUrl ? '<a class="vp-btn-ghost" href="' + esc(item.readerUrl) + '">Read</a>' : '') +
          '</div>' +
        '</article>'
      );
    }
    return (
      '<article class="vp-card vp-card--book">' +
        '<div class="vp-card-art vp-card-art--book">' +
          '<span class="vp-art-tag">' + esc(item.lang.toUpperCase()) + '</span>' +
          '<img src="' + esc(item.cover) + '" alt="' + esc(item.title) + '" loading="lazy">' +
          '<a class="vp-play-fab" href="' + esc(item.url) + '" aria-label="Read ' + esc(item.title) + '">' + ICONS.book + '</a>' +
        '</div>' +
        '<div class="vp-card-body">' +
          '<div class="vp-card-title">' + esc(item.title) + '</div>' +
          '<div class="vp-card-sub">' + esc(item.subtitle) + '</div>' +
        '</div>' +
        '<div class="vp-card-actions">' +
          '<a class="vp-btn-primary" href="' + esc(item.url) + '">Read Now</a>' +
        '</div>' +
      '</article>'
    );
  }

  /* =========================
     JUMP BACK IN
     ========================= */
  function buildJumpItems() {
    const history = readHistory();
    const defaults = [];
    const firstVid = state.catalog?.videos?.[0];
    if (firstVid) {
      defaults.push({
        id: firstVid.id,
        type: 'video',
        kicker: 'Watch',
        title: firstVid.title,
        subtitle: firstVid.durationLabel + ' · Awakening Video',
        videoId: firstVid.id
      });
    }
    const r2Med = state.catalog?.meditations?.find((m) => m.id === 'med-favorite-med-65');
    if (r2Med) {
      defaults.push({
        id: r2Med.id,
        type: 'audio',
        kicker: 'Meditate',
        title: r2Med.title,
        subtitle: r2Med.durationLabel + ' · R2 Audio',
        url: r2Med.url,
        badge: 'Breathwork',
        duration: r2Med.duration
      });
    }
    const humanAb = state.catalog?.audiobooks?.find((a) => a.id === 'ab-human');
    if (humanAb) {
      defaults.push({
        id: 'ab-human-part-1',
        type: 'audiobook-human',
        kicker: 'Audiobook',
        title: 'Human — Part 1',
        subtitle: 'Parts 0–10 · 1h 56m',
        part: 1,
        cover: humanAb.cover
      });
    }
    const humanBook = state.catalog?.books?.find((b) => b.id === 'book-human-en');
    if (humanBook) {
      defaults.push({
        id: humanBook.id,
        type: 'book',
        kicker: 'Read',
        title: 'Human — English Reader',
        subtitle: '33 sections · Interactive',
        url: humanBook.url,
        cover: humanBook.cover
      });
    }

    const merged = [];
    const seen = new Set();
    for (const item of [...history, ...defaults]) {
      if (!item || seen.has(item.id)) continue;
      seen.add(item.id);
      merged.push(item);
      if (merged.length >= 4) break;
    }
    return merged;
  }

  function renderJumpBackIn() {
    const slot = document.getElementById('vpJumpGrid');
    if (!slot || !state.catalog) return;
    const items = buildJumpItems();
    slot.innerHTML = items.map((item, idx) => {
      const thumb = item.cover
        ? '<img src="' + esc(item.cover) + '" alt="">'
        : (item.type === 'video' ? ICONS.video : item.type === 'book' ? ICONS.book : ICONS.headphones);
      const kicker = item.updatedAt ? 'Jump Back In' : (item.kicker || 'Start Here');
      return (
        '<button type="button" class="vp-jump-card" data-jump-idx="' + idx + '">' +
          '<span class="vp-jump-thumb">' + thumb + '</span>' +
          '<span class="vp-jump-copy">' +
            '<span class="vp-jump-kicker">' + esc(kicker) + '</span>' +
            '<strong>' + esc(item.title) + '</strong>' +
            '<small>' + esc(item.subtitle || 'Resume') + '</small>' +
          '</span>' +
        '</button>'
      );
    }).join('');

    slot.querySelectorAll('[data-jump-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = items[Number(btn.dataset.jumpIdx)];
        if (!item) return;
        if (item.type === 'video') {
          const v = (state.catalog.videos || []).find((x) => x.id === (item.videoId || item.id));
          if (v) openVideoTheater(v, true);
        } else if (item.type === 'audio' && item.url) {
          playAudioTrack({
            id: item.id,
            title: item.title,
            url: item.url,
            badge: item.badge || 'Audio',
            duration: item.duration || 0
          });
        } else if (item.type === 'audiobook-human') {
          const ab = state.catalog.audiobooks.find((a) => a.id === 'ab-human');
          const partObj = ab?.parts?.find((p) => p.part === (item.part || 1)) || ab?.parts?.[0];
          if (partObj) {
            const queue = ab.parts.map((p) => ({
              id: 'ab-human-part-' + p.part,
              title: 'Human — ' + p.label,
              url: p.src,
              badge: 'Audiobook',
              duration: p.duration
            }));
            playAudioTrack(queue[partObj.part] || queue[0], queue);
          }
        } else if (item.type === 'book' && item.url) {
          window.location.href = item.url;
        }
      });
    });
  }

  /* =========================
     VIEW RENDERERS
     ========================= */
  function filterMeditations(list) {
    return (list || []).filter((m) => {
      const d = m.duration || 0;
      if (state.medFilter === 'quick') return d <= 960;
      if (state.medFilter === 'mid') return d > 960 && d <= 1860;
      if (state.medFilter === 'deep') return d >= 3540;
      return true;
    });
  }

  function renderHomeView(stage) {
    const cat = state.catalog;
    const filteredMeds = filterMeditations(cat.meditations);
    const booksAndAbs = [
      ...cat.audiobooks.map((a) => ({ ...a, kind: 'audiobook' })),
      ...cat.books.map((b) => ({ ...b, kind: 'book' }))
    ];

    stage.innerHTML =
      '<section class="vp-section" aria-label="Jump Back In">' +
        '<div class="vp-section-head">' +
          '<h2 class="vp-section-title">Jump Back In</h2>' +
          '<span class="vp-section-meta">Resume where you left off</span>' +
        '</div>' +
        '<div id="vpJumpGrid" class="vp-jump-grid"></div>' +
      '</section>' +

      '<section class="vp-section" data-shelf-section="breathwork">' +
        '<div class="vp-section-head">' +
          '<h2 class="vp-section-title">Breathwork &amp; Meditation</h2>' +
          '<button type="button" class="vp-link-btn" data-nav-target="breathwork">See all (' + cat.meditations.length + ')</button>' +
        '</div>' +
        '<div class="vp-pills" role="group" aria-label="Filter meditation duration">' +
          [['all', 'All'], ['quick', '≤15m'], ['mid', '16–30m'], ['deep', '60m+']].map(([k, lbl]) =>
            '<button type="button" class="vp-pill' + (state.medFilter === k ? ' is-active' : '') + '" data-med-filter="' + k + '">' + lbl + '</button>'
          ).join('') +
        '</div>' +
        '<div class="vp-shelf">' +
          (filteredMeds.length ? filteredMeds.map(renderMeditationCard).join('') : '<div class="vp-empty">No sessions match this duration filter.</div>') +
        '</div>' +
      '</section>' +

      '<section class="vp-section" data-shelf-section="videos">' +
        '<div class="vp-section-head">' +
          '<h2 class="vp-section-title">Awakening &amp; Kundalini Videos</h2>' +
          '<button type="button" class="vp-link-btn" data-nav-target="videos">See all (' + cat.videos.length + ')</button>' +
        '</div>' +
        '<div class="vp-shelf">' +
          cat.videos.map(renderVideoCard).join('') +
        '</div>' +
      '</section>' +

      '<section class="vp-section" data-shelf-section="scriptures">' +
        '<div class="vp-section-head">' +
          '<h2 class="vp-section-title">Scriptures</h2>' +
          '<button type="button" class="vp-link-btn" data-nav-target="scriptures">Explore all (' + cat.scriptures.length + ')</button>' +
        '</div>' +
        '<div class="vp-shelf">' +
          cat.scriptures.map(renderScriptureCard).join('') +
        '</div>' +
      '</section>' +

      '<section class="vp-section" data-shelf-section="books">' +
        '<div class="vp-section-head">' +
          '<h2 class="vp-section-title">Audiobooks &amp; Readable Books</h2>' +
          '<button type="button" class="vp-link-btn" data-nav-target="audiobooks">Open Library</button>' +
        '</div>' +
        '<div class="vp-shelf">' +
          booksAndAbs.map(renderBookOrAudiobookCard).join('') +
        '</div>' +
      '</section>';

    renderJumpBackIn();
    wireStageEvents(stage);
  }

  function renderBreathworkView(stage) {
    const meds = filterMeditations(state.catalog.meditations);
    stage.innerHTML =
      '<section class="vp-section">' +
        '<div class="vp-section-head">' +
          '<h2 class="vp-section-title">Breathwork &amp; Guided Meditations</h2>' +
          '<span class="vp-section-meta">' + meds.length + ' of ' + state.catalog.meditations.length + ' tracks</span>' +
        '</div>' +
        '<div class="vp-pills" role="group" aria-label="Filter meditation duration">' +
          [['all', 'All'], ['quick', '≤15m'], ['mid', '16–30m'], ['deep', '60m+']].map(([k, lbl]) =>
            '<button type="button" class="vp-pill' + (state.medFilter === k ? ' is-active' : '') + '" data-med-filter="' + k + '">' + lbl + '</button>'
          ).join('') +
        '</div>' +
        '<div class="vp-list">' +
          meds.map((m) =>
            '<button type="button" class="vp-row" data-track-row="' + esc(m.id) + '" data-play-med="' + esc(m.id) + '">' +
              '<span class="vp-row-play">' + ICONS.play + '</span>' +
              '<span class="vp-row-copy"><strong>' + esc(m.title) + '</strong><small>' + esc(m.meta) + '</small></span>' +
              '<span class="vp-row-dur">' + esc(m.durationLabel) + '</span>' +
            '</button>'
          ).join('') +
        '</div>' +
      '</section>';
    wireStageEvents(stage);
    highlightPlayingRows();
  }

  function renderScripturesView(stage) {
    stage.innerHTML =
      '<section class="vp-section">' +
        '<div class="vp-section-head">' +
          '<h2 class="vp-section-title">Scriptures</h2>' +
          '<span class="vp-section-meta">Quran · Bible · Bhagavad Gita</span>' +
        '</div>' +
        state.catalog.scriptures.map((s) =>
          '<div class="vp-ab-panel" id="' + esc(s.id) + '">' +
            '<div class="vp-section-head">' +
              '<div>' +
                '<h3 style="margin:0;font-size:17px">' + esc(s.title) + '</h3>' +
                '<div class="vp-card-sub">' + esc(s.description) + '</div>' +
              '</div>' +
              (s.companionUrl ? '<a class="vp-btn-ghost" href="' + esc(s.companionUrl) + '">' + esc(s.companionLabel || 'Read') + '</a>' : '') +
            '</div>' +
            (s.tracks && s.tracks.length
              ? '<div class="vp-list">' + s.tracks.map((t) =>
                  '<button type="button" class="vp-row" data-track-row="' + esc(t.id) + '" data-play-scripture-track="' + esc(s.id) + '::' + esc(t.id) + '">' +
                    '<span class="vp-row-play">' + ICONS.play + '</span>' +
                    '<span class="vp-row-copy"><strong>' + esc(t.title) + '</strong><small>' + esc(t.meta) + '</small></span>' +
                    '<span class="vp-row-dur">' + esc(t.durationLabel) + '</span>' +
                  '</button>'
                ).join('') + '</div>'
              : '<div class="vp-empty">Audio shelf wired to <code>' + esc(s.r2Prefix) + '</code> — ready for R2 tracks.</div>'
            ) +
          '</div>'
        ).join('') +
      '</section>';
    wireStageEvents(stage);
    highlightPlayingRows();
  }

  async function renderAudiobooksView(stage) {
    const humanAb = state.catalog.audiobooks.find((a) => a.id === 'ab-human');
    const shadowsAb = state.catalog.audiobooks.find((a) => a.id === 'ab-shadows-of-truth');

    stage.innerHTML =
      '<section class="vp-section">' +
        '<div class="vp-section-head">' +
          '<h2 class="vp-section-title">Audiobooks</h2>' +
          '<span class="vp-section-meta">Parts 0–10 + 120 Shadows chapters</span>' +
        '</div>' +

        (humanAb ? (
          '<div class="vp-ab-panel" id="vpHumanAudiobook">' +
            '<div class="vp-ab-hero">' +
              '<img class="vp-ab-cover" src="' + esc(humanAb.cover) + '" alt="' + esc(humanAb.title) + '">' +
              '<div class="vp-ab-meta">' +
                '<h3>' + esc(humanAb.title) + '</h3>' +
                '<p>' + esc(humanAb.author) + ' · ' + esc(humanAb.subtitle) + '</p>' +
                '<div class="vp-card-actions">' +
                  '<button type="button" class="vp-btn-primary" data-play-ab="ab-human">Play Part 0</button>' +
                  '<a class="vp-btn-ghost" href="' + esc(humanAb.readerEn) + '">Read English</a>' +
                  '<a class="vp-btn-ghost" href="' + esc(humanAb.readerTa) + '" lang="ta">தமிழ் வாசிக்க</a>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="vp-chapters-scroll">' +
              humanAb.parts.map((p) =>
                '<button type="button" class="vp-row" data-track-row="ab-human-part-' + p.part + '" data-play-human-part="' + p.part + '">' +
                  '<span class="vp-row-play">' + ICONS.play + '</span>' +
                  '<span class="vp-row-copy"><strong>' + esc(p.label) + '</strong><small>Human — When You Are Alone</small></span>' +
                  '<span class="vp-row-dur">' + esc(p.durationLabel) + '</span>' +
                '</button>'
              ).join('') +
            '</div>' +
          '</div>'
        ) : '') +

        (shadowsAb ? (
          '<div class="vp-ab-panel" id="vpShadowsAudiobook">' +
            '<div class="vp-ab-hero">' +
              '<img class="vp-ab-cover" src="' + esc(shadowsAb.cover) + '" alt="' + esc(shadowsAb.title) + '">' +
              '<div class="vp-ab-meta">' +
                '<h3>' + esc(shadowsAb.title) + '</h3>' +
                '<p>' + esc(shadowsAb.author) + ' · ' + esc(shadowsAb.subtitle) + '</p>' +
                '<div class="vp-card-actions">' +
                  '<button type="button" class="vp-pill' + (state.shadowsLang === 'en' ? ' is-active' : '') + '" data-shadows-lang="en">English (60)</button>' +
                  '<button type="button" class="vp-pill' + (state.shadowsLang === 'ta' ? ' is-active' : '') + '" data-shadows-lang="ta" lang="ta">தமிழ் (60)</button>' +
                  '<a class="vp-btn-ghost" href="' + esc(shadowsAb.readerUrl) + '">Open Reader</a>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div id="vpShadowsList" class="vp-chapters-scroll"><div class="vp-empty">Loading chapters…</div></div>' +
          '</div>'
        ) : '') +
      '</section>';

    wireStageEvents(stage);
    highlightPlayingRows();

    await ensureShadowsLoaded();
    renderShadowsChaptersList();
  }

  function renderShadowsChaptersList() {
    const slot = document.getElementById('vpShadowsList');
    if (!slot) return;
    const manifest = state.shadowsLang === 'ta' ? state.shadowsTa : state.shadowsEn;
    if (!manifest || !Array.isArray(manifest.chapters)) {
      slot.innerHTML = '<div class="vp-empty">Could not load chapters.</div>';
      return;
    }
    const langTag = state.shadowsLang === 'ta' ? 'தமிழ்' : 'EN';
    const queue = manifest.chapters.map((ch) => ({
      id: 'sot-' + state.shadowsLang + '-' + ch.chapterNumber,
      title: 'Ch ' + ch.chapterNumber + ' · ' + ch.title,
      url: ch.audioUrl,
      badge: 'Shadows · ' + langTag,
      duration: Math.round(ch.durationSec || 0)
    }));

    slot.innerHTML = manifest.chapters.map((ch, idx) =>
      '<button type="button" class="vp-row" data-track-row="' + esc(queue[idx].id) + '" data-sot-idx="' + idx + '">' +
        '<span class="vp-row-play">' + ICONS.play + '</span>' +
        '<span class="vp-row-copy"><strong>Ch ' + ch.chapterNumber + ' · ' + esc(ch.title) + '</strong><small>' + esc(ch.act || '') + '</small></span>' +
        '<span class="vp-row-dur">' + fmtTime(ch.durationSec) + '</span>' +
      '</button>'
    ).join('');

    slot.querySelectorAll('[data-sot-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.sotIdx);
        if (queue[idx]) playAudioTrack(queue[idx], queue);
      });
    });
    highlightPlayingRows();
  }

  function renderVideosView(stage) {
    stage.innerHTML =
      '<section class="vp-section">' +
        '<div class="vp-section-head">' +
          '<h2 class="vp-section-title">Awakening &amp; Kundalini Videos</h2>' +
          '<span class="vp-section-meta">' + state.catalog.videos.length + ' R2 videos</span>' +
        '</div>' +
        '<div class="vp-grid vp-grid--wide">' +
          state.catalog.videos.map(renderVideoCard).join('') +
        '</div>' +
      '</section>';
    wireStageEvents(stage);
  }

  function renderReadView(stage) {
    stage.innerHTML =
      '<section class="vp-section">' +
        '<div class="vp-section-head">' +
          '<h2 class="vp-section-title">Readable Books &amp; Letters</h2>' +
          '<span class="vp-section-meta">' + state.catalog.books.length + ' editions</span>' +
        '</div>' +
        '<div class="vp-grid">' +
          state.catalog.books.map((b) => renderBookOrAudiobookCard({ ...b, kind: 'book' })).join('') +
        '</div>' +
      '</section>';
    wireStageEvents(stage);
  }

  async function renderReelsView(stage) {
    stage.innerHTML =
      '<section class="vp-section">' +
        '<div class="vp-section-head">' +
          '<h2 class="vp-section-title">Reels &amp; Talks</h2>' +
          '<span class="vp-section-meta">' + (state.catalog.reels?.count || 0) + ' curated reels</span>' +
        '</div>' +
        '<div class="vp-pills" id="vpReelPills">' +
          [
            ['all', 'All (' + (state.catalog.reels?.count || 0) + ')'],
            ['my-talks', 'My Talks'],
            ['awareness', 'Awareness'],
            ['informative-geopolitics', 'Geopolitics'],
            ['drive-reels', 'Archive']
          ].map(([k, lbl]) =>
            '<button type="button" class="vp-pill' + (state.reelFilter === k ? ' is-active' : '') + '" data-reel-filter="' + k + '">' + lbl + '</button>'
          ).join('') +
        '</div>' +
        '<div id="vpReelsGrid" class="vp-grid vp-grid--wide"><div class="vp-empty">Loading reels…</div></div>' +
      '</section>';

    stage.querySelectorAll('[data-reel-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.reelFilter = btn.dataset.reelFilter;
        renderReelsView(stage);
      });
    });

    const items = await ensureReelsLoaded();
    const filtered = state.reelFilter === 'all' ? items : items.filter((r) => r.category === state.reelFilter);
    const grid = document.getElementById('vpReelsGrid');
    if (!grid) return;

    const visible = filtered.slice(0, 48);
    grid.innerHTML = visible.length
      ? visible.map((r) =>
          '<article class="vp-card">' +
            '<div class="vp-card-art vp-card-art--wide">' +
              '<span class="vp-art-tag">' + esc(r.category) + '</span>' +
              '<div class="vp-art-glyph">' + ICONS.reels + '</div>' +
              '<button type="button" class="vp-play-fab" data-play-reel="' + esc(r.id) + '" aria-label="Play ' + esc(r.title) + '">' + ICONS.play + '</button>' +
            '</div>' +
            '<div class="vp-card-body">' +
              '<div class="vp-card-title">' + esc(r.title) + '</div>' +
              '<div class="vp-card-sub">Short reflection · R2 video</div>' +
            '</div>' +
          '</article>'
        ).join('')
      : '<div class="vp-empty">No reels in this category.</div>';

    grid.querySelectorAll('[data-play-reel]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = items.find((x) => x.id === btn.dataset.playReel);
        if (r) {
          openVideoTheater({
            id: r.id,
            title: r.title,
            subtitle: 'Reel · ' + r.category,
            durationLabel: 'Reel',
            url: r.url
          }, true);
        }
      });
    });
  }

  /* Mobile composite tabs: Library (Breathwork / Scriptures / Audiobooks) and Watch (Videos / Reels) */
  function renderMobileLibraryView(stage) {
    const subNav =
      '<div class="vp-pills" role="tablist" aria-label="Library sections">' +
        [['breathwork', 'Breathwork'], ['scriptures', 'Scriptures'], ['audiobooks', 'Audiobooks']].map(([k, lbl]) =>
          '<button type="button" class="vp-pill' + (state.librarySubTab === k ? ' is-active' : '') + '" data-lib-sub="' + k + '">' + lbl + '</button>'
        ).join('') +
      '</div><div id="vpSubStage"></div>';
    stage.innerHTML = subNav;
    stage.querySelectorAll('[data-lib-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.librarySubTab = btn.dataset.libSub;
        renderMobileLibraryView(stage);
      });
    });
    const sub = document.getElementById('vpSubStage');
    if (state.librarySubTab === 'scriptures') renderScripturesView(sub);
    else if (state.librarySubTab === 'audiobooks') renderAudiobooksView(sub);
    else renderBreathworkView(sub);
  }

  function renderMobileWatchView(stage) {
    const subNav =
      '<div class="vp-pills" role="tablist" aria-label="Watch sections">' +
        [['videos', 'Awakening Videos'], ['reels', 'Reels (' + (state.catalog.reels?.count || 0) + ')']].map(([k, lbl]) =>
          '<button type="button" class="vp-pill' + (state.watchSubTab === k ? ' is-active' : '') + '" data-watch-sub="' + k + '">' + lbl + '</button>'
        ).join('') +
      '</div><div id="vpSubStage"></div>';
    stage.innerHTML = subNav;
    stage.querySelectorAll('[data-watch-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.watchSubTab = btn.dataset.watchSub;
        renderMobileWatchView(stage);
      });
    });
    const sub = document.getElementById('vpSubStage');
    if (state.watchSubTab === 'reels') renderReelsView(sub);
    else renderVideosView(sub);
  }

  /* =========================
     INSTANT GLOBAL SEARCH
     ========================= */
  async function renderSearchView(stage) {
    const q = state.searchQuery.trim().toLowerCase();
    if (!q) {
      stage.innerHTML =
        '<section class="vp-section">' +
          '<div class="vp-section-head"><h2 class="vp-section-title">Search HeartClear</h2><span class="vp-section-meta">Tracks, videos, scriptures, books &amp; chapters</span></div>' +
          '<div class="vp-empty">Type in the search bar above to instantly filter meditations, Awakening videos, scriptures, audiobooks, books, chapters, and reels.</div>' +
        '</section>';
      return;
    }

    const cat = state.catalog;
    const hit = (str) => String(str || '').toLowerCase().includes(q);

    const meds = cat.meditations.filter((m) => hit(m.title + ' ' + m.meta + ' ' + m.lang));
    const vids = cat.videos.filter((v) => hit(v.title + ' ' + v.subtitle));
    const scrs = cat.scriptures.filter((s) => hit(s.title + ' ' + s.subtitle + ' ' + s.description));
    const bks = cat.books.filter((b) => hit(b.title + ' ' + b.subtitle + ' ' + b.author + ' ' + b.lang));
    const humanAb = cat.audiobooks.find((a) => a.id === 'ab-human');
    const humanParts = (humanAb?.parts || []).filter((p) => hit('human when you are alone ' + p.label));

    // Also include loaded Shadows chapters & reels if already loaded (or lazy-load in background)
    if (!state.shadowsEn || !state.reels) {
      Promise.all([ensureShadowsLoaded(), ensureReelsLoaded()]).then(() => {
        if (state.searchQuery.trim().toLowerCase() === q) renderSearchView(stage);
      });
    }
    const sotHits = [
      ...(state.shadowsEn?.chapters || []).map((c) => ({ ...c, _lang: 'en' })),
      ...(state.shadowsTa?.chapters || []).map((c) => ({ ...c, _lang: 'ta' }))
    ].filter((c) => hit('shadows of truth ' + c.title + ' ' + c.act + ' chapter ' + c.chapterNumber)).slice(0, 12);
    const reelHits = (state.reels || []).filter((r) => hit(r.title + ' ' + r.category)).slice(0, 12);

    const total = meds.length + vids.length + scrs.length + bks.length + humanParts.length + sotHits.length + reelHits.length;
    const blocks = [];

    if (meds.length) {
      blocks.push(
        '<div class="vp-section"><div class="vp-section-head"><h3 class="vp-section-title">Breathwork &amp; Meditation</h3><span class="vp-section-meta">' + meds.length + '</span></div>' +
        '<div class="vp-list">' + meds.map((m) =>
          '<button type="button" class="vp-row" data-track-row="' + esc(m.id) + '" data-play-med="' + esc(m.id) + '">' +
            '<span class="vp-row-play">' + ICONS.play + '</span>' +
            '<span class="vp-row-copy"><strong>' + esc(m.title) + '</strong><small>' + esc(m.meta) + '</small></span>' +
            '<span class="vp-row-dur">' + esc(m.durationLabel) + '</span>' +
          '</button>'
        ).join('') + '</div></div>'
      );
    }

    if (vids.length) {
      blocks.push(
        '<div class="vp-section"><div class="vp-section-head"><h3 class="vp-section-title">Videos</h3><span class="vp-section-meta">' + vids.length + '</span></div>' +
        '<div class="vp-grid vp-grid--wide">' + vids.map(renderVideoCard).join('') + '</div></div>'
      );
    }

    if (scrs.length) {
      blocks.push(
        '<div class="vp-section"><div class="vp-section-head"><h3 class="vp-section-title">Scriptures</h3><span class="vp-section-meta">' + scrs.length + '</span></div>' +
        '<div class="vp-grid">' + scrs.map(renderScriptureCard).join('') + '</div></div>'
      );
    }

    if (humanParts.length || sotHits.length) {
      blocks.push(
        '<div class="vp-section"><div class="vp-section-head"><h3 class="vp-section-title">Audiobook Chapters</h3><span class="vp-section-meta">' + (humanParts.length + sotHits.length) + '</span></div>' +
        '<div class="vp-list">' +
          humanParts.map((p) =>
            '<button type="button" class="vp-row" data-track-row="ab-human-part-' + p.part + '" data-play-human-part="' + p.part + '">' +
              '<span class="vp-row-play">' + ICONS.play + '</span>' +
              '<span class="vp-row-copy"><strong>Human — ' + esc(p.label) + '</strong><small>Audiobook</small></span>' +
              '<span class="vp-row-dur">' + esc(p.durationLabel) + '</span>' +
            '</button>'
          ).join('') +
          sotHits.map((ch) =>
            '<button type="button" class="vp-row" data-play-sot-direct="' + esc(ch.audioUrl) + '" data-sot-title="Ch ' + ch.chapterNumber + ' · ' + esc(ch.title) + '" data-sot-dur="' + Math.round(ch.durationSec || 0) + '">' +
              '<span class="vp-row-play">' + ICONS.play + '</span>' +
              '<span class="vp-row-copy"><strong>Shadows Ch ' + ch.chapterNumber + ' · ' + esc(ch.title) + '</strong><small>' + esc(ch.act || '') + '</small></span>' +
              '<span class="vp-row-dur">' + fmtTime(ch.durationSec) + '</span>' +
            '</button>'
          ).join('') +
        '</div></div>'
      );
    }

    if (bks.length) {
      blocks.push(
        '<div class="vp-section"><div class="vp-section-head"><h3 class="vp-section-title">Readable Books</h3><span class="vp-section-meta">' + bks.length + '</span></div>' +
        '<div class="vp-grid">' + bks.map((b) => renderBookOrAudiobookCard({ ...b, kind: 'book' })).join('') + '</div></div>'
      );
    }

    if (reelHits.length) {
      blocks.push(
        '<div class="vp-section"><div class="vp-section-head"><h3 class="vp-section-title">Reels</h3><span class="vp-section-meta">' + reelHits.length + '</span></div>' +
        '<div class="vp-list">' + reelHits.map((r) =>
          '<button type="button" class="vp-row" data-play-reel-direct="' + esc(r.id) + '">' +
            '<span class="vp-row-play">' + ICONS.play + '</span>' +
            '<span class="vp-row-copy"><strong>' + esc(r.title) + '</strong><small>Reel · ' + esc(r.category) + '</small></span>' +
            '<span class="vp-row-dur">Video</span>' +
          '</button>'
        ).join('') + '</div></div>'
      );
    }

    stage.innerHTML =
      '<div class="vp-section-head">' +
        '<h2 class="vp-section-title">Results for &ldquo;' + esc(state.searchQuery.trim()) + '&rdquo;</h2>' +
        '<span class="vp-section-meta">' + total + (total === 1 ? ' match' : ' matches') + '</span>' +
      '</div>' +
      (blocks.length ? blocks.join('') : '<div class="vp-empty">No matching tracks, videos, books, or chapters found.</div>');

    wireStageEvents(stage);
    stage.querySelectorAll('[data-play-sot-direct]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playAudioTrack({
          id: 'sot-search-' + btn.dataset.sotTitle,
          title: btn.dataset.sotTitle,
          url: btn.dataset.playSotDirect,
          badge: 'Audiobook',
          duration: Number(btn.dataset.sotDur || 0)
        });
      });
    });
    stage.querySelectorAll('[data-play-reel-direct]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = (state.reels || []).find((x) => x.id === btn.dataset.playReelDirect);
        if (r) openVideoTheater({ id: r.id, title: r.title, subtitle: 'Reel · ' + r.category, durationLabel: 'Reel', url: r.url }, true);
      });
    });
    highlightPlayingRows();
  }

  /* =========================
     STAGE EVENT DELEGATION
     ========================= */
  function wireStageEvents(root) {
    root.querySelectorAll('[data-med-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.medFilter = btn.dataset.medFilter;
        renderCurrentView();
      });
    });

    root.querySelectorAll('[data-nav-target]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.navTarget));
    });

    root.querySelectorAll('[data-play-med]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const med = state.catalog.meditations.find((m) => m.id === btn.dataset.playMed);
        if (!med) return;
        const queue = state.catalog.meditations.map((m) => ({
          id: m.id,
          title: m.title,
          url: m.url,
          badge: m.source === 'r2' ? 'R2 Audio' : 'Breathwork',
          duration: m.duration
        }));
        playAudioTrack(queue.find((q) => q.id === med.id), queue);
      });
    });

    root.querySelectorAll('[data-play-vid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const vid = state.catalog.videos.find((v) => v.id === btn.dataset.playVid);
        if (vid) openVideoTheater(vid, true);
      });
    });

    root.querySelectorAll('[data-audio-vid]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const vid = state.catalog.videos.find((v) => v.id === btn.dataset.audioVid);
        if (vid && vid.audioUrl) {
          playAudioTrack({
            id: vid.audioId || (vid.id + '-audio'),
            title: vid.title,
            url: vid.audioUrl,
            badge: 'Audio Only',
            duration: vid.duration
          });
        }
      });
    });

    root.querySelectorAll('[data-open-scripture]').forEach((btn) => {
      btn.addEventListener('click', () => navigate('scriptures'));
    });

    root.querySelectorAll('[data-play-scripture]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const scr = state.catalog.scriptures.find((s) => s.id === btn.dataset.playScripture);
        const first = scr?.tracks?.[0];
        if (first) {
          playAudioTrack({
            id: first.id,
            title: first.title,
            url: first.url,
            badge: scr.title,
            duration: first.duration
          });
        } else {
          navigate('scriptures');
        }
      });
    });

    root.querySelectorAll('[data-play-scripture-track]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [sid, tid] = btn.dataset.playScriptureTrack.split('::');
        const scr = state.catalog.scriptures.find((s) => s.id === sid);
        const tr = scr?.tracks?.find((t) => t.id === tid);
        if (tr) {
          playAudioTrack({
            id: tr.id,
            title: tr.title,
            url: tr.url,
            badge: scr.title,
            duration: tr.duration
          });
        }
      });
    });

    root.querySelectorAll('[data-open-ab]').forEach((btn) => {
      btn.addEventListener('click', () => navigate('audiobooks'));
    });

    root.querySelectorAll('[data-play-ab]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.dataset.playAb;
        if (id === 'ab-human') {
          const ab = state.catalog.audiobooks.find((a) => a.id === 'ab-human');
          if (ab?.parts?.length) {
            const queue = ab.parts.map((p) => ({
              id: 'ab-human-part-' + p.part,
              title: 'Human — ' + p.label,
              url: p.src,
              badge: 'Audiobook',
              duration: p.duration
            }));
            playAudioTrack(queue[0], queue);
          }
        } else {
          await ensureShadowsLoaded();
          const ch = state.shadowsEn?.chapters?.[0];
          if (ch) {
            playAudioTrack({
              id: 'sot-en-1',
              title: 'Shadows Ch 1 · ' + ch.title,
              url: ch.audioUrl,
              badge: 'Shadows · EN',
              duration: Math.round(ch.durationSec || 0)
            });
          } else {
            navigate('audiobooks');
          }
        }
      });
    });

    root.querySelectorAll('[data-play-human-part]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const partNum = Number(btn.dataset.playHumanPart);
        const ab = state.catalog.audiobooks.find((a) => a.id === 'ab-human');
        if (!ab?.parts) return;
        const queue = ab.parts.map((p) => ({
          id: 'ab-human-part-' + p.part,
          title: 'Human — ' + p.label,
          url: p.src,
          badge: 'Audiobook',
          duration: p.duration
        }));
        const picked = queue.find((q) => q.id === 'ab-human-part-' + partNum) || queue[0];
        playAudioTrack(picked, queue);
      });
    });

    root.querySelectorAll('[data-shadows-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.shadowsLang = btn.dataset.shadowsLang;
        root.querySelectorAll('[data-shadows-lang]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.shadowsLang === state.shadowsLang);
        });
        renderShadowsChaptersList();
      });
    });
  }

  /* =========================
     NAVIGATION & RENDER LOOP
     ========================= */
  function updateActiveNav() {
    document.querySelectorAll('[data-nav]').forEach((btn) => {
      const target = btn.dataset.nav;
      const active =
        target === state.view ||
        (target === 'library' && ['breathwork', 'scriptures', 'audiobooks', 'library'].includes(state.view)) ||
        (target === 'watch' && ['videos', 'reels', 'watch'].includes(state.view));
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'page' : 'false');
    });
  }

  function navigate(nextView) {
    state.view = nextView;
    if (nextView !== 'search' && state.searchQuery) {
      state.searchQuery = '';
      const inp = document.getElementById('vpSearchInput');
      const clr = document.getElementById('vpSearchClear');
      if (inp) inp.value = '';
      if (clr) clr.hidden = true;
    }
    updateActiveNav();
    renderCurrentView();
    window.scrollTo({ top: 0, behavior: 'auto' });
    if (nextView === 'search') {
      document.getElementById('vpSearchInput')?.focus();
    }
  }

  function renderCurrentView() {
    const stage = document.getElementById('vpStage');
    if (!stage || !state.catalog) return;

    if (state.searchQuery.trim()) {
      renderSearchView(stage);
      return;
    }

    switch (state.view) {
      case 'search':
        renderSearchView(stage);
        break;
      case 'breathwork':
        renderBreathworkView(stage);
        break;
      case 'scriptures':
        renderScripturesView(stage);
        break;
      case 'audiobooks':
        renderAudiobooksView(stage);
        break;
      case 'videos':
        renderVideosView(stage);
        break;
      case 'read':
        renderReadView(stage);
        break;
      case 'reels':
        renderReelsView(stage);
        break;
      case 'library':
        renderMobileLibraryView(stage);
        break;
      case 'watch':
        renderMobileWatchView(stage);
        break;
      case 'home':
      default:
        renderHomeView(stage);
        break;
    }
  }

  /* =========================
     SHELL MOUNT & BOOT
     ========================= */
  function wireShellControls() {
    const greetEl = document.getElementById('vpGreeting');
    if (greetEl) greetEl.textContent = greetingText();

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

    document.getElementById('vpTheaterCloseBtn')?.addEventListener('click', closeVideoTheater);

    document.getElementById('vpBtnPlay')?.addEventListener('click', togglePlayPause);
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
        if (dur > 0) {
          document.getElementById('vpTimeCur').textContent = fmtTime((pct / 100) * dur);
        }
      });
      rangeEl.addEventListener('change', () => {
        const pct = Number(rangeEl.value || 0);
        const dur = Number.isFinite(audioEl.duration) ? audioEl.duration : 0;
        if (dur > 0) audioEl.currentTime = (pct / 100) * dur;
        state.isScrubbing = false;
        updatePlayerUI();
      });
    }
  }

  async function init() {
    wireShellControls();
    try {
      await loadCatalog();
      // Restore last played audio metadata into mini-player (paused, ready to resume)
      const lastAudio = readHistory().find((x) => x.type === 'audio' && x.url);
      if (lastAudio) {
        state.currentTrack = {
          id: lastAudio.id,
          title: lastAudio.title,
          url: lastAudio.url,
          badge: lastAudio.badge || 'Resume',
          duration: lastAudio.duration || 0
        };
        audioEl.src = lastAudio.url;
      }
      updateActiveNav();
      renderCurrentView();
      updatePlayerUI();
    } catch (err) {
      const stage = document.getElementById('vpStage');
      if (stage) {
        stage.innerHTML = '<div class="vp-empty">Unable to load HeartClear catalog. Please reload.</div>';
      }
    } finally {
      document.documentElement.classList.remove('hc-booting');
    }
  }

  // Expose lightweight runtime API for diagnostics and integration
  window.hcApp = {
    navigate,
    playAudioTrack,
    openVideoTheater,
    closeVideoTheater,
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
