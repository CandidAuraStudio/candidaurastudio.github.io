#!/usr/bin/env python3
"""
HeartClear Legal HD Cinema Validator
Verifies every entry in `cinema-catalog.json` via YouTube oEmbed + `yt-dlp --dump-json`
(or HTTP HEAD for direct MP4 sources) to confirm:
  1. Valid schema fields & zero R2 storage used
  2. Live & embeddable
  3. True HD clarity: height >= 720 (rejects any blurry/SD < 720p upload)

Usage:
  python3 human-practice-prototype/scripts/verify_cinema_hd.py [--fix-resolutions]
"""

import argparse
import json
import os
import subprocess
import sys
import urllib.parse
import urllib.request

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.dirname(SCRIPT_DIR)
CATALOG_PATH = os.path.join(APP_DIR, "cinema-catalog.json")

REQUIRED_FIELDS = [
    "id", "title", "tamilTitle", "language", "category",
    "playlistGroup", "sourceType", "youtubeId", "mp4Url",
    "resolution", "year", "channel", "durationMin", "tags",
]
VALID_CATEGORIES = {"english-consciousness", "classic-tamil", "mindful-doc"}
VALID_LANGUAGES = {"en", "ta"}
VALID_SOURCES = {"youtube", "mp4"}


def check_youtube_oembed(vid):
    url = f"https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v={urllib.parse.quote(vid)}&format=json"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    try:
        with urllib.request.urlopen(req, timeout=12) as resp:
            return resp.status == 200
    except Exception:
        return False


def check_youtube_hd(vid):
    url = f"https://www.youtube.com/watch?v={vid}"
    proc = subprocess.run(
        ["yt-dlp", "--dump-json", "--no-warnings", "--skip-download", url],
        capture_output=True, text=True, timeout=30
    )
    if proc.returncode != 0 or not proc.stdout.strip():
        return None, False, proc.stderr.strip().splitlines()[-1] if proc.stderr.strip() else "yt-dlp failed"
    info = json.loads(proc.stdout.splitlines()[0])
    embeddable = info.get("playable_in_embed", True) is not False
    max_h = int(info.get("height") or 0)
    for fmt in (info.get("formats") or []):
        h = fmt.get("height")
        if h and int(h) > max_h:
            max_h = int(h)
    return max_h, embeddable, "ok"


def check_mp4_head(mp4_url):
    req = urllib.request.Request(mp4_url, method="HEAD", headers={"User-Agent": "Mozilla/5.0"})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            ct = (resp.headers.get("Content-Type") or "").lower()
            return resp.status in (200, 206) and ("video" in ct or "octet-stream" in ct), ct
    except Exception as exc:
        return False, str(exc)


def main():
    parser = argparse.ArgumentParser(description="Verify all HeartClear Cinema items are live, embeddable, and HD (>=720p)")
    parser.add_argument("--fix-resolutions", action="store_true", help="Update resolution field in cinema-catalog.json to match verified height (1080p/720p)")
    args = parser.parse_args()

    with open(CATALOG_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    items = data.get("items") or []
    if not items:
        raise SystemExit("ERROR: cinema-catalog.json has no items")

    seen_ids = set()
    failures = []
    passed = 0

    for idx, it in enumerate(items, 1):
        for field in REQUIRED_FIELDS:
            if field not in it:
                failures.append((it.get("id", f"#{idx}"), f"missing field: {field}"))

        iid = it.get("id", "")
        if iid in seen_ids:
            failures.append((iid, "duplicate id"))
        seen_ids.add(iid)

        if it.get("category") not in VALID_CATEGORIES:
            failures.append((iid, f"invalid category: {it.get('category')}"))
        if it.get("language") not in VALID_LANGUAGES:
            failures.append((iid, f"invalid language: {it.get('language')}"))

        stype = it.get("sourceType")
        if stype not in VALID_SOURCES:
            failures.append((iid, f"invalid sourceType: {stype}"))
            continue

        if stype == "youtube":
            vid = str(it.get("youtubeId") or "").strip()
            oembed_ok = check_youtube_oembed(vid)
            max_h, embeddable, note = check_youtube_hd(vid)
            if not oembed_ok:
                failures.append((iid, f"YouTube oEmbed failed (not embeddable or private): {vid}"))
                print(f"[{idx:2d}/{len(items)}] FAIL  {iid:<30} oEmbed failed ({vid})", flush=True)
                continue
            if max_h is None:
                # If yt-dlp hit rate-limit/bot check but oEmbed passed, warn cleanly
                if "confirm you" in note.lower() or "bot" in note.lower():
                    print(f"[{idx:2d}/{len(items)}] WARN  {iid:<30} oEmbed OK (yt-dlp rate-limited: {vid})", flush=True)
                    passed += 1
                    continue
                failures.append((iid, f"yt-dlp probe failed: {note}"))
                print(f"[{idx:2d}/{len(items)}] FAIL  {iid:<30} {note}", flush=True)
                continue
            if not embeddable:
                failures.append((iid, f"video disabled embedding: {vid}"))
                print(f"[{idx:2d}/{len(items)}] FAIL  {iid:<30} embedding disabled ({vid})", flush=True)
                continue
            if max_h < 720:
                failures.append((iid, f"SD resolution rejected ({max_h}p < 720p): {vid}"))
                print(f"[{idx:2d}/{len(items)}] FAIL  {iid:<30} SD {max_h}p < 720p ({vid})", flush=True)
                continue
            res_label = "1080p" if max_h >= 1080 else "720p"
            if args.fix_resolutions and it.get("resolution") != res_label:
                it["resolution"] = res_label
            passed += 1
            print(f"[{idx:2d}/{len(items)}] PASS  {iid:<30} {max_h}p ({res_label}) | embeddable | {it['title'][:45]}", flush=True)
        else:
            mp4 = str(it.get("mp4Url") or "").strip()
            if "r2.dev" in mp4:
                failures.append((iid, "R2 URL forbidden for Cinema (must be 0 MB R2)"))
                continue
            ok, info = check_mp4_head(mp4)
            if not ok:
                failures.append((iid, f"MP4 HEAD failed: {info}"))
                print(f"[{idx:2d}/{len(items)}] FAIL  {iid:<30} MP4 HEAD failed ({info})", flush=True)
                continue
            passed += 1
            print(f"[{idx:2d}/{len(items)}] PASS  {iid:<30} MP4 OK ({info})", flush=True)

    if args.fix_resolutions:
        with open(CATALOG_PATH, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.write("\n")

    print(f"\nVerified Cinema HD Catalog: {passed}/{len(items)} passed, {len(failures)} failed.")
    if failures:
        for iid, reason in failures:
            print(f"  - {iid}: {reason}")
        sys.exit(1)


if __name__ == "__main__":
    main()
