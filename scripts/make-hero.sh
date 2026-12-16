#!/usr/bin/env bash
# Turn any clip into the home hero's video files and poster.
#
#   scripts/make-hero.sh <clip> [start-seconds] [length-seconds] [poster-seconds]
#
#   poster-seconds  which moment of the loop to use as the still, counted from
#                   start (default 1, so a fade-in from black isn't picked)
#
# Writes to public/media/hero/:
#   hero-1080.mp4 / hero-1080.webm   desktop, 1920x1080, aim under 6 MB
#   hero-720.mp4  / hero-720.webm    phones, 1280x720
#   hero-poster.jpg                  a still from the loop, shown instantly and if the video fails
# The clip is muted-safe (the audio track is kept for the "Sound on" toggle) and
# cropped to 16:9. Needs ffmpeg with libx264 and libvpx-vp9.
set -euo pipefail

src=${1:?usage: scripts/make-hero.sh <clip> [start-seconds] [length-seconds]}
start=${2:-0}
length=${3:-12}
poster_at=$(awk -v s="$start" -v p="${4:-1}" 'BEGIN { print s + p }')
out="$(cd "$(dirname "$0")/.." && pwd)/public/media/hero"
mkdir -p "$out"

crop="scale=-2:1080:flags=lanczos,crop=1920:1080"
for size in 1080 720; do
  # VP9 needs about three quarters of H.264's bitrate for the same look.
  if [ "$size" = 1080 ]; then vf="$crop"; rate=3200k; vp9=2400k; else vf="$crop,scale=1280:720:flags=lanczos"; rate=1600k; vp9=1200k; fi
  ffmpeg -hide_banner -loglevel error -y -ss "$start" -t "$length" -i "$src" -vf "$vf,fps=30" \
    -c:v libx264 -profile:v high -pix_fmt yuv420p -preset slow -b:v "$rate" -maxrate "$rate" -bufsize "$rate" \
    -movflags +faststart -c:a aac -b:a 96k "$out/hero-$size.mp4"
  ffmpeg -hide_banner -loglevel error -y -ss "$start" -t "$length" -i "$src" -vf "$vf,fps=30" \
    -c:v libvpx-vp9 -b:v "$vp9" -maxrate "$rate" -row-mt 1 -deadline good -cpu-used 2 -pix_fmt yuv420p \
    -c:a libopus -b:a 80k "$out/hero-$size.webm"
done
ffmpeg -hide_banner -loglevel error -y -ss "$poster_at" -i "$src" -frames:v 1 -vf "$crop" -q:v 3 "$out/hero-poster.jpg"

ls -lh "$out"
echo "Done. Check hero-1080.mp4 is under about 6 MB; if not, shorten the loop or lower the rate in this script."
