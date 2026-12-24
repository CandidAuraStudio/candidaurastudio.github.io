#!/usr/bin/env python3
"""
Refresh HeartClear's open-feed playlist discovery manifest (metadata only).

Sources (no API keys required, zero audio files stored):
  1. Apple Music Marketing Tools RSS (top songs discovery metadata)
  2. Audius Public API (api.audius.co/v1 trending tracks metadata)

Writes: human-practice-prototype/playlists-feed.json
Only overwrites the output file when track/item entries actually change,
keeping scheduled GitHub Actions commits clean.
"""

from __future__ import annotations

import json
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
OUTPUT_PATH = ROOT / "playlists-feed.json"

USER_AGENT = "HeartClearPlaylistSync/1.0 (+https://candidaurastudio.github.io)"
TIMEOUT_SEC = 15

APPLE_FEEDS = [
    {
        "id": "apple-in-top-songs",
        "label": "India · Top Songs",
        "region": "in",
        "url": "https://rss.applemarketingtools.com/api/v2/in/music/most-played/25/songs.json",
    },
    {
        "id": "apple-us-top-songs",
        "label": "Global/US · Top Songs",
        "region": "us",
        "url": "https://rss.applemarketingtools.com/api/v2/us/music/most-played/25/songs.json",
    },
]

AUDIUS_FEEDS = [
    {
        "id": "audius-trending-ambient",
        "label": "Audius · Ambient & Calm",
        "genre": "Ambient",
        "url": "https://api.audius.co/v1/tracks/trending?genre=Ambient&time=week&limit=20&app_name=HeartClear",
    },
    {
        "id": "audius-trending-world",
        "label": "Audius · World",
        "genre": "World",
        "url": "https://api.audius.co/v1/tracks/trending?genre=World&time=week&limit=20&app_name=HeartClear",
    },
]


def fetch_json(url: str) -> dict[str, Any]:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "application/json",
        },
    )
    with urllib.request.urlopen(req, timeout=TIMEOUT_SEC) as resp:
        raw = resp.read().decode("utf-8")
    data = json.loads(raw)
    if not isinstance(data, dict):
        raise ValueError(f"Expected JSON object from {url}")
    return data


def normalize_apple_feed(cfg: dict[str, str]) -> dict[str, Any]:
    payload = fetch_json(cfg["url"])
    results = payload.get("feed", {}).get("results", [])
    items: list[dict[str, Any]] = []
    for r in results:
        if not isinstance(r, dict):
            continue
        track_id = str(r.get("id") or "").strip()
        title = str(r.get("name") or "").strip()
        artist = str(r.get("artistName") or "").strip()
        if not track_id or not title:
            continue
        genres = [
            str(g.get("name")).strip()
            for g in (r.get("genres") or [])
            if isinstance(g, dict) and g.get("name")
        ]
        items.append(
            {
                "id": f"apple:{track_id}",
                "source": "apple-music-rss",
                "title": title,
                "artist": artist,
                "artworkUrl": str(r.get("artworkUrl100") or ""),
                "externalUrl": str(r.get("url") or ""),
                "releaseDate": str(r.get("releaseDate") or ""),
                "genres": genres,
                "streamable": False,
            }
        )
    return {
        "id": cfg["id"],
        "label": cfg["label"],
        "source": "apple-music-rss",
        "region": cfg["region"],
        "items": items,
    }


def normalize_audius_feed(cfg: dict[str, str]) -> dict[str, Any]:
    payload = fetch_json(cfg["url"])
    rows = payload.get("data", [])
    items: list[dict[str, Any]] = []
    for r in rows:
        if not isinstance(r, dict):
            continue
        track_id = str(r.get("id") or "").strip()
        title = str(r.get("title") or "").strip()
        user = r.get("user") if isinstance(r.get("user"), dict) else {}
        artist = str(user.get("name") or user.get("handle") or "").strip()
        artwork = r.get("artwork") if isinstance(r.get("artwork"), dict) else {}
        artwork_url = str(
            artwork.get("480x480")
            or artwork.get("150x150")
            or artwork.get("1000x1000")
            or ""
        )
        permalink = str(r.get("permalink") or "").strip()
        external_url = (
            f"https://audius.co{permalink}" if permalink.startswith("/") else permalink
        )
        if not track_id or not title:
            continue
        items.append(
            {
                "id": f"audius:{track_id}",
                "source": "audius",
                "audiusTrackId": track_id,
                "title": title,
                "artist": artist,
                "duration": int(r.get("duration") or 0),
                "artworkUrl": artwork_url,
                "externalUrl": external_url,
                "genre": str(r.get("genre") or cfg["genre"]),
                "mood": str(r.get("mood") or ""),
                "streamable": True,
            }
        )
    return {
        "id": cfg["id"],
        "label": cfg["label"],
        "source": "audius",
        "genre": cfg["genre"],
        "items": items,
    }


def content_signature(data: dict[str, Any]) -> str:
    """Stable signature ignoring updatedAt so unchanged feeds do not trigger commits."""
    feeds = data.get("feeds") or []
    return json.dumps(feeds, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def load_existing(path: Path) -> dict[str, Any]:
    if not path.is_file():
        return {}
    try:
        loaded = json.loads(path.read_text(encoding="utf-8"))
        return loaded if isinstance(loaded, dict) else {}
    except (OSError, json.JSONDecodeError):
        return {}


def main() -> int:
    existing = load_existing(OUTPUT_PATH)
    existing_feeds_by_id = {
        f["id"]: f
        for f in (existing.get("feeds") or [])
        if isinstance(f, dict) and f.get("id")
    }

    new_feeds: list[dict[str, Any]] = []
    errors: list[str] = []
    fetched_ok = 0

    for cfg in APPLE_FEEDS:
        try:
            new_feeds.append(normalize_apple_feed(cfg))
            fetched_ok += 1
        except (urllib.error.URLError, TimeoutError, ValueError, json.JSONDecodeError) as exc:
            errors.append(f"{cfg['id']}: {exc}")
            if cfg["id"] in existing_feeds_by_id:
                new_feeds.append(existing_feeds_by_id[cfg["id"]])

    for cfg in AUDIUS_FEEDS:
        try:
            new_feeds.append(normalize_audius_feed(cfg))
            fetched_ok += 1
        except (urllib.error.URLError, TimeoutError, ValueError, json.JSONDecodeError) as exc:
            errors.append(f"{cfg['id']}: {exc}")
            if cfg["id"] in existing_feeds_by_id:
                new_feeds.append(existing_feeds_by_id[cfg["id"]])

    for err in errors:
        print(f"WARN: {err}", file=sys.stderr)

    if fetched_ok == 0:
        print("ERROR: all upstream feeds failed; keeping existing playlists-feed.json", file=sys.stderr)
        return 1

    old_ids = {
        item.get("id")
        for f in (existing.get("feeds") or [])
        if isinstance(f, dict)
        for item in (f.get("items") or [])
        if isinstance(item, dict) and item.get("id")
    }
    new_ids = {
        item.get("id")
        for f in new_feeds
        for item in (f.get("items") or [])
        if isinstance(item, dict) and item.get("id")
    }
    added = len(new_ids - old_ids)
    removed = len(old_ids - new_ids)

    candidate = {
        "version": 1,
        "updatedAt": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        "storagePolicy": "metadata-only-zero-audio-files",
        "stats": {
            "feedCount": len(new_feeds),
            "itemCount": len(new_ids),
            "added": added,
            "removed": removed,
        },
        "feeds": new_feeds,
    }

    if existing and content_signature(existing) == content_signature(candidate):
        print(f"No playlist changes detected ({len(new_ids)} unique items across {len(new_feeds)} feeds).")
        return 0

    OUTPUT_PATH.write_text(
        json.dumps(candidate, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(
        f"Updated {OUTPUT_PATH.name}: {len(new_ids)} unique items "
        f"(+{added} added, -{removed} removed across {len(new_feeds)} feeds)."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
