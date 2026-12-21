#!/usr/bin/env python3
"""
HeartClear — Auto-Updating Daily Sri Lanka Tamil News (Shakthi TV / News 1st Tamil)
Fetches the official Newsfirst Tamil - Sri Lanka (Shakthi TV) YouTube RSS feed
(zero API key, zero R2 storage), extracts the latest Night News / Prime Time 8 PM
bulletin (plus latest main bulletin), automatically replacing yesterday's entry,
and writes `human-practice-prototype/news-latest.json`.
"""

import json
import os
import re
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.dirname(SCRIPT_DIR)
OUT_JSON = os.path.join(APP_DIR, "news-latest.json")

# Official Shakthi TV / Newsfirst Tamil - Sri Lanka channel
CHANNEL_ID = "UCJpM66ypgqDMT-buL1ALuLA"
CHANNEL_NAME = "Shakthi TV · News 1st Tamil"
RSS_URL = f"https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL_ID}"

NS = {
    "atom": "http://www.w3.org/2005/Atom",
    "yt": "http://www.youtube.com/xml/schemas/2015",
    "media": "http://search.yahoo.com/mrss/",
}

NIGHT_NEWS_RE = re.compile(
    r"(prime\s*time|8\s*pm|night\s*news|இரவு\s*8\s*மணி|பிரதான\s*செய்திகள்)",
    re.IGNORECASE,
)
BULLETIN_RE = re.compile(
    r"(prime\s*time|news\s*1st|tamil\s*news|12\s*pm|6\s*pm|8\s*pm|10\s*pm|செய்திகள்)",
    re.IGNORECASE,
)


def fetch_rss_entries():
    req = urllib.request.Request(RSS_URL, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        xml_bytes = resp.read()

    root = ET.fromstring(xml_bytes)
    entries = []
    for entry in root.findall("atom:entry", NS):
        vid_el = entry.find("yt:videoId", NS)
        title_el = entry.find("atom:title", NS)
        pub_el = entry.find("atom:published", NS)
        if vid_el is None or not vid_el.text:
            continue
        vid = vid_el.text.strip()
        title = (title_el.text or "").strip() if title_el is not None else "Shakthi TV Tamil News"
        published = (pub_el.text or "").strip() if pub_el is not None else ""
        is_night = bool(NIGHT_NEWS_RE.search(title))
        is_bulletin = bool(BULLETIN_RE.search(title))
        entries.append(
            {
                "id": f"news-{vid}",
                "videoId": vid,
                "title": title,
                "publishedAt": published,
                "isNightNews": is_night,
                "isBulletin": is_bulletin,
                "label": "Night News · 8 PM" if is_night else "Latest Tamil News",
                "embedUrl": f"https://www.youtube-nocookie.com/embed/{vid}?autoplay=1&rel=0&modestbranding=1",
                "watchUrl": f"https://www.youtube.com/watch?v={vid}",
                "thumbnail": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg",
            }
        )
    return entries


def pick_latest_bulletins(entries):
    # Prioritize today's/latest Night News (8 PM Prime Time) first, then 1-2 latest bulletins (max 3 total)
    chosen = []
    seen = set()

    for e in entries:
        if e["isNightNews"] and e["videoId"] not in seen:
            chosen.append(e)
            seen.add(e["videoId"])
            break

    for e in entries:
        if len(chosen) >= 3:
            break
        if e["isBulletin"] and e["videoId"] not in seen:
            chosen.append(e)
            seen.add(e["videoId"])

    if not chosen and entries:
        chosen = entries[:2]

    return chosen


def main():
    entries = fetch_rss_entries()
    bulletins = pick_latest_bulletins(entries)
    if not bulletins:
        raise SystemExit("No Shakthi TV / News 1st Tamil entries found in RSS feed.")

    payload = {
        "schema": 1,
        "updatedAt": datetime.now(timezone.utc).isoformat(),
        "channelId": CHANNEL_ID,
        "channelName": CHANNEL_NAME,
        "channelUrl": f"https://www.youtube.com/channel/{CHANNEL_ID}",
        "items": bulletins,
    }
    with open(OUT_JSON, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)
        f.write("\n")

    print(f"Updated {OUT_JSON} with {len(bulletins)} latest Shakthi TV Tamil News bulletins:")
    for b in bulletins:
        print(f"  - [{b['label']}] {b['title']} ({b['publishedAt']})")


if __name__ == "__main__":
    main()
