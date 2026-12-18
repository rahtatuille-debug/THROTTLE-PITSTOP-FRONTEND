#!/usr/bin/env bash
# Turn a clip into the home hero's video files and stills.
#
#   scripts/make-hero.sh [--once] <clip> [start-seconds] [length-seconds] [poster-seconds]
#   scripts/make-hero.sh --phone <clip> [start-seconds] [length-seconds] [poster-seconds] [focus]
#   scripts/make-hero.sh --no-phone
#
#   --once          play the clip once and hold on its last frame (a reveal),
#                   instead of looping it. Use poster-seconds 0 so the page
#                   opens on the clip's first frame.
#   poster-seconds  which moment to use as the opening still, counted from
#                   start (default 1, so a loop's fade-in from black isn't picked)
#   focus           phone only: where the crop sits across a wider clip,
#                   0 = left edge, 0.5 = centre (default), 1 = right edge
#
# Desktop (no --phone) writes to public/media/hero/:
#   hero-1080.mp4 / .webm   1920x1080 (16:9), aim under 6 MB
#   hero-720.mp4  / .webm   1280x720, used on phones unless a phone clip is made
#   hero-poster.jpg         the opening still, shown instantly
#   hero-end.jpg            the last frame: the still for --once clips when the
#                           video can't play (reduced motion, data saver, errors)
#
# --phone writes a separate portrait clip for phones (4:5, 864x1080), with
# hero-poster-phone.jpg and hero-end-phone.jpg, and switches phones to it.
# --no-phone switches phones back to the desktop clip.
#
# Settings go in manifest.json (phone, once, audio), read by src/lib/media.js.
# Needs ffmpeg and ffprobe with libx264 and libvpx-vp9.
set -euo pipefail

out="$(cd "$(dirname "$0")/.." && pwd)/public/media/hero"
mkdir -p "$out"
manifest="$out/manifest.json"

# setting <key> [default]: read a true/false value from manifest.json
setting() {
  local value
  value=$(sed -n "s/.*\"$1\": *\(true\|false\).*/\1/p" "$manifest" 2>/dev/null || true)
  echo "${value:-${2:-false}}"
}

# save <key> <true|false>: change one setting, keep the others
save() {
  local phone once audio
  phone=$(setting phone); once=$(setting once); audio=$(setting audio true)
  case "$1" in phone) phone=$2 ;; once) once=$2 ;; audio) audio=$2 ;; esac
  printf '{ "phone": %s, "once": %s, "audio": %s }\n' "$phone" "$once" "$audio" > "$manifest"
}

encode() { # encode <src> <start> <length> <filter> <h264-rate> <vp9-rate> <name>
  ffmpeg -hide_banner -loglevel error -y -ss "$2" -t "$3" -i "$1" -vf "$4,fps=30" \
    -c:v libx264 -profile:v high -pix_fmt yuv420p -preset slow -b:v "$5" -maxrate "$5" -bufsize "$5" \
    -movflags +faststart -c:a aac -b:a 96k "$out/$7.mp4"
  ffmpeg -hide_banner -loglevel error -y -ss "$2" -t "$3" -i "$1" -vf "$4,fps=30" \
    -c:v libvpx-vp9 -b:v "$6" -maxrate "$5" -row-mt 1 -deadline good -cpu-used 2 -pix_fmt yuv420p \
    -c:a libopus -b:a 80k "$out/$7.webm"
}

still() { # still <src> <seconds> <filter> <file>
  ffmpeg -hide_banner -loglevel error -y -ss "$2" -i "$1" -frames:v 1 -vf "$3" -q:v 3 "$out/$4"
}

if [ "${1:-}" = "--no-phone" ]; then
  save phone false
  echo "Phones now use the desktop clip. Rebuild and redeploy to apply."
  exit 0
fi

phone=false; once=false
while [ "${1:-}" = "--phone" ] || [ "${1:-}" = "--once" ]; do
  [ "$1" = "--phone" ] && phone=true
  [ "$1" = "--once" ] && once=true
  shift
done

src=${1:?usage: scripts/make-hero.sh [--once|--phone] <clip> [start-seconds] [length-seconds] [poster-seconds] [focus]}
start=${2:-0}
length=${3:-12}
poster_at=$(awk -v s="$start" -v p="${4:-1}" 'BEGIN { print s + p }')
duration=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$src")
# The last frame of the part used: a hair before its end, or the clip's end.
end_at=$(awk -v s="$start" -v l="$length" -v d="$duration" 'BEGIN { e = s + l; if (e > d) e = d; print e - 0.1 }')

if [ "$phone" = true ]; then
  focus=${5:-0.5}
  crop="scale=864:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=864:1080:(iw-864)*${focus}:(ih-1080)/2"
  # VP9 needs about three quarters of H.264's bitrate for the same look.
  encode "$src" "$start" "$length" "$crop" 2000k 1500k hero-phone
  still "$src" "$poster_at" "$crop" hero-poster-phone.jpg
  still "$src" "$end_at" "$crop" hero-end-phone.jpg
  save phone true
  ls -lh "$out"/hero-phone.* "$out"/hero-*-phone.jpg
  echo "Done. Phones now get hero-phone. Check hero-phone.mp4 is under about 3 MB."
  exit 0
fi

crop="scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080"
encode "$src" "$start" "$length" "$crop" 3200k 2400k hero-1080
encode "$src" "$start" "$length" "$crop,scale=1280:720:flags=lanczos" 1600k 1200k hero-720
still "$src" "$poster_at" "$crop" hero-poster.jpg
still "$src" "$end_at" "$crop" hero-end.jpg
save once "$once"
# No sound track, no "Sound on" button.
if [ -n "$(ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$src")" ]; then save audio true; else save audio false; fi

ls -lh "$out"
cat "$manifest"
echo "Done. Check hero-1080.mp4 is under about 6 MB; if not, shorten the clip or lower the rate in this script."
