#!/usr/bin/env python3
"""
HeartClear / VaultPlay — Read-Only Cloudflare R2 Heavy-File Audit
Scans all objects in the `heartclear-reels` bucket using boto3 S3-compatible
`list_objects_v2` paginator (when S3 credentials are configured) or Cloudflare's
R2 REST API via Wrangler OAuth token as a read-only fallback.

Strictly READ-ONLY: zero deletions or modifications.
"""

import json
import os
import pathlib
import re
import urllib.parse
import urllib.request
from collections import defaultdict

R2_BUCKET = os.environ.get("R2_BUCKET", "heartclear-reels")
ACCOUNT_ID = os.environ.get("CLOUDFLARE_ACCOUNT_ID", "28a91a3ca694b04a72966194344e8923")
FREE_TIER_GB = 10.0


def list_via_boto3():
    try:
        import boto3
    except ImportError:
        return None

    access_key = os.environ.get("R2_ACCESS_KEY_ID") or os.environ.get("AWS_ACCESS_KEY_ID")
    secret_key = os.environ.get("R2_SECRET_ACCESS_KEY") or os.environ.get("AWS_SECRET_ACCESS_KEY")
    endpoint = os.environ.get("R2_ENDPOINT_URL") or f"https://{ACCOUNT_ID}.r2.cloudflarestorage.com"
    if not (access_key and secret_key):
        return None

    s3 = boto3.client(
        "s3",
        endpoint_url=endpoint,
        aws_access_key_id=access_key,
        aws_secret_access_key=secret_key,
        region_name="auto",
    )
    paginator = s3.get_paginator("list_objects_v2")
    objects = []
    for page in paginator.paginate(Bucket=R2_BUCKET):
        for item in page.get("Contents", []):
            objects.append({"key": item["Key"], "size": int(item.get("Size") or 0)})
    return objects


def list_via_wrangler_api():
    cfg_paths = [
        pathlib.Path.home() / ".wrangler/config/default.toml",
        pathlib.Path.home() / "Library/Preferences/.wrangler/config/default.toml",
    ]
    token = None
    for p in cfg_paths:
        if p.exists():
            m = re.search(r'oauth_token\s*=\s*"([^"]+)"', p.read_text(encoding="utf-8"))
            if m:
                token = m.group(1)
                break
    if not token:
        raise SystemExit("No R2 boto3 credentials or Wrangler OAuth token found.")

    objects = []
    cursor = ""
    while True:
        qs = "?limit=1000" + (f"&cursor={urllib.parse.quote(cursor)}" if cursor else "")
        req = urllib.request.Request(
            f"https://api.cloudflare.com/client/v4/accounts/{ACCOUNT_ID}/r2/buckets/{R2_BUCKET}/objects{qs}",
            headers={
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json",
                "User-Agent": "wrangler/3.99.0",
            },
        )
        with urllib.request.urlopen(req, timeout=25) as r:
            res = json.loads(r.read().decode("utf-8"))
        batch = res.get("result") or []
        for o in batch:
            objects.append({"key": o["key"], "size": int(o.get("size") or 0)})
        ri = res.get("result_info") or {}
        cursor = ri.get("cursor") or ""
        if not ri.get("is_truncated") or not cursor:
            break
    return objects


def main():
    objects = list_via_boto3()
    mode = "boto3 (list_objects_v2 paginator)"
    if objects is None:
        objects = list_via_wrangler_api()
        mode = "Cloudflare R2 REST API (Wrangler OAuth, read-only)"

    total_bytes = sum(o["size"] for o in objects)
    total_gb_dec = total_bytes / (1000 ** 3)
    total_gib = total_bytes / (1024 ** 3)
    headroom_gb = FREE_TIER_GB - total_gb_dec

    by_prefix = defaultdict(lambda: [0, 0])
    for o in objects:
        k = o["key"]
        pref = k.split("/")[0] + "/" if "/" in k else "(root)"
        by_prefix[pref][0] += 1
        by_prefix[pref][1] += o["size"]

    print(f"=== READ-ONLY R2 HEAVY-FILE AUDIT ({R2_BUCKET}) ===")
    print(f"Scan method: {mode}")
    print(f"Total objects: {len(objects)}")
    print(f"Total size: {total_gb_dec:.4f} GB (R2 decimal billing) | {total_gib:.4f} GiB")
    print(f"Free-tier headroom remaining (out of {FREE_TIER_GB:.2f} GB): {headroom_gb:.4f} GB ({(total_gb_dec / FREE_TIER_GB) * 100:.1f}% used)\n")

    print("Size breakdown by prefix:")
    for pref, (cnt, sz) in sorted(by_prefix.items(), key=lambda x: -x[1][1]):
        print(f"  {pref:<24} {cnt:5d} objs | {sz / (1000**3):7.4f} GB | {sz / (1024**2):8.2f} MB")

    top25 = sorted(objects, key=lambda x: -x["size"])[:25]
    print("\nTop 25 Largest Individual Files in R2:")
    for idx, o in enumerate(top25, 1):
        print(f"  {idx:2d}. {o['size'] / (1024**2):8.2f} MB | {o['key']}")


if __name__ == "__main__":
    main()
