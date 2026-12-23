#!/usr/bin/env python3
"""
HeartClear / VaultPlay — YouTube Playlist -> Cloudflare R2 Music Importer
Downloads .m4a audio + .jpg cover thumbnails from a YouTube playlist via yt-dlp
using a persistent --download-archive (to prevent duplicates), uploads them to
Cloudflare R2 (`heartclear-reels/music/` & `heartclear-reels/music-covers/`),
appends tagged entries (`composer`, `era`, `mood`, `audioUrl`, `coverUrl`) to
`music/tracks.json` (plus `vaultplay/tracks.json` & `hc-r2-music-manifest.json`),
syncs `tracks.json` to R2, and cleans up temp files.

Usage:
  python3 human-practice-prototype/scripts/import_playlist_r2.py \
    "https://www.youtube.com/playlist?list=..." \
    --composer "Ilaiyaraaja" --era "80s–90s" --mood "Melody" --limit 20 --dry-run
"""

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import uuid
from datetime import datetime, timezone

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.dirname(SCRIPT_DIR)
REPO_DIR = os.path.dirname(APP_DIR)

WORKSPACE_IMPORT_DIR = os.path.expanduser("~/HeartClear-Workspace/music-import")
ARCHIVE_PATH = os.path.join(WORKSPACE_IMPORT_DIR, "archive.txt")
TMP_ROOT = "/Volumes/Mathihul-Ex/hc-music-tmp" if os.path.isdir("/Volumes/Mathihul-Ex") else os.path.join(WORKSPACE_IMPORT_DIR, "tmp")

MUSIC_TRACKS_JSON = os.path.join(REPO_DIR, "music", "tracks.json")
VAULTPLAY_TRACKS_JSON = os.path.join(REPO_DIR, "vaultplay", "tracks.json")
HC_MANIFEST_JSON = os.path.join(APP_DIR, "hc-r2-music-manifest.json")

R2_BUCKET = "heartclear-reels"
R2_PUBLIC_BASE = "https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev"
CACHE_CONTROL_IMMUTABLE = "public, max-age=31536000, immutable"
CACHE_CONTROL_MANIFEST = "public, max-age=300"


def fmt_duration(seconds):
    sec = max(0, int(round(float(seconds or 0))))
    m, s = divmod(sec, 60)
    return f"{m}:{s:02d}"


def clean_title(raw_title):
    t = str(raw_title or "").strip()
    t = re.sub(r"\s*[\(\[]\s*(?:official|full|lyrical|hd|4k|video|audio|song|music video|jukebox)[^\)\]]*[\)\]]", "", t, flags=re.I)
    t = re.sub(r"\s*\|\s*.*$", "", t)
    return re.sub(r"\s{2,}", " ", t).strip() or str(raw_title or "Untitled Track").strip()


def clean_artist_name(raw_artist):
    parts = [p.strip() for p in str(raw_artist or "").split(";") if p.strip()]
    return ", ".join(parts)


def extract_exact_year(info):
    ry = info.get("release_year")
    if ry and str(ry).isdigit() and 1940 <= int(ry) <= 2030:
        return int(ry)
    for field in ("release_date", "upload_date"):
        val = str(info.get(field) or "").strip()
        if len(val) >= 4 and val[:4].isdigit():
            yr = int(val[:4])
            if 1940 <= yr <= 2030:
                return yr
    return None


def year_to_era(yr):
    if not yr:
        return ""
    if yr < 1980:
        return "Classic"
    if yr < 2000:
        return "80s–90s"
    if yr < 2010:
        return "2000s"
    if yr < 2020:
        return "2010s"
    return "2020s"


def detect_language(title, artist, composer, explicit_lang=""):
    if explicit_lang:
        return explicit_lang
    text = f"{title} {artist} {composer}".lower()
    if re.search(r"[\u0B80-\u0BFF]", text):
        return "Tamil"
    tamil_composers = ("m.s.v", "msv", "ilaiyaraaja", "ilayaraja", "a.r. rahman", "ar rahman", "yuvan", "harris jayaraj", "anirudh", "santhosh narayanan", "vidyasagar", "g.v. prakash", "deva")
    if any(k in text for k in tamil_composers):
        return "Tamil"
    if re.search(r"[\u0900-\u097F]", text):
        return "Hindi"
    if re.search(r"[\u0D80-\u0DFF]", text):
        return "Sinhala"
    return "Tamil" if composer else "English"


def load_archived_ids(archive_path):
    ids = set()
    if os.path.isfile(archive_path):
        with open(archive_path, "r", encoding="utf-8") as f:
            for line in f:
                parts = line.strip().split()
                if len(parts) >= 2:
                    ids.add(parts[1])
    return ids


def preview_playlist(playlist_url, limit):
    cmd = [
        "yt-dlp",
        "--flat-playlist",
        "--dump-json",
        "--no-warnings",
        "--ignore-errors",
    ]
    if limit and limit > 0:
        cmd.extend(["--playlist-end", str(limit)])
    cmd.append(playlist_url)

    proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
    entries = []
    for line in proc.stdout.splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            entries.append(json.loads(line))
        except json.JSONDecodeError:
            continue
    return entries


def wrangler_put(r2_key, local_path, content_type, cache_control=CACHE_CONTROL_IMMUTABLE):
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
        cache_control,
        "--remote",
    ]
    subprocess.run(cmd, check=True, env=env, cwd="/tmp")


def ensure_faststart(m4a_path):
    fast_path = m4a_path + ".fast.m4a"
    res = subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", m4a_path, "-c", "copy", "-movflags", "+faststart", fast_path],
        check=False,
    )
    if res.returncode == 0 and os.path.isfile(fast_path) and os.path.getsize(fast_path) > 0:
        os.replace(fast_path, m4a_path)
    elif os.path.isfile(fast_path):
        os.remove(fast_path)


def download_playlist(playlist_url, out_dir, archive_path, limit, max_duration=720, max_downloads=0):
    os.makedirs(out_dir, exist_ok=True)
    os.makedirs(os.path.dirname(archive_path), exist_ok=True)
    tmpl = os.path.join(out_dir, "%(id)s.%(ext)s")
    cmd = [
        "yt-dlp",
        "--cookies-from-browser",
        "chrome",
        "--sleep-requests",
        "1",
        "--sleep-interval",
        "2",
        "--max-sleep-interval",
        "4",
        "--download-archive",
        archive_path,
        "-f",
        "ba[ext=m4a]/ba",
        "-x",
        "--audio-format",
        "m4a",
        "--audio-quality",
        "128K",
        "--write-thumbnail",
        "--convert-thumbnails",
        "jpg",
        "--write-info-json",
        "--no-warnings",
        "--ignore-errors",
        "-o",
        tmpl,
    ]
    if max_duration and max_duration > 0:
        cmd.extend(["--match-filter", f"duration >= 60 & duration <= {max_duration} & !is_live"])
    if max_downloads and max_downloads > 0:
        cmd.extend(["--max-downloads", str(max_downloads)])
    if os.path.isfile(playlist_url):
        cmd.extend(["-a", playlist_url])
    else:
        if limit and limit > 0:
            cmd.extend(["--playlist-end", str(limit)])
        cmd.append(playlist_url)

    print("Running yt-dlp download...", flush=True)
    subprocess.run(cmd, check=False)


def sync_manifests(new_track_rows, new_hc_rows, playlist_label):
    # 1. Update music/tracks.json
    with open(MUSIC_TRACKS_JSON, "r", encoding="utf-8") as f:
        vp_data = json.load(f)

    existing_urls = {t.get("sourceUrl") for t in vp_data.get("tracks", []) if t.get("sourceUrl")}
    added_vp = []
    for row in new_track_rows:
        if row.get("sourceUrl") and row["sourceUrl"] in existing_urls:
            continue
        vp_data["tracks"].insert(0, row)
        added_vp.append(row)
        if row.get("sourceUrl"):
            existing_urls.add(row["sourceUrl"])

    vp_data["totalTracks"] = len(vp_data["tracks"])
    if playlist_label and added_vp:
        playlists = vp_data.setdefault("playlists", [])
        match_pl = next((p for p in playlists if p.get("name") == playlist_label), None)
        if match_pl:
            match_pl.setdefault("trackIds", [])
            for r in added_vp:
                if r["id"] not in match_pl["trackIds"]:
                    match_pl["trackIds"].insert(0, r["id"])
        else:
            playlists.append({
                "id": str(uuid.uuid4()),
                "name": playlist_label,
                "trackIds": [r["id"] for r in added_vp],
            })
        vp_data["totalPlaylists"] = len(playlists)

    with open(MUSIC_TRACKS_JSON, "w", encoding="utf-8") as f:
        json.dump(vp_data, f, ensure_ascii=False, indent=2)
        f.write("\n")

    if os.path.isfile(VAULTPLAY_TRACKS_JSON):
        shutil.copyfile(MUSIC_TRACKS_JSON, VAULTPLAY_TRACKS_JSON)

    # 2. Update human-practice-prototype/hc-r2-music-manifest.json
    if os.path.isfile(HC_MANIFEST_JSON):
        with open(HC_MANIFEST_JSON, "r", encoding="utf-8") as f:
            hc_data = json.load(f)
        existing_hc_urls = {t.get("sourceUrl") for t in hc_data.get("tracks", []) if t.get("sourceUrl")}
        added_hc = 0
        for row in new_hc_rows:
            if row.get("sourceUrl") and row["sourceUrl"] in existing_hc_urls:
                continue
            hc_data["tracks"].insert(0, row)
            added_hc += 1
        hc_data["totalTracks"] = len(hc_data["tracks"])
        hc_data["generatedAt"] = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
        if playlist_label and added_hc:
            pls = hc_data.setdefault("playlists", [])
            pl_obj = next((p for p in pls if p.get("name") == playlist_label), None)
            if pl_obj:
                pl_obj["count"] = int(pl_obj.get("count") or 0) + added_hc
            else:
                pls.append({"name": playlist_label, "count": added_hc})
        with open(HC_MANIFEST_JSON, "w", encoding="utf-8") as f:
            json.dump(hc_data, f, ensure_ascii=False, indent=2)
            f.write("\n")

    return len(added_vp), vp_data["totalTracks"]


def main():
    parser = argparse.ArgumentParser(
        description="Import a YouTube playlist into Cloudflare R2 and VaultPlay/HeartClear tracks.json"
    )
    parser.add_argument("playlist_url", help="YouTube playlist or video URL")
    parser.add_argument("--composer", default="", help="Composer tag (e.g. 'Ilaiyaraaja', 'A.R. Rahman', 'M.S.V.')")
    parser.add_argument("--era", default="", help="Era tag (e.g. 'Classic', '80s–90s', '2000s', '2010s', '2020s')")
    parser.add_argument("--mood", default="", help="Mood tag (e.g. 'Melody', 'Devotional', 'Peaceful', 'Uplifting', 'Nostalgic')")
    parser.add_argument("--language", default="", help="Language tag (auto-detected if omitted)")
    parser.add_argument("--playlist", default="", help="Optional VaultPlay playlist name to group imported tracks")
    parser.add_argument("--limit", type=int, default=0, help="Maximum number of playlist items to process (0 = all)")
    parser.add_argument("--album", default="", help="Optional album name override")
    parser.add_argument("--age-group", default="", help="Optional listener age group ('15-35', '35-60', '60+')")
    parser.add_argument("--max-duration", type=int, default=720, help="Skip tracks longer than N seconds (default 720s = 12 min; 0 = unlimited)")
    parser.add_argument("--max-downloads", type=int, default=0, help="Stop after downloading N matching tracks (0 = unlimited)")
    parser.add_argument("--dry-run", action="store_true", help="Preview playlist tracks without downloading or uploading")
    args = parser.parse_args()

    os.makedirs(WORKSPACE_IMPORT_DIR, exist_ok=True)
    archived_ids = load_archived_ids(ARCHIVE_PATH)

    if args.dry_run:
        print(f"[DRY RUN] Fetching playlist metadata: {args.playlist_url}")
        entries = preview_playlist(args.playlist_url, args.limit)
        if not entries:
            print("No entries returned from playlist URL.")
            return
        new_count = 0
        dup_count = 0
        print(f"\nFound {len(entries)} item(s) (limit={args.limit or 'all'}):")
        print(f"  Tags -> composer={args.composer or '(auto)'} | era={args.era or '(auto)'} | mood={args.mood or '(auto)'}\n")
        for idx, e in enumerate(entries, 1):
            vid = str(e.get("id") or "").strip()
            title = clean_title(e.get("title") or "Untitled")
            raw_dur = float(e.get("duration") or 0)
            dur = fmt_duration(raw_dur)
            too_long = args.max_duration > 0 and raw_dur > args.max_duration
            too_short = raw_dur < 60
            if vid in archived_ids:
                status = "SKIP (archived)"
                dup_count += 1
            elif too_long:
                status = f"SKIP (>{args.max_duration // 60}m mix)"
                dup_count += 1
            elif too_short:
                status = "SKIP (<60s)"
                dup_count += 1
            else:
                status = "NEW"
                new_count += 1
            print(f"  {idx:2d}. [{status}] {title} ({dur}) — id={vid}")
        print(f"\n[DRY RUN COMPLETE] {new_count} new track(s) would be downloaded & uploaded to R2/{R2_BUCKET}/music/, {dup_count} skipped.")
        return

    run_id = datetime.now(timezone.utc).strftime("%Y%m%d-%H%M%S")
    run_tmp = os.path.join(TMP_ROOT, run_id)
    try:
        download_playlist(args.playlist_url, run_tmp, ARCHIVE_PATH, args.limit, args.max_duration, args.max_downloads)

        m4a_files = sorted(f for f in os.listdir(run_tmp) if f.lower().endswith(".m4a"))
        if not m4a_files:
            print("No new .m4a files downloaded (all items may already be in archive.txt).")
            return

        new_vp_rows = []
        new_hc_rows = []
        now_iso = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
        playlist_label = args.playlist or args.composer or "Imported Playlist"

        for idx, m4a_name in enumerate(m4a_files, 1):
            vid = os.path.splitext(m4a_name)[0]
            m4a_path = os.path.join(run_tmp, m4a_name)
            jpg_path = os.path.join(run_tmp, f"{vid}.jpg")
            info_path = os.path.join(run_tmp, f"{vid}.info.json")

            info = {}
            if os.path.isfile(info_path):
                with open(info_path, "r", encoding="utf-8") as f:
                    info = json.load(f)

            track_uuid = str(uuid.uuid4())
            title = clean_title(info.get("track") or info.get("title") or vid)
            artist = clean_artist_name(info.get("artist") or info.get("creator") or info.get("uploader") or args.composer or "")
            ensure_faststart(m4a_path)
            album = args.album.strip() or str(info.get("album") or info.get("playlist_title") or playlist_label).strip()
            duration = round(float(info.get("duration") or 0), 2)
            file_size = os.path.getsize(m4a_path)
            source_url = info.get("webpage_url") or f"https://www.youtube.com/watch?v={vid}"
            has_cover = os.path.isfile(jpg_path)

            audio_r2_key = f"music/{track_uuid}.m4a"
            cover_r2_key = f"music-covers/{track_uuid}.jpg"
            audio_url = f"{R2_PUBLIC_BASE}/{audio_r2_key}"
            cover_url = f"{R2_PUBLIC_BASE}/{cover_r2_key}" if has_cover else ""

            print(f"[{idx}/{len(m4a_files)}] Uploading {title} -> R2/{audio_r2_key} ({file_size / (1024 * 1024):.2f} MB)...", flush=True)
            wrangler_put(audio_r2_key, m4a_path, "audio/mp4")
            if has_cover:
                wrangler_put(cover_r2_key, jpg_path, "image/jpeg")

            lang = detect_language(title, artist, args.composer, args.language)
            composer = args.composer or ""
            exact_year = extract_exact_year(info)
            era = args.era or year_to_era(exact_year)
            mood = "" if (args.mood or "").strip().lower() == "soulful" else (args.mood or "").strip()

            new_vp_rows.append({
                "id": track_uuid,
                "title": title,
                "artist": artist,
                "album": album,
                "duration": duration,
                "mimeType": "audio/mp4",
                "fileSize": file_size,
                "hasCover": has_cover,
                "audioUrl": audio_url,
                "coverUrl": cover_url,
                "composer": composer,
                "year": exact_year,
                "era": era,
                "mood": mood,
                "language": lang,
                "ageGroup": args.age_group.strip(),
                "sourceUrl": source_url,
            })

            new_hc_rows.append({
                "id": f"r2-mus-{track_uuid[:12]}",
                "trackId": track_uuid,
                "title": title,
                "artist": artist,
                "album": album,
                "language": lang,
                "composer": composer,
                "year": exact_year,
                "era": era,
                "mood": mood,
                "createdAt": now_iso,
                "duration": int(round(duration)),
                "durationLabel": fmt_duration(duration),
                "url": audio_url,
                "coverUrl": cover_url,
                "ageGroup": args.age_group.strip(),
                "playlists": [playlist_label],
                "sourceUrl": source_url,
            })

        added_count, total_tracks = sync_manifests(new_vp_rows, new_hc_rows, playlist_label)
        print(f"Syncing updated tracks.json ({total_tracks} total tracks) to R2...", flush=True)
        wrangler_put("tracks.json", MUSIC_TRACKS_JSON, "application/json", CACHE_CONTROL_MANIFEST)
        if os.path.isfile(HC_MANIFEST_JSON):
            wrangler_put("hc-r2-music-manifest.json", HC_MANIFEST_JSON, "application/json", CACHE_CONTROL_MANIFEST)

        print(f"DONE! Imported {added_count} new track(s). Total catalog size: {total_tracks} tracks.")
    finally:
        if os.path.isdir(run_tmp):
            shutil.rmtree(run_tmp, ignore_errors=True)
            print(f"Cleaned up temp folder: {run_tmp}")


if __name__ == "__main__":
    main()
