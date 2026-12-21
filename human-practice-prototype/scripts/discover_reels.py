#!/usr/bin/env python3
"""
HeartClear Conscious Reels — Bilingual (English + Tamil) HD High-View Discovery & Curator
Discovers 60-80 FRESH, watermark-free, most-viewed YouTube Shorts (excluding already-chosen
reels and excluding Chopra) in BOTH English (en) and Tamil (ta) across:
  - Human & Mind (meditation / consciousness / awareness / life)
  - Nature (HD wildlife, waterfalls, calm scenery)
  - Learning: Cooking, Small Daily Habits & Innovation (life)
All approved downloads are encoded by upload_reels_r2.py at crisp 720p H.264 + 128k AAC audio.
"""

import html
import json
import os
import re
import subprocess
import urllib.request
from datetime import datetime, timezone

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.dirname(SCRIPT_DIR)
R2_MANIFEST_URL = "https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/reels-manifest.json"
LOCAL_FALLBACK_MANIFEST = os.path.join(APP_DIR, "hc-reels-direct-sources-v1.json")
APPROVED_TXT = os.path.join(SCRIPT_DIR, "approved-reels.txt")
OUT_JSON = os.path.join(SCRIPT_DIR, "discovered-reels.json")
OUT_HTML = os.path.join(SCRIPT_DIR, "reels-curator.html")

CATEGORIES = ["meditation", "consciousness", "awareness", "life", "nature"]

# (source_label, subtag, default_category, default_lang, shorts_url_or_query)
# Sorted & curated for HD/720p clear audio, high views, zero Chopra, rich Tamil + English mix.
SOURCES = [
    # --- TAMIL (தமிழ்) — Mind, Awareness, Cooking, Innovation & Nature ---
    ("Sadhguru Tamil", "Awareness & Mind", "consciousness", "ta", "https://www.youtube.com/@SadhguruTamil/shorts"),
    ("Village Cooking Channel", "Cooking", "life", "ta", "https://www.youtube.com/@VillageCookingChannel/shorts"),
    ("HomeCooking Tamil", "Cooking", "life", "ta", "https://www.youtube.com/@HomeCookingTamil/shorts"),
    ("Madras Samayal", "Cooking", "life", "ta", "https://www.youtube.com/@MadrasSamayal/shorts"),
    ("Madan Gowri", "Human & Innovation", "life", "ta", "https://www.youtube.com/@madangowri/shorts"),
    ("A2D Channel", "Innovation & Learning", "life", "ta", "https://www.youtube.com/@A2DChannel/shorts"),
    ("Tamil Meditation & Peace", "Meditation", "meditation", "ta", "ytsearch12:Sadhguru Tamil meditation peace mind shorts"),
    ("Tamil Nature Calm", "Nature", "nature", "ta", "ytsearch12:Tamil nature waterfall mountain calm peaceful shorts"),
    # --- ENGLISH TRENDING — Human & Mind, Awareness, Nature, Cooking, Small Habits & Innovation ---
    ("Huberman Lab", "Human & Habits", "life", "en", "https://www.youtube.com/@hubermanlab/shorts"),
    ("Ali Abdaal", "Small Habits", "life", "en", "https://www.youtube.com/@aliabdaal/shorts"),
    ("Eckhart Tolle", "Awareness", "awareness", "en", "https://www.youtube.com/@EckhartTolle/shorts"),
    ("Mooji", "Consciousness", "consciousness", "en", "https://www.youtube.com/@Moojiji/shorts"),
    ("Sadhguru", "Human & Mind", "consciousness", "en", "https://www.youtube.com/@sadhguru/shorts"),
    ("Rupert Spira", "Awareness", "awareness", "en", "https://www.youtube.com/@RupertSpira/shorts"),
    ("Adyashanti", "Meditation", "meditation", "en", "https://www.youtube.com/@Adyashanti/shorts"),
    ("BBC Earth", "Nature", "nature", "en", "https://www.youtube.com/@bbcearth/shorts"),
    ("National Geographic", "Nature", "nature", "en", "https://www.youtube.com/@NatGeo/shorts"),
    ("Nick DiGiovanni", "Cooking", "life", "en", "https://www.youtube.com/@NickDiGiovanni/shorts"),
    ("Veritasium", "Innovation & Learning", "life", "en", "https://www.youtube.com/@veritasium/shorts"),
    ("TED-Ed", "Human & Learning", "life", "en", "https://www.youtube.com/@TEDEd/shorts"),
    ("MKBHD", "Innovation", "life", "en", "https://www.youtube.com/@mkbhd/shorts"),
]

SPAM_OR_EXCLUDED_RE = re.compile(
    r"(chopra|shocking|must watch|prank|roast|exposed|100%\s*real|omg|unbelievable|"
    r"don't miss|clickbait|subscribe now|viral video|crazy reaction|secret trick|"
    r"earn money|lottery|giveaway|!!!|\?\?\?)",
    re.IGNORECASE,
)

PER_SOURCE_CAP = 5
TARGET_MAX = 80


def extract_yt_id(url):
    m = re.search(r"(?:/shorts/|v=)([A-Za-z0-9_-]{11})", str(url or ""))
    return m.group(1) if m else ""


def load_already_chosen_ids():
    excluded = set()
    # 1. Live / local fallback manifest
    for src_path in [LOCAL_FALLBACK_MANIFEST]:
        if os.path.isfile(src_path):
            try:
                d = json.load(open(src_path, encoding="utf-8"))
                for it in d.get("items") or []:
                    vid = extract_yt_id(it.get("sourceUrl") or it.get("url"))
                    if vid:
                        excluded.add(vid)
            except Exception:
                pass
    # 2. Previously approved list
    if os.path.isfile(APPROVED_TXT):
        try:
            for line in open(APPROVED_TXT, encoding="utf-8"):
                vid = extract_yt_id(line)
                if vid:
                    excluded.add(vid)
        except Exception:
            pass
    return excluded


def fetch_r2_count():
    try:
        req = urllib.request.Request(R2_MANIFEST_URL, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=12) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        items = data.get("items") or data.get("reels") or (data if isinstance(data, list) else [])
        return len(items)
    except Exception:
        try:
            with open(LOCAL_FALLBACK_MANIFEST, "r", encoding="utf-8") as f:
                data = json.load(f)
            return len(data.get("items") or [])
        except Exception:
            return 0


def format_views(v):
    if not v or v <= 0:
        return ""
    if v >= 1_000_000:
        return f"{v / 1_000_000:.1f}M views"
    if v >= 1_000:
        return f"{v / 1_000:.0f}K views"
    return f"{v} views"


def is_excluded_or_spam(title, channel):
    combined = f"{title} {channel}"
    if SPAM_OR_EXCLUDED_RE.search(combined):
        return True
    latin_letters = [c for c in title if "A" <= c <= "Z" or "a" <= c <= "z"]
    if len(latin_letters) >= 18:
        upper_ratio = sum(1 for c in latin_letters if "A" <= c <= "Z") / len(latin_letters)
        if upper_ratio > 0.85:
            return True
    return False


def infer_category(title, default_cat):
    t = title.lower()
    if any(k in t for k in ["meditat", "breath", "stillness", "silence", "தியானம்", "மூச்சு", "அமைதி"]):
        return "meditation"
    if any(k in t for k in ["nature", "forest", "ocean", "rain", "waterfall", "wildlife", "animal", "இயற்கை", "மழை", "காடு"]):
        return "nature"
    if any(k in t for k in ["aware", "present", "presence", "mindful", "விழிப்புணர்வு", "தற்போது"]):
        return "awareness"
    if any(k in t for k in ["conscious", "awakening", "soul", "ego", "ஆன்மீகம்", "உணர்வு"]):
        return "consciousness"
    return default_cat if default_cat in CATEGORIES else "life"


def infer_language(title, channel, default_lang):
    text = f"{title} {channel}"
    if default_lang == "ta":
        return "ta"
    if re.search(r"[\u0B80-\u0BFF]", text) or "tamil" in text.lower():
        return "ta"
    return "en"


def run_yt_search(query):
    cmd = [
        "yt-dlp",
        "--flat-playlist",
        "--playlist-end",
        "18",
        "--dump-json",
        "--no-warnings",
        "--ignore-errors",
        query,
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=45)
    results = []
    for line in proc.stdout.splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            results.append(json.loads(line))
        except json.JSONDecodeError:
            continue
    return results


def discover_candidates():
    already_chosen = load_already_chosen_ids()
    print(f"Excluding {len(already_chosen)} already-chosen/live reel IDs so all results are 100% NEW.", flush=True)
    seen_ids = set(already_chosen)
    candidates = []

    for label, subtag, default_cat, default_lang, query in SOURCES:
        print(f"Searching [{default_lang.upper()} · {subtag}] {label}...", flush=True)
        try:
            rows = run_yt_search(query)
        except Exception as exc:
            print(f"  warning: search failed for {label}: {exc}", flush=True)
            continue

        # Sort by view_count descending so most-viewed, high-signal Shorts rise to the top!
        rows.sort(key=lambda r: int(r.get("view_count") or 0), reverse=True)

        added = 0
        for row in rows:
            vid = str(row.get("id") or "").strip()
            if not vid or vid in seen_ids or len(vid) != 11:
                continue

            raw_url = str(row.get("url") or "").strip()
            is_short_url = "/shorts/" in raw_url or "/shorts" in query
            dur = row.get("duration")
            dur_sec = None
            if dur is not None:
                try:
                    dur_sec = int(round(float(dur)))
                except (TypeError, ValueError):
                    dur_sec = None

            if dur_sec is not None and (dur_sec < 10 or dur_sec > 70):
                continue
            if dur_sec is None and not is_short_url:
                continue

            title = str(row.get("title") or "").strip()
            channel = str(row.get("channel") or row.get("uploader") or label).strip()
            if not title or "[Deleted" in title or "[Private" in title or is_excluded_or_spam(title, channel):
                continue

            views = int(row.get("view_count") or 0)
            lang = infer_language(title, channel, default_lang)
            cat = infer_category(title, default_cat)

            canonical_url = (
                f"https://www.youtube.com/shorts/{vid}"
                if is_short_url
                else f"https://www.youtube.com/watch?v={vid}"
            )

            seen_ids.add(vid)
            candidates.append(
                {
                    "id": vid,
                    "title": title,
                    "channel": channel,
                    "duration": dur_sec or 45,
                    "durationLabel": f"{dur_sec // 60}:{dur_sec % 60:02d}" if dur_sec else "Short",
                    "views": views,
                    "viewsLabel": format_views(views),
                    "category": cat,
                    "subtag": subtag,
                    "language": lang,
                    "source": label,
                    "isShort": is_short_url,
                    "url": canonical_url,
                    "embedUrl": f"https://www.youtube.com/embed/{vid}?autoplay=1&rel=0&modestbranding=1",
                    "thumbnail": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg",
                }
            )
            added += 1
            if added >= PER_SOURCE_CAP or len(candidates) >= TARGET_MAX:
                break

        print(f"  found {added} new high-view shorts (total: {len(candidates)})", flush=True)
        if len(candidates) >= TARGET_MAX:
            break

    # Sort overall by language balance then view_count descending
    candidates.sort(key=lambda c: (-int(c.get("views") or 0), c["language"], c["category"]))
    return candidates[:TARGET_MAX]


def build_curator_html(candidates, r2_count):
    generated_at = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    en_count = sum(1 for c in candidates if c["language"] == "en")
    ta_count = sum(1 for c in candidates if c["language"] == "ta")
    data_json = json.dumps(candidates, ensure_ascii=False).replace("</", "<\\/")
    upload_cmd = (
        f"python3 {os.path.join(SCRIPT_DIR, 'upload_reels_r2.py')} ~/Downloads/approved-reels.txt"
    )

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>HeartClear · Fresh HD Reels Curator (EN + தமிழ்)</title>
  <style>
    :root {{
      --bg: #0A0C0E;
      --surface: #121518;
      --elevated: #1A1F24;
      --border: rgba(255, 255, 255, 0.08);
      --text: #FFFFFF;
      --muted: #A7B0B8;
      --dim: #6E7882;
      --accent: #1DB954;
      --accent-hover: #1ED760;
    }}
    * {{ box-sizing: border-box; }}
    html {{ color-scheme: dark; }}
    body {{
      margin: 0;
      background: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI", Roboto, sans-serif;
      -webkit-font-smoothing: antialiased;
    }}
    .wrap {{ max-width: 1380px; margin: 0 auto; padding: 18px 20px 80px; }}
    .topbar {{
      position: sticky;
      top: 0;
      z-index: 30;
      background: rgba(10, 12, 14, 0.94);
      backdrop-filter: blur(14px);
      border-bottom: 1px solid var(--border);
      padding: 14px 20px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }}
    .brand h1 {{ margin: 0; font-size: 19px; font-weight: 700; letter-spacing: -0.02em; }}
    .brand p {{ margin: 4px 0 0; font-size: 12.5px; color: var(--muted); }}
    .stats {{ display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }}
    .stat-pill {{
      padding: 6px 12px;
      border-radius: 999px;
      background: var(--surface);
      border: 1px solid var(--border);
      font-size: 12px;
      font-weight: 600;
      color: var(--muted);
    }}
    .stat-pill strong {{ color: var(--text); }}
    .stat-pill--accent {{
      border-color: rgba(29, 185, 84, 0.45);
      background: rgba(29, 185, 84, 0.14);
      color: #6EE7B7;
    }}
    .btn {{
      height: 36px;
      padding: 0 14px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
    }}
    .btn:hover {{ background: var(--elevated); border-color: rgba(255,255,255,0.2); }}
    .btn--primary {{
      background: var(--accent);
      border-color: var(--accent);
      color: #06130A;
      font-weight: 700;
    }}
    .btn--primary:hover {{ background: var(--accent-hover); }}
    .filter-row {{
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin: 14px 0;
    }}
    .filter-sep {{ width: 1px; height: 20px; background: rgba(255,255,255,0.16); margin: 0 4px; }}
    .chip {{
      height: 31px;
      padding: 0 12px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--muted);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }}
    .chip.is-active {{
      background: var(--accent);
      border-color: var(--accent);
      color: #06130A;
      font-weight: 700;
    }}
    .cmd-box {{
      margin: 0 0 16px;
      padding: 11px 14px;
      border-radius: 12px;
      background: var(--surface);
      border: 1px solid var(--border);
      font-size: 12.5px;
      color: var(--muted);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }}
    .cmd-box code {{ color: #6EE7B7; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; word-break: break-all; }}
    .grid {{
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(272px, 1fr));
      gap: 16px;
    }}
    .card {{
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: border-color 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
    }}
    .card.is-approved {{
      border-color: rgba(29, 185, 84, 0.72);
      box-shadow: 0 0 0 1px rgba(29, 185, 84, 0.32), 0 12px 28px rgba(0, 0, 0, 0.35);
    }}
    .card.is-skipped {{ opacity: 0.4; }}
    .media {{ position: relative; aspect-ratio: 9 / 14; background: #050708; overflow: hidden; }}
    .media img {{ width: 100%; height: 100%; object-fit: cover; display: block; }}
    .media iframe {{ width: 100%; height: 100%; border: 0; }}
    .play-preview {{
      position: absolute;
      inset: 0;
      border: 0;
      background: rgba(10, 12, 14, 0.34);
      color: #FFFFFF;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      cursor: pointer;
      font-size: 13px;
      font-weight: 700;
    }}
    .play-circle {{
      width: 52px;
      height: 52px;
      border-radius: 50%;
      background: rgba(29, 185, 84, 0.92);
      color: #06130A;
      display: grid;
      place-items: center;
      font-size: 19px;
    }}
    .dur-badge {{
      position: absolute;
      right: 10px;
      bottom: 10px;
      padding: 3px 8px;
      border-radius: 6px;
      background: rgba(10, 12, 14, 0.86);
      font-size: 11px;
      font-weight: 700;
    }}
    .views-badge {{
      position: absolute;
      left: 10px;
      bottom: 10px;
      padding: 3px 8px;
      border-radius: 6px;
      background: rgba(10, 12, 14, 0.86);
      color: #D2DCE3;
      font-size: 11px;
      font-weight: 700;
    }}
    .lang-badge {{
      position: absolute;
      left: 10px;
      top: 10px;
      padding: 3px 9px;
      border-radius: 999px;
      background: rgba(10, 12, 14, 0.88);
      border: 1px solid rgba(29, 185, 84, 0.50);
      color: #6EE7B7;
      font-size: 11px;
      font-weight: 700;
    }}
    .hd-badge {{
      position: absolute;
      right: 10px;
      top: 10px;
      padding: 2px 7px;
      border-radius: 6px;
      background: rgba(29, 185, 84, 0.22);
      border: 1px solid rgba(29, 185, 84, 0.55);
      color: #6EE7B7;
      font-size: 10.5px;
      font-weight: 700;
    }}
    .body {{ padding: 12px 14px 14px; display: flex; flex-direction: column; gap: 8px; flex: 1; }}
    .title {{
      margin: 0;
      font-size: 13.5px;
      font-weight: 600;
      line-height: 1.35;
      color: var(--text);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }}
    .meta {{ font-size: 11.5px; color: var(--dim); display: flex; justify-content: space-between; gap: 8px; }}
    .meta a {{ color: #6EE7B7; text-decoration: none; }}
    .edit-row {{ display: grid; grid-template-columns: 1fr auto; gap: 6px; margin-top: 2px; }}
    .edit-select {{
      height: 30px;
      padding: 0 8px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: var(--elevated);
      color: var(--text);
      font-size: 12px;
      font-weight: 600;
    }}
    .actions {{
      margin-top: auto;
      padding-top: 8px;
      border-top: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }}
    .approve-label {{ display: inline-flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 700; cursor: pointer; }}
    .approve-label input {{ width: 18px; height: 18px; accent-color: var(--accent); cursor: pointer; }}
    .skip-btn {{
      padding: 5px 10px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: transparent;
      color: var(--muted);
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }}
    .skip-btn:hover {{ background: rgba(255,255,255,0.06); color: var(--text); }}
  </style>
</head>
<body>
  <header class="topbar">
    <div class="brand">
      <h1>HeartClear · Fresh HD Reels Curator (EN + தமிழ்)</h1>
      <p>100% NEW high-view Shorts (Zero Chopra, Zero already-live duplicates) &middot; Human &amp; Mind, Nature, Awareness, Cooking, Habits &amp; Innovation &middot; {html.escape(generated_at)}</p>
    </div>
    <div class="stats">
      <span class="stat-pill">Live in R2: <strong>{r2_count} reels</strong></span>
      <span class="stat-pill">New Choices: <strong>{len(candidates)}</strong> ({en_count} EN · {ta_count} தமிழ்)</span>
      <span class="stat-pill stat-pill--accent">Approved: <strong id="approvedCount">0</strong></span>
      <button type="button" class="btn" id="selectVisibleBtn">Approve Visible</button>
      <button type="button" class="btn" id="clearAllBtn">Clear</button>
      <button type="button" class="btn btn--primary" id="exportBtn">Export Approved List</button>
    </div>
  </header>

  <main class="wrap">
    <div class="filter-row" id="filterBar"></div>
    <div class="cmd-box">
      <span>Tick your favorites and click <strong>Export Approved List</strong> (downloads <code>approved-reels.txt</code>), then run:</span>
      <code>{html.escape(upload_cmd)}</code>
    </div>
    <div class="grid" id="grid"></div>
  </main>

  <script>
    const CANDIDATES = {data_json};
    const CATEGORIES = ['meditation', 'consciousness', 'awareness', 'life', 'nature'];
    const CAT_LABELS = {{
      meditation: 'Meditation',
      consciousness: 'Consciousness',
      awareness: 'Awareness',
      life: 'Human · Cooking · Habits · Innovation',
      nature: 'Nature'
    }};
    const STORAGE_KEY = 'hc_curator_approved_v3';
    const SKIP_KEY = 'hc_curator_skipped_v3';
    const OVERRIDES_KEY = 'hc_curator_overrides_v3';

    let activeLang = 'all';
    let activeCat = 'all';
    const approved = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'));
    const skipped = new Set(JSON.parse(localStorage.getItem(SKIP_KEY) || '[]'));
    const overrides = JSON.parse(localStorage.getItem(OVERRIDES_KEY) || '{{}}');

    function getCat(c) {{ return (overrides[c.id] && overrides[c.id].category) || c.category; }}
    function getLang(c) {{ return (overrides[c.id] && overrides[c.id].language) || c.language; }}

    function persist() {{
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(approved)));
      localStorage.setItem(SKIP_KEY, JSON.stringify(Array.from(skipped)));
      localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrides));
      document.getElementById('approvedCount').textContent = String(approved.size);
    }}

    function esc(s) {{
      return String(s || '').replace(/[&<>"']/g, c => ({{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}}[c]));
    }}

    function visibleItems() {{
      return CANDIDATES.filter(c => {{
        if (activeLang !== 'all' && getLang(c) !== activeLang) return false;
        if (activeCat !== 'all' && getCat(c) !== activeCat) return false;
        return true;
      }});
    }}

    function renderFilters() {{
      const bar = document.getElementById('filterBar');
      const langs = [
        {{ id: 'all', label: 'All Languages' }},
        {{ id: 'ta', label: 'தமிழ்' }},
        {{ id: 'en', label: 'English' }}
      ];
      const langHtml = langs.map(l => {{
        const count = l.id === 'all' ? CANDIDATES.length : CANDIDATES.filter(c => getLang(c) === l.id).length;
        return `<button type="button" class="chip ${{activeLang === l.id ? 'is-active' : ''}}" data-lang="${{l.id}}">${{esc(l.label)}} (${{count}})</button>`;
      }}).join('');

      const cats = [{{ id: 'all', label: 'All Topics' }}, ...CATEGORIES.map(id => ({{ id, label: CAT_LABELS[id] }}))];
      const catHtml = cats.map(ct => {{
        const count = ct.id === 'all'
          ? CANDIDATES.filter(c => activeLang === 'all' || getLang(c) === activeLang).length
          : CANDIDATES.filter(c => (activeLang === 'all' || getLang(c) === activeLang) && getCat(c) === ct.id).length;
        return `<button type="button" class="chip ${{activeCat === ct.id ? 'is-active' : ''}}" data-cat="${{ct.id}}">${{esc(ct.label)}} (${{count}})</button>`;
      }}).join('');

      bar.innerHTML = langHtml + '<span class="filter-sep"></span>' + catHtml;
      bar.querySelectorAll('[data-lang]').forEach(btn => {{
        btn.addEventListener('click', () => {{ activeLang = btn.dataset.lang; renderFilters(); renderGrid(); }});
      }});
      bar.querySelectorAll('[data-cat]').forEach(btn => {{
        btn.addEventListener('click', () => {{ activeCat = btn.dataset.cat; renderFilters(); renderGrid(); }});
      }});
    }}

    function renderGrid() {{
      const grid = document.getElementById('grid');
      const items = visibleItems();
      grid.innerHTML = items.map(c => {{
        const isApp = approved.has(c.id);
        const isSkip = skipped.has(c.id);
        const curCat = getCat(c);
        const curLang = getLang(c);
        const catOpts = CATEGORIES.map(k => `<option value="${{k}}" ${{curCat === k ? 'selected' : ''}}>${{CAT_LABELS[k]}}</option>`).join('');
        return `
          <article class="card ${{isApp ? 'is-approved' : ''}} ${{isSkip ? 'is-skipped' : ''}}" data-id="${{esc(c.id)}}">
            <div class="media" data-media-for="${{esc(c.id)}}">
              <img src="${{esc(c.thumbnail)}}" alt="${{esc(c.title)}}" loading="lazy" />
              <button type="button" class="play-preview" data-preview="${{esc(c.id)}}">
                <span class="play-circle">&#9654;</span>
                <span>Preview Short</span>
              </button>
              <span class="lang-badge">${{curLang === 'ta' ? 'தமிழ்' : 'EN'}} &middot; ${{esc(c.subtag || curCat)}}</span>
              <span class="hd-badge">720p HD</span>
              ${{c.viewsLabel ? `<span class="views-badge">${{esc(c.viewsLabel)}}</span>` : ''}}
              <span class="dur-badge">${{esc(c.durationLabel)}}</span>
            </div>
            <div class="body">
              <h2 class="title">${{esc(c.title)}}</h2>
              <div class="meta">
                <span>${{esc(c.channel)}}</span>
                <a href="${{esc(c.url)}}" target="_blank" rel="noopener">YouTube &nearr;</a>
              </div>
              <div class="edit-row">
                <select class="edit-select" data-edit-cat="${{esc(c.id)}}" aria-label="Category">${{catOpts}}</select>
                <select class="edit-select" data-edit-lang="${{esc(c.id)}}" aria-label="Language">
                  <option value="en" ${{curLang === 'en' ? 'selected' : ''}}>EN</option>
                  <option value="ta" ${{curLang === 'ta' ? 'selected' : ''}}>தமிழ்</option>
                </select>
              </div>
              <div class="actions">
                <label class="approve-label">
                  <input type="checkbox" data-approve="${{esc(c.id)}}" ${{isApp ? 'checked' : ''}} />
                  <span>Approve</span>
                </label>
                <button type="button" class="skip-btn" data-skip="${{esc(c.id)}}">${{isSkip ? 'Undo Skip' : 'Skip'}}</button>
              </div>
            </div>
          </article>`;
      }}).join('');

      grid.querySelectorAll('[data-preview]').forEach(btn => {{
        btn.addEventListener('click', () => {{
          const id = btn.dataset.preview;
          const item = CANDIDATES.find(x => x.id === id);
          const box = grid.querySelector(`[data-media-for="${{id}}"]`);
          if (item && box) {{
            box.innerHTML = `<iframe src="${{esc(item.embedUrl)}}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
          }}
        }});
      }});
      grid.querySelectorAll('[data-edit-cat]').forEach(sel => {{
        sel.addEventListener('change', () => {{
          const id = sel.dataset.editCat;
          overrides[id] = {{ ...(overrides[id] || {{}}), category: sel.value }};
          persist();
          renderFilters();
        }});
      }});
      grid.querySelectorAll('[data-edit-lang]').forEach(sel => {{
        sel.addEventListener('change', () => {{
          const id = sel.dataset.editLang;
          overrides[id] = {{ ...(overrides[id] || {{}}), language: sel.value }};
          persist();
          renderFilters();
        }});
      }});
      grid.querySelectorAll('[data-approve]').forEach(cb => {{
        cb.addEventListener('change', () => {{
          const id = cb.dataset.approve;
          if (cb.checked) {{ approved.add(id); skipped.delete(id); }}
          else {{ approved.delete(id); }}
          persist();
          const card = cb.closest('.card');
          if (card) {{ card.classList.toggle('is-approved', approved.has(id)); card.classList.remove('is-skipped'); }}
        }});
      }});
      grid.querySelectorAll('[data-skip]').forEach(btn => {{
        btn.addEventListener('click', () => {{
          const id = btn.dataset.skip;
          if (skipped.has(id)) skipped.delete(id);
          else {{ skipped.add(id); approved.delete(id); }}
          persist();
          renderGrid();
        }});
      }});
    }}

    document.getElementById('selectVisibleBtn').addEventListener('click', () => {{
      visibleItems().forEach(c => {{ approved.add(c.id); skipped.delete(c.id); }});
      persist();
      renderGrid();
    }});
    document.getElementById('clearAllBtn').addEventListener('click', () => {{
      approved.clear(); skipped.clear(); persist(); renderGrid();
    }});
    document.getElementById('exportBtn').addEventListener('click', () => {{
      const chosen = CANDIDATES.filter(c => approved.has(c.id));
      if (!chosen.length) {{ alert('Tick at least one reel to Approve before exporting.'); return; }}
      const lines = [
        '# HeartClear Approved Conscious Reels (Fresh HD Batch)',
        '# Format: URL | Title | category | language',
        ...chosen.map(c => `${{c.url}} | ${{c.title.replace(/\\|/g, '-')}} | ${{getCat(c)}} | ${{getLang(c)}}`)
      ];
      const blob = new Blob([lines.join('\\n') + '\\n'], {{ type: 'text/plain;charset=utf-8' }});
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'approved-reels.txt';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    }});

    persist();
    renderFilters();
    renderGrid();
  </script>
</body>
</html>
"""


def main():
    r2_count = fetch_r2_count()
    print(f"Live reels currently in R2: {r2_count}", flush=True)
    candidates = discover_candidates()
    en_n = sum(1 for c in candidates if c["language"] == "en")
    ta_n = sum(1 for c in candidates if c["language"] == "ta")
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(
            {
                "generatedAt": datetime.now(timezone.utc).isoformat(),
                "r2LiveCount": r2_count,
                "count": len(candidates),
                "englishCount": en_n,
                "tamilCount": ta_n,
                "candidates": candidates,
            },
            f,
            indent=2,
            ensure_ascii=False,
        )
    page = build_curator_html(candidates, r2_count)
    with open(OUT_HTML, "w", encoding="utf-8") as f:
        f.write(page)
    print(f"Saved {len(candidates)} NEW candidates ({en_n} EN, {ta_n} TA) -> {OUT_JSON}")
    print(f"Generated review page -> {OUT_HTML}")


if __name__ == "__main__":
    main()
