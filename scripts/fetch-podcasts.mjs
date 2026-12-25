#!/usr/bin/env node
/**
 * HeartClear Public RSS Podcast Sync (Zero Storage Cost, CORS-Safe Metadata)
 * Fetches the latest 10 episodes from official public RSS feeds and writes
 * clean episode metadata to human-practice-prototype/data/podcasts.json.
 *
 * Usage: node scripts/fetch-podcasts.mjs
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const OUT_PATH = path.join(REPO_ROOT, 'human-practice-prototype', 'data', 'podcasts.json');

const MAX_EPISODES_PER_SHOW = 10;
const FETCH_TIMEOUT_MS = 20000;

const FEEDS = [
  {
    id: 'abc-all-in-the-mind',
    name: 'ABC: All in the Mind',
    publisher: 'ABC Radio National',
    language: 'en',
    feedUrl: 'https://www.abc.net.au/feeds/2888650/podcast.xml'
  },
  {
    id: 'abc-soul-search',
    name: 'ABC: Soul Search',
    publisher: 'ABC Radio National',
    language: 'en',
    feedUrl: 'https://www.abc.net.au/feeds/2884128/podcast.xml'
  },
  {
    id: 'plum-village-way-out-is-in',
    name: 'The Way Out Is In',
    publisher: 'Plum Village',
    language: 'en',
    feedUrl: 'https://plumvillage.org/feed/audio/the-way-out-is-in/'
  },
  {
    id: 'being-well-rick-hanson',
    name: 'Being Well',
    publisher: 'Dr. Rick Hanson & Forrest Hanson',
    language: 'en',
    feedUrl: 'https://feeds.megaphone.fm/BEING3442328255'
  },
  {
    id: 'heart-wisdom-jack-kornfield',
    name: 'Heart Wisdom with Jack Kornfield',
    publisher: 'Be Here Now Network',
    language: 'en',
    feedUrl: 'https://rss.art19.com/heart-wisdom-with-jack-kornfield'
  },
  {
    id: 'contemplative-science-monash',
    name: 'The Contemplative Science Podcast',
    publisher: 'Monash University · Mark Miller',
    language: 'en',
    feedUrl: 'https://anchor.fm/s/859e09b4/podcast/rss'
  },
  {
    id: 'sbs-tamil',
    name: 'SBS Tamil · SBS தமிழ்',
    publisher: 'SBS Australia',
    language: 'ta',
    feedUrl: 'https://sbs-ondemand.streamguys1.com/sbs-tamil/'
  },
  {
    id: 'sadhguru-tamil',
    name: 'சத்குரு தமிழ் · Sadhguru Tamil',
    publisher: 'Isha Foundation',
    language: 'ta',
    feedUrl: 'https://feeds.megaphone.fm/ISHAFOUNDATIONINC7505341151'
  },
  {
    id: 'bharath-tamil-podcast',
    name: 'Bharath Tamil Podcast',
    publisher: 'Leema Arockiaraj',
    language: 'ta',
    feedUrl: 'https://anchor.fm/s/d987ea4/podcast/rss'
  },
  {
    id: 'thirukkural-tamil',
    name: 'திருக்குறள் · Thirukkural',
    publisher: 'Lee · Tamil Wisdom',
    language: 'ta',
    feedUrl: 'https://anchor.fm/s/22ed8998/podcast/rss'
  },
  {
    id: 'purigiradhu-tamil-science',
    name: 'Purigiradhu · Tamil Science',
    publisher: 'Purigiradhu Tamil Podcast',
    language: 'ta',
    feedUrl: 'https://anchor.fm/s/5c68525c/podcast/rss'
  }
];

function decodeXmlEntities(str) {
  if (!str) return '';
  return String(str)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function stripHtml(str) {
  return decodeXmlEntities(str)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateText(str, maxLen = 240) {
  if (!str || str.length <= maxLen) return str || '';
  return str.slice(0, maxLen - 1).replace(/\s+\S*$/, '').trim() + '…';
}

function extractTag(block, tagName) {
  const escaped = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`, 'i');
  const match = block.match(re);
  return match ? match[1].trim() : '';
}

function extractAttr(block, tagName, attrName) {
  const escapedTag = tagName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const escapedAttr = attrName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`<${escapedTag}\\b[^>]*\\b${escapedAttr}=["']([^"']+)["'][^>]*\\/?>`, 'i');
  const match = block.match(re);
  return match ? decodeXmlEntities(match[1]).trim() : '';
}

function parseDurationToSeconds(raw) {
  const s = stripHtml(raw);
  if (!s) return 0;
  if (/^\d+$/.test(s)) return parseInt(s, 10);
  const parts = s.split(':').map((p) => parseInt(p, 10));
  if (parts.some((n) => !Number.isFinite(n))) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] || 0;
}

function formatDuration(sec) {
  const total = Math.max(0, Math.round(Number(sec) || 0));
  if (!total) return 'Audio';
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function parsePubDate(raw) {
  const cleaned = stripHtml(raw);
  if (!cleaned) return { iso: '', dateLabel: '' };
  const d = new Date(cleaned);
  if (Number.isNaN(d.getTime())) return { iso: '', dateLabel: cleaned };
  const iso = d.toISOString();
  return { iso, dateLabel: iso.slice(0, 10) };
}

function makeEpisodeId(showId, key) {
  const hash = crypto.createHash('sha1').update(String(key)).digest('hex').slice(0, 10);
  return `pod-${showId}-${hash}`;
}

async function fetchXml(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'HeartClear-Podcast-Sync/1.0 (+https://candidaurastudio.github.io)',
        Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8'
      }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function parseFeed(feed, xml) {
  const channelHeader = xml.split(/<item\b/i)[0] || xml;
  const showArtwork =
    extractAttr(channelHeader, 'itunes:image', 'href') ||
    stripHtml(extractTag(extractTag(channelHeader, 'image'), 'url')) ||
    '';

  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
  const episodes = [];

  for (const itemXml of itemMatches) {
    if (episodes.length >= MAX_EPISODES_PER_SHOW) break;

    const audioUrl =
      extractAttr(itemXml, 'enclosure', 'url') ||
      extractAttr(itemXml, 'media:content', 'url');
    if (!audioUrl || !/^https?:\/\//i.test(audioUrl)) continue;

    const title = stripHtml(extractTag(itemXml, 'title'));
    if (!title) continue;

    const descRaw =
      extractTag(itemXml, 'itunes:summary') ||
      extractTag(itemXml, 'description') ||
      extractTag(itemXml, 'content:encoded') ||
      '';
    const description = truncateText(stripHtml(descRaw), 240);

    const durationSec = parseDurationToSeconds(extractTag(itemXml, 'itunes:duration'));
    const { iso: pubDateIso, dateLabel } = parsePubDate(extractTag(itemXml, 'pubDate'));
    const guid = stripHtml(extractTag(itemXml, 'guid')) || audioUrl;
    const epArtwork =
      extractAttr(itemXml, 'itunes:image', 'href') ||
      extractAttr(itemXml, 'media:thumbnail', 'url') ||
      showArtwork;

    episodes.push({
      id: makeEpisodeId(feed.id, guid),
      showId: feed.id,
      show: feed.name,
      publisher: feed.publisher,
      language: feed.language || 'en',
      title,
      description,
      durationSec,
      durationLabel: formatDuration(durationSec),
      pubDate: dateLabel,
      pubDateIso,
      audioUrl,
      artwork: epArtwork
    });
  }

  return {
    show: {
      id: feed.id,
      name: feed.name,
      publisher: feed.publisher,
      language: feed.language || 'en',
      feedUrl: feed.feedUrl,
      artwork: showArtwork,
      episodeCount: episodes.length
    },
    episodes
  };
}

async function main() {
  const shows = [];
  const episodes = [];
  const failures = [];

  for (const feed of FEEDS) {
    try {
      const xml = await fetchXml(feed.feedUrl);
      const parsed = parseFeed(feed, xml);
      if (!parsed.episodes.length) {
        throw new Error('0 playable audio episodes parsed');
      }
      shows.push(parsed.show);
      episodes.push(...parsed.episodes);
      console.log(`OK   [${parsed.episodes.length} eps] ${feed.name}`);
    } catch (err) {
      failures.push({ name: feed.name, feedUrl: feed.feedUrl, error: String(err.message || err) });
      console.error(`FAIL ${feed.name} (${feed.feedUrl}): ${err.message || err}`);
    }
  }

  if (failures.length) {
    console.error(`\n${failures.length} feed(s) failed.`);
    if (!episodes.length) process.exit(1);
  }

  episodes.sort((a, b) => (b.pubDateIso || '').localeCompare(a.pubDateIso || ''));

  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });

  // Avoid noisy git diffs if shows + episodes did not change
  let existingPayload = null;
  if (fs.existsSync(OUT_PATH)) {
    try {
      existingPayload = JSON.parse(fs.readFileSync(OUT_PATH, 'utf8'));
    } catch (_) {}
  }

  const unchanged =
    existingPayload &&
    JSON.stringify(existingPayload.shows) === JSON.stringify(shows) &&
    JSON.stringify(existingPayload.episodes) === JSON.stringify(episodes);

  const payload = {
    version: 1,
    updatedAt: unchanged && existingPayload.updatedAt ? existingPayload.updatedAt : new Date().toISOString(),
    maxEpisodesPerShow: MAX_EPISODES_PER_SHOW,
    shows,
    episodes
  };

  fs.writeFileSync(OUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`\nWrote ${episodes.length} episodes across ${shows.length} shows to ${path.relative(REPO_ROOT, OUT_PATH)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
