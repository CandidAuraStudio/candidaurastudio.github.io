#!/usr/bin/env bash
set -euo pipefail

# Upload the two owner-supplied Letter 31 narrations to the existing HeartClear R2 bucket.
# Usage:
#   bash human-practice-prototype/scripts/upload_letter31_audio_r2.sh \
#     "/path/to/ALI Letter English.mp3" \
#     "/path/to/LETTER TO SON FROM THE FATHER (ALI).mp3"

if [[ "$#" -ne 2 ]]; then
  echo "Usage: $0 <English MP3> <Tamil MP3>" >&2
  exit 2
fi

ENGLISH_FILE="$1"
TAMIL_FILE="$2"

for source_file in "$ENGLISH_FILE" "$TAMIL_FILE"; do
  if [[ ! -f "$source_file" ]]; then
    echo "Audio file not found: $source_file" >&2
    exit 2
  fi
  case "$source_file" in
    *.mp3|*.MP3) ;;
    *)
      echo "Expected MP3 input: $source_file" >&2
      exit 2
      ;;
  esac
done

BUCKET="heartclear-reels"
PUBLIC_BASE="https://pub-6ce13904d98e4e60a182eba19372cd65.r2.dev"
CACHE_CONTROL="public, max-age=31536000, immutable"
ENGLISH_KEY="human-knowledge/letter-31/a-letter-to-a-son-english.mp3"
TAMIL_KEY="human-knowledge/letter-31/a-letter-to-a-son-tamil.mp3"

if ! command -v npx >/dev/null 2>&1; then
  echo "Node.js/npm (npx) is required to run the existing Wrangler upload workflow." >&2
  exit 1
fi
if ! command -v curl >/dev/null 2>&1; then
  echo "curl is required for the post-upload public URL check." >&2
  exit 1
fi
if ! npx --yes wrangler whoami >/dev/null 2>&1; then
  echo "Cloudflare Wrangler is not authenticated. Run: npx wrangler login" >&2
  exit 1
fi

echo "Uploading English Letter 31 narration..."
npx --yes wrangler r2 object put "$BUCKET/$ENGLISH_KEY" \
  --file "$ENGLISH_FILE" \
  --content-type "audio/mpeg" \
  --cache-control "$CACHE_CONTROL" \
  --remote

echo "Uploading Tamil Letter 31 narration..."
npx --yes wrangler r2 object put "$BUCKET/$TAMIL_KEY" \
  --file "$TAMIL_FILE" \
  --content-type "audio/mpeg" \
  --cache-control "$CACHE_CONTROL" \
  --remote

echo "Checking both public R2 objects..."
curl --fail --silent --show-error --head "$PUBLIC_BASE/$ENGLISH_KEY"
curl --fail --silent --show-error --head "$PUBLIC_BASE/$TAMIL_KEY"

echo "Both Letter 31 audiobook files are uploaded and publicly reachable."
