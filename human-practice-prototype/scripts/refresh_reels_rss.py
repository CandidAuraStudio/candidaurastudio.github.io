#!/usr/bin/env python3
"""
HeartClear — Zero-Storage Daily Auto-Refreshing Reels Hub (Python Stdlib Only)
Reads `human-practice-prototype/reels-sources.json`, fetches each channel's
YouTube Shorts RSS feed (`playlist_id=UUSH<channelId_without_UC>`) with safe
fallback to `channel_id=<channelId>`, applies strict anti-dogma and anti-junk
filtering, deduplicates by `youtubeId`, preserves existing working items on
transient feed errors, balances EN + TA up to ~150 items, and writes
`human-practice-prototype/reels-catalog.json` (0 MB on R2).
"""

import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.dirname(SCRIPT_DIR)
SOURCES_PATH = os.path.join(APP_DIR, "reels-sources.json")
CATALOG_PATH = os.path.join(APP_DIR, "reels-catalog.json")

MAX_ITEMS = 200
PER_CHANNEL_LIMIT = 5

REJECT_RE = re.compile(
    r"(madan\s*gowri|jay\s*shetty|mufti\s*menk|zakir\s*naik|"
    r"hellfire|haram\s*police|sectarian|fatwa|debate\s*destroyed|"
    r"idol\s*worship|statue\s*worship|cow\s*politics|temple\s*rule|beef\s*ban|caste\s*war|"
    r"high\s*protein|protein\s*shake|protein\s*powder|muscle\s*gain|keto\b|lactose[- ]free|"
    r"zero\s*diet|weight\s*loss\s*shake|fat\s*loss|bulking|cutting|macros?\b|low\s*calorie|"
    r"prank|roast|troll|meme|gossip|drama|reaction|fail|giveaway|crypto|betting|"
    r"politics|breaking\s*news|clickbait|sponsored|paid\s*promotion|unboxing|lottery|"
    r"horror|slasher|nightmare|trailer|100%\s*real|shocking|exposed|chopra|ai\s*slop|!!!|\?\?\?)",
    re.IGNORECASE,
)

ATOM_NS = {
    "atom": "http://www.w3.org/2005/Atom",
    "yt": "http://www.youtube.com/xml/schemas/2015",
    "media": "http://search.yahoo.com/mrss/",
}


def fetch_rss_entries(feed_url):
    req = urllib.request.Request(feed_url, headers={"User-Agent": "Mozilla/5.0 (HeartClearRSS/1.0)"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        xml_bytes = resp.read()
    root = ET.fromstring(xml_bytes)
    out = []
    for entry in root.findall("atom:entry", ATOM_NS):
        vid_el = entry.find("yt:videoId", ATOM_NS)
        title_el = entry.find("atom:title", ATOM_NS)
        pub_el = entry.find("atom:published", ATOM_NS)
        vid = (vid_el.text or "").strip() if vid_el is not None else ""
        title = (title_el.text or "").strip() if title_el is not None else ""
        published = (pub_el.text or "").strip() if pub_el is not None else ""
        if vid and len(vid) == 11 and title:
            out.append({"youtubeId": vid, "title": title, "published": published})
    return out


def fetch_channel_items(ch):
    cid = str(ch.get("channelId") or "").strip()
    pl_id = str(ch.get("shortsPlaylistId") or "").strip()
    if not pl_id and cid.startswith("UC") and len(cid) == 24:
        pl_id = "UUSH" + cid[2:]

    urls = []
    if pl_id:
        urls.append(f"https://www.youtube.com/feeds/videos.xml?playlist_id={urllib.parse.quote(pl_id)}")
    if cid:
        urls.append(f"https://www.youtube.com/feeds/videos.xml?channel_id={urllib.parse.quote(cid)}")

    for u in urls:
        try:
            rows = fetch_rss_entries(u)
            if rows:
                return rows, u
        except Exception:
            continue
    return [], ""


def main():
    with open(SOURCES_PATH, "r", encoding="utf-8") as f:
        sources = json.load(f)

    topics = sources.get("topics") or []
    channels = sources.get("channels") or []

    existing_items = []
    if os.path.isfile(CATALOG_PATH):
        try:
            existing_items = json.load(open(CATALOG_PATH, "r", encoding="utf-8")).get("items") or []
        except Exception:
            existing_items = []

    by_id = {}
    # Fresh per-channel cap so no channel ever exceeds PER_CHANNEL_LIMIT (3) and blocked creators are purged
    allowed_cids = {str(c.get("channelId") or "").strip() for c in channels}
    for it in existing_items:
        vid = str(it.get("youtubeId") or "").strip()
        cid = str(it.get("channelId") or "").strip()
        if vid and len(vid) == 11 and cid in allowed_cids and not REJECT_RE.search(f"{it.get('title','')} {it.get('channel','')}"):
            by_id[vid] = it

    fetched_count = 0
    for ch in channels:
        name = ch.get("name", "")
        topic = ch.get("topic", "consciousness")
        lang = ch.get("language", "en")
        cid = ch.get("channelId", "")

        rows, used_url = fetch_channel_items(ch)
        added_here = 0

        # Prepend explicitly curated sampleShorts if provided, then merge RSS entries
        if ch.get("sampleShorts"):
            curated_rows = [
                {"youtubeId": s["youtubeId"], "title": s["title"], "published": sources.get("generatedAt", "")}
                for s in ch["sampleShorts"]
                if s.get("youtubeId")
            ]
            seen_cur = {s["youtubeId"] for s in curated_rows}
            rows = curated_rows + [r for r in rows if r.get("youtubeId") not in seen_cur]

        for r in rows:
            vid = r["youtubeId"]
            title = r["title"]
            if REJECT_RE.search(f"{title} {name}"):
                continue
            by_id[vid] = {
                "id": f"yt-reel-{vid}",
                "youtubeId": vid,
                "title": title,
                "channel": name,
                "channelId": cid,
                "topic": topic,
                "language": lang,
                "published": r.get("published", ""),
                "thumbnail": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg",
            }
            added_here += 1
            fetched_count += 1
            if added_here >= PER_CHANNEL_LIMIT:
                break

        print(f"  [{lang.upper()} · {topic:<13}] {name:<36} -> {added_here:2d} reels", flush=True)

    # Sort newest-first, enforce strict max 3 per channel across final catalog, and balance EN + TA
    all_sorted = sorted(by_id.values(), key=lambda x: x.get("published", ""), reverse=True)
    capped = []
    ch_counts = {}
    for x in all_sorted:
        ck = x.get("channelId") or x.get("channel") or ""
        if ch_counts.get(ck, 0) >= PER_CHANNEL_LIMIT:
            continue
        ch_counts[ck] = ch_counts.get(ck, 0) + 1
        capped.append(x)

    en_items = [x for x in capped if x.get("language") == "en"]
    ta_items = [x for x in capped if x.get("language") == "ta"]

    # Interleave EN & TA evenly so both languages are richly represented within MAX_ITEMS
    balanced = []
    ei = ti = 0
    while len(balanced) < MAX_ITEMS and (ei < len(en_items) or ti < len(ta_items)):
        if ei < len(en_items):
            balanced.append(en_items[ei]); ei += 1
        if len(balanced) < MAX_ITEMS and ti < len(ta_items):
            balanced.append(ta_items[ti]); ti += 1

    payload = {
        "version": 1,
        "updatedAt": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "storageMbOnR2": 0,
        "totalItems": len(balanced),
        "topics": topics,
        "items": balanced,
    }
    with open(CATALOG_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
        f.write("\n")

    print(f"\nUpdated {CATALOG_PATH}: {len(balanced)} total reels ({sum(1 for x in balanced if x['language']=='en')} EN, {sum(1 for x in balanced if x['language']=='ta')} TA)")


if __name__ == "__main__":
    main()
