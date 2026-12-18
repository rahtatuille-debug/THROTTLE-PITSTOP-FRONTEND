#!/usr/bin/env bash
# Turn a clip into the home hero's video files and poster.
#
#   scripts/make-hero.sh <clip> [start-seconds] [length-seconds] [poster-seconds]
#   scripts/make-hero.sh --phone <clip> [start-seconds] [length-seconds] [poster-seconds] [focus]
#   scripts/make-hero.sh --no-phone
#
#   poster-seconds  which moment of the loop to use as the still, counted from
#                   start (default 1, so a fade-in from black isn't picked)
#   focus           phone only: where the 9:16 crop sits across a wider clip,
#                   0 = left edge, 0.5 = centre (default), 1 = right edge.
#                   Ignored for a clip that's already portrait.
#
# Desktop (no flag) writes to public/media/hero/:
#   hero-1080.mp4 / .webm   1920x1080 (16:9), aim under 6 MB
#   hero-720.mp4  / .webm   1280x720, used on phones until a phone clip is made
#   hero-poster.jpg         a still from the loop, shown instantly and if the video fails
#
# --phone writes a separate portrait loop for phones:
#   hero-phone.mp4 / .webm  720x1280 (9:16), aim under 3 MB
#   hero-poster-phone.jpg   its still
# and switches phones over to it in manifest.json. --no-phone switches phones
# back to the desktop clip (the files stay until you delete them).
#
# Audio is kept for the "Sound on" toggle. Needs ffmpeg with libx264 and libvpx-vp9.
set -euo pipefail

out="$(cd "$(dirname "$0")/.." && pwd)/public/media/hero"
mkdir -p "$out"

write_manifest() {
  printf '{ "phone": %s }\n' "$1" > "$out/manifest.json"
}

encode() { # encode <src> <start> <length> <filter> <h264-rate> <vp9-rate> <name>
  ffmpeg -hide_banner -loglevel error -y -ss "$2" -t "$3" -i "$1" -vf "$4,fps=30" \
    -c:v libx264 -profile:v high -pix_fmt yuv420p -preset slow -b:v "$5" -maxrate "$5" -bufsize "$5" \
    -movflags +faststart -c:a aac -b:a 96k "$out/$7.mp4"
  ffmpeg -hide_banner -loglevel error -y -ss "$2" -t "$3" -i "$1" -vf "$4,fps=30" \
    -c:v libvpx-vp9 -b:v "$6" -maxrate "$5" -row-mt 1 -deadline good -cpu-used 2 -pix_fmt yuv420p \
    -c:a libopus -b:a 80k "$out/$7.webm"
}

if [ "${1:-}" = "--no-phone" ]; then
  write_manifest false
  echo "Phones now use the desktop clip. Rebuild and redeploy to apply."
  exit 0
fi

phone=false
if [ "${1:-}" = "--phone" ]; then phone=true; shift; fi

src=${1:?usage: scripts/make-hero.sh [--phone] <clip> [start-seconds] [length-seconds] [poster-seconds] [focus]}
start=${2:-0}
length=${3:-12}
poster_at=$(awk -v s="$start" -v p="${4:-1}" 'BEGIN { print s + p }')

if [ "$phone" = true ]; then
  focus=${5:-0.5}
  # Scale so the clip covers 720x1280, then cut the 9:16 window at `focus`.
  crop="scale=720:1280:force_original_aspect_ratio=increase:flags=lanczos,crop=720:1280:(iw-720)*${focus}:(ih-1280)/2"
  # VP9 needs about three quarters of H.264's bitrate for the same look.
  encode "$src" "$start" "$length" "$crop" 1800k 1350k hero-phone
  ffmpeg -hide_banner -loglevel error -y -ss "$poster_at" -i "$src" -frames:v 1 -vf "$crop" -q:v 3 "$out/hero-poster-phone.jpg"
  write_manifest true
  ls -lh "$out"/hero-phone.* "$out"/hero-poster-phone.jpg
  echo "Done. Phones now get hero-phone. Check hero-phone.mp4 is under about 3 MB."
  exit 0
fi

crop="scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080"
encode "$src" "$start" "$length" "$crop" 3200k 2400k hero-1080
encode "$src" "$start" "$length" "$crop,scale=1280:720:flags=lanczos" 1600k 1200k hero-720
ffmpeg -hide_banner -loglevel error -y -ss "$poster_at" -i "$src" -frames:v 1 -vf "$crop" -q:v 3 "$out/hero-poster.jpg"
[ -f "$out/manifest.json" ] || write_manifest false

ls -lh "$out"
echo "Done. Check hero-1080.mp4 is under about 6 MB; if not, shorten the loop or lower the rate in this script."
