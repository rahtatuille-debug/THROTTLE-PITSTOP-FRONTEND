// Every cinematic video and image slot on the site, in one place, so staff can
// swap footage without touching components. Files live in /public/media.
// Make new files with the scripts in /scripts (see the README's "Footage"
// section). Each video has a still that shows instantly and stays if the video
// can't load.

import heroManifest from "../../public/media/hero/manifest.json";
import sequenceManifest from "../../public/media/sequence/manifest.json";

// scripts/make-hero.sh writes manifest.json: whether there's a separate phone
// clip, whether the clip plays once (a reveal) or loops, and whether it has
// sound. New footage needs no change here unless the framing below changes.
const hero = {
  phone: heroManifest.phone === true,
  once: heroManifest.once === true,
  audio: heroManifest.audio !== false,
};

export const HERO_MEDIA = {
  // The home page video: a 10-15 s loop, or a short reveal that plays once and
  // holds on its last frame. Under 6 MB at 1080p. Made by scripts/make-hero.sh.
  desktop: {
    webm: "/media/hero/hero-1080.webm",
    mp4: "/media/hero/hero-1080.mp4",
  },
  // Phones (under 768px wide) get their own clip when one has been made with
  // --phone; until then, a smaller copy of the desktop clip.
  mobile: hero.phone
    ? { webm: "/media/hero/hero-phone.webm", mp4: "/media/hero/hero-phone.mp4" }
    : { webm: "/media/hero/hero-720.webm", mp4: "/media/hero/hero-720.mp4" },
  // The opening still, shown at once and while the video loads.
  poster: "/media/hero/hero-poster.jpg",
  posterMobile: hero.phone ? "/media/hero/hero-poster-phone.jpg" : null,
  // A play-once clip's last frame: what visitors see if the video can't play
  // (reduced motion, data saver, autoplay blocked).
  end: hero.once ? "/media/hero/hero-end.jpg" : null,
  endMobile: hero.once && hero.phone ? "/media/hero/hero-end-phone.jpg" : null,
  once: hero.once,
  audio: hero.audio,
  // Framing. desktop "right": the video fills the right of the screen and
  // fades into the background behind the headline (best for one subject, like
  // a helmet); "full": edge to edge. phone "top": the video fills the top of
  // the screen with the headline below it; "full": behind the headline.
  layout: { desktop: "right", phone: "top" },
  // Phones showing the desktop clip: which part of the frame to keep (CSS
  // object-position). The Agera helmet sits a little right of centre.
  phoneFocus: "60% 50%",
  // Describes the still for screen readers (the video itself is decorative).
  posterAlt: "An Axor Agera full-face helmet revealed through smoke",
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
