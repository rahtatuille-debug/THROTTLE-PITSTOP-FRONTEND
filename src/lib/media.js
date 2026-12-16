// Every cinematic video and image slot on the site, in one place, so staff can
// swap footage without touching components. Files live in /public/media.
// Make new files with the scripts in /scripts (see the README's "Footage"
// section). Each video has a still that shows instantly and stays if the video
// can't load.

import sequenceManifest from "../../public/media/sequence/manifest.json";

export const HERO_MEDIA = {
  // Full-screen loop on the home page: muted, 10-15 s, under 6 MB at 1080p.
  // Made by scripts/make-hero.sh.
  desktop: {
    webm: "/media/hero/hero-1080.webm",
    mp4: "/media/hero/hero-1080.mp4",
  },
  mobile: {
    webm: "/media/hero/hero-720.webm",
    mp4: "/media/hero/hero-720.mp4",
  },
  poster: "/media/hero/hero-poster.jpg",
  // Describes the poster for screen readers (the video itself is decorative).
  posterAlt: "Motorbikes at the Throttle Pitstop, Karen, at night",
};

export const SEQUENCE_MEDIA = {
  // "Scroll is the throttle": the frames the home page scrubs as you scroll.
  // Made by scripts/make-frames.sh, which also writes manifest.json (frame count
  // and sizes, read here at build time), so a new clip needs no change here.
  dir: "/media/sequence",
  ...sequenceManifest,
  // Which frame to show when motion is reduced, from 0 (first) to 1 (last).
  keyFrame: 1,
  alt: "Close-up of an auxiliary light switching on, on a BMW F 800 GS",
};
