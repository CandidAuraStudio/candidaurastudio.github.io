#!/usr/bin/env python3
import json
import sys
import urllib.parse
import urllib.request
from pathlib import Path

DEFAULT_ITEMS = [
    "tiruvalluva_1807_librivox",
]

def fetch_archive_item(identifier: str) -> dict:
    url = f"https://archive.org/metadata/{identifier}"
    req = urllib.request.Request(url, headers={"User-Agent": "HeartClear-Sync/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    meta = data.get("metadata", {})
    files = data.get("files", [])
    originals = []
    derivatives_64 = []
    other_mp3 = []

    for f in files:
        name = f.get("name", "")
        if not name.lower().endswith(".mp3"):
            continue
        src = f.get("source", "")
        safe_name = urllib.parse.quote(name, safe="/")
        item = {
            "title": f.get("title") or Path(name).stem,
            "track": f.get("track", ""),
            "length": f.get("length", ""),
            "url": f"https://archive.org/download/{identifier}/{safe_name}",
        }
        if src == "original":
            originals.append(item)
        elif name.lower().endswith("_64kb.mp3"):
            derivatives_64.append(item)
        else:
            other_mp3.append(item)

    tracks = originals or derivatives_64 or other_mp3
    tracks.sort(key=lambda t: str(t["track"]).split("/")[0].zfill(4))

    return {
        "identifier": identifier,
        "title": meta.get("title", identifier),
        "creator": meta.get("creator", "Public Domain"),
        "language": meta.get("language", "Tamil"),
        "description": meta.get("description", ""),
        "trackCount": len(tracks),
        "tracks": tracks,
    }

def main():
    identifiers = sys.argv[1:] or DEFAULT_ITEMS
    catalog = []
    for item_id in identifiers:
        try:
            entry = fetch_archive_item(item_id)
            catalog.append(entry)
            print(f"✅ Synced {item_id} ({entry['trackCount']} MP3 tracks)")
        except Exception as exc:
            print(f"⚠️ Skipped {item_id}: {exc}")

    out_path = Path("human-practice-prototype/hc-open-archive-catalog.json")
    out_path.write_text(json.dumps(catalog, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"📦 Saved catalog -> {out_path}")

if __name__ == "__main__":
    main()
