#!/usr/bin/env python3
"""
HeartClear Breathwork — Breathe With Sandy -> Cloudflare R2 Importer
Fetches top/most-viewed full guided breathwork sessions (duration >= 300s)
from https://www.youtube.com/@BreatheWithSandy/videos, deduplicates against
existing HeartClear Breathwork tracks, music/tracks.json, and a persistent
--download-archive, extracts ONLY the original .m4a audio + .jpg cover
thumbnail (zero added nature/bird/background audio), uploads to Cloudflare R2
(`heartclear-reels/breathwork/` & `heartclear-reels/breathwork-covers/`),
and registers them in `human-practice-prototype/hc-content-catalog.json`
under `meditations` (NOT the Music tab).

Usage:
  # Preview first (no download, no upload):
  python3 human-practice-prototype/scripts/import_breathwork_r2.py --dry-run --limit 30

  # Execute upload after confirmation:
  python3 human-practice-prototype/scripts/import_breathwork_r2.py --limit 30
"""

import argparse
import json
import os
import re
import shutil
import subprocess
import uuid
from datetime import datetime, timezone

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.dirname(SCRIPT_DIR)
REPO_DIR = os.path.dirname(APP_DIR)

CHANNEL_URL = "https://www.youtube.com/@BreatheWithSandy/videos"
CATALOG_JSON = os.path.join(APP_DIR, "hc-content-catalog.json")
MUSIC_TRACKS_JSON = os.path.join(REPO_DIR, "music", "tracks.json")

WORKSPACE_DIR = os.path.expanduser("~/HeartClear-Workspace/breathwork-import")
ARCHIVE_PATH = os.path.join(WORKSPACE_DIR, "archive.txt")
TMP_ROOT = os.path.join(WORKSPACE_DIR, "tmp")
PREVIEW_JSON = os.path.join(WORKSPACE_DIR, "pending-preview.json")

R2_BUCKET = "heartclear-reels"
R2_PUBLIC_BASE = "https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev"
CACHE_CONTROL_IMMUTABLE = "public, max-age=31536000, immutable"

MIN_DURATION_SEC = 300  # 5 minutes minimum (skips Shorts & trailers)

SKIP_TITLE_RE = re.compile(
    r"\b(trailer|teaser|announcement|q&a|q\s*&\s*a|vlog|behind the scenes|podcast|interview|update|merch|course promo|how to use)\b",
    re.IGNORECASE,
)


def fmt_duration(seconds):
    sec = max(0, int(round(float(seconds or 0))))
    m, s = divmod(sec, 60)
    return f"{m}:{s:02d}"


def fmt_views(v):
    v = int(v or 0)
    if v >= 1_000_000:
        return f"{v / 1_000_000:.2f}M"
    if v >= 1_000:
        return f"{v / 1_000:.0f}K"
    return str(v)


def norm_title(title):
    t = str(title or "").lower()
    t = re.sub(r"\b(breathe with sandy|guided breathwork|breathwork|breathing exercise|session|guided)\b", "", t)
    t = re.sub(r"[^a-z0-9]+", " ", t)
    return re.sub(r"\s+", " ", t).strip()


def clean_display_title(raw_title):
    t = str(raw_title or "").strip()
    t = re.sub(r"\s*\|\s*Breathe With Sandy.*$", "", t, flags=re.IGNORECASE)
    t = re.sub(r"\s*-\s*Breathe With Sandy.*$", "", t, flags=re.IGNORECASE)
    return re.sub(r"\s{2,}", " ", t).strip() or str(raw_title or "Guided Breathwork").strip()


def auto_tag_session(title, duration_sec):
    t = str(title or "").lower()
    if re.search(r"\b(sleep|night|evening|bedtime|wind down|nsdr|yoga nidra|insomnia|deep rest)\b", t):
        return "Sleep"
    if re.search(r"\b(morning|wake up|energiz|energy|activate|breath of fire|coffee|dopamine|start your day|clarity|focus)\b", t):
        return "Morning"
    if re.search(r"\b(nervous system|vagus|anxiety|stress|panic|trauma|somatic|parasympathetic|regulate|calm|release|heal|reset|coherent|box breath|overthinking|peace|grounding)\b", t):
        return "Nervous System"
    if re.search(r"\b(dmt|psychedelic|pineal|holotropic|deep|journey|breakthrough|third eye|awakening|shamanic|transcend|bliss|euphoria|altered|ecstatic)\b", t) or (duration_sec >= 1500):
        return "Deep Journey"
    return "Rhythmic"


def estimate_mb(duration_sec):
    # AAC .m4a @ ~128kbps ≈ 16 KB/s + ~0.06 MB jpg cover
    return round((float(duration_sec or 0) * 16_000) / (1024 * 1024) + 0.06, 2)


def load_existing_dedupe_sets():
    archived_ids = set()
    if os.path.isfile(ARCHIVE_PATH):
        with open(ARCHIVE_PATH, "r", encoding="utf-8") as f:
            for line in f:
                parts = line.strip().split()
                if len(parts) >= 2:
                    archived_ids.add(parts[1])

    existing_urls = set()
    existing_norm_titles = set()

    if os.path.isfile(CATALOG_JSON):
        cat = json.load(open(CATALOG_JSON, "r", encoding="utf-8"))
        for m in cat.get("meditations", []):
            if m.get("sourceUrl"):
                existing_urls.add(str(m["sourceUrl"]).strip())
            nt = norm_title(m.get("title", ""))
            if len(nt) >= 4:
                existing_norm_titles.add(nt)

    if os.path.isfile(MUSIC_TRACKS_JSON):
        vp = json.load(open(MUSIC_TRACKS_JSON, "r", encoding="utf-8"))
        for t in vp.get("tracks", []):
            if t.get("sourceUrl"):
                existing_urls.add(str(t["sourceUrl"]).strip())
            artist = str(t.get("artist", "")).lower()
            title = str(t.get("title", ""))
            if "sandy" in artist or "sandy" in title.lower():
                nt = norm_title(title)
                if len(nt) >= 4:
                    existing_norm_titles.add(nt)

    return archived_ids, existing_urls, existing_norm_titles


def is_duplicate_title(cand_title, existing_norm_titles):
    nt = norm_title(cand_title)
    if not nt:
        return False
    if nt in existing_norm_titles:
        return True
    # Catch exact short Sandy track titles like "Sufi Breath", "Alchemy", "Ananda", "Evoke"
    for ex in existing_norm_titles:
        if len(ex) >= 5 and (ex == nt or re.search(rf"\b{re.escape(ex)}\b", nt)):
            return True
    return False


def fetch_channel_candidates(channel_url, scan_limit):
    cmd = [
        "yt-dlp",
        "--flat-playlist",
        "--playlist-end",
        str(scan_limit),
        "--dump-json",
        "--no-warnings",
        "--ignore-errors",
        channel_url,
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
    rows = []
    for line in proc.stdout.splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            rows.append(json.loads(line))
        except json.JSONDecodeError:
            continue
    return rows


def select_sessions(channel_url, limit, scan_limit):
    archived_ids, existing_urls, existing_norm_titles = load_existing_dedupe_sets()
    rows = fetch_channel_candidates(channel_url, scan_limit)
    rows.sort(key=lambda r: int(r.get("view_count") or 0), reverse=True)

    selected = []
    skipped_dupes = []
    seen_vids = set()

    for r in rows:
        vid = str(r.get("id") or "").strip()
        if not vid or len(vid) != 11 or vid in seen_vids:
            continue
        seen_vids.add(vid)

        dur = r.get("duration")
        try:
            dur_sec = int(round(float(dur or 0)))
        except (TypeError, ValueError):
            dur_sec = 0

        if dur_sec < MIN_DURATION_SEC:
            continue

        raw_title = str(r.get("title") or "").strip()
        if not raw_title or "[Deleted" in raw_title or "[Private" in raw_title or SKIP_TITLE_RE.search(raw_title):
            continue

        url = f"https://www.youtube.com/watch?v={vid}"
        if vid in archived_ids or url in existing_urls or is_duplicate_title(raw_title, existing_norm_titles):
            skipped_dupes.append(raw_title)
            continue

        clean_t = clean_display_title(raw_title)
        views = int(r.get("view_count") or 0)
        tag = auto_tag_session(clean_t, dur_sec)
        est_mb = estimate_mb(dur_sec)

        selected.append({
            "id": vid,
            "title": clean_t,
            "rawTitle": raw_title,
            "url": url,
            "duration": dur_sec,
            "durationLabel": fmt_duration(dur_sec),
            "views": views,
            "viewsLabel": fmt_views(views),
            "tag": tag,
            "estMb": est_mb,
        })
        if len(selected) >= limit:
            break

    return selected, skipped_dupes


def wrangler_put(r2_key, local_path, content_type):
    env = dict(os.environ)
    env["WRANGLER_HIDE_BANNER"] = "true"
    cmd = [
        "npx",
        "--yes",
        "wrangler",
        "r2",
        "object",
        "put",
        f"{R2_BUCKET}/{r2_key}",
        "--file",
        local_path,
        "--content-type",
        content_type,
        "--cache-control",
        CACHE_CONTROL_IMMUTABLE,
        "--remote",
    ]
    subprocess.run(cmd, check=True, env=env, cwd="/tmp")


def download_single_audio(url, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    os.makedirs(os.path.dirname(ARCHIVE_PATH), exist_ok=True)
    tmpl = os.path.join(out_dir, "%(id)s.%(ext)s")
    cmd = [
        "yt-dlp",
        "--download-archive",
        ARCHIVE_PATH,
        "-f",
        "bestaudio[ext=m4a]/bestaudio",
        "--write-thumbnail",
        "--convert-thumbnails",
        "jpg",
        "--no-playlist",
        "--no-warnings",
        "-o",
        tmpl,
        url,
    ]
    subprocess.run(cmd, check=True)


def slugify(text):
    s = re.sub(r"[^a-z0-9]+", "-", str(text or "").lower()).strip("-")
    return s[:48] or "session"


def main():
    parser = argparse.ArgumentParser(description="Import Breathe With Sandy guided sessions to Cloudflare R2 & HeartClear Breathwork")
    parser.add_argument("--channel", default=CHANNEL_URL, help="YouTube channel /videos URL")
    parser.add_argument("--limit", type=int, default=30, help="Number of top sessions to select (default: 30)")
    parser.add_argument("--scan", type=int, default=160, help="How many channel videos to scan before sorting by views")
    parser.add_argument("--dry-run", action="store_true", help="Preview sessions without downloading or uploading")
    parser.add_argument("--from-preview", action="store_true", help="Upload exact sessions saved in pending-preview.json")
    args = parser.parse_args()

    os.makedirs(WORKSPACE_DIR, exist_ok=True)

    if args.from_preview and os.path.isfile(PREVIEW_JSON) and not args.dry_run:
        preview_data = json.load(open(PREVIEW_JSON, "r", encoding="utf-8"))
        sessions = preview_data.get("sessions", [])[: args.limit]
        skipped_dupes = []
    else:
        sessions, skipped_dupes = select_sessions(args.channel, args.limit, args.scan)

    total_est_mb = round(sum(s["estMb"] for s in sessions), 1)
    total_min = int(round(sum(s["duration"] for s in sessions) / 60))

    if args.dry_run:
        with open(PREVIEW_JSON, "w", encoding="utf-8") as f:
            json.dump({
                "generatedAt": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
                "channel": args.channel,
                "count": len(sessions),
                "totalEstimatedMb": total_est_mb,
                "sessions": sessions,
            }, f, ensure_ascii=False, indent=2)
            f.write("\n")

        print(f"[DRY RUN] Breathe With Sandy — Top {len(sessions)} New Guided Sessions (>= 5 min)")
        print(f"Skipped existing/duplicate Sandy sessions: {len(skipped_dupes)}")
        if skipped_dupes:
            print("  Skipped:", "; ".join(skipped_dupes[:10]))
        print(f"Total audio duration: {total_min} min | Estimated R2 size: ~{total_est_mb:.1f} MB ({total_est_mb / 1024:.2f} GB)\n")
        for idx, s in enumerate(sessions, 1):
            print(f"{idx:2d}. [{s['tag']:<14}] {s['title']} | {s['durationLabel']} | {s['viewsLabel']} views | ~{s['estMb']:.1f} MB | {s['id']}")
        print(f"\nSaved preview -> {PREVIEW_JSON}")
        print("[DRY RUN COMPLETE] No files were downloaded or uploaded.")
        return

    if not sessions:
        print("No new sessions to import.")
        return

    with open(CATALOG_JSON, "r", encoding="utf-8") as f:
        catalog = json.load(f)

    meditations = catalog.setdefault("meditations", [])
    existing_source_urls = {str(m.get("sourceUrl") or "").strip() for m in meditations}

    run_id = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
    run_tmp = os.path.join(TMP_ROOT, run_id)
    uploaded = 0
    total_actual_bytes = 0

    try:
        for idx, s in enumerate(sessions, 1):
            if s["url"] in existing_source_urls:
                print(f"[{idx}/{len(sessions)}] Skipping already cataloged: {s['title']}")
                continue

            item_dir = os.path.join(run_tmp, s["id"])
            print(f"[{idx}/{len(sessions)}] Downloading original .m4a + .jpg: {s['title']} ({s['durationLabel']})...", flush=True)
            try:
                download_single_audio(s["url"], item_dir)
                m4a_path = os.path.join(item_dir, f"{s['id']}.m4a")
                jpg_path = os.path.join(item_dir, f"{s['id']}.jpg")
                if not os.path.isfile(m4a_path):
                    print(f"  Skipped (already in archive or missing .m4a): {s['id']}")
                    continue

                file_uuid = str(uuid.uuid4())
                audio_key = f"breathwork/{file_uuid}.m4a"
                cover_key = f"breathwork-covers/{file_uuid}.jpg"
                audio_url = f"{R2_PUBLIC_BASE}/{audio_key}"
                cover_url = f"{R2_PUBLIC_BASE}/{cover_key}" if os.path.isfile(jpg_path) else ""

                fsize = os.path.getsize(m4a_path)
                total_actual_bytes += fsize
                print(f"  Uploading -> R2/{audio_key} ({fsize / (1024 * 1024):.2f} MB)...", flush=True)
                wrangler_put(audio_key, m4a_path, "audio/mp4")
                if cover_url:
                    wrangler_put(cover_key, jpg_path, "image/jpeg")
            except Exception as exc:
                print(f"  FAILED for {s['title']}: {exc}", flush=True)
                continue

            slug = slugify(s["title"])
            entry = {
                "id": f"med-sandy-{s['id'].lower()}",
                "key": f"sandy-{slug}",
                "title": s["title"],
                "meta": f"{s['durationLabel']} · Breathe With Sandy · {s['tag']} · Original audio (R2)",
                "url": audio_url,
                "coverUrl": cover_url,
                "duration": s["duration"],
                "durationLabel": s["durationLabel"],
                "lang": "en",
                "category": "breathwork",
                "tag": s["tag"],
                "artist": "Breathe With Sandy",
                "source": "r2",
                "sourceUrl": s["url"],
            }
            meditations.append(entry)
            existing_source_urls.add(s["url"])
            uploaded += 1

        if uploaded > 0:
            with open(CATALOG_JSON, "w", encoding="utf-8") as f:
                json.dump(catalog, f, ensure_ascii=False, indent=2)
                f.write("\n")
            print(f"\nDONE! Uploaded {uploaded} Breathe With Sandy sessions ({total_actual_bytes / (1024 * 1024):.1f} MB) to R2/breathwork/ and registered in hc-content-catalog.json.")
        else:
            print("No new sessions were uploaded.")
    finally:
        if os.path.isdir(run_tmp):
            shutil.rmtree(run_tmp, ignore_errors=True)
            print(f"Cleaned up temp folder: {run_tmp}")


if __name__ == "__main__":
    main()
