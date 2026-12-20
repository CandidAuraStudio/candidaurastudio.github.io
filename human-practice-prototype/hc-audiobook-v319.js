/* HeartClear v322 — Shadows of Truth · Bilingual Audiobook Cards (#library, #hcListening)
   and Full-Screen Audiobook Player (#hcAudiobookFullScreen) with English | தமிழ் switcher.
   Loads ./hc-shadows-audiobook-en.json (60 chapters) & ./hc-shadows-audiobook-ta.json (60 chapters),
   groups chapters into Acts One–Three, supports auto-advance, -15s/+30s skip, 0.85x/1x/1.25x/1.5x
   speed, sleep timer, independent resume positions (hc_sot_en_progress_v1 & hc_sot_ta_progress_v1),
   dynamic active-chapter status (Playing · Chapter X of 60), and audio_play / audio_complete telemetry. */
(function () {
  'use strict';
  if (window.__hcAudiobookV319Loaded) return;
  window.__hcAudiobookV319Loaded = true;

  const MANIFEST_URLS = {
    en: './hc-shadows-audiobook-en.json?v=322',
    ta: './hc-shadows-audiobook-ta.json?v=322'
  };
  const PROGRESS_KEYS = {
    en: 'hc_sot_en_progress_v1',
    ta: 'hc_sot_ta_progress_v1'
  };
  const LANG_PREF_KEY = 'hc_sot_audiobook_lang_v1';
  const SPEEDS = [0.85, 1, 1.25, 1.5];

  const ACTS_BY_LANG = {
    en: [
      { actNumber: 1, shortLabel: 'Act One', name: 'Act One — The Messenger', range: 'Ch. 1–20' },
      { actNumber: 2, shortLabel: 'Act Two', name: 'Act Two — The Cage', range: 'Ch. 21–32' },
      { actNumber: 3, shortLabel: 'Act Three', name: 'Act Three — The Rooftop', range: 'Ch. 33–60' }
    ],
    ta: [
      { actNumber: 1, shortLabel: 'பகுதி 1', name: 'பகுதி ஒன்று — தூதன்', range: 'அத். 1–20' },
      { actNumber: 2, shortLabel: 'பகுதி 2', name: 'பகுதி இரண்டு — கூண்டு', range: 'அத். 21–32' },
      { actNumber: 3, shortLabel: 'பகுதி 3', name: 'பகுதி மூன்று — மாடி', range: 'அத். 33–60' }
    ]
  };

  const manifests = { en: null, ta: null };
  const manifestPromises = { en: null, ta: null };
  const progressByLang = {
    en: loadProgress('en'),
    ta: loadProgress('ta')
  };

  let activeLang = loadSavedLang();
  let activeChapterNum = progressByLang[activeLang].currentChapter || 1;
  let activeActFilter = 'all';
  let searchQuery = '';
  let isOpen = false;
  let isSeeking = false;
  let pendingSeekSec = null;
  let lastSavedAt = 0;
  let playSessionStartAt = 0;
  let lastLoggedPlayKey = '';
  let lastLoggedPlayAt = 0;
  let lastLoggedCompleteKey = '';
  let lastLoggedCompleteAt = 0;

  let sleepMode = 'off';
  let sleepEndsAt = 0;
  let sleepIntervalId = null;

  let overlayEl = null;
  let audioEl = null;

  function loadSavedLang() {
    try {
      const v = window.localStorage.getItem(LANG_PREF_KEY);
      if (v === 'ta' || v === 'en') return v;
    } catch (_) {}
    return 'en';
  }

  function saveLangPref(lang) {
    try {
      window.localStorage.setItem(LANG_PREF_KEY, lang);
    } catch (_) {}
  }

  function loadProgress(lang) {
    const fallback = {
      version: 1,
      language: lang,
      currentChapter: 1,
      currentTime: 0,
      speed: 1,
      chapters: {},
      completedChapters: [],
      updatedAt: 0
    };
    try {
      const raw = window.localStorage.getItem(PROGRESS_KEYS[lang]);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return fallback;
      const completed = Array.isArray(parsed.completedChapters)
        ? [...new Set(parsed.completedChapters.map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 60))].sort((a, b) => a - b)
        : [];
      const speed = SPEEDS.includes(Number(parsed.speed)) ? Number(parsed.speed) : 1;
      const curCh = Number.isInteger(Number(parsed.currentChapter)) && Number(parsed.currentChapter) >= 1 && Number(parsed.currentChapter) <= 60
        ? Number(parsed.currentChapter)
        : 1;
      const curTime = Number.isFinite(Number(parsed.currentTime)) && Number(parsed.currentTime) >= 0
        ? Number(parsed.currentTime)
        : 0;
      const chapters = parsed.chapters && typeof parsed.chapters === 'object' ? parsed.chapters : {};
      return {
        version: 1,
        language: lang,
        currentChapter: curCh,
        currentTime: curTime,
        speed,
        chapters,
        completedChapters: completed,
        updatedAt: Number(parsed.updatedAt) || 0
      };
    } catch (_) {
      return fallback;
    }
  }

  function getProgress(lang) {
    const l = lang === 'ta' ? 'ta' : 'en';
    return progressByLang[l];
  }

  function saveProgress(lang, force) {
    const l = lang === 'ta' ? 'ta' : 'en';
    const now = Date.now();
    if (!force && now - lastSavedAt < 900) return;
    lastSavedAt = now;
    const prog = progressByLang[l];
    prog.updatedAt = now;
    try {
      window.localStorage.setItem(PROGRESS_KEYS[l], JSON.stringify(prog));
      const ch = getChapter(prog.currentChapter, l);
      if (ch) {
        window.localStorage.setItem('heartclearLastBook', JSON.stringify({
          lang: l,
          chapter: ch.chapterNumber,
          title: ch.title,
          time: prog.currentTime || 0,
          duration: ch.durationSec || 0,
          completed: prog.completedChapters.includes(ch.chapterNumber),
          updatedAt: now
        }));
      }
    } catch (_) {}
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    if (h > 0) return h + ':' + String(m).padStart(2, '0') + ':' + String(rem).padStart(2, '0');
    return String(m).padStart(2, '0') + ':' + String(rem).padStart(2, '0');
  }

  function fmtTotalHours(sec) {
    const s = Math.max(0, Math.round(Number(sec) || 0));
    const h = Math.floor(s / 3600);
    const m = Math.round((s % 3600) / 60);
    return h > 0 ? `${h}h ${m}m` : `${m} min`;
  }

  function formatSpeed(rate) {
    return (Number(rate) === 1 ? '1' : String(rate)) + '×';
  }

  function getChapters(lang) {
    const l = lang === 'ta' ? 'ta' : (lang === 'en' ? 'en' : activeLang);
    const m = manifests[l];
    return m && Array.isArray(m.chapters) ? m.chapters : [];
  }

  function getChapter(chNum, lang) {
    const list = getChapters(lang);
    const num = Number(chNum);
    return list.find(c => Number(c.chapterNumber) === num) || list[0] || null;
  }

  function telemetryTitle(ch, lang) {
    const l = lang === 'ta' ? 'ta' : activeLang;
    const prefix = l === 'ta' ? 'Shadows of Truth (Tamil)' : 'Shadows of Truth';
    if (!ch) return prefix + ' · Audiobook';
    return prefix + ' · Ch ' + ch.chapterNumber + ': ' + ch.title;
  }

  function logAudiobookEvent(eventType, ch, durationSec, lang) {
    const l = lang === 'ta' ? 'ta' : activeLang;
    const now = Date.now();
    const key = l + ':' + (ch ? ch.chapterNumber : 0);
    if (eventType === 'audio_play') {
      if (key === lastLoggedPlayKey && now - lastLoggedPlayAt < 3000) return;
      lastLoggedPlayKey = key;
      lastLoggedPlayAt = now;
    } else if (eventType === 'audio_complete') {
      if (key === lastLoggedCompleteKey && now - lastLoggedCompleteAt < 3000) return;
      lastLoggedCompleteKey = key;
      lastLoggedCompleteAt = now;
    }
    try {
      if (window.hcAuth && typeof window.hcAuth.logEvent === 'function') {
        window.hcAuth.logEvent(eventType, telemetryTitle(ch, l), Math.max(0, Math.round(Number(durationSec) || 0)));
      }
    } catch (_) {}
  }

  function syncLegacyBookChapters(lang) {
    const l = lang === 'ta' ? 'ta' : 'en';
    const list = getChapters(l);
    if (!list.length) return;
    try {
      if (typeof bookChapters !== 'undefined' && bookChapters) {
        bookChapters[l] = list.map(ch => ({
          chapter: ch.chapterNumber,
          title: ch.title,
          act: ch.act,
          duration: ch.durationSec,
          url: ch.audioUrl
        }));
      }
    } catch (_) {}
  }

  async function loadManifest(lang) {
    const l = lang === 'ta' ? 'ta' : (lang === 'en' ? 'en' : activeLang);
    if (manifests[l]) return manifests[l];
    if (!manifestPromises[l]) {
      manifestPromises[l] = fetch(MANIFEST_URLS[l], { cache: 'no-cache' })
        .then(res => {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(data => {
          manifests[l] = data;
          syncLegacyBookChapters(l);
          if (l === activeLang && !getChapter(activeChapterNum, l) && getChapters(l).length) {
            activeChapterNum = getChapters(l)[0].chapterNumber;
          }
          renderFeatureCards();
          if (overlayEl && l === activeLang) {
            renderChapterList();
            syncPlayerUI();
          }
          return data;
        })
        .catch(() => {
          manifestPromises[l] = null;
          return null;
        });
    }
    return manifestPromises[l];
  }

  function pauseOtherMedia() {
    try {
      if (typeof window.hcReelStop === 'function') window.hcReelStop();
    } catch (_) {}
    try {
      if (typeof window.hcStopClosingStillness === 'function') window.hcStopClosingStillness(true);
    } catch (_) {}
    try {
      for (const el of document.querySelectorAll('audio, video')) {
        if (el !== audioEl && typeof el.pause === 'function' && !el.paused) {
          el.pause();
        }
      }
    } catch (_) {}
  }

  function syncGlobalMini() {
    try {
      const mini = document.getElementById('globalMini');
      if (!mini || !audioEl || !audioEl.getAttribute('src')) return;
      const ch = getChapter(activeChapterNum, activeLang);
      if (!ch) return;
      const titleEl = document.getElementById('globalMiniTitle');
      const metaEl = document.getElementById('globalMiniMeta');
      const playBtn = document.getElementById('globalMiniPlay');
      const progEl = mini.querySelector('.hc-global-mini-progress span');
      const langBadge = activeLang === 'ta' ? 'தமிழ்' : 'EN';
      if (!isOpen && !audioEl.paused) {
        mini.classList.add('show');
        mini.dataset.hcAudiobookActive = '1';
        document.body.classList.add('hc-mini-visible');
        if (titleEl) titleEl.textContent = 'Shadows of Truth (' + langBadge + ') · Ch. ' + ch.chapterNumber;
        if (metaEl) metaEl.textContent = ch.title + ' · ' + fmtTime(audioEl.currentTime || 0);
        if (playBtn) playBtn.textContent = audioEl.paused ? '▶' : 'Ⅱ';
        const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : (ch.durationSec || 1);
        if (progEl) progEl.style.width = Math.min(100, Math.max(0, ((audioEl.currentTime || 0) / dur) * 100)).toFixed(1) + '%';
      } else if (mini.dataset.hcAudiobookActive === '1' && !isOpen && audioEl.paused) {
        if (playBtn) playBtn.textContent = '▶';
      }
    } catch (_) {}
  }

  function wireGlobalMiniHook() {
    const mini = document.getElementById('globalMini');
    if (!mini || mini.dataset.hcAbHooked) return;
    mini.dataset.hcAbHooked = '1';
    mini.addEventListener('click', (ev) => {
      if (mini.dataset.hcAudiobookActive !== '1') return;
      if (ev.target.closest('#globalMiniPlay')) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        togglePlay();
        return;
      }
      if (ev.target.closest('.global-mini-close, #globalMiniStop')) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        if (audioEl && !audioEl.paused) audioEl.pause();
        mini.dataset.hcAudiobookActive = '';
        mini.classList.remove('show');
        document.body.classList.remove('hc-mini-visible');
        return;
      }
      if (ev.target.closest('.global-mini-copy, #globalMiniTitle, #globalMiniMeta')) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        openPlayer({ lang: activeLang, chapterNumber: activeChapterNum, autoplay: false });
      }
    }, true);
  }

  function updateMediaSession(ch) {
    if (!('mediaSession' in navigator) || !ch) return;
    const m = manifests[activeLang];
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: (activeLang === 'ta' ? 'அத்தியாயம் ' : 'Chapter ') + ch.chapterNumber + ' · ' + ch.title,
        artist: (m && m.author) || 'Mathihul Akmal Mohamed Jabir',
        album: (m && m.album) || (activeLang === 'ta' ? 'உண்மையின் நிழல்கள் (Tamil Audiobook)' : 'Shadows of Truth (English Audiobook)'),
        artwork: [{ src: './books/shadows-of-truth-cover.jpg', sizes: '512x512', type: 'image/jpeg' }]
      });
      navigator.mediaSession.setActionHandler('play', () => playCurrent());
      navigator.mediaSession.setActionHandler('pause', () => pauseCurrent());
      navigator.mediaSession.setActionHandler('seekbackward', () => skipSeconds(-15));
      navigator.mediaSession.setActionHandler('seekforward', () => skipSeconds(30));
      navigator.mediaSession.setActionHandler('previoustrack', () => prevChapter());
      navigator.mediaSession.setActionHandler('nexttrack', () => nextChapter());
    } catch (_) {}
  }

  function getSavedPositionForChapter(chNum, lang) {
    const l = lang === 'ta' ? 'ta' : (lang === 'en' ? 'en' : activeLang);
    const prog = getProgress(l);
    const entry = prog.chapters && prog.chapters[String(chNum)];
    if (entry && Number.isFinite(Number(entry.positionSec)) && Number(entry.positionSec) > 0 && !entry.completed) {
      return Number(entry.positionSec);
    }
    if (prog.currentChapter === Number(chNum) && Number(prog.currentTime) > 0) {
      return Number(prog.currentTime);
    }
    return 0;
  }

  function recordCurrentChapterPosition(force) {
    if (!audioEl) return;
    const ch = getChapter(activeChapterNum, activeLang);
    if (!ch) return;
    const prog = getProgress(activeLang);
    const t = Number.isFinite(audioEl.currentTime) ? audioEl.currentTime : 0;
    const d = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : (ch.durationSec || 0);
    prog.currentChapter = ch.chapterNumber;
    prog.currentTime = Math.round(t * 100) / 100;
    const key = String(ch.chapterNumber);
    const prev = prog.chapters[key] || {};
    prog.chapters[key] = {
      positionSec: prog.currentTime,
      durationSec: Math.round(d * 100) / 100,
      completed: Boolean(prev.completed),
      updatedAt: Date.now()
    };
    saveProgress(activeLang, Boolean(force));
  }

  function markChapterCompleted(chNum, lang) {
    const l = lang === 'ta' ? 'ta' : activeLang;
    const ch = getChapter(chNum, l);
    if (!ch) return;
    const prog = getProgress(l);
    const num = ch.chapterNumber;
    if (!prog.completedChapters.includes(num)) {
      prog.completedChapters.push(num);
      prog.completedChapters.sort((a, b) => a - b);
    }
    prog.chapters[String(num)] = {
      positionSec: 0,
      durationSec: ch.durationSec || 0,
      completed: true,
      updatedAt: Date.now()
    };
    saveProgress(l, true);
  }

  function setStatusText(text) {
    const el = document.getElementById('hcAbStatusLine');
    if (el) el.textContent = text;
  }

  /* === Sleep Timer === */
  function clearSleepTimer(silent) {
    sleepMode = 'off';
    sleepEndsAt = 0;
    if (sleepIntervalId) {
      window.clearInterval(sleepIntervalId);
      sleepIntervalId = null;
    }
    const sel = document.getElementById('hcAbSleepSelect');
    if (sel && sel.value !== 'off') sel.value = 'off';
    const badge = document.getElementById('hcAbSleepBadge');
    if (badge) {
      badge.textContent = '';
      badge.hidden = true;
    }
    if (!silent) {
      setStatusText('Sleep timer off · Progress saves automatically.');
    }
  }

  function setSleepTimer(value) {
    if (sleepIntervalId) {
      window.clearInterval(sleepIntervalId);
      sleepIntervalId = null;
    }
    const sel = document.getElementById('hcAbSleepSelect');
    if (sel) sel.value = String(value);
    const badge = document.getElementById('hcAbSleepBadge');

    if (!value || value === 'off') {
      clearSleepTimer(false);
      return;
    }
    if (value === 'chapter') {
      sleepMode = 'chapter';
      sleepEndsAt = 0;
      if (badge) {
        badge.textContent = 'Stops at chapter end';
        badge.hidden = false;
      }
      setStatusText('Sleep timer: playback will pause peacefully at the end of this chapter.');
      return;
    }
    const mins = Number(value);
    if (!Number.isFinite(mins) || mins <= 0) {
      clearSleepTimer(false);
      return;
    }
    sleepMode = mins;
    sleepEndsAt = Date.now() + mins * 60 * 1000;
    const tick = () => {
      const remMs = sleepEndsAt - Date.now();
      if (remMs <= 0) {
        pauseCurrent();
        clearSleepTimer(true);
        setStatusText('Sleep timer completed — playback paused and place saved.');
        return;
      }
      if (badge) {
        badge.textContent = 'Sleep ' + fmtTime(Math.ceil(remMs / 1000));
        badge.hidden = false;
      }
    };
    tick();
    sleepIntervalId = window.setInterval(tick, 1000);
    setStatusText('Sleep timer active for ' + mins + ' minutes.');
  }

  /* === Language Switcher (English | தமிழ்) === */
  async function setLanguage(nextLang, opts) {
    const options = opts || {};
    const targetLang = nextLang === 'ta' ? 'ta' : 'en';
    const wasPlaying = Boolean(audioEl && !audioEl.paused && audioEl.getAttribute('src'));

    if (audioEl && audioEl.getAttribute('src') && targetLang !== activeLang) {
      recordCurrentChapterPosition(true);
      audioEl.pause();
      if (playSessionStartAt > 0) {
        const listened = Math.round((Date.now() - playSessionStartAt) / 1000);
        if (listened >= 15) {
          logAudiobookEvent('audio_complete', getChapter(activeChapterNum, activeLang), listened, activeLang);
        }
        playSessionStartAt = 0;
      }
    }

    activeLang = targetLang;
    saveLangPref(activeLang);
    await loadManifest(activeLang);

    const prog = getProgress(activeLang);
    const targetCh = Number(options.chapterNumber) || prog.currentChapter || 1;
    activeChapterNum = targetCh;

    updateActTabLabels();
    renderFeatureCards();
    if (overlayEl) {
      for (const b of overlayEl.querySelectorAll('.hc-ab-lang-btn')) {
        b.setAttribute('aria-pressed', String(b.dataset.abLang === activeLang));
      }
      if (isOpen || options.loadAudio) {
        loadChapter(targetCh, { autoplay: options.autoplay !== undefined ? Boolean(options.autoplay) : wasPlaying });
      } else {
        renderChapterList();
        syncPlayerUI();
      }
    }
    return activeLang;
  }

  function updateActTabLabels() {
    if (!overlayEl) return;
    const acts = ACTS_BY_LANG[activeLang];
    const allBtn = overlayEl.querySelector('#hcAbActTabs button[data-act="all"]');
    if (allBtn) allBtn.textContent = activeLang === 'ta' ? 'அனைத்தும் (60)' : 'All (60)';
    for (const act of acts) {
      const btn = overlayEl.querySelector('#hcAbActTabs button[data-act="' + act.actNumber + '"]');
      if (btn) btn.textContent = act.shortLabel + ' (' + act.range.replace(/^[^0-9]+/, '') + ')';
    }
  }

  /* === Playback Controls === */
  function loadChapter(chNum, opts) {
    const options = opts || {};
    const ch = getChapter(chNum, activeLang);
    if (!ch || !audioEl) return null;
    const prog = getProgress(activeLang);

    if (audioEl.getAttribute('src') && (activeChapterNum !== ch.chapterNumber || audioEl.dataset.hcLang !== activeLang)) {
      recordCurrentChapterPosition(true);
      if (playSessionStartAt > 0) {
        const listened = Math.round((Date.now() - playSessionStartAt) / 1000);
        if (listened >= 15) {
          logAudiobookEvent('audio_complete', getChapter(activeChapterNum, audioEl.dataset.hcLang || activeLang), listened, audioEl.dataset.hcLang || activeLang);
        }
        playSessionStartAt = 0;
      }
    }

    activeChapterNum = ch.chapterNumber;
    const resumeSec = options.startAt !== undefined
      ? Math.max(0, Number(options.startAt) || 0)
      : (options.restart ? 0 : getSavedPositionForChapter(ch.chapterNumber, activeLang));

    pendingSeekSec = resumeSec;
    audioEl.pause();
    audioEl.dataset.hcLang = activeLang;
    audioEl.dataset.hcChapterTitle = telemetryTitle(ch, activeLang);
    audioEl.setAttribute('aria-label', telemetryTitle(ch, activeLang));

    const targetSrc = ch.audioUrl;
    if (audioEl.getAttribute('src') !== targetSrc) {
      audioEl.src = targetSrc;
      audioEl.load();
    } else if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
      audioEl.currentTime = Math.min(resumeSec, Math.max(0, audioEl.duration - 0.5));
      pendingSeekSec = null;
    }
    audioEl.playbackRate = prog.speed || 1;

    prog.currentChapter = ch.chapterNumber;
    prog.currentTime = Math.round(resumeSec * 100) / 100;
    saveProgress(activeLang, true);

    updateMediaSession(ch);
    syncPlayerUI();
    renderChapterList();
    renderFeatureCards();

    if (options.autoplay) {
      playCurrent();
    } else {
      const totalCount = getChapters(activeLang).length || 60;
      setStatusText(
        resumeSec > 1
          ? 'Ready to resume Chapter ' + ch.chapterNumber + ' of ' + totalCount + ' at ' + fmtTime(resumeSec) + '.'
          : 'Ready · Chapter ' + ch.chapterNumber + ' of ' + totalCount + '.'
      );
    }
    return ch;
  }

  function playCurrent() {
    if (!audioEl) return Promise.resolve();
    const ch = getChapter(activeChapterNum, activeLang);
    if (!ch) return Promise.resolve();
    const prog = getProgress(activeLang);
    if (!audioEl.getAttribute('src') || audioEl.dataset.hcLang !== activeLang) {
      loadChapter(ch.chapterNumber, { autoplay: false });
    }
    pauseOtherMedia();
    audioEl.playbackRate = prog.speed || 1;
    playSessionStartAt = Date.now();
    logAudiobookEvent('audio_play', ch, 0, activeLang);
    const totalCount = getChapters(activeLang).length || 60;
    setStatusText('Playing · Chapter ' + ch.chapterNumber + ' of ' + totalCount + ' — ' + ch.title);
    const p = audioEl.play();
    if (p && typeof p.then === 'function') {
      return p
        .then(() => {
          syncPlayerUI();
          syncGlobalMini();
        })
        .catch(() => {
          syncPlayerUI();
          setStatusText('Tap Play to begin Chapter ' + ch.chapterNumber + ' of ' + totalCount + '.');
        });
    }
    syncPlayerUI();
    syncGlobalMini();
    return Promise.resolve();
  }

  function pauseCurrent() {
    if (!audioEl) return;
    if (!audioEl.paused) {
      audioEl.pause();
    }
    recordCurrentChapterPosition(true);
    if (playSessionStartAt > 0) {
      const listened = Math.round((Date.now() - playSessionStartAt) / 1000);
      if (listened >= 15) {
        logAudiobookEvent('audio_complete', getChapter(activeChapterNum, activeLang), listened, activeLang);
      }
      playSessionStartAt = 0;
    }
    syncPlayerUI();
    syncGlobalMini();
    renderFeatureCards();
  }

  function togglePlay() {
    if (!audioEl) return;
    if (audioEl.paused) playCurrent();
    else pauseCurrent();
  }

  function skipSeconds(delta) {
    if (!audioEl) return;
    const ch = getChapter(activeChapterNum, activeLang);
    const prog = getProgress(activeLang);
    const maxDur = Number.isFinite(audioEl.duration) && audioEl.duration > 0
      ? audioEl.duration
      : (ch ? ch.durationSec : 0);
    const base = Number.isFinite(audioEl.currentTime) ? audioEl.currentTime : (prog.currentTime || 0);
    const next = Math.max(0, maxDur > 0 ? Math.min(maxDur, base + delta) : base + delta);
    try { audioEl.currentTime = next; } catch (_) {}
    prog.currentTime = Math.round(next * 100) / 100;
    recordCurrentChapterPosition(true);
    syncPlayerUI();
    renderFeatureCards();
  }

  function setSpeed(rate) {
    const clean = SPEEDS.includes(Number(rate)) ? Number(rate) : 1;
    const prog = getProgress(activeLang);
    prog.speed = clean;
    if (audioEl) audioEl.playbackRate = clean;
    saveProgress(activeLang, true);
    syncPlayerUI();
    setStatusText('Playback speed set to ' + formatSpeed(clean) + '.');
  }

  function prevChapter() {
    const list = getChapters(activeLang);
    const idx = list.findIndex(c => c.chapterNumber === activeChapterNum);
    if (idx > 0) {
      const wasPlaying = audioEl && !audioEl.paused;
      loadChapter(list[idx - 1].chapterNumber, { restart: true, autoplay: wasPlaying });
    }
  }

  function nextChapter() {
    const list = getChapters(activeLang);
    const idx = list.findIndex(c => c.chapterNumber === activeChapterNum);
    if (idx >= 0 && idx < list.length - 1) {
      const wasPlaying = audioEl && !audioEl.paused;
      loadChapter(list[idx + 1].chapterNumber, { restart: true, autoplay: wasPlaying });
    }
  }

  function handleChapterEnded() {
    const list = getChapters(activeLang);
    const finished = getChapter(activeChapterNum, activeLang);
    const listenedSec = playSessionStartAt > 0
      ? Math.max(1, Math.round((Date.now() - playSessionStartAt) / 1000))
      : Math.max(1, Math.round((finished && finished.durationSec) || 1));
    playSessionStartAt = 0;

    if (finished) {
      markChapterCompleted(finished.chapterNumber, activeLang);
      logAudiobookEvent('audio_complete', finished, listenedSec, activeLang);
    }

    const idx = list.findIndex(c => c.chapterNumber === activeChapterNum);
    const hasNext = idx >= 0 && idx < list.length - 1;

    if (sleepMode === 'chapter') {
      clearSleepTimer(true);
      if (hasNext) {
        loadChapter(list[idx + 1].chapterNumber, { restart: true, autoplay: false });
      } else {
        syncPlayerUI();
        renderChapterList();
        renderFeatureCards();
      }
      setStatusText('Sleep timer completed at the end of Chapter ' + (finished ? finished.chapterNumber : activeChapterNum) + '.');
      return;
    }

    if (hasNext) {
      const nextCh = list[idx + 1];
      loadChapter(nextCh.chapterNumber, { restart: true, autoplay: true });
      setStatusText('Playing · Chapter ' + nextCh.chapterNumber + ' of ' + list.length + ' — ' + nextCh.title);
    } else {
      syncPlayerUI();
      renderChapterList();
      renderFeatureCards();
      setStatusText('Finished all ' + list.length + ' chapters of Shadows of Truth.');
    }
  }

  /* === Full-Screen Overlay DOM (#hcAudiobookFullScreen) === */
  function ensureFullScreenMarkup() {
    if (overlayEl) return overlayEl;
    overlayEl = document.createElement('section');
    overlayEl.id = 'hcAudiobookFullScreen';
    overlayEl.setAttribute('role', 'dialog');
    overlayEl.setAttribute('aria-modal', 'true');
    overlayEl.setAttribute('aria-label', 'Shadows of Truth Audiobook Player');
    overlayEl.hidden = true;

    overlayEl.innerHTML =
      '<header class="hc-ab-topbar">' +
        '<button type="button" id="hcAbCloseBtn" class="hc-ab-topbar-btn" aria-label="Minimize audiobook player">‹ Back</button>' +
        '<div class="hc-ab-topbar-title">' +
          '<strong id="hcAbTopTitle">Shadows of Truth</strong>' +
          '<small id="hcAbTopMeta">English &amp; தமிழ் · 60 Chapters</small>' +
        '</div>' +
        '<div id="hcAbLangSwitch" class="hc-ab-lang-switch" role="group" aria-label="Audiobook language">' +
          '<button type="button" class="hc-ab-lang-btn" data-ab-lang="en" aria-pressed="true">English</button>' +
          '<button type="button" class="hc-ab-lang-btn" data-ab-lang="ta" aria-pressed="false" lang="ta">தமிழ்</button>' +
        '</div>' +
      '</header>' +
      '<div class="hc-ab-body" id="hcAbScrollBody">' +
        '<div class="hc-ab-grid">' +
          '<div class="hc-ab-stage">' +
            '<div class="hc-ab-hero">' +
              '<div class="hc-ab-cover-frame">' +
                '<img src="./books/shadows-of-truth-cover.jpg" alt="Shadows of Truth cover">' +
              '</div>' +
              '<span id="hcAbLiveStatus" class="hc-ab-live-pill">Ready · Chapter 1 of 60</span>' +
              '<span id="hcAbActLabel" class="hc-ab-act-pill">Act One — The Messenger</span>' +
              '<span id="hcAbChapterNum" class="hc-ab-ch-num">Chapter 1 of 60</span>' +
              '<h2 id="hcAbChapterTitle" class="hc-ab-ch-title">The Boy Who Was Already Watching</h2>' +
              '<p id="hcAbAuthor" class="hc-ab-author">Mathihul Akmal Mohamed Jabir · Studio Mastered</p>' +
            '</div>' +
            '<div class="hc-ab-seek-box">' +
              '<input id="hcAbSeek" type="range" min="0" max="100" value="0" step="0.5" aria-label="Chapter playback position">' +
              '<div class="hc-ab-times">' +
                '<span id="hcAbElapsed">00:00</span>' +
                '<span id="hcAbRemaining">-00:00</span>' +
                '<span id="hcAbTotal">00:00</span>' +
              '</div>' +
            '</div>' +
            '<div class="hc-ab-transport">' +
              '<button type="button" id="hcAbPrevChBtn" class="hc-ab-ctrl" aria-label="Previous chapter">⏮</button>' +
              '<button type="button" id="hcAbBack15Btn" class="hc-ab-ctrl" aria-label="Rewind 15 seconds">−15s</button>' +
              '<button type="button" id="hcAbPlayBtn" class="hc-ab-ctrl hc-ab-ctrl-play" aria-label="Play chapter">▶</button>' +
              '<button type="button" id="hcAbFwd30Btn" class="hc-ab-ctrl" aria-label="Forward 30 seconds">+30s</button>' +
              '<button type="button" id="hcAbNextChBtn" class="hc-ab-ctrl" aria-label="Next chapter">⏭</button>' +
            '</div>' +
            '<div class="hc-ab-tools">' +
              '<div class="hc-ab-tool-row">' +
                '<span class="hc-ab-tool-label">Speed</span>' +
                '<div id="hcAbSpeedGroup" class="hc-ab-speed-group" role="group" aria-label="Playback speed">' +
                  SPEEDS.map(r =>
                    '<button type="button" class="hc-ab-speed-btn" data-speed="' + r + '" aria-pressed="' + (r === 1 ? 'true' : 'false') + '">' + formatSpeed(r) + '</button>'
                  ).join('') +
                '</div>' +
              '</div>' +
              '<div class="hc-ab-tool-row">' +
                '<label class="hc-ab-tool-label" for="hcAbSleepSelect">Sleep Timer</label>' +
                '<div style="display:inline-flex;align-items:center;gap:8px">' +
                  '<span id="hcAbSleepBadge" class="hc-ab-played-badge" hidden></span>' +
                  '<select id="hcAbSleepSelect" class="hc-ab-sleep-select" aria-label="Audiobook sleep timer">' +
                    '<option value="off">Off</option>' +
                    '<option value="5">5 min</option>' +
                    '<option value="15">15 min</option>' +
                    '<option value="30">30 min</option>' +
                    '<option value="45">45 min</option>' +
                    '<option value="60">60 min</option>' +
                    '<option value="chapter">End of chapter</option>' +
                  '</select>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<p id="hcAbStatusLine" class="hc-ab-status-line" role="status" aria-live="polite">Progress saves automatically on this device.</p>' +
            '<audio id="hcAudiobookAudio" preload="metadata" playsinline></audio>' +
          '</div>' +
          '<aside class="hc-ab-chapters-panel" id="hcAbChaptersPanel" aria-label="All 60 Chapters">' +
            '<div class="hc-ab-chapters-head">' +
              '<h3 id="hcAbChaptersTitle">All 60 Chapters</h3>' +
              '<span id="hcAbCompletedSummary" class="hc-ab-chapters-summary">0 / 60 played</span>' +
            '</div>' +
            '<div id="hcAbActTabs" class="hc-ab-act-tabs" role="tablist" aria-label="Filter chapters by Act">' +
              '<button type="button" class="hc-ab-act-tab" data-act="all" aria-pressed="true">All (60)</button>' +
              '<button type="button" class="hc-ab-act-tab" data-act="1" aria-pressed="false">Act One (1–20)</button>' +
              '<button type="button" class="hc-ab-act-tab" data-act="2" aria-pressed="false">Act Two (21–32)</button>' +
              '<button type="button" class="hc-ab-act-tab" data-act="3" aria-pressed="false">Act Three (33–60)</button>' +
            '</div>' +
            '<input id="hcAbChapterSearch" class="hc-ab-search" type="search" placeholder="Search chapter number or title…" aria-label="Search chapters">' +
            '<div id="hcAbChapterList"></div>' +
          '</aside>' +
        '</div>' +
      '</div>';

    document.body.appendChild(overlayEl);
    audioEl = document.getElementById('hcAudiobookAudio');

    document.getElementById('hcAbCloseBtn').addEventListener('click', closePlayer);
    document.getElementById('hcAbLangSwitch').addEventListener('click', (ev) => {
      const btn = ev.target.closest('button[data-ab-lang]');
      if (!btn) return;
      setLanguage(btn.dataset.abLang, { loadAudio: true });
    });
    document.getElementById('hcAbPrevChBtn').addEventListener('click', prevChapter);
    document.getElementById('hcAbNextChBtn').addEventListener('click', nextChapter);
    document.getElementById('hcAbBack15Btn').addEventListener('click', () => skipSeconds(-15));
    document.getElementById('hcAbFwd30Btn').addEventListener('click', () => skipSeconds(30));
    document.getElementById('hcAbPlayBtn').addEventListener('click', togglePlay);

    const seekEl = document.getElementById('hcAbSeek');
    seekEl.addEventListener('input', () => {
      isSeeking = true;
      const val = Number(seekEl.value) || 0;
      const ch = getChapter(activeChapterNum, activeLang);
      const dur = Number.isFinite(audioEl.duration) && audioEl.duration > 0 ? audioEl.duration : (ch ? ch.durationSec : 0);
      document.getElementById('hcAbElapsed').textContent = fmtTime(val);
      document.getElementById('hcAbRemaining').textContent = '-' + fmtTime(Math.max(0, dur - val));
    });
    seekEl.addEventListener('change', () => {
      const val = Number(seekEl.value) || 0;
      isSeeking = false;
      try { audioEl.currentTime = val; } catch (_) {}
      getProgress(activeLang).currentTime = Math.round(val * 100) / 100;
      recordCurrentChapterPosition(true);
      syncPlayerUI();
    });

    document.getElementById('hcAbSpeedGroup').addEventListener('click', (ev) => {
      const btn = ev.target.closest('button[data-speed]');
      if (!btn) return;
      setSpeed(Number(btn.dataset.speed));
    });

    document.getElementById('hcAbSleepSelect').addEventListener('change', (ev) => {
      setSleepTimer(ev.target.value);
    });

    document.getElementById('hcAbActTabs').addEventListener('click', (ev) => {
      const btn = ev.target.closest('button[data-act]');
      if (!btn) return;
      activeActFilter = btn.dataset.act || 'all';
      for (const b of document.querySelectorAll('#hcAbActTabs .hc-ab-act-tab')) {
        b.setAttribute('aria-pressed', String(b.dataset.act === activeActFilter));
      }
      renderChapterList();
    });

    document.getElementById('hcAbChapterSearch').addEventListener('input', (ev) => {
      searchQuery = String(ev.target.value || '').trim().toLowerCase();
      renderChapterList();
    });

    audioEl.addEventListener('loadedmetadata', () => {
      audioEl.playbackRate = getProgress(activeLang).speed || 1;
      if (pendingSeekSec !== null && pendingSeekSec > 0 && Number.isFinite(audioEl.duration) && audioEl.duration > 1) {
        const clamped = Math.min(pendingSeekSec, Math.max(0, audioEl.duration - 1));
        try { audioEl.currentTime = clamped; } catch (_) {}
      }
      pendingSeekSec = null;
      syncPlayerUI();
    });

    audioEl.addEventListener('timeupdate', () => {
      if (!isSeeking) {
        recordCurrentChapterPosition(false);
        syncPlayerUI();
        syncGlobalMini();
      }
    });

    audioEl.addEventListener('play', () => {
      audioEl.playbackRate = getProgress(activeLang).speed || 1;
      if (!playSessionStartAt) playSessionStartAt = Date.now();
      syncPlayerUI();
      syncGlobalMini();
      renderChapterList();
      renderFeatureCards();
    });

    audioEl.addEventListener('pause', () => {
      if (!audioEl.ended) recordCurrentChapterPosition(true);
      syncPlayerUI();
      syncGlobalMini();
      renderChapterList();
      renderFeatureCards();
    });

    audioEl.addEventListener('ended', handleChapterEnded);

    document.addEventListener('keydown', (ev) => {
      if (!isOpen) return;
      if (ev.key === 'Escape') {
        ev.preventDefault();
        closePlayer();
        return;
      }
      const tag = (ev.target && ev.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (ev.key === ' ') {
        ev.preventDefault();
        togglePlay();
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        skipSeconds(-15);
      } else if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        skipSeconds(30);
      }
    });

    wireGlobalMiniHook();
    if (typeof MutationObserver === 'function' && !document.documentElement.dataset.hcAbLockObserved) {
      document.documentElement.dataset.hcAbLockObserved = '1';
      new MutationObserver(() => {
        if (document.documentElement.classList.contains('hc-auth-locked') && isOpen) {
          closePlayer();
        }
      }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    }
    return overlayEl;
  }

  function syncPlayerUI() {
    if (!overlayEl) return;
    const list = getChapters(activeLang);
    const ch = getChapter(activeChapterNum, activeLang);
    if (!ch) return;
    const m = manifests[activeLang];
    const prog = getProgress(activeLang);

    const idx = list.findIndex(c => c.chapterNumber === ch.chapterNumber);
    const dur = audioEl && Number.isFinite(audioEl.duration) && audioEl.duration > 0
      ? audioEl.duration
      : (ch.durationSec || 0);
    const cur = audioEl && Number.isFinite(audioEl.currentTime) && audioEl.getAttribute('src') && audioEl.dataset.hcLang === activeLang
      ? audioEl.currentTime
      : (prog.currentChapter === ch.chapterNumber ? (prog.currentTime || 0) : 0);

    const playing = Boolean(audioEl && !audioEl.paused && audioEl.getAttribute('src') && audioEl.dataset.hcLang === activeLang);
    const totalCount = list.length || 60;

    for (const b of overlayEl.querySelectorAll('.hc-ab-lang-btn')) {
      b.setAttribute('aria-pressed', String(b.dataset.abLang === activeLang));
    }

    const topTitle = document.getElementById('hcAbTopTitle');
    if (topTitle) topTitle.textContent = activeLang === 'ta' ? 'உண்மையின் நிழல்கள்' : 'Shadows of Truth';

    const liveEl = document.getElementById('hcAbLiveStatus');
    if (liveEl) {
      liveEl.classList.toggle('is-playing', playing);
      const stateWord = playing ? 'Playing' : (cur > 1 ? 'Paused' : 'Ready');
      liveEl.textContent = stateWord + ' · Chapter ' + ch.chapterNumber + ' of ' + totalCount;
    }

    document.getElementById('hcAbActLabel').textContent = ch.act;
    document.getElementById('hcAbChapterNum').textContent = activeLang === 'ta'
      ? ('அத்தியாயம் ' + ch.chapterNumber + ' / ' + totalCount + ' · Chapter ' + ch.chapterNumber)
      : ('Chapter ' + ch.chapterNumber + ' of ' + totalCount);
    document.getElementById('hcAbChapterTitle').textContent = ch.title;
    const lufsText = typeof ch.lufsMeasured === 'number' ? ' · ' + ch.lufsMeasured.toFixed(1) + ' LUFS' : '';
    const subExtra = activeLang === 'ta' && ch.englishTitle ? ch.englishTitle + ' · ' : '';
    document.getElementById('hcAbAuthor').textContent =
      subExtra + ((m && m.author) || 'Mathihul Akmal Mohamed Jabir') + ' · Studio Mastered' + lufsText;

    const seekEl = document.getElementById('hcAbSeek');
    if (seekEl && !isSeeking) {
      seekEl.max = dur > 0 ? dur : 100;
      seekEl.value = Math.min(cur, dur > 0 ? dur : cur);
    }
    document.getElementById('hcAbElapsed').textContent = fmtTime(cur);
    document.getElementById('hcAbRemaining').textContent = '-' + fmtTime(Math.max(0, dur - cur));
    document.getElementById('hcAbTotal').textContent = fmtTime(dur);

    const playBtn = document.getElementById('hcAbPlayBtn');
    playBtn.textContent = playing ? 'Ⅱ' : '▶';
    playBtn.setAttribute('aria-label', playing ? 'Pause chapter' : 'Play chapter');

    document.getElementById('hcAbPrevChBtn').disabled = idx <= 0;
    document.getElementById('hcAbNextChBtn').disabled = idx < 0 || idx >= list.length - 1;

    for (const btn of document.querySelectorAll('#hcAbSpeedGroup .hc-ab-speed-btn')) {
      const match = Number(btn.dataset.speed) === Number(prog.speed || 1);
      btn.setAttribute('aria-pressed', String(match));
    }

    const doneCount = prog.completedChapters.length;
    const sumEl = document.getElementById('hcAbCompletedSummary');
    if (sumEl) sumEl.textContent = doneCount + ' / ' + totalCount + ' played';
    const chTitle = document.getElementById('hcAbChaptersTitle');
    if (chTitle) chTitle.textContent = activeLang === 'ta' ? 'அனைத்து 60 அத்தியாயங்கள்' : 'All 60 Chapters';
    const topMeta = document.getElementById('hcAbTopMeta');
    if (topMeta && m) {
      topMeta.textContent = (activeLang === 'ta' ? 'தமிழ் · ' : 'English · ') + totalCount + ' Chapters · ' + fmtTotalHours(m.totalDurationSec);
    }
  }

  function renderChapterList() {
    const container = document.getElementById('hcAbChapterList');
    if (!container) return;
    const list = getChapters(activeLang);
    if (!list.length) {
      container.innerHTML = '<p class="hc-ab-status-line">Loading 60 chapters…</p>';
      return;
    }

    const prog = getProgress(activeLang);
    const acts = ACTS_BY_LANG[activeLang];
    const playingNow = Boolean(audioEl && !audioEl.paused && audioEl.getAttribute('src') && audioEl.dataset.hcLang === activeLang);
    const frag = document.createDocumentFragment();
    let totalShown = 0;

    for (const act of acts) {
      if (activeActFilter !== 'all' && Number(activeActFilter) !== act.actNumber) continue;
      const actChapters = list.filter(ch => {
        if (Number(ch.actNumber) !== act.actNumber) return false;
        if (!searchQuery) return true;
        const hay = ('chapter ' + ch.chapterNumber + ' ' + ch.title + ' ' + (ch.englishTitle || '') + ' ' + ch.act).toLowerCase();
        return hay.includes(searchQuery);
      });
      if (!actChapters.length) continue;
      totalShown += actChapters.length;

      const group = document.createElement('section');
      group.className = 'hc-ab-act-group';
      group.dataset.actNumber = String(act.actNumber);

      const actDur = actChapters.reduce((sum, c) => sum + (Number(c.durationSec) || 0), 0);
      const heading = document.createElement('div');
      heading.className = 'hc-ab-act-heading';
      heading.innerHTML =
        '<h4>' + act.name + '</h4>' +
        '<span>' + actChapters.length + ' chapters · ' + fmtTotalHours(actDur) + '</span>';
      group.appendChild(heading);

      const ul = document.createElement('div');
      ul.className = 'hc-ab-ch-list';

      for (const ch of actChapters) {
        const isCurrent = ch.chapterNumber === activeChapterNum;
        const isPlayed = prog.completedChapters.includes(ch.chapterNumber);
        const savedPos = getSavedPositionForChapter(ch.chapterNumber, activeLang);

        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'hc-ab-ch-row' + (isCurrent ? ' is-current' : '') + (isPlayed ? ' is-played' : '');
        row.dataset.chapter = String(ch.chapterNumber);
        row.dataset.lang = activeLang;
        row.setAttribute('aria-current', isCurrent ? 'true' : 'false');

        const badge = document.createElement('span');
        badge.className = 'hc-ab-ch-badge';
        badge.textContent = String(ch.chapterNumber).padStart(2, '0');

        const copy = document.createElement('span');
        copy.className = 'hc-ab-ch-copy';
        const strong = document.createElement('strong');
        strong.textContent = ch.title;
        if (activeLang === 'ta') strong.setAttribute('lang', 'ta');
        copy.appendChild(strong);

        const small = document.createElement('small');
        if (isCurrent && playingNow) {
          small.textContent = 'Playing · Chapter ' + ch.chapterNumber + ' of ' + list.length;
        } else if (savedPos > 1 && !isPlayed) {
          small.textContent = 'Resume at ' + fmtTime(savedPos) + ' · Ch. ' + ch.chapterNumber;
        } else if (activeLang === 'ta' && ch.englishTitle) {
          small.textContent = 'Ch. ' + ch.chapterNumber + ' · ' + ch.englishTitle;
        } else {
          small.textContent = 'Chapter ' + ch.chapterNumber;
        }
        copy.appendChild(small);

        const right = document.createElement('span');
        right.className = 'hc-ab-ch-right';
        if (isPlayed) {
          const played = document.createElement('span');
          played.className = 'hc-ab-played-badge';
          played.textContent = 'Played ✓';
          right.appendChild(played);
        }
        const durEl = document.createElement('span');
        durEl.className = 'hc-ab-dur';
        durEl.textContent = fmtTime(ch.durationSec);
        right.appendChild(durEl);

        row.append(badge, copy, right);
        row.addEventListener('click', () => {
          loadChapter(ch.chapterNumber, { autoplay: true });
        });
        ul.appendChild(row);
      }

      group.appendChild(ul);
      frag.appendChild(group);
    }

    container.replaceChildren();
    if (totalShown === 0) {
      const empty = document.createElement('p');
      empty.className = 'hc-ab-status-line';
      empty.textContent = 'No chapters matched your search.';
      container.appendChild(empty);
    } else {
      container.appendChild(frag);
    }
  }

  async function openPlayer(opts) {
    const options = opts || {};
    ensureFullScreenMarkup();

    if (options.lang === 'en' || options.lang === 'ta') {
      activeLang = options.lang;
      saveLangPref(activeLang);
    }
    await loadManifest(activeLang);
    updateActTabLabels();

    if (options.actFilter) {
      activeActFilter = String(options.actFilter);
      for (const b of document.querySelectorAll('#hcAbActTabs .hc-ab-act-tab')) {
        b.setAttribute('aria-pressed', String(b.dataset.act === activeActFilter));
      }
    }

    const prog = getProgress(activeLang);
    const targetCh = Number(options.chapterNumber) || prog.currentChapter || 1;
    const alreadyLoadedSame = audioEl && audioEl.getAttribute('src') && audioEl.dataset.hcLang === activeLang && activeChapterNum === targetCh;

    isOpen = true;
    overlayEl.hidden = false;
    document.body.classList.add('hc-audiobook-fs-open');

    if (!alreadyLoadedSame || options.restart) {
      loadChapter(targetCh, { autoplay: Boolean(options.autoplay), restart: Boolean(options.restart) });
    } else {
      syncPlayerUI();
      renderChapterList();
      if (options.autoplay && audioEl.paused) {
        playCurrent();
      }
    }

    if (options.focusChapters) {
      const panel = document.getElementById('hcAbChaptersPanel');
      if (panel) requestAnimationFrame(() => panel.scrollIntoView({ behavior: 'auto', block: 'start' }));
    } else {
      const body = document.getElementById('hcAbScrollBody');
      if (body) body.scrollTop = 0;
    }
  }

  function closePlayer() {
    if (!overlayEl) return;
    isOpen = false;
    overlayEl.hidden = true;
    document.body.classList.remove('hc-audiobook-fs-open');
    recordCurrentChapterPosition(true);
    syncGlobalMini();
    renderFeatureCards();
  }

  /* === Feature Card in Library (#library) & All Listening (#hcListening) === */
  function buildFeatureCard(cardId) {
    const existing = document.getElementById(cardId);
    if (existing) return existing;

    const section = document.createElement('section');
    section.id = cardId;
    section.className = 'hc-sot-card';
    section.setAttribute('aria-label', 'Shadows of Truth Audiobook (English & Tamil)');

    section.innerHTML =
      '<div class="hc-sot-card-top">' +
        '<div class="hc-sot-cover">' +
          '<img src="./books/shadows-of-truth-cover.jpg" alt="Shadows of Truth cover">' +
        '</div>' +
        '<div class="hc-sot-head">' +
          '<div class="hc-sot-lang-row">' +
            '<span class="hc-sot-kicker" data-sot-kicker>AUDIOBOOK · 60 CHAPTERS · ENGLISH</span>' +
            '<div class="hc-sot-lang-switch" role="group" aria-label="Select audiobook language">' +
              '<button type="button" class="hc-sot-lang-btn" data-sot-lang="en" aria-pressed="true">English</button>' +
              '<button type="button" class="hc-sot-lang-btn" data-sot-lang="ta" aria-pressed="false" lang="ta">தமிழ்</button>' +
            '</div>' +
          '</div>' +
          '<h2 class="hc-sot-title" data-sot-title>Shadows of Truth · English Audiobook</h2>' +
          '<p class="hc-sot-subtitle" data-sot-subtitle>Mathihul Akmal Mohamed Jabir · 3 Acts · Studio Mastered</p>' +
        '</div>' +
      '</div>' +
      '<div class="hc-sot-progress-wrap">' +
        '<div class="hc-sot-progress-row">' +
          '<strong data-sot-resume-label>Chapter 1 · The Boy Who Was Already Watching</strong>' +
          '<span data-sot-completed-label>0 / 60 played</span>' +
        '</div>' +
        '<div class="hc-sot-progress-bar" aria-hidden="true">' +
          '<span class="hc-sot-progress-fill" data-sot-progress-fill></span>' +
        '</div>' +
      '</div>' +
      '<div class="hc-sot-acts">' +
        ACTS_BY_LANG.en.map(a =>
          '<button type="button" class="hc-sot-act-chip" data-sot-open-act="' + a.actNumber + '">' +
            a.shortLabel + ' · ' + a.range +
          '</button>'
        ).join('') +
      '</div>' +
      '<div class="hc-sot-actions">' +
        '<button type="button" class="hc-sot-btn-primary" data-sot-listen-btn>Listen Full-Screen</button>' +
        '<button type="button" class="hc-sot-btn-secondary" data-sot-chapters-btn>All 60 Chapters</button>' +
      '</div>';

    section.addEventListener('click', (ev) => {
      const langBtn = ev.target.closest('button[data-sot-lang]');
      if (langBtn) {
        setLanguage(langBtn.dataset.sotLang, { loadAudio: false });
        return;
      }
      const chip = ev.target.closest('button[data-sot-open-act]');
      if (chip) {
        openPlayer({
          lang: activeLang,
          chapterNumber: getProgress(activeLang).currentChapter || 1,
          autoplay: false,
          actFilter: chip.dataset.sotOpenAct,
          focusChapters: true
        });
      }
    });

    section.querySelector('[data-sot-listen-btn]').addEventListener('click', () => {
      openPlayer({ lang: activeLang, chapterNumber: getProgress(activeLang).currentChapter || 1, autoplay: true });
    });
    section.querySelector('[data-sot-chapters-btn]').addEventListener('click', () => {
      openPlayer({ lang: activeLang, chapterNumber: getProgress(activeLang).currentChapter || 1, autoplay: false, actFilter: 'all', focusChapters: true });
    });

    return section;
  }

  function renderFeatureCards() {
    const l = activeLang;
    const m = manifests[l];
    const list = getChapters(l);
    const total = list.length || 60;
    const prog = getProgress(l);
    const done = prog.completedChapters.length;
    const ch = getChapter(prog.currentChapter || 1, l);
    const savedPos = ch ? getSavedPositionForChapter(ch.chapterNumber, l) : 0;
    const pct = Math.min(100, Math.round((done / total) * 100));
    const totalHours = m ? fmtTotalHours(m.totalDurationSec) : (l === 'ta' ? '7h 06m' : '6h 23m');
    const playingNow = Boolean(audioEl && !audioEl.paused && audioEl.getAttribute('src') && audioEl.dataset.hcLang === l);
    const acts = ACTS_BY_LANG[l];

    for (const card of document.querySelectorAll('.hc-sot-card')) {
      for (const b of card.querySelectorAll('button[data-sot-lang]')) {
        b.setAttribute('aria-pressed', String(b.dataset.sotLang === l));
      }
      const kicker = card.querySelector('[data-sot-kicker]');
      if (kicker) {
        kicker.textContent = l === 'ta'
          ? 'AUDIOBOOK · 60 CHAPTERS · தமிழ்'
          : 'AUDIOBOOK · 60 CHAPTERS · ENGLISH';
      }
      const titleEl = card.querySelector('[data-sot-title]');
      if (titleEl) {
        titleEl.textContent = l === 'ta'
          ? 'உண்மையின் நிழல்கள் · Tamil Audiobook'
          : 'Shadows of Truth · English Audiobook';
      }
      const sub = card.querySelector('[data-sot-subtitle]');
      if (sub) {
        sub.textContent = 'Mathihul Akmal Mohamed Jabir · 3 Acts · ' + totalHours + ' · Studio Mastered';
      }
      const resumeEl = card.querySelector('[data-sot-resume-label]');
      if (resumeEl) {
        if (ch) {
          if (playingNow) {
            resumeEl.textContent = 'Playing · Chapter ' + ch.chapterNumber + ' of ' + total + ' · ' + ch.title;
          } else if (savedPos > 1) {
            resumeEl.textContent = 'Resume Ch. ' + ch.chapterNumber + ' (' + fmtTime(savedPos) + ') · ' + ch.title;
          } else {
            resumeEl.textContent = 'Ch. ' + ch.chapterNumber + ' · ' + ch.title;
          }
        } else {
          resumeEl.textContent = l === 'ta'
            ? 'அத்தியாயம் 1 · ஏற்கனவே கவனித்துக்கொண்டிருந்த சிறுவன்'
            : 'Chapter 1 · The Boy Who Was Already Watching';
        }
      }
      const compEl = card.querySelector('[data-sot-completed-label]');
      if (compEl) compEl.textContent = done + ' / ' + total + ' played';
      const fill = card.querySelector('[data-sot-progress-fill]');
      if (fill) fill.style.width = pct + '%';

      const chips = card.querySelectorAll('button[data-sot-open-act]');
      chips.forEach((chip, i) => {
        if (acts[i]) chip.textContent = acts[i].shortLabel + ' · ' + acts[i].range;
      });

      const btn = card.querySelector('[data-sot-listen-btn]');
      if (btn) {
        if (playingNow) btn.textContent = 'Playing Ch. ' + (ch ? ch.chapterNumber : 1);
        else if (savedPos > 1 || done > 0) btn.textContent = 'Resume Ch. ' + (ch ? ch.chapterNumber : 1);
        else btn.textContent = 'Listen Full-Screen';
      }
    }
  }

  /* === Human — When You Are Alone · Part-by-Part Audiobook Card (#library, #hcListening) === */
  const HUMAN_PARTS = [
    { label: 'Part 0 · Preview (0:16)', src: './media/audiobook/human-when-you-are-alone/before-part-one-preview.mp3', dur: 16 },
    { label: 'Part 1 · 9:57', src: './media/audiobook/human-when-you-are-alone/chapters/part-01.mp3', dur: 597 },
    { label: 'Part 2 · 12:06', src: './media/audiobook/human-when-you-are-alone/chapters/part-02.mp3', dur: 726 },
    { label: 'Part 3 · 12:10', src: './media/audiobook/human-when-you-are-alone/chapters/part-03.mp3', dur: 730 },
    { label: 'Part 4 · 12:34', src: './media/audiobook/human-when-you-are-alone/chapters/part-04.mp3', dur: 754 },
    { label: 'Part 5 · 11:22', src: './media/audiobook/human-when-you-are-alone/chapters/part-05.mp3', dur: 681 },
    { label: 'Part 6 · 14:47', src: './media/audiobook/human-when-you-are-alone/chapters/part-06.mp3', dur: 887 },
    { label: 'Part 7 · 11:56', src: './media/audiobook/human-when-you-are-alone/chapters/part-07.mp3', dur: 716 },
    { label: 'Part 8 · 12:48', src: './media/audiobook/human-when-you-are-alone/chapters/part-08.mp3', dur: 768 },
    { label: 'Part 9 · 11:15', src: './media/audiobook/human-when-you-are-alone/chapters/part-09.mp3', dur: 675 },
    { label: 'Part 10 · 7:15', src: './media/audiobook/human-when-you-are-alone/chapters/part-10.mp3', dur: 435 }
  ];
  const HUMAN_AUDIO_KEY = 'hc:human-audiobook-v1';
  let humanAudioEl = null;
  let humanPartIdx = 1;
  let humanSeeking = false;
  try {
    const savedHuman = JSON.parse(window.localStorage.getItem(HUMAN_AUDIO_KEY) || '{}');
    if (Number.isInteger(savedHuman.part) && savedHuman.part >= 0 && savedHuman.part < HUMAN_PARTS.length) {
      humanPartIdx = savedHuman.part;
    }
  } catch (_) {}

  function fmtHumanTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function ensureHumanAudio() {
    if (humanAudioEl) return humanAudioEl;
    humanAudioEl = new Audio();
    humanAudioEl.preload = 'metadata';
    humanAudioEl.src = HUMAN_PARTS[humanPartIdx].src;
    const savePos = () => {
      try {
        window.localStorage.setItem(HUMAN_AUDIO_KEY, JSON.stringify({
          part: humanPartIdx,
          time: Math.floor(humanAudioEl.currentTime || 0)
        }));
      } catch (_) {}
    };
    humanAudioEl.addEventListener('loadedmetadata', syncHumanCards);
    humanAudioEl.addEventListener('timeupdate', () => {
      syncHumanCards();
      if (Math.floor(humanAudioEl.currentTime) % 5 === 0) savePos();
    });
    humanAudioEl.addEventListener('play', syncHumanCards);
    humanAudioEl.addEventListener('pause', () => { savePos(); syncHumanCards(); });
    humanAudioEl.addEventListener('ended', () => {
      if (humanPartIdx < HUMAN_PARTS.length - 1) {
        loadHumanPart(humanPartIdx + 1, true);
      } else {
        syncHumanCards();
      }
    });
    return humanAudioEl;
  }

  function loadHumanPart(nextIdx, autoplay) {
    const a = ensureHumanAudio();
    humanPartIdx = Math.max(0, Math.min(HUMAN_PARTS.length - 1, nextIdx));
    const targetSrc = HUMAN_PARTS[humanPartIdx].src;
    if (a.getAttribute('src') !== targetSrc) {
      a.setAttribute('src', targetSrc);
      a.load();
    }
    try {
      window.localStorage.setItem(HUMAN_AUDIO_KEY, JSON.stringify({ part: humanPartIdx, time: 0 }));
    } catch (_) {}
    syncHumanCards();
    if (autoplay) a.play().catch(() => {});
  }

  function syncHumanCards() {
    const a = humanAudioEl;
    const playing = !!(a && !a.paused);
    const dur = a && Number.isFinite(a.duration) && a.duration > 0 ? a.duration : HUMAN_PARTS[humanPartIdx].dur;
    const cur = a && Number.isFinite(a.currentTime) ? a.currentTime : 0;
    for (const card of document.querySelectorAll('.hc-human-audiobook-card')) {
      const sel = card.querySelector('[data-human-part]');
      const btn = card.querySelector('[data-human-play]');
      const seek = card.querySelector('[data-human-seek]');
      const timeEl = card.querySelector('[data-human-time]');
      if (sel && sel.value !== String(humanPartIdx)) sel.value = String(humanPartIdx);
      if (btn) {
        btn.textContent = playing ? '⏸ Pause' : '▶ Play Part';
        btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      }
      if (seek && !humanSeeking) {
        seek.max = String(dur);
        seek.value = String(Math.min(cur, dur));
      }
      if (timeEl) timeEl.textContent = fmtHumanTime(cur) + ' / ' + fmtHumanTime(dur);
    }
  }

  function buildHumanAudiobookCard(cardId) {
    const existing = document.getElementById(cardId);
    if (existing) return existing;
    ensureHumanAudio();

    const section = document.createElement('section');
    section.id = cardId;
    section.className = 'hc-sot-card hc-human-audiobook-card';
    section.setAttribute('aria-label', 'Human — When You Are Alone Audiobook');
    section.innerHTML =
      '<div class="hc-sot-card-top">' +
        '<div class="hc-sot-cover">' +
          '<img src="./books/human-cover.svg" alt="Human — When You Are Alone cover">' +
        '</div>' +
        '<div class="hc-sot-head">' +
          '<div class="hc-sot-lang-row">' +
            '<span class="hc-sot-kicker">AUDIOBOOK · 10 PARTS + PREVIEW · 1H 56M</span>' +
          '</div>' +
          '<h2 class="hc-sot-title">Human — When You Are Alone</h2>' +
          '<p class="hc-sot-subtitle">Akmal Mohamed Jabir · Part-by-Part Audiobook</p>' +
        '</div>' +
      '</div>' +
      '<div class="hc-sot-progress-wrap" style="display:flex;flex-direction:column;gap:8px">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap">' +
          '<select data-human-part aria-label="Choose Human audiobook part" style="flex:1 1 180px;min-width:0;min-height:40px;padding:6px 10px;border-radius:10px;border:1px solid rgba(255,217,154,.22);background:#1b140f;color:#f6efe6;font-size:13px">' +
            HUMAN_PARTS.map((p, i) => '<option value="' + i + '">' + p.label + '</option>').join('') +
          '</select>' +
          '<span data-human-time style="font-size:12px;color:#cbbba6;font-variant-numeric:tabular-nums;white-space:nowrap">0:00 / 9:57</span>' +
        '</div>' +
        '<input type="range" data-human-seek min="0" max="597" value="0" step="0.1" aria-label="Seek Human audiobook" style="width:100%;accent-color:#ffd99a;cursor:pointer">' +
      '</div>' +
      '<div class="hc-sot-actions">' +
        '<button type="button" class="hc-sot-btn-primary" data-human-play aria-pressed="false">▶ Play Part</button>' +
        '<a class="hc-sot-btn-secondary" href="./books/human-when-you-are-alone.html" style="display:inline-flex;align-items:center;justify-content:center;text-decoration:none">Read EN</a>' +
        '<a class="hc-sot-btn-secondary" href="./books/human-when-you-are-alone-tamil.html" lang="ta" style="display:inline-flex;align-items:center;justify-content:center;text-decoration:none">தமிழ்</a>' +
      '</div>';

    const sel = section.querySelector('[data-human-part]');
    const btn = section.querySelector('[data-human-play]');
    const seek = section.querySelector('[data-human-seek]');
    sel.addEventListener('change', () => {
      const wasPlaying = !!(humanAudioEl && !humanAudioEl.paused);
      loadHumanPart(Number(sel.value), wasPlaying);
    });
    btn.addEventListener('click', () => {
      const a = ensureHumanAudio();
      if (a.paused) a.play().catch(() => {});
      else a.pause();
      syncHumanCards();
    });
    seek.addEventListener('input', () => {
      humanSeeking = true;
      const t = Number(seek.value || 0);
      const dur = humanAudioEl && Number.isFinite(humanAudioEl.duration) && humanAudioEl.duration > 0 ? humanAudioEl.duration : HUMAN_PARTS[humanPartIdx].dur;
      const timeEl = section.querySelector('[data-human-time]');
      if (timeEl) timeEl.textContent = fmtHumanTime(t) + ' / ' + fmtHumanTime(dur);
    });
    seek.addEventListener('change', () => {
      humanSeeking = false;
      const a = ensureHumanAudio();
      if (Number.isFinite(a.duration) && a.duration > 0) a.currentTime = Number(seek.value || 0);
      syncHumanCards();
    });

    return section;
  }

  function mountCards() {
    const library = document.getElementById('library');
    if (library && !document.getElementById('hcLibraryShadowsAudiobook')) {
      const card = buildFeatureCard('hcLibraryShadowsAudiobook');
      const guided = document.getElementById('hcLibraryGuided15');
      if (guided) guided.insertAdjacentElement('afterend', card);
      else {
        const offlineLink = library.querySelector('.hc-library-offline-link');
        if (offlineLink) offlineLink.insertAdjacentElement('afterend', card);
        else library.prepend(card);
      }
    }
    if (library && !document.getElementById('hcLibraryHumanAudiobook')) {
      const hCard = buildHumanAudiobookCard('hcLibraryHumanAudiobook');
      const sotCard = document.getElementById('hcLibraryShadowsAudiobook');
      if (sotCard) sotCard.insertAdjacentElement('afterend', hCard);
      else library.prepend(hCard);
    }

    const listeningPage = document.querySelector('#hcListening .hcl-page');
    if (listeningPage && !document.getElementById('hcListeningShadowsAudiobook')) {
      const card = buildFeatureCard('hcListeningShadowsAudiobook');
      const guided = document.getElementById('hcListeningGuided15');
      if (guided) guided.insertAdjacentElement('afterend', card);
      else {
        const heading = listeningPage.querySelector('.hcl-heading');
        if (heading) heading.insertAdjacentElement('afterend', card);
        else listeningPage.prepend(card);
      }
    }
    if (listeningPage && !document.getElementById('hcListeningHumanAudiobook')) {
      const hCard = buildHumanAudiobookCard('hcListeningHumanAudiobook');
      const sotCard = document.getElementById('hcListeningShadowsAudiobook');
      if (sotCard) sotCard.insertAdjacentElement('afterend', hCard);
      else listeningPage.prepend(hCard);
    }

    renderFeatureCards();
    syncHumanCards();
  }

  function hookLegacyOpenBookAudio() {
    if (typeof window.openBookAudio === 'function' && !window.openBookAudio.__hcV319Wrapped) {
      const wrapped = function (lang, chapter) {
        const targetLang = lang === 'ta' ? 'ta' : 'en';
        openPlayer({
          lang: targetLang,
          chapterNumber: Number(chapter) || getProgress(targetLang).currentChapter || 1,
          autoplay: false
        });
      };
      wrapped.__hcV319Wrapped = true;
      window.openBookAudio = wrapped;
    }
  }

  function init() {
    ensureFullScreenMarkup();
    mountCards();
    hookLegacyOpenBookAudio();
    loadManifest('en');
    loadManifest('ta');
    window.setTimeout(mountCards, 250);
  }

  window.hcShadowsAudiobook = {
    MANIFEST_URL: MANIFEST_URLS.en,
    MANIFEST_URLS,
    PROGRESS_KEY: PROGRESS_KEYS.en,
    PROGRESS_KEYS,
    open: openPlayer,
    close: closePlayer,
    play: playCurrent,
    pause: pauseCurrent,
    togglePlay,
    setLanguage,
    selectChapter: (n, opts) => loadChapter(n, opts),
    prevChapter,
    nextChapter,
    skip: skipSeconds,
    setSpeed,
    setSleepTimer,
    clearSleepTimer,
    loadManifest,
    getManifest: (lang) => manifests[lang === 'ta' ? 'ta' : (lang === 'en' ? 'en' : activeLang)],
    getState: () => ({
      isOpen,
      language: activeLang,
      activeChapter: activeChapterNum,
      speed: getProgress(activeLang).speed,
      sleepMode,
      completedChapters: [...getProgress(activeLang).completedChapters],
      currentTime: audioEl && Number.isFinite(audioEl.currentTime) ? audioEl.currentTime : getProgress(activeLang).currentTime,
      paused: audioEl ? audioEl.paused : true,
      chapterCount: getChapters(activeLang).length,
      chapterCounts: {
        en: getChapters('en').length,
        ta: getChapters('ta').length
      }
    })
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
