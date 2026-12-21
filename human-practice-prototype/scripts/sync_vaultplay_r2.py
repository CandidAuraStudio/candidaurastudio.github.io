#!/usr/bin/env python3
"""
VaultPlay -> Cloudflare R2 Resumable Sync Script
Uploads all local VaultPlay audio files (backend/storage/audio) and cover art
(backend/storage/covers) to Cloudflare R2 (`heartclear-reels`) with proper
Content-Type and immutable Cache-Control headers, skipping files already in R2.
Never modifies or deletes any local files.
"""

import mimetypes
import os
import subprocess
import urllib.error
import urllib.request

VAULTPLAY_ROOT = "/Users/mathihulakmal-work/.gemini/antigravity/scratch/vaultplay"
AUDIO_DIR = os.path.join(VAULTPLAY_ROOT, "backend", "storage", "audio")
COVERS_DIR = os.path.join(VAULTPLAY_ROOT, "backend", "storage", "covers")
R2_BUCKET = "heartclear-reels"
R2_PUBLIC_BASE = "https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev"
CACHE_CONTROL = "public, max-age=31536000, immutable"


def r2_object_exists(public_url):
    req = urllib.request.Request(public_url, method="HEAD", headers={"User-Agent": "Mozilla/5.0"})
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            return resp.status == 200
    except urllib.error.HTTPError as err:
        if err.code == 404:
            return False
        return False
    except Exception:
        return False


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
        CACHE_CONTROL,
        "--remote",
    ]
    subprocess.run(cmd, check=True, env=env, cwd="/tmp")


def guess_content_type(filename, default_type):
    ext = os.path.splitext(filename)[1].lower()
    if ext == ".m4a":
        return "audio/mp4"
    if ext == ".mp3":
        return "audio/mpeg"
    if ext in (".jpg", ".jpeg"):
        return "image/jpeg"
    if ext == ".png":
        return "image/png"
    guessed, _ = mimetypes.guess_type(filename)
    return guessed or default_type


def sync_folder(local_dir, r2_prefix, default_ct):
    files = sorted(f for f in os.listdir(local_dir) if not f.startswith("."))
    total_bytes = sum(os.path.getsize(os.path.join(local_dir, f)) for f in files)
    uploaded = 0
    skipped = 0
    for f in files:
        local_path = os.path.join(local_dir, f)
        r2_key = f"{r2_prefix}/{f}"
        public_url = f"{R2_PUBLIC_BASE}/{r2_key}"
        if r2_object_exists(public_url):
            skipped += 1
            continue
        ct = guess_content_type(f, default_ct)
        print(f"Uploading {r2_key} ({ct})...", flush=True)
        wrangler_put(r2_key, local_path, ct)
        uploaded += 1
    return len(files), total_bytes, uploaded, skipped


def main():
    a_count, a_bytes, a_up, a_skip = sync_folder(AUDIO_DIR, "music", "audio/mp4")
    c_count, c_bytes, c_up, c_skip = sync_folder(COVERS_DIR, "music-covers", "image/jpeg")
    total_bytes = a_bytes + c_bytes
    print(f"Audio:  {a_count} files ({a_bytes / (1024**3):.3f} GB) — uploaded {a_up}, skipped {a_skip}")
    print(f"Covers: {c_count} files ({c_bytes / (1024**3):.3f} GB) — uploaded {c_up}, skipped {c_skip}")
    print(f"TOTAL VaultPlay R2 Storage: {total_bytes / (1024**3):.3f} GB / 10.000 GB free tier ({(total_bytes / (10 * 1024**3)) * 100:.1f}%)")


if __name__ == "__main__":
    main()
