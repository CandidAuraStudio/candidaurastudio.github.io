#!/usr/bin/env python3
"""
HeartClear Conscious Reels — Local Discovery & Curator Generator
Uses yt-dlp (metadata-only, zero downloads) to discover 30-50 watermark-free
YouTube Shorts on consciousness, pure awareness, stillness, and presence, then
generates a self-contained dark obsidian/green review page at:
  scripts/reels-curator.html
"""

import html
import json
import os
import subprocess
import sys
import urllib.request
from datetime import datetime, timezone

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.dirname(SCRIPT_DIR)
R2_MANIFEST_URL = "https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev/reels-manifest.json"
LOCAL_FALLBACK_MANIFEST = os.path.join(APP_DIR, "hc-reels-direct-sources-v1.json")
OUT_JSON = os.path.join(SCRIPT_DIR, "discovered-reels.json")
OUT_HTML = os.path.join(SCRIPT_DIR, "reels-curator.html")

SEARCH_QUERIES = [
    ("Eckhart Tolle", "https://www.youtube.com/@EckhartTolle/shorts"),
    ("Mooji", "https://www.youtube.com/@Moojiji/shorts"),
    ("Sadhguru", "https://www.youtube.com/@sadhguru/shorts"),
    ("Deepak Chopra", "https://www.youtube.com/@TheChopraWell/shorts"),
    ("Rupert Spira", "https://www.youtube.com/@RupertSpira/shorts"),
    ("Ram Dass & Jack Kornfield", "https://www.youtube.com/@BeHereNowNetwork/shorts"),
    ("Adyashanti", "https://www.youtube.com/@Adyashanti/shorts"),
    ("Alan Watts", "https://www.youtube.com/@AlanWattsOrg/shorts"),
]

TARGET_MAX = 48
PER_TOPIC_CAP = 7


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


def run_yt_search(query):
    cmd = [
        "yt-dlp",
        "--flat-playlist",
        "--playlist-end",
        "12",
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
    seen_ids = set()
    candidates = []

    for topic, query in SEARCH_QUERIES:
        print(f"Searching [{topic}]: {query}", flush=True)
        try:
            rows = run_yt_search(query)
        except Exception as exc:
            print(f"  warning: search failed for {topic}: {exc}", flush=True)
            continue

        added_for_topic = 0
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

            # Keep crisp vertical shorts <= 65s (channel /shorts feeds guarantee short-form even when flat-playlist omits duration)
            if dur_sec is not None and (dur_sec < 10 or dur_sec > 65):
                continue
            if dur_sec is None and not is_short_url:
                continue

            title = str(row.get("title") or "").strip()
            if not title or "[Deleted" in title or "[Private" in title:
                continue

            channel = str(row.get("channel") or row.get("uploader") or topic).strip()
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
                    "topic": topic,
                    "isShort": is_short_url,
                    "url": canonical_url,
                    "embedUrl": f"https://www.youtube.com/embed/{vid}?autoplay=1&rel=0&modestbranding=1",
                    "thumbnail": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg",
                }
            )
            added_for_topic += 1
            if added_for_topic >= PER_TOPIC_CAP or len(candidates) >= TARGET_MAX:
                break

        print(f"  found {added_for_topic} shorts for {topic} (total: {len(candidates)})", flush=True)
        if len(candidates) >= TARGET_MAX:
            break

    # Prioritize true /shorts/ URLs first while keeping topic diversity
    candidates.sort(key=lambda c: (0 if c["isShort"] else 1, c["topic"], c["duration"]))
    return candidates[:TARGET_MAX]


def build_curator_html(candidates, r2_count):
    generated_at = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    topics = sorted(list({c["topic"] for c in candidates}))
    data_json = json.dumps(candidates, ensure_ascii=False).replace("</", "<\\/")
    topics_json = json.dumps(topics, ensure_ascii=False)
    upload_cmd = (
        f"python3 {os.path.join(SCRIPT_DIR, 'upload_reels_r2.py')} ~/Downloads/approved-reels.txt"
    )

    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>HeartClear · Conscious Reels Curator (Local Review)</title>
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
    .wrap {{
      max-width: 1360px;
      margin: 0 auto;
      padding: 20px 20px 80px;
    }}
    .topbar {{
      position: sticky;
      top: 0;
      z-index: 30;
      background: rgba(10, 12, 14, 0.94);
      backdrop-filter: blur(14px);
      border-bottom: 1px solid var(--border);
      padding: 16px 20px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
    }}
    .brand h1 {{
      margin: 0;
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.02em;
    }}
    .brand p {{
      margin: 4px 0 0;
      font-size: 13px;
      color: var(--muted);
    }}
    .stats {{
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }}
    .stat-pill {{
      padding: 6px 12px;
      border-radius: 999px;
      background: var(--surface);
      border: 1px solid var(--border);
      font-size: 12.5px;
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
      height: 38px;
      padding: 0 16px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      font-size: 13px;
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
    .filters {{
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin: 18px 0 14px;
    }}
    .chip {{
      height: 32px;
      padding: 0 12px;
      border-radius: 999px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--muted);
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
    }}
    .chip.is-active {{
      background: var(--accent);
      border-color: var(--accent);
      color: #06130A;
    }}
    .cmd-box {{
      margin: 0 0 18px;
      padding: 12px 14px;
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
    .cmd-box code {{
      color: #6EE7B7;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      word-break: break-all;
    }}
    .grid {{
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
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
    .card.is-skipped {{
      opacity: 0.42;
    }}
    .media {{
      position: relative;
      aspect-ratio: 9 / 14;
      background: #050708;
      overflow: hidden;
    }}
    .media img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }}
    .media iframe {{
      width: 100%;
      height: 100%;
      border: 0;
    }}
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
      width: 54px;
      height: 54px;
      border-radius: 50%;
      background: rgba(29, 185, 84, 0.92);
      color: #06130A;
      display: grid;
      place-items: center;
      font-size: 20px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.45);
    }}
    .dur-badge {{
      position: absolute;
      right: 10px;
      bottom: 10px;
      padding: 3px 8px;
      border-radius: 6px;
      background: rgba(10, 12, 14, 0.86);
      font-size: 11.5px;
      font-weight: 700;
    }}
    .topic-badge {{
      position: absolute;
      left: 10px;
      top: 10px;
      padding: 3px 9px;
      border-radius: 999px;
      background: rgba(10, 12, 14, 0.84);
      border: 1px solid rgba(29, 185, 84, 0.45);
      color: #6EE7B7;
      font-size: 11px;
      font-weight: 700;
    }}
    .body {{
      padding: 12px 14px 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      flex: 1;
    }}
    .title {{
      margin: 0;
      font-size: 14px;
      font-weight: 600;
      line-height: 1.35;
      color: var(--text);
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }}
    .meta {{
      font-size: 12px;
      color: var(--dim);
      display: flex;
      justify-content: space-between;
      gap: 8px;
    }}
    .meta a {{
      color: #6EE7B7;
      text-decoration: none;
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
    .approve-label {{
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      user-select: none;
    }}
    .approve-label input {{
      width: 18px;
      height: 18px;
      accent-color: var(--accent);
      cursor: pointer;
    }}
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
      <h1>HeartClear · Conscious Reels Curator</h1>
      <p>Local-only preview &amp; approval tool &middot; Generated {html.escape(generated_at)}</p>
    </div>
    <div class="stats">
      <span class="stat-pill">Live in R2: <strong>{r2_count} reels</strong></span>
      <span class="stat-pill">Candidates: <strong id="totalCount">{len(candidates)}</strong></span>
      <span class="stat-pill stat-pill--accent">Approved: <strong id="approvedCount">0</strong></span>
      <button type="button" class="btn" id="selectVisibleBtn">Approve Visible</button>
      <button type="button" class="btn" id="clearAllBtn">Clear</button>
      <button type="button" class="btn btn--primary" id="exportBtn">Export Approved List</button>
    </div>
  </header>

  <main class="wrap">
    <div class="filters" id="topicFilters"></div>
    <div class="cmd-box">
      <span>After clicking <strong>Export Approved List</strong> (downloads <code>approved-reels.txt</code>), run:</span>
      <code>{html.escape(upload_cmd)}</code>
    </div>
    <div class="grid" id="grid"></div>
  </main>

  <script>
    const CANDIDATES = {data_json};
    const TOPICS = {topics_json};
    const STORAGE_KEY = 'hc_curator_approved_v1';
    const SKIP_KEY = 'hc_curator_skipped_v1';

    let activeTopic = 'All';
    const approved = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'));
    const skipped = new Set(JSON.parse(localStorage.getItem(SKIP_KEY) || '[]'));

    function persist() {{
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(approved)));
      localStorage.setItem(SKIP_KEY, JSON.stringify(Array.from(skipped)));
      document.getElementById('approvedCount').textContent = String(approved.size);
    }}

    function esc(s) {{
      return String(s || '').replace(/[&<>"']/g, c => ({{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}}[c]));
    }}

    function visibleItems() {{
      return activeTopic === 'All' ? CANDIDATES : CANDIDATES.filter(c => c.topic === activeTopic);
    }}

    function renderFilters() {{
      const wrap = document.getElementById('topicFilters');
      const all = ['All', ...TOPICS];
      wrap.innerHTML = all.map(t => {{
        const count = t === 'All' ? CANDIDATES.length : CANDIDATES.filter(c => c.topic === t).length;
        return `<button type="button" class="chip ${{activeTopic === t ? 'is-active' : ''}}" data-topic="${{esc(t)}}">${{esc(t)}} (${{count}})</button>`;
      }}).join('');
      wrap.querySelectorAll('.chip').forEach(btn => {{
        btn.addEventListener('click', () => {{
          activeTopic = btn.dataset.topic;
          renderFilters();
          renderGrid();
        }});
      }});
    }}

    function renderGrid() {{
      const grid = document.getElementById('grid');
      const items = visibleItems();
      grid.innerHTML = items.map(c => {{
        const isApp = approved.has(c.id);
        const isSkip = skipped.has(c.id);
        return `
          <article class="card ${{isApp ? 'is-approved' : ''}} ${{isSkip ? 'is-skipped' : ''}}" data-id="${{esc(c.id)}}">
            <div class="media" data-media-for="${{esc(c.id)}}">
              <img src="${{esc(c.thumbnail)}}" alt="${{esc(c.title)}}" loading="lazy" />
              <button type="button" class="play-preview" data-preview="${{esc(c.id)}}">
                <span class="play-circle">&#9654;</span>
                <span>Preview Short</span>
              </button>
              <span class="topic-badge">${{esc(c.topic)}}</span>
              <span class="dur-badge">${{esc(c.durationLabel)}}</span>
            </div>
            <div class="body">
              <h2 class="title">${{esc(c.title)}}</h2>
              <div class="meta">
                <span>${{esc(c.channel)}}</span>
                <a href="${{esc(c.url)}}" target="_blank" rel="noopener">YouTube &nearr;</a>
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

      grid.querySelectorAll('[data-approve]').forEach(cb => {{
        cb.addEventListener('change', () => {{
          const id = cb.dataset.approve;
          if (cb.checked) {{
            approved.add(id);
            skipped.delete(id);
          }} else {{
            approved.delete(id);
          }}
          persist();
          const card = cb.closest('.card');
          if (card) {{
            card.classList.toggle('is-approved', approved.has(id));
            card.classList.remove('is-skipped');
          }}
        }});
      }});

      grid.querySelectorAll('[data-skip]').forEach(btn => {{
        btn.addEventListener('click', () => {{
          const id = btn.dataset.skip;
          if (skipped.has(id)) {{
            skipped.delete(id);
          }} else {{
            skipped.add(id);
            approved.delete(id);
          }}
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
      approved.clear();
      skipped.clear();
      persist();
      renderGrid();
    }});

    document.getElementById('exportBtn').addEventListener('click', () => {{
      const chosen = CANDIDATES.filter(c => approved.has(c.id));
      if (!chosen.length) {{
        alert('Tick at least one reel to Approve before exporting.');
        return;
      }}
      const lines = [
        '# HeartClear Approved Conscious Reels',
        '# Format: URL | Title | Topic',
        ...chosen.map(c => `${{c.url}} | ${{c.title.replace(/\\|/g, '-')}} | ${{c.topic}}`)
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
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(
            {
                "generatedAt": datetime.now(timezone.utc).isoformat(),
                "r2LiveCount": r2_count,
                "count": len(candidates),
                "candidates": candidates,
            },
            f,
            indent=2,
            ensure_ascii=False,
        )
    page = build_curator_html(candidates, r2_count)
    with open(OUT_HTML, "w", encoding="utf-8") as f:
        f.write(page)
    print(f"Saved {len(candidates)} candidates -> {OUT_JSON}")
    print(f"Generated review page -> {OUT_HTML}")


if __name__ == "__main__":
    main()
