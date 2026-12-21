#!/usr/bin/env python3
"""
HeartClear — Multi-Source EN/TA News Hub Refresher (Python Stdlib Only, 0 MB R2)
Reads `human-practice-prototype/news-sources.json` and refreshes:
  1. `sl-ta` (Sri Lanka தமிழ்): News 1st Tamil (Shakthi TV) bulletins + Tamil RSS headlines
  2. `sl-en` (Sri Lanka English): News 1st / Ada Derana English bulletins + Sri Lanka English RSS headlines
  3. `world-en` (World English): Official 24/7 YouTube Live channels (DW, France 24, Al Jazeera, Euronews) + World RSS headlines
Writes `human-practice-prototype/news-latest.json` safely (preserving prior working items if a feed transiently fails).
"""

import html
import json
import os
import re
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.dirname(SCRIPT_DIR)
SOURCES_PATH = os.path.join(APP_DIR, "news-sources.json")
OUT_PATH = os.path.join(APP_DIR, "news-latest.json")

ATOM_NS = {
    "atom": "http://www.w3.org/2005/Atom",
    "yt": "http://www.youtube.com/xml/schemas/2015",
}


def strip_html(text):
    s = html.unescape(str(text or ""))
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def to_iso(raw_date):
    if not raw_date:
        return ""
    s = str(raw_date).strip()
    try:
        dt = parsedate_to_datetime(s)
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")
    except Exception:
        return s


def fetch_xml(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (HeartClearNews/2.0)"})
    with urllib.request.urlopen(req, timeout=15) as resp:
        return ET.fromstring(resp.read())


def fetch_yt_bulletins(ch_cfg):
    cid = ch_cfg["channelId"]
    name = ch_cfg["name"]
    mode = ch_cfg.get("mode", "bulletin")

    if mode == "live":
        return [{
            "id": f"live-{cid}",
            "mode": "live",
            "channelId": cid,
            "channelName": name,
            "title": f"{name} — Live Broadcast",
            "label": "24/7 Live",
            "embedUrl": f"https://www.youtube-nocookie.com/embed/live_stream?channel={urllib.parse.quote(cid)}&autoplay=1&rel=0&playsinline=1",
            "watchUrl": f"https://www.youtube.com/channel/{cid}/live",
            "thumbnail": "",
            "publishedAt": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        }]

    url = f"https://www.youtube.com/feeds/videos.xml?channel_id={urllib.parse.quote(cid)}"
    try:
        root = fetch_xml(url)
    except Exception as exc:
        print(f"  warning: YT RSS failed for {name}: {exc}")
        return []

    bulletins = []
    for entry in root.findall("atom:entry", ATOM_NS):
        vid_el = entry.find("yt:videoId", ATOM_NS)
        title_el = entry.find("atom:title", ATOM_NS)
        pub_el = entry.find("atom:published", ATOM_NS)
        vid = (vid_el.text or "").strip() if vid_el is not None else ""
        title = (title_el.text or "").strip() if title_el is not None else ""
        pub = (pub_el.text or "").strip() if pub_el is not None else ""
        if not vid or not title:
            continue
        is_main = bool(re.search(r"(prime\s*time|night|8\s*pm|7\s*pm|lunch|morning|main\s*news|பிரதான|செய்திகள்|news\s*bulletin)", title, re.I))
        bulletins.append({
            "id": f"news-{vid}",
            "mode": "video",
            "videoId": vid,
            "channelId": cid,
            "channelName": name,
            "title": title,
            "label": "Prime Bulletin" if is_main else "Latest Update",
            "isMain": is_main,
            "embedUrl": f"https://www.youtube-nocookie.com/embed/{vid}?autoplay=1&rel=0&playsinline=1",
            "watchUrl": f"https://www.youtube.com/watch?v={vid}",
            "thumbnail": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg",
            "publishedAt": pub,
        })

    # Prefer full bulletins first, then latest updates (up to 4 per channel)
    bulletins.sort(key=lambda b: (not b.get("isMain"), b.get("publishedAt", "")), reverse=False)
    mains = [b for b in bulletins if b.get("isMain")][:3]
    rest = [b for b in bulletins if not b.get("isMain")][:2]
    return (mains + rest)[:4]


def fetch_rss_headlines(feed_cfg):
    source = feed_cfg["source"]
    url = feed_cfg["url"]
    try:
        root = fetch_xml(url)
    except Exception as exc:
        print(f"  warning: RSS failed for {source}: {exc}")
        return []

    headlines = []
    for item in root.findall(".//item")[:8]:
        title = strip_html(item.findtext("title"))
        link = strip_html(item.findtext("link"))
        desc = strip_html(item.findtext("description"))
        pub = to_iso(item.findtext("pubDate"))
        if not title or not link:
            continue
        if len(desc) > 150:
            desc = desc[:147].rstrip() + "…"
        if desc.lower() == title.lower():
            desc = ""
        headlines.append({
            "title": title,
            "source": source,
            "summary": desc,
            "url": link,
            "publishedAt": pub,
        })
    return headlines


def main():
    with open(SOURCES_PATH, "r", encoding="utf-8") as f:
        cfg = json.load(f)

    prior = {}
    if os.path.isfile(OUT_PATH):
        try:
            prior = json.load(open(OUT_PATH, "r", encoding="utf-8"))
        except Exception:
            prior = {}
    prior_tabs = {t["id"]: t for t in (prior.get("tabs") or []) if isinstance(t, dict) and t.get("id")}

    out_tabs = []
    for tab in cfg.get("tabs", []):
        tid = tab["id"]
        label = tab["label"]
        print(f"Refreshing [{tid}] {label}...", flush=True)

        videos = []
        for ch in tab.get("videoChannels", []):
            videos.extend(fetch_yt_bulletins(ch))
        if not videos and tid in prior_tabs:
            videos = prior_tabs[tid].get("videos") or []

        headlines = []
        seen_titles = set()
        for rf in tab.get("rssFeeds", []):
            for h in fetch_rss_headlines(rf):
                key = h["title"].lower()[:60]
                if key in seen_titles:
                    continue
                seen_titles.add(key)
                headlines.append(h)
        headlines = headlines[:6]
        if not headlines and tid in prior_tabs:
            headlines = prior_tabs[tid].get("headlines") or []

        out_tabs.append({
            "id": tid,
            "label": label,
            "videos": videos,
            "headlines": headlines,
        })
        print(f"  -> {len(videos)} watch/live sources, {len(headlines)} read headlines", flush=True)

    # Keep backwards-compatible top-level `items` pointing to Sri Lanka Tamil videos
    sl_ta_videos = next((t["videos"] for t in out_tabs if t["id"] == "sl-ta"), [])
    payload = {
        "schema": 2,
        "updatedAt": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "tabs": out_tabs,
        "items": sl_ta_videos,
    }
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, indent=2)
        f.write("\n")

    print(f"\nSaved multi-source news -> {OUT_PATH}")


if __name__ == "__main__":
    main()
