#!/usr/bin/env node
/**
 * Audits all local media, books, audiobooks, scriptures, videos, and reels,
 * verifies every local file exists on disk, and generates:
 *   1. hc-content-catalog.json (single source of truth for the web app)
 *   2. watch-catalog.json      (audio-only Apple Watch mirror sharing the same URLs)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PAGES_BASE = 'https://candidaurastudio.github.io/human-practice-prototype/';
const R2_BASE = 'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/';

function assertLocalExists(relUrl) {
  if (!relUrl || /^https?:\/\//i.test(relUrl)) return;
  const clean = relUrl.replace(/^\.\//, '');
  const abs = path.join(root, clean);
  if (!fs.existsSync(abs)) {
    throw new Error(`Missing catalog asset on disk: ${relUrl} (${abs})`);
  }
}

function toRemoteUrl(url) {
  if (/^https?:\/\//i.test(url)) return url;
  return PAGES_BASE + url.replace(/^\.\//, '');
}

function formatDuration(sec) {
  const s = Math.max(0, Math.round(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

// 1. Awakening & Kundalini Videos (4 verified R2 MP4 + 2 R2 MP3 audio editions)
const videos = [
  {
    id: 'vid-kundalini-500',
    key: 'kundalini-500',
    title: 'Kundalini Explained by a 500-Year-Old Yoga Book',
    subtitle: 'Awakening & Kundalini · Video + Audio',
    duration: 816,
    durationLabel: '13:36',
    url: `${R2_BASE}awakening-videos/kundalini-500-year-yoga-book.mp4`,
    audioUrl: `${R2_BASE}awakening-videos/kundalini-500-year-yoga-book.mp3`,
    audioId: 'med-kundalini-500',
    lang: 'en',
    category: 'videos',
    source: 'r2'
  },
  {
    id: 'vid-awakening-part-1',
    key: 'awakening-part-1',
    title: 'Awakening Mind — Part 1',
    subtitle: 'Awakening & Kundalini · Long Session',
    duration: 4035,
    durationLabel: '67:15',
    url: `${R2_BASE}awakening-videos/awakening-mind-part-1.mp4`,
    lang: 'en',
    category: 'videos',
    source: 'r2'
  },
  {
    id: 'vid-favorite-med-65',
    key: 'favorite-med-65',
    title: 'Favorite Deep Meditation (65 min)',
    subtitle: 'Deep Meditation · Video + Audio',
    duration: 3877,
    durationLabel: '64:37',
    url: `${R2_BASE}awakening-videos/favorite-meditation-65min.mp4`,
    audioUrl: `${R2_BASE}awakening-videos/favorite-meditation-65min.mp3`,
    audioId: 'med-favorite-med-65',
    lang: 'en',
    category: 'videos',
    source: 'r2'
  },
  {
    id: 'vid-awakening-long-98',
    key: 'awakening-long-98',
    title: 'Awakening Long Session (98 min)',
    subtitle: 'Awakening & Kundalini · Extended Session',
    duration: 5907,
    durationLabel: '98:27',
    url: `${R2_BASE}awakening-videos/awakening-long-session-98min.mp4`,
    lang: 'en',
    category: 'videos',
    source: 'r2'
  }
];

// 2. Breathwork & Guided Meditations (all local editions + unadorned vocal + Bansuri + R2 audio editions)
const meditations = [
  {
    id: 'med-ed-energy-10',
    key: 'ed-energy-10',
    title: '10 Minute Energy Breathwork Routine',
    meta: '15:47 · Breath of Fire & Funnel breathing',
    url: './media/meditations/edition-08-energy-breathwork-routine.mp3',
    duration: 947,
    durationLabel: '15:47',
    lang: 'en',
    category: 'breathwork',
    source: 'local'
  },
  {
    id: 'med-ed-ego-432',
    key: 'ed-ego-432',
    title: '15 Min Quiet the Ego Mind — 432Hz',
    meta: '20:02 · 3 rounds + 432Hz music',
    url: 'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/breathwork/edition-09-quiet-ego-mind-432hz.mp3',
    duration: 1202,
    durationLabel: '20:02',
    lang: 'en',
    category: 'breathwork',
    source: 'local'
  },
  {
    id: 'med-ed-retention-15',
    key: 'ed-retention-15',
    title: '15 Min Long Retention Breathwork',
    meta: '26:29 · 3 rounds with extended breath holds',
    url: 'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/breathwork/edition-10-long-retention-breathwork.mp3',
    duration: 1589,
    durationLabel: '26:29',
    lang: 'en',
    category: 'breathwork',
    source: 'local'
  },
  {
    id: 'med-ed-dmt-15',
    key: 'ed-dmt-15',
    title: '15 Min Psychedelic Breathwork for DMT Release',
    meta: '18:55 · 3 rounds + retentions',
    url: 'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/breathwork/edition-11-psychedelic-dmt-breathwork.mp3',
    duration: 1135,
    durationLabel: '18:55',
    lang: 'en',
    category: 'breathwork',
    source: 'local'
  },
  {
    id: 'med-ed-ancient-15',
    key: 'ed-ancient-15',
    title: '15 Min Ancient Technique Breathwork',
    meta: '24:22 · 5 rounds shamanic breathing',
    url: 'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/breathwork/edition-12-ancient-technique-breathwork.mp3',
    duration: 1462,
    durationLabel: '24:22',
    lang: 'en',
    category: 'breathwork',
    source: 'local'
  },
  {
    id: 'med-ed-manifest-15',
    key: 'ed-manifest-15',
    title: '15 Min Manifest Elevated Emotions',
    meta: '16:10 · Heart-centered gratitude breathwork',
    url: 'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/breathwork/edition-13-manifest-elevated-emotions.mp3',
    duration: 970,
    durationLabel: '16:10',
    lang: 'en',
    category: 'breathwork',
    source: 'local'
  },
  {
    id: 'med-ed-gentle-20',
    key: 'ed-gentle-20',
    title: 'Evening Release · Gentle Breathwork Journey',
    meta: '25:08 · Slow rhythmic nasal/mouth journey',
    url: 'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/breathwork/edition-14-gentle-breathwork-journey.mp3',
    duration: 1508,
    durationLabel: '25:08',
    lang: 'en',
    category: 'breathwork',
    source: 'local'
  },
  {
    id: 'med-ed-rewire-40',
    key: 'ed-rewire-40',
    title: 'Noon Reset · Rewire Subconscious Journey',
    meta: '60:00 · Connected breath + affirmations',
    url: 'https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/breathwork/edition-15-rewire-subconscious-journey.mp3',
    duration: 3600,
    durationLabel: '60:00',
    lang: 'en',
    category: 'breathwork',
    source: 'local'
  },
  {
    id: 'med-allahu-akmal',
    key: 'allahuAkmal',
    title: 'Allahu Hu — Breath Reflection (Akmal)',
    meta: '24:32 · Clean unadorned devotional vocal',
    url: './media/voice/Allahu_Hu_Breath_Reflection_Akmal.m4a',
    duration: 1472,
    durationLabel: '24:32',
    lang: 'en,ar',
    category: 'breathwork',
    source: 'local',
    unadornedVocal: true
  },
  {
    id: 'med-om-ambient',
    key: 'hcl-sleep',
    title: 'Deep Sleep · Om Ambient 432Hz',
    meta: '18:00 · Night restful meditation',
    url: './media/meditations/om-ambient-432hz-18min.mp3',
    duration: 1080,
    durationLabel: '18:00',
    lang: 'instrumental',
    category: 'breathwork',
    source: 'local'
  },
  {
    id: 'med-om-chanting',
    key: 'mantra',
    title: 'Mantra Bed · Om Chanting 432Hz',
    meta: '18:00 · Steady contemplative chant',
    url: './media/meditations/om-chanting-432hz-18min.mp3',
    duration: 1080,
    durationLabel: '18:00',
    lang: 'sa',
    category: 'breathwork',
    source: 'local'
  },
  {
    id: 'med-bansuri-7',
    key: 'bansuri-7',
    title: 'Gentle Focus · Organic Bansuri (7m)',
    meta: '7:00 · Acoustic bamboo flute',
    url: './media/HeartClear_Organic_Bansuri_7min_96k.m4a',
    duration: 420,
    durationLabel: '7:00',
    lang: 'instrumental',
    category: 'breathwork',
    source: 'local'
  },
  {
    id: 'med-bansuri-10',
    key: 'hcl-wake',
    title: 'Deep Wake Up · Organic Bansuri (10m)',
    meta: '10:00 · Morning acoustic flute',
    url: './media/HeartClear_Organic_Bansuri_10min_96k.m4a',
    duration: 600,
    durationLabel: '10:00',
    lang: 'instrumental',
    category: 'breathwork',
    source: 'local'
  },
  {
    id: 'med-bansuri-15',
    key: 'deep',
    title: 'Deep Stillness · Organic Bansuri (15m)',
    meta: '15:00 · Long quiet flute meditation',
    url: './media/HeartClear_Organic_Bansuri_15min_96k.m4a',
    duration: 900,
    durationLabel: '15:00',
    lang: 'instrumental',
    category: 'breathwork',
    source: 'local'
  },
  {
    id: 'med-sleep-preview',
    key: 'sleep-preview',
    title: 'Deep Sleep Stillness Preview',
    meta: '2:00 · Quick calming reset',
    url: './media/HeartClear_DeepSleep_Stillness_2min_PREVIEW.mp3',
    duration: 120,
    durationLabel: '2:00',
    lang: 'instrumental',
    category: 'breathwork',
    source: 'local'
  },
  {
    id: 'med-kundalini-500',
    key: 'kundalini-500',
    title: 'Kundalini Explained by a 500-Year-Old Yoga Book',
    meta: '13:36 · Awakening audio (R2)',
    url: `${R2_BASE}awakening-videos/kundalini-500-year-yoga-book.mp3`,
    duration: 816,
    durationLabel: '13:36',
    lang: 'en',
    category: 'breathwork',
    source: 'r2'
  },
  {
    id: 'med-favorite-med-65',
    key: 'favorite-med-65',
    title: 'Favorite Deep Meditation (65 min)',
    meta: '64:37 · Guided meditation audio (R2)',
    url: `${R2_BASE}awakening-videos/favorite-meditation-65min.mp3`,
    duration: 3877,
    durationLabel: '64:37',
    lang: 'en',
    category: 'breathwork',
    source: 'r2'
  }
];

// 3. Scriptures (Quran, Bible, Bhagavad Gita shelves wired cleanly & ready for R2 tracks)
const scriptures = [
  {
    id: 'scripture-quran',
    tradition: 'quran',
    title: 'Quran',
    subtitle: 'Recitation, Dhikr & Devotion',
    description: 'Clean vocal reflection and R2-ready Quran recitation shelf.',
    lang: 'ar,en,ta',
    category: 'scriptures',
    r2Prefix: `${R2_BASE}scriptures/quran/`,
    companionUrl: './human-knowledge/ali-letter-31.html',
    companionLabel: "Read Imam Ali's Letter 31",
    tracks: [
      {
        id: 'scr-quran-allahu-hu',
        title: 'Allahu Hu — Breath Reflection',
        meta: '24:32 · Akmal · Unadorned vocal',
        url: './media/voice/Allahu_Hu_Breath_Reflection_Akmal.m4a',
        duration: 1472,
        durationLabel: '24:32',
        lang: 'ar,en',
        source: 'local'
      }
    ]
  },
  {
    id: 'scripture-bible',
    tradition: 'bible',
    title: 'Bible',
    subtitle: 'Genesis & Spoken Scripture',
    description: 'Ready for R2 spoken Bible audio chapters (English & Tamil).',
    lang: 'en,ta',
    category: 'scriptures',
    r2Prefix: `${R2_BASE}scriptures/bible/`,
    tracks: []
  },
  {
    id: 'scripture-gita',
    tradition: 'gita',
    title: 'Bhagavad Gita',
    subtitle: 'Sanskrit Chants & Contemplation',
    description: 'Contemplative Om chants & R2-ready Bhagavad Gita chapter audio.',
    lang: 'sa,en,ta',
    category: 'scriptures',
    r2Prefix: `${R2_BASE}scriptures/bhagavad-gita/`,
    tracks: [
      {
        id: 'scr-gita-om-chant',
        title: 'Om Chanting 432Hz · Mantra Bed',
        meta: '18:00 · Steady Sanskrit chant',
        url: './media/meditations/om-chanting-432hz-18min.mp3',
        duration: 1080,
        durationLabel: '18:00',
        lang: 'sa',
        source: 'local'
      },
      {
        id: 'scr-gita-om-ambient',
        title: 'Om Ambient 432Hz · Stillness',
        meta: '18:00 · Contemplative drone',
        url: './media/meditations/om-ambient-432hz-18min.mp3',
        duration: 1080,
        durationLabel: '18:00',
        lang: 'sa',
        source: 'local'
      }
    ]
  }
];

// 4. Audiobooks
const shadowsEn = JSON.parse(fs.readFileSync(path.join(root, 'hc-shadows-audiobook-en.json'), 'utf8'));
const shadowsTa = JSON.parse(fs.readFileSync(path.join(root, 'hc-shadows-audiobook-ta.json'), 'utf8'));

const humanParts = [
  { part: 0, label: 'Part 0 · Preview', src: './media/audiobook/human-when-you-are-alone/before-part-one-preview.mp3', duration: 16, durationLabel: '0:16' },
  { part: 1, label: 'Part 1', src: './media/audiobook/human-when-you-are-alone/chapters/part-01.mp3', duration: 597, durationLabel: '9:57' },
  { part: 2, label: 'Part 2', src: './media/audiobook/human-when-you-are-alone/chapters/part-02.mp3', duration: 726, durationLabel: '12:06' },
  { part: 3, label: 'Part 3', src: './media/audiobook/human-when-you-are-alone/chapters/part-03.mp3', duration: 730, durationLabel: '12:10' },
  { part: 4, label: 'Part 4', src: './media/audiobook/human-when-you-are-alone/chapters/part-04.mp3', duration: 754, durationLabel: '12:34' },
  { part: 5, label: 'Part 5', src: './media/audiobook/human-when-you-are-alone/chapters/part-05.mp3', duration: 681, durationLabel: '11:21' },
  { part: 6, label: 'Part 6', src: './media/audiobook/human-when-you-are-alone/chapters/part-06.mp3', duration: 887, durationLabel: '14:47' },
  { part: 7, label: 'Part 7', src: './media/audiobook/human-when-you-are-alone/chapters/part-07.mp3', duration: 716, durationLabel: '11:56' },
  { part: 8, label: 'Part 8', src: './media/audiobook/human-when-you-are-alone/chapters/part-08.mp3', duration: 768, durationLabel: '12:48' },
  { part: 9, label: 'Part 9', src: './media/audiobook/human-when-you-are-alone/chapters/part-09.mp3', duration: 675, durationLabel: '11:15' },
  { part: 10, label: 'Part 10', src: './media/audiobook/human-when-you-are-alone/chapters/part-10.mp3', duration: 435, durationLabel: '7:15' }
];

const audiobooks = [
  {
    id: 'ab-human',
    title: 'Human — When You Are Alone',
    author: 'Akmal Mohamed Jabir',
    subtitle: 'Parts 0–10 · 1h 56m',
    cover: './books/human-cover.svg',
    lang: 'en',
    category: 'audiobooks',
    readerEn: './books/human-when-you-are-alone.html',
    readerTa: './books/human-when-you-are-alone-tamil.html',
    totalDuration: humanParts.reduce((sum, p) => sum + p.duration, 0),
    parts: humanParts
  },
  {
    id: 'ab-shadows-of-truth',
    title: 'Shadows of Truth',
    author: 'Mathihul Akmal Mohamed Jabir',
    subtitle: `English (${shadowsEn.chapters.length} ch) & தமிழ் (${shadowsTa.chapters.length} ch)`,
    cover: './books/shadows-of-truth-cover.jpg',
    lang: 'en,ta',
    category: 'audiobooks',
    readerUrl: './books/shadows-of-truth-reader.html',
    manifestEn: './hc-shadows-audiobook-en.json',
    manifestTa: './hc-shadows-audiobook-ta.json',
    chaptersCountEn: shadowsEn.chapters.length,
    chaptersCountTa: shadowsTa.chapters.length
  }
];

// 5. Readable Books & Letters
const books = [
  {
    id: 'book-human-en',
    title: 'Human — When You Are Alone (English)',
    author: 'Akmal Mohamed Jabir',
    subtitle: '33 sections · 27 chapters + interactive reader',
    url: './books/human-when-you-are-alone.html',
    cover: './books/human-cover.svg',
    lang: 'en',
    category: 'read',
    chaptersCount: 33
  },
  {
    id: 'book-human-ta',
    title: 'மனிதன் — நீ தனியாக இருக்கும்போது (தமிழ்)',
    author: 'அக்மல் முகமது ஜாபிர்',
    subtitle: '35 sections · 27 Tamil chapters + audio',
    url: './books/human-when-you-are-alone-tamil.html',
    cover: './books/human-cover.svg',
    lang: 'ta',
    category: 'read',
    chaptersCount: 35
  },
  {
    id: 'book-shadows-reader',
    title: 'Shadows of Truth (English & தமிழ்)',
    author: 'Mathihul Akmal Mohamed Jabir',
    subtitle: '60 chapters · Bilingual reader',
    url: './books/shadows-of-truth-reader.html',
    cover: './books/shadows-of-truth-cover.jpg',
    lang: 'en,ta',
    category: 'read',
    chaptersCount: 60
  },
  {
    id: 'book-shadows-si',
    title: 'Shadows of Truth (සිංහල)',
    author: 'Mathihul Akmal Mohamed Jabir',
    subtitle: 'Sinhala edition reader',
    url: './books/shadows-of-truth-sinhala.html',
    cover: './books/shadows-of-truth-cover.jpg',
    lang: 'si',
    category: 'read',
    chaptersCount: 60
  },
  {
    id: 'book-ali-letter-31',
    title: "Imam Ali's Letter 31",
    author: 'Nahj al-Balagha',
    subtitle: 'Arabic · English · தமிழ்',
    url: './human-knowledge/ali-letter-31.html',
    cover: './books/human-cover.svg',
    lang: 'ar,en,ta',
    category: 'read'
  }
];

// 6. Reels wired from hc-reels-direct-sources-v1.json
const reelsRaw = JSON.parse(fs.readFileSync(path.join(root, 'hc-reels-direct-sources-v1.json'), 'utf8'));
const reelsItems = Array.isArray(reelsRaw.items) ? reelsRaw.items : [];
const reelsCategories = {};
for (const item of reelsItems) {
  reelsCategories[item.category] = (reelsCategories[item.category] || 0) + 1;
}

// Verify all local asset paths exist on disk
for (const m of meditations) assertLocalExists(m.url);
for (const s of scriptures) {
  if (s.companionUrl) assertLocalExists(s.companionUrl);
  for (const t of s.tracks) assertLocalExists(t.url);
}
for (const a of audiobooks) {
  assertLocalExists(a.cover);
  if (a.readerEn) assertLocalExists(a.readerEn);
  if (a.readerTa) assertLocalExists(a.readerTa);
  if (a.readerUrl) assertLocalExists(a.readerUrl);
  if (a.manifestEn) assertLocalExists(a.manifestEn);
  if (a.manifestTa) assertLocalExists(a.manifestTa);
  if (a.parts) for (const p of a.parts) assertLocalExists(p.src);
}
for (const b of books) {
  assertLocalExists(b.url);
  assertLocalExists(b.cover);
}
for (const ch of shadowsEn.chapters) assertLocalExists(ch.audioUrl);
for (const ch of shadowsTa.chapters) assertLocalExists(ch.audioUrl);

const catalog = {
  version: 2,
  generatedAt: '2026-12-20',
  counts: {
    meditations: meditations.length,
    videos: videos.length,
    scriptures: scriptures.length,
    audiobooks: audiobooks.length,
    books: books.length,
    reels: reelsItems.length
  },
  meditations,
  videos,
  scriptures,
  audiobooks,
  books,
  reels: {
    source: './hc-reels-direct-sources-v1.json',
    count: reelsItems.length,
    categories: reelsCategories,
    preview: reelsItems.slice(0, 12)
  }
};

fs.writeFileSync(
  path.join(root, 'hc-content-catalog.json'),
  JSON.stringify(catalog, null, 2) + '\n',
  'utf8'
);

// Build audio-only Apple Watch catalog mirror using the exact same URLs & schema
const watchCatalog = {
  version: 2,
  updatedAt: '2026-12-20',
  collections: [
    {
      id: 'music-walking',
      title: 'Walking & Focus',
      subtitle: 'Organic Bansuri flute & gentle rhythm',
      category: 'music',
      mode: 'music',
      tracks: meditations
        .filter((m) => m.id.startsWith('med-bansuri-'))
        .map((m) => ({
          id: m.id,
          title: m.title,
          subtitle: m.meta,
          duration: m.duration,
          remoteURL: toRemoteUrl(m.url),
          bundleSubfolder: 'music',
          filename: path.basename(m.url)
        }))
    },
    {
      id: 'breathwork-guided',
      title: 'Guided Breathwork',
      subtitle: 'Morning, midday & evening sessions',
      category: 'breathwork',
      mode: 'breathwork',
      tracks: meditations
        .filter((m) => m.id.startsWith('med-ed-'))
        .map((m) => ({
          id: m.id,
          title: m.title,
          subtitle: m.meta,
          duration: m.duration,
          remoteURL: toRemoteUrl(m.url),
          bundleSubfolder: 'breathwork',
          filename: path.basename(m.url)
        }))
    },
    {
      id: 'scriptures-quran',
      title: 'Quran',
      subtitle: 'Recitation & devotion',
      category: 'scriptures',
      mode: 'spoken',
      tracks: scriptures[0].tracks.map((t) => ({
        id: t.id,
        title: t.title,
        subtitle: t.meta,
        duration: t.duration,
        remoteURL: toRemoteUrl(t.url),
        bundleSubfolder: 'quran',
        filename: path.basename(t.url)
      }))
    },
    {
      id: 'scriptures-bible',
      title: 'Bible',
      subtitle: 'Genesis & spoken scripture',
      category: 'scriptures',
      mode: 'spoken',
      tracks: []
    },
    {
      id: 'scriptures-gita',
      title: 'Bhagavad Gita',
      subtitle: 'Chapters & Sanskrit chants',
      category: 'scriptures',
      mode: 'spoken',
      tracks: scriptures[2].tracks.map((t) => ({
        id: t.id,
        title: t.title,
        subtitle: t.meta,
        duration: t.duration,
        remoteURL: toRemoteUrl(t.url),
        bundleSubfolder: 'bhagavad-gita',
        filename: path.basename(t.url)
      }))
    },
    {
      id: 'audiobooks-human',
      title: 'Human — When You Are Alone',
      subtitle: 'Parts 0–10 · 1h 56m',
      category: 'audiobooks',
      mode: 'spoken',
      tracks: humanParts.map((p) => ({
        id: `human-part-${String(p.part).padStart(2, '0')}`,
        title: p.label,
        subtitle: `${p.durationLabel} · Human Audiobook`,
        duration: p.duration,
        remoteURL: toRemoteUrl(p.src),
        bundleSubfolder: 'audiobooks',
        filename: path.basename(p.src)
      }))
    },
    {
      id: 'audiobooks-shadows',
      title: 'Shadows of Truth',
      subtitle: `${shadowsEn.chapters.length} EN Chapters · Spoken Audiobook`,
      category: 'audiobooks',
      mode: 'spoken',
      tracks: shadowsEn.chapters.map((ch) => ({
        id: `shadows-en-ch-${String(ch.chapterNumber).padStart(2, '0')}`,
        title: `Ch ${ch.chapterNumber} · ${ch.title}`,
        subtitle: `${formatDuration(ch.durationSec)} · ${ch.act}`,
        duration: Math.round(ch.durationSec || 0),
        remoteURL: toRemoteUrl(ch.audioUrl),
        bundleSubfolder: 'audiobooks',
        filename: path.basename(ch.audioUrl)
      }))
    },
    {
      id: 'sounds-ambient',
      title: 'Ambient & Awakening Audio',
      subtitle: '432Hz, Kundalini & Deep Meditation (R2)',
      category: 'sounds',
      mode: 'sounds',
      tracks: meditations
        .filter((m) => m.id === 'med-om-ambient' || m.id === 'med-sleep-preview' || m.source === 'r2')
        .map((m) => ({
          id: m.id,
          title: m.title,
          subtitle: m.meta,
          duration: m.duration,
          remoteURL: toRemoteUrl(m.url),
          bundleSubfolder: 'sounds',
          filename: path.basename(m.url)
        }))
    }
  ]
};

fs.writeFileSync(
  path.join(root, 'watch-catalog.json'),
  JSON.stringify(watchCatalog, null, 2) + '\n',
  'utf8'
);

console.log('Generated hc-content-catalog.json & watch-catalog.json');
console.log('Counts:', JSON.stringify(catalog.counts));
console.log('Watch collections:', watchCatalog.collections.map((c) => `${c.id}(${c.tracks.length})`).join(', '));
