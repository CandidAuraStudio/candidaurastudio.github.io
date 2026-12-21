#!/usr/bin/env python3
"""
HeartClear Conscious Reels — Approved Downloader, FFmpeg Compressor & R2 Uploader
Reads approved-reels.txt (or .json) exported from scripts/reels-curator.html,
downloads each approved video watermark-free via yt-dlp, compresses with ffmpeg
(720p H.264 crf 24 +faststart), uploads to Cloudflare R2 bucket `heartclear-reels`
via wrangler, and writes `category` and `language` into both R2 `reels-manifest.json`
and local fallback `hc-reels-direct-sources-v1.json`.

Usage:
  python3 scripts/upload_reels_r2.py [path/to/approved-reels.txt]
"""

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.request

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
APP_DIR = os.path.dirname(SCRIPT_DIR)
R2_BUCKET = "heartclear-reels"
R2_PUBLIC_BASE = "https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev"
R2_MANIFEST_URL = f"{R2_PUBLIC_BASE}/reels-manifest.json"
LOCAL_FALLBACK_MANIFEST = os.path.join(APP_DIR, "hc-reels-direct-sources-v1.json")
VALID_CATEGORIES = {"meditation", "consciousness", "awareness", "life", "nature"}
VALID_LANGUAGES = {"en", "ta"}


def normalize_category(raw):
    c = str(raw or "").strip().lower()
    return c if c in VALID_CATEGORIES else "consciousness"


def normalize_language(raw, title=""):
    l = str(raw or "").strip().lower()
    if l in ("ta", "tamil"):
        return "ta"
    if l in ("en", "english"):
        return "en"
    if re.search(r"[\u0B80-\u0BFF]", str(title or "")):
        return "ta"
    return "en"


def resolve_approved_file(argv):
    if len(argv) > 1:
        p = os.path.expanduser(argv[1])
        if os.path.isfile(p):
            return p
        raise SystemExit(f"Approved list not found: {p}")

    for candidate in [
        os.path.join(SCRIPT_DIR, "approved-reels.txt"),
        os.path.expanduser("~/Downloads/approved-reels.txt"),
        os.path.join(SCRIPT_DIR, "approved-reels.json"),
        os.path.expanduser("~/Downloads/approved-reels.json"),
    ]:
        if os.path.isfile(candidate):
            return candidate
    raise SystemExit(
        "No approved-reels.txt found. Export it from scripts/reels-curator.html first, "
        "or pass its path: python3 scripts/upload_reels_r2.py ~/Downloads/approved-reels.txt"
    )


def parse_approved_list(path):
    if path.lower().endswith(".json"):
        raw = json.load(open(path, "r", encoding="utf-8"))
        rows = raw if isinstance(raw, list) else (raw.get("items") or raw.get("candidates") or [])
        entries = []
        for r in rows:
            url = str(r.get("url") or "").strip()
            if not url.startswith("http"):
                continue
            title = str(r.get("title") or "Conscious Short").strip()
            entries.append(
                {
                    "url": url,
                    "title": title,
                    "category": normalize_category(r.get("category")),
                    "language": normalize_language(r.get("language"), title),
                }
            )
        return entries

    entries = []
    with open(path, "r", encoding="utf-8") as f:
        for raw in f:
            line = raw.strip()
            if not line or line.startswith("#"):
                continue
            parts = [p.strip() for p in line.split("|")]
            url = parts[0]
            if not url.startswith("http"):
                continue
            title = parts[1] if len(parts) > 1 and parts[1] else "Conscious Short"
            category = normalize_category(parts[2] if len(parts) > 2 else "")
            language = normalize_language(parts[3] if len(parts) > 3 else "", title)
            entries.append({"url": url, "title": title, "category": category, "language": language})
    return entries


def fetch_existing_manifest():
    try:
        req = urllib.request.Request(R2_MANIFEST_URL, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        items = data.get("items") or data.get("reels") or (data if isinstance(data, list) else [])
        return list(items)
    except Exception as exc:
        print(f"Warning: could not fetch live R2 manifest ({exc}); using local fallback.")
        with open(LOCAL_FALLBACK_MANIFEST, "r", encoding="utf-8") as f:
            data = json.load(f)
        return list(data.get("items") or [])


QUARANTINED_REEL_RE = re.compile(
    r"(?:^|(?<!reels-v2)/)(?:reel-0(?:0[1-9]|[12]\d|3[0-2])(?:\.mp4)?$)|01_reel_10_car|white[-_\s]?shirt|VID[-_ ]202608(?:19|20)|lv[-_ ]0[-_ ]20260822|my-talks/",
    re.IGNORECASE,
)
R2_REELS_PREFIX = "reels-v2"


def validate_manifest_items(items):
    seen_urls = set()
    seen_ids = set()
    for it in items:
        rid = str(it.get("id") or "").strip()
        url = str(it.get("url") or "").strip()
        title = str(it.get("title") or "").strip()
        if not rid or not url:
            raise ValueError(f"Manifest entry missing id or url: {it}")
        if rid in seen_ids:
            raise ValueError(f"Duplicate reel id detected: {rid}")
        if url in seen_urls:
            raise ValueError(f"Duplicate reel url detected: {url}")
        if QUARANTINED_REEL_RE.search(rid) or QUARANTINED_REEL_RE.search(url) or QUARANTINED_REEL_RE.search(title):
            raise ValueError(f"Quarantined/personal reel blocked from manifest: {rid} ({url})")
        seen_ids.add(rid)
        seen_urls.add(url)


def next_reel_number(items):
    """Number newly approved reels starting at reel-002 under R2 prefix reels-v2/."""
    max_num = 1
    for it in items:
        url = str(it.get("url") or "")
        rid = str(it.get("id") or "")
        if f"{R2_REELS_PREFIX}/" in url or rid.startswith(f"{R2_REELS_PREFIX}-"):
            m = re.search(r"reel-(\d+)", url) or re.search(r"reel-(\d+)", rid)
            if m:
                max_num = max(max_num, int(m.group(1)))
    return max_num + 1


def download_video(url, out_dir):
    tmpl = os.path.join(out_dir, "raw.%(ext)s")
    cmd = [
        "yt-dlp",
        "-f",
        "bv*[height<=1080][ext=mp4]+ba[ext=m4a]/b[height<=1080][ext=mp4]/b",
        "--merge-output-format",
        "mp4",
        "--no-playlist",
        "-o",
        tmpl,
        url,
    ]
    subprocess.run(cmd, check=True)
    for fn in os.listdir(out_dir):
        if fn.startswith("raw."):
            return os.path.join(out_dir, fn)
    raise RuntimeError("yt-dlp finished but no output file was found")


def compress_video(src_path, dst_path):
    cmd = [
        "ffmpeg",
        "-y",
        "-i",
        src_path,
        "-vf",
        "scale=720:-2:force_original_aspect_ratio=decrease,pad=ceil(iw/2)*2:ceil(ih/2)*2",
        "-c:v",
        "libx264",
        "-preset",
        "medium",
        "-crf",
        "26",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "128k",
        "-ar",
        "44100",
        "-movflags",
        "+faststart",
        dst_path,
    ]
    subprocess.run(cmd, check=True)


def wrangler_put(r2_key, local_file, content_type):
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
        local_file,
        "--content-type",
        content_type,
        "--remote",
    ]
    subprocess.run(cmd, check=True, env=env, cwd="/tmp")


def main():
    approved_path = resolve_approved_file(sys.argv)
    approved = parse_approved_list(approved_path)
    if not approved:
        raise SystemExit(f"No valid URLs found in {approved_path}")

    print(f"Loaded {len(approved)} approved reels from {approved_path}")
    items = fetch_existing_manifest()
    existing_sources = {it.get("sourceUrl") for it in items if it.get("sourceUrl")}
    next_num = next_reel_number(items)
    uploaded = 0

    with tempfile.TemporaryDirectory(prefix="hc-reels-upload-") as tmp:
        for idx, entry in enumerate(approved, 1):
            if entry["url"] in existing_sources:
                print(f"[{idx}/{len(approved)}] Skipping duplicate: {entry['title']}")
                continue

            file_stem = f"reel-{next_num:03d}"
            reel_id = f"{R2_REELS_PREFIX}-{file_stem}"
            r2_key = f"{R2_REELS_PREFIX}/{file_stem}.mp4"
            item_dir = os.path.join(tmp, file_stem)
            os.makedirs(item_dir, exist_ok=True)
            final_mp4 = os.path.join(item_dir, f"{file_stem}.mp4")

            print(f"[{idx}/{len(approved)}] Downloading [{entry['language'].upper()} · {entry['category']}] {entry['title']}")
            try:
                raw_path = download_video(entry["url"], item_dir)
                print("  Compressing -> 720p H.264 crf 24 +faststart")
                compress_video(raw_path, final_mp4)
                size_mb = os.path.getsize(final_mp4) / (1024 * 1024)
                print(f"  Uploading {r2_key} ({size_mb:.2f} MB) -> R2/{R2_BUCKET}")
                wrangler_put(r2_key, final_mp4, "video/mp4")
            except Exception as exc:
                print(f"  FAILED for {entry['url']}: {exc}")
                continue

            items.append(
                {
                    "id": reel_id,
                    "category": entry["category"],
                    "language": entry["language"],
                    "title": entry["title"],
                    "type": "video/mp4",
                    "url": f"{R2_PUBLIC_BASE}/{r2_key}",
                    "sourceUrl": entry["url"],
                }
            )
            existing_sources.add(entry["url"])
            next_num += 1
            uploaded += 1

        if uploaded == 0:
            print("No new reels were uploaded; manifest unchanged.")
            return

        validate_manifest_items(items)
        manifest_payload = {
            "schema": 3,
            "externalManifestUrl": R2_MANIFEST_URL,
            "quarantined": False,
            "categories": ["meditation", "consciousness", "awareness", "life", "nature"],
            "languages": ["en", "ta"],
            "maxItems": 200,
            "items": items,
        }
        tmp_manifest = os.path.join(tmp, "reels-manifest.json")
        with open(tmp_manifest, "w", encoding="utf-8") as f:
            json.dump(manifest_payload, f, indent=2, ensure_ascii=False)
            f.write("\n")

        print(f"Uploading updated reels-manifest.json ({len(items)} total reels) -> R2")
        wrangler_put("reels-manifest.json", tmp_manifest, "application/json")

        shutil.copyfile(tmp_manifest, LOCAL_FALLBACK_MANIFEST)
        print(f"Updated local fallback -> {LOCAL_FALLBACK_MANIFEST}")
        print(f"DONE! Uploaded {uploaded} new reels. Total live in R2: {len(items)}.")


if __name__ == "__main__":
    main()
