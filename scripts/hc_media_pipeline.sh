#!/usr/bin/env zsh
set -euo pipefail

IN_DIR="${1:-./media_inbox}"
OUT_DIR="${2:-./media_ready}"
UPLOAD_BUCKET=""

if [[ "${3:-}" == "--upload" && -n "${4:-}" ]]; then
  UPLOAD_BUCKET="$4"
fi

mkdir -p "$IN_DIR" "$OUT_DIR/audio" "$OUT_DIR/video" "$OUT_DIR/images"

for f in "$IN_DIR"/*(N); do
  ext="${f:e:l}"
  name="${f:t:r}"

  case "$ext" in
    mp3|wav|m4a|flac)
      echo "🎵 Normalizing audio: $name"
      ffmpeg -y -i "$f" -af "loudnorm=I=-16:TP=-1.5:LRA=11" -map_metadata -1 -c:a libmp3lame -b:a 192k "$OUT_DIR/audio/${name}.mp3" -loglevel error
      ;;
    mp4|mov)
      echo "🎬 Optimizing reel: $name"
      ffmpeg -y -i "$f" -map_metadata -1 -c:v libx264 -crf 23 -preset fast -c:a aac -b:a 128k -movflags +faststart "$OUT_DIR/video/${name}.mp4" -loglevel error
      ;;
    jpg|jpeg|png)
      echo "🖼️ Converting image to WebP: $name"
      ffmpeg -y -i "$f" -vf "scale='min(1200,iw)':-2" -c:v libwebp -q:v 82 "$OUT_DIR/images/${name}.webp" -loglevel error
      ;;
  esac
done

if [[ -n "$UPLOAD_BUCKET" ]]; then
  echo "☁️ Uploading to Cloudflare R2 bucket: $UPLOAD_BUCKET"
  for out in "$OUT_DIR"/*/*(N); do
    rel="${out#$OUT_DIR/}"
    npx wrangler r2 object put "${UPLOAD_BUCKET}/${rel}" --file="$out" --remote
  done
fi

echo "✅ Pipeline complete -> $OUT_DIR"
