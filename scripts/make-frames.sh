#!/usr/bin/env bash
# Turn any clip into the image sequence that the home page's "scroll is the
# throttle" section scrubs through as you scroll.
#
#   scripts/make-frames.sh <clip> [frames=150] [focus=0.5]
#
#   frames  how many frames to cut, 120-180 (more = smoother, heavier)
#   focus   where to crop the phone frames, from 0 (left edge) to 1 (right edge):
#           put it on the subject, e.g. 0.3 if the bike sits left of centre
#
# Writes to public/media/sequence/:
#   lg/0001.webp ...  1280x720 landscape frames for tablets and desktops
#   sm/0001.webp ...  720x1280 portrait frames for phones (cropped at `focus`)
#   manifest.json     frame count and sizes; the page reads this, so swapping the
#                     clip needs no code change
# Needs ffmpeg with libwebp, and ffprobe.
set -euo pipefail

src=${1:?usage: scripts/make-frames.sh <clip> [frames=150] [focus=0.5]}
frames=${2:-150}
focus=${3:-0.5}
out="$(cd "$(dirname "$0")/.." && pwd)/public/media/sequence"

duration=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$src")
fps=$(awk -v n="$frames" -v d="$duration" 'BEGIN { printf "%.6f", n / d }')

rm -rf "$out/lg" "$out/sm"
mkdir -p "$out/lg" "$out/sm"
ffmpeg -hide_banner -loglevel error -i "$src" \
  -vf "fps=$fps,scale=1280:720:force_original_aspect_ratio=increase:flags=lanczos,crop=1280:720" \
  -frames:v "$frames" -c:v libwebp -quality 62 -compression_level 6 "$out/lg/%04d.webp"
ffmpeg -hide_banner -loglevel error -i "$src" \
  -vf "fps=$fps,scale=-2:1280:flags=lanczos,crop=720:1280:(iw-720)*$focus:0" \
  -frames:v "$frames" -c:v libwebp -quality 58 -compression_level 6 "$out/sm/%04d.webp"

count=$(ls "$out/lg" | wc -l | tr -d ' ')
printf '{\n  "count": %s,\n  "lg": { "width": 1280, "height": 720 },\n  "sm": { "width": 720, "height": 1280 }\n}\n' "$count" > "$out/manifest.json"
echo "Wrote $count frames: lg $(du -sh "$out/lg" | cut -f1), sm $(du -sh "$out/sm" | cut -f1)."
