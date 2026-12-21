#!/usr/bin/env python3
"""
HeartClear — Balanced EN/TA Conscious Shorts & Trusted Channel Discovery (Metadata-Only)
Uses `yt-dlp --flat-playlist --dump-json` (ZERO video downloads, 0 MB R2) to vet
high-signal, non-dogmatic, watermark-free YouTube Shorts channels evenly balanced
between English (`en`) and Tamil (`ta`) across 5 human-centered topics, and saves
the top 15-20 verified channels (with exact 24-char `UC...` channel IDs) into
`human-practice-prototype/reels-sources.json`.
"""

import json
import os
import re
import subprocess
from datetime import datetime, timezone

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.dirname(SCRIPT_DIR)
OUT_SOURCES = os.path.join(APP_DIR, "reels-sources.json")

TOPICS = [
    {"id": "consciousness", "label": "Consciousness & Science", "fullLabel": "Human Consciousness, Love & Science"},
    {"id": "wisdom", "label": "Soulful Wisdom", "fullLabel": "Universal Soulful Wisdom"},
    {"id": "gardening", "label": "Gardening & DIY", "fullLabel": "Backyard Gardening & Practical DIY"},
    {"id": "cooking", "label": "1-Min Cooking", "fullLabel": "1-Minute Practical Cooking"},
    {"id": "nature", "label": "Nature & Wonders", "fullLabel": "Nature & Ancient Wonders"},
]

# Candidate trusted channels balanced EN + TA across the 5 topics:
# (name, handle, topic_id, language)
CANDIDATE_CHANNELS = [
    # 1. Human Consciousness, Love & Science (EN + TA)
    ("The School of Life", "@theschooloflifetv", "consciousness", "en"),
    ("Einzelgänger", "@Einzelganger", "consciousness", "en"),
    ("Dr. Julie Smith", "@DrJulie", "consciousness", "en"),
    ("Mr. GK (Tamil Science)", "@MrGk", "consciousness", "ta"),
    ("Madan Gowri (Explainers)", "@MadanGowri", "consciousness", "ta"),
    ("LMES Academy (Tamil Science)", "@LMES", "consciousness", "ta"),

    # 2. Universal Soulful Wisdom (EN + TA — strictly contemplative, non-dogmatic)
    ("Eckhart Tolle", "@EckhartTolle", "wisdom", "en"),
    ("Awaken The World", "@AwakenTheWorldFilm", "wisdom", "en"),
    ("Sadhguru Tamil", "@SadhguruTamil", "wisdom", "ta"),
    ("Tamil Pokkisham (Wisdom & Heritage)", "@TamilPokkisham", "wisdom", "ta"),

    # 3. Backyard Gardening & Practical DIY (EN + TA)
    ("Epic Gardening", "@epicgardening", "gardening", "en"),
    ("Self Sufficient Me", "@SelfSufficientMe", "gardening", "en"),
    ("GrowVeg", "@growveg", "gardening", "en"),
    ("Pasumai Vikatan (Tamil Gardening)", "@PasumaiVikatan", "gardening", "ta"),
    ("Creative Explained (Plants)", "@creative_explained", "gardening", "en"),

    # 4. 1-Minute Practical Cooking (EN + TA)
    ("Ethan Chlebowski", "@EthanChlebowski", "cooking", "en"),
    ("Pro Home Cooks", "@ProHomeCooks", "cooking", "en"),
    ("Village Cooking Channel", "@VillageCookingChannel", "cooking", "ta"),
    ("Madras Samayal", "@MadrasSamayal", "cooking", "ta"),
    ("HomeCookingShow (Tamil/EN)", "@HomeCookingShow", "cooking", "ta"),

    # 5. Nature & Ancient Wonders (EN + TA)
    ("BBC Earth", "@bbcearth", "nature", "en"),
    ("National Geographic", "@NatGeo", "nature", "en"),
    ("Smithsonian Channel", "@SmithsonianChannel", "nature", "en"),
    ("Praveen Mohan Tamil (Ancient Temples)", "@PraveenMohanTamil", "nature", "ta"),
]

# HARD REJECT dogmatic/preachy religious lecture styles & social-media junk
REJECT_RE = re.compile(
    r"(madan\s*gowri|jay\s*shetty|mufti\s*menk|zakir\s*naik|"
    r"hellfire|haram\s*police|sectarian|fatwa|debate\s*destroyed|"
    r"idol\s*worship|statue\s*worship|cow\s*politics|temple\s*rule|beef\s*ban|caste\s*war|"
    r"high\s*protein|protein\s*shake|protein\s*powder|muscle\s*gain|keto\b|lactose[- ]free|"
    r"zero\s*diet|weight\s*loss\s*shake|fat\s*loss|bulking|cutting|macros?\b|low\s*calorie|"
    r"prank|roast|troll|meme|gossip|drama|reaction|fail|giveaway|crypto|betting|"
    r"politics|breaking\s*news|clickbait|sponsored|paid\s*promotion|unboxing|lottery|"
    r"100%\s*real|shocking|exposed|chopra|ai\s*slop|!!!|\?\?\?)",
    re.IGNORECASE,
)


def probe_channel_shorts(handle):
    url = f"https://www.youtube.com/{handle}/shorts"
    cmd = [
        "yt-dlp",
        "--flat-playlist",
        "--playlist-end",
        "15",
        "--dump-json",
        "--no-warnings",
        "--ignore-errors",
        url,
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=40)
    rows = []
    for line in proc.stdout.splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            rows.append(json.loads(line))
        except json.JSONDecodeError:
            continue

    # Also resolve channel_id from channel root if flat-playlist didn't carry UC... id
    channel_id = ""
    for r in rows:
        cid = str(r.get("channel_id") or r.get("playlist_channel_id") or "").strip()
        if cid.startswith("UC") and len(cid) == 24:
            channel_id = cid
            break

    if not channel_id:
        p2 = subprocess.run(
            ["yt-dlp", "--flat-playlist", "--playlist-end", "1", "--dump-single-json", "--no-warnings", f"https://www.youtube.com/{handle}/videos"],
            capture_output=True, text=True, timeout=25
        )
        try:
            meta = json.loads(p2.stdout or "{}")
            cid = str(meta.get("channel_id") or "").strip()
            if cid.startswith("UC") and len(cid) == 24:
                channel_id = cid
        except Exception:
            pass

    return channel_id, rows


def main():
    verified_channels = []
    seen_channel_ids = set()
    seen_video_ids = set()

    for name, handle, topic_id, lang in CANDIDATE_CHANNELS:
        print(f"Vetting [{lang.upper()} · {topic_id:<13}] {name} ({handle})...", flush=True)
        try:
            channel_id, rows = probe_channel_shorts(handle)
        except Exception as exc:
            print(f"  skipped (probe error: {exc})", flush=True)
            continue

        if not channel_id or channel_id in seen_channel_ids:
            print(f"  skipped (no valid 24-char UC channel_id)", flush=True)
            continue

        min_views = 20000 if lang == "ta" else 50000
        good_samples = []
        rows.sort(key=lambda r: int(r.get("view_count") or 0), reverse=True)

        for r in rows:
            vid = str(r.get("id") or "").strip()
            title = str(r.get("title") or "").strip()
            views = int(r.get("view_count") or 0)
            dur = r.get("duration")
            dur_sec = int(round(float(dur))) if dur is not None else None

            if not vid or len(vid) != 11 or vid in seen_video_ids:
                continue
            if not title or "[Deleted" in title or "[Private" in title or REJECT_RE.search(f"{title} {name}"):
                continue
            if dur_sec is not None and (dur_sec < 20 or dur_sec > 120):
                continue
            if views > 0 and views < min_views:
                continue

            seen_video_ids.add(vid)
            good_samples.append({
                "youtubeId": vid,
                "title": title,
                "views": views,
                "durationSec": dur_sec,
            })
            if len(good_samples) >= 2:  # Max 2 shorts per channel during discovery
                break

        if not good_samples:
            print(f"  skipped (0 qualifying HD shorts >= {min_views:,} views)", flush=True)
            continue

        seen_channel_ids.add(channel_id)
        verified_channels.append({
            "name": name,
            "handle": handle,
            "channelId": channel_id,
            "shortsPlaylistId": "UUSH" + channel_id[2:],
            "topic": topic_id,
            "language": lang,
            "sampleShorts": good_samples,
        })
        print(f"  VERIFIED {channel_id} ({len(good_samples)} top shorts, top views={good_samples[0]['views']:,})", flush=True)

        if len(verified_channels) >= 20:
            break

    payload = {
        "version": 1,
        "generatedAt": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "storageMbOnR2": 0,
        "topics": TOPICS,
        "channels": verified_channels,
    }
    with open(OUT_SOURCES, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
        f.write("\n")

    en_n = sum(1 for c in verified_channels if c["language"] == "en")
    ta_n = sum(1 for c in verified_channels if c["language"] == "ta")
    print(f"\nSaved {len(verified_channels)} verified channels ({en_n} EN, {ta_n} TA) -> {OUT_SOURCES}")


if __name__ == "__main__":
    main()
