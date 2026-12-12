# HeartClear Reels — External Manifest & Native Video Onboarding (Option B · HC v309)

HeartClear Reels uses an **external public video manifest** (`hc-reels-direct-sources-v1.json`) to enable native HTML5 `<video>` playback for 100+ public videos without storing any `.mp4`/`.webm` video binaries in Git, while keeping every original Google Drive embed as an automatic fallback.

## Default shipped state

`human-practice-prototype/hc-reels-direct-sources-v1.json` ships with:

```json
{
  "schema": 2,
  "externalManifestUrl": "",
  "maxItems": 200,
  "items": []
}
```

No URLs are fabricated. While `externalManifestUrl` is empty and `items` is empty, all 122 existing Google Drive Reels continue playing via `#hcReelFrame` with wide one-swipe lanes.

## Hosting 100 public videos outside Git

Host the `.mp4` (H.264/AAC with `-movflags +faststart`) or `.webm` (VP9/Opus) files and an optional JSON manifest on a public HTTPS object store / CDN (for example Cloudflare R2, Backblaze B2, Amazon S3 + CloudFront, or another public HTTPS static host):

1. Serve videos over **HTTPS** with `Accept-Ranges: bytes` (HTTP `206 Partial Content`) and `Content-Type: video/mp4` or `video/webm`.
2. Serve the remote manifest JSON over **HTTPS** with `Content-Type: application/json` and CORS header `Access-Control-Allow-Origin: *` (or `https://candidaurastudio.github.io`).
3. Never commit `.mp4`, `.webm`, `.mov`, `.m4v`, `.mkv`, or `.avi` files into this repository (enforced by `.gitignore` and contract tests).
4. Never use Google Drive `preview`/`download` links or YouTube links as direct `<video>` sources; they are rejected by the manifest validator.

## Manifest schema (`schema: 2`, compatible with `schema: 1`)

Each row in `items` (either inside the remote `externalManifestUrl` JSON or in `hc-reels-direct-sources-v1.json`) may be:

1. **Drive-backed entry** (maps a direct HTTPS video onto an existing `hcReelItems` Drive ID, with automatic Google Drive iframe fallback if `<video>` fails):
   ```json
   {
     "driveId": "14rhxM8P88gM1xWLitLVjLNiihcnsIvFH",
     "url": "https://media.example.com/reels/reel-001.mp4",
     "type": "video/mp4",
     "poster": "https://media.example.com/reels/reel-001.jpg",
     "title": "Reel 01",
     "caption": "Optional short description",
     "new": false
   }
   ```
2. **Standalone public video entry** (no Drive ID required; merged into the Reels shuffle queue under its stable `id`):
   ```json
   {
     "id": "pub-001",
     "url": "https://media.example.com/reels/pub-001.mp4",
     "type": "video/mp4",
     "driveId": null,
     "category": "my-talks",
     "title": "Public Reel 01",
     "new": true
   }
   ```

### Optional `category` field (two video streams)

Each manifest entry may optionally specify `"category"`:
- `"my-talks"` — shown under **All** and **My Talks & Reflections**, attributed with **`Akmal • Reflection`**.
- `"awareness"` — shown under **All** and **Awareness Reels**, attributed with **`Awareness`**.
- If `"category"` is omitted or unrecognized (including the 122 legacy Drive Reels), it defaults gracefully to `"awareness"`.

## Playback, caching & privacy guarantees

- Only **1 active `<video>`** and **1 muted metadata-only preload `<video>`** (skipped under Data Saver) exist in the DOM regardless of whether the manifest lists 10, 100, or 200 videos.
- The service worker (`sw.js`) leaves `request.destination === 'video'` to native browser HTTP range streaming and never touches `heartclear-media-v1` or `heartclear-private-audio-v1`.
- Native playback progress (`heartclearReelsNativePositionsV1`), mute preference (`heartclearReelsNativeMutedV1`), and cached manifest snapshot (`heartclearReelsManifestCacheV1`) stay separate from `heartclearReelsSeenV1` and `heartclearLastReelV1`.
- Opening or starting a Reel pauses/stops all other active HeartClear audio; starting any other player, closing Reels, switching screens, or backgrounding (`visibilitychange` / `pagehide`) immediately stops both native `<video>` and Google Drive fallback embeds.
