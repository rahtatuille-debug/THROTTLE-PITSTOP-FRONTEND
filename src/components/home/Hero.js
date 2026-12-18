"use client";

// Full-screen cinematic hero: an edge-to-edge muted video loop over a poster
// still, letterbox bars that open like a film starting, and the headline
// revealed line by line. The poster is the first paint (and stays if the video
// can't play); the video only loads on screens that want motion. Footage paths
// live in lib/media.js.

import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "@/components/Icons";
import { HERO_MEDIA } from "@/lib/media";
import { isSoundOn, onSoundChange, setSoundOn } from "@/lib/sound";
import useIntroDone from "@/lib/useIntroDone";

const LINES = [
  { text: "GEAR THAT", className: "text-white" },
  { text: "EARNS ITS", className: "text-outline text-white" },
  { text: "KEEP", className: "text-throttle-orange bloom-orange" },
];

const FADE_MS = 700;
const PHONE_QUERY = "(max-width: 767px)";

// A still for the hero. With a phone version, a <picture> lets the browser
// download only the one that fits the screen.
function HeroStill({ src, srcMobile, alt, priority = false }) {
  if (!srcMobile) {
    return <Image src={src} alt={alt} fill priority={priority} sizes="100vw" className="object-cover object-[var(--hero-focus)] lg:object-center" />;
  }
  const common = { alt, fill: true, priority, sizes: "100vw" };
  const { props: { srcSet: desktop } } = getImageProps({ ...common, src });
  const { props: { srcSet: phone, ...rest } } = getImageProps({ ...common, src: srcMobile });
  return (
    <picture>
      <source media="(min-width: 768px)" srcSet={desktop} sizes="100vw" />
      <source media={PHONE_QUERY} srcSet={phone} sizes="100vw" />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from rest */}
      <img {...rest} className="object-cover" />
    </picture>
  );
}

// Where the video sits (see HERO_MEDIA.layout). Phones and tablets held
// upright use the phone framing; the desktop framing starts at 1024px. The
// frame classes in globals.css fade its edge into the background.
const FRAME = [
  HERO_MEDIA.layout.phone === "top" ? "hero-frame-top inset-x-0 top-0 h-[60svh]" : "inset-0",
  HERO_MEDIA.layout.desktop === "right"
    ? "hero-frame-right lg:inset-y-0 lg:left-[18%] lg:right-0 lg:h-auto lg:w-auto"
    : "lg:inset-0 lg:h-auto lg:w-auto",
].join(" ");

export default function Hero() {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const progressRef = useRef(null);
  const fadeRef = useRef(0);
  // Hold the letterbox and type reveal until the rev-to-enter intro has gone.
  const started = useIntroDone();
  const [playing, setPlaying] = useState(false);
  const [hasVideo, setHasVideo] = useState(false);
  const [soundOn, setSoundState] = useState(false);
  // A play-once clip that can't play shows its last frame instead.
  const [still, setStill] = useState(false);

  // Load and play the loop: the phone-sized file on small screens, nothing at
  // all when motion is reduced or the visitor is saving data. Held until the
  // rev-to-enter intro has gone, so it doesn't compete with it for bandwidth.
  useEffect(() => {
    const video = videoRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = navigator.connection?.saveData;
    if (!video || !started) return undefined;
    if (reduced || saveData) {
      setStill(HERO_MEDIA.once);
      return undefined;
    }

    const files = window.matchMedia(PHONE_QUERY).matches ? HERO_MEDIA.mobile : HERO_MEDIA.desktop;
    [["webm", "video/webm"], ["mp4", "video/mp4"]].forEach(([key, type]) => {
      if (!files[key]) return;
      const source = document.createElement("source");
      source.src = files[key];
      source.type = type;
      video.appendChild(source);
    });
    setHasVideo(true);
    video.load();

    let visible = true;
    let frame;
    const tickProgress = () => {
      if (video.duration && progressRef.current) {
        progressRef.current.style.transform = `scaleX(${video.currentTime / video.duration})`;
      }
      frame = requestAnimationFrame(tickProgress);
    };
    const onPlaying = () => {
      setPlaying(true);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(tickProgress);
    };
    const onPause = () => cancelAnimationFrame(frame);
    const onError = () => {
      setHasVideo(false);
      setStill(HERO_MEDIA.once);
    };
    // A reveal ends on its last frame and stays there.
    const onEnded = () => {
      cancelAnimationFrame(frame);
      if (progressRef.current) progressRef.current.style.transform = "scaleX(1)";
    };
    video.addEventListener("playing", onPlaying);
    video.addEventListener("pause", onPause);
    video.addEventListener("ended", onEnded);
    video.lastElementChild?.addEventListener("error", onError);
    // Autoplay blocked (some data-saving and low-power modes): a reveal shows
    // its last frame; a loop keeps its poster.
    video.play().catch(() => setStill(HERO_MEDIA.once));

    // Pause while scrolled away, to save battery and data. A finished reveal
    // stays on its last frame rather than starting again.
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (video.ended) return;
      if (visible) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(sectionRef.current);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("ended", onEnded);
    };
  }, [started]);

  // Sound: fade the video's own audio in or out. Browsers only allow sound
  // after a tap or key press, so a remembered "on" waits for the first one.
  useEffect(() => {
    if (!started || !hasVideo) return undefined;
    const video = videoRef.current;

    function fadeTo(target) {
      cancelAnimationFrame(fadeRef.current);
      const from = video.muted ? 0 : video.volume;
      const begin = performance.now();
      if (target > 0) {
        video.volume = from;
        video.muted = false;
      }
      const step = (now) => {
        const t = Math.min(1, (now - begin) / FADE_MS);
        video.volume = from + (target - from) * t;
        if (t < 1) fadeRef.current = requestAnimationFrame(step);
        else if (target === 0) video.muted = true;
      };
      fadeRef.current = requestAnimationFrame(step);
    }

    const apply = (on) => {
      setSoundState(on);
      fadeTo(on ? 0.8 : 0);
    };

    let unlock = null;
    if (isSoundOn()) {
      setSoundState(true);
      unlock = () => {
        if (isSoundOn()) fadeTo(0.8);
        window.removeEventListener("pointerdown", unlock);
        window.removeEventListener("keydown", unlock);
      };
      window.addEventListener("pointerdown", unlock);
      window.addEventListener("keydown", unlock);
    }
    const stop = onSoundChange(apply);
    return () => {
      stop();
      cancelAnimationFrame(fadeRef.current);
      if (unlock) {
        window.removeEventListener("pointerdown", unlock);
        window.removeEventListener("keydown", unlock);
      }
    };
  }, [started, hasVideo]);

  return (
    <section
      ref={sectionRef}
      className={`hero-cinematic night relative isolate flex min-h-[100svh] items-end overflow-hidden bg-throttle-ink text-white ${
        HERO_MEDIA.layout.phone === "top" ? "pt-[48svh] lg:pt-40" : "pt-36 md:pt-40"
      } ${started ? "is-started" : ""}`}
      style={HERO_MEDIA.posterMobile ? undefined : { "--hero-focus": HERO_MEDIA.phoneFocus }}
    >
      {/* Poster first (the page's first paint), video fades in over it once it plays */}
      <div className={`absolute ${FRAME}`}>
        <HeroStill src={HERO_MEDIA.poster} srcMobile={HERO_MEDIA.posterMobile} alt={HERO_MEDIA.posterAlt} priority />
        {still && HERO_MEDIA.end && <HeroStill src={HERO_MEDIA.end} srcMobile={HERO_MEDIA.endMobile} alt="" />}
        <video
          ref={videoRef}
          className={`absolute inset-0 h-full w-full object-cover object-[var(--hero-focus)] transition-opacity duration-1000 lg:object-center ${playing ? "opacity-100" : "opacity-0"}`}
          muted
          loop={!HERO_MEDIA.once}
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          disablePictureInPicture
        />
      </div>

      {/* Legibility: a dark fall-off at the bottom and a little at the top for the header */}
      <div className="absolute inset-0 bg-gradient-to-t from-throttle-ink via-throttle-ink/55 to-transparent" aria-hidden="true" />
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-throttle-ink/70 to-transparent" aria-hidden="true" />
      <div className="hero-grain grain absolute inset-0" aria-hidden="true" />

      {/* Letterbox bars that open on load */}
      <div className="letterbox letterbox-top" aria-hidden="true" />
      <div className="letterbox letterbox-bottom" aria-hidden="true" />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-20 md:pb-32">
        <p className="hero-fade eyebrow" style={{ "--d": "200ms" }}>Anwar Centre · Karen · Nairobi</p>
        <h1
          className="mt-4 font-display uppercase md:mt-5 leading-[0.86] tracking-wide"
          style={{ fontSize: "clamp(3.4rem, min(18vw, 13svh), 11.5rem)" }}
        >
          {LINES.map((line, i) => (
            <span key={line.text} className="block overflow-hidden pb-[0.04em]">
              <span className={`hero-line block ${line.className}`} style={{ "--d": `${350 + i * 160}ms` }}>
                {line.text}
              </span>
            </span>
          ))}
        </h1>
        <p className="hero-fade mt-4 max-w-md font-body md:mt-6 text-base leading-relaxed text-white/75 md:text-lg" style={{ "--d": "900ms" }}>
          Riding gear and a workshop for Nairobi riders, all at one stop in Karen.
        </p>
        <div className="hero-fade mt-6 flex flex-wrap gap-3 md:mt-8 md:gap-4" style={{ "--d": "1050ms" }}>
          <Link href="/shop" className="btn-primary glow-orange whitespace-nowrap px-4 py-3.5 text-xs tracking-[0.12em] md:px-8 md:py-4 md:text-sm md:tracking-[0.14em]">
            Shop gear <ArrowRight />
          </Link>
          <Link href="/contact" className="btn-ghost-light whitespace-nowrap px-4 py-3.5 text-xs tracking-[0.12em] md:px-8 md:py-4 md:text-sm md:tracking-[0.14em]">
            Visit the pitstop
          </Link>
        </div>
      </div>

      {/* Sound toggle, bottom-left (only for a clip with sound) */}
      {hasVideo && HERO_MEDIA.audio && (
        <button
          type="button"
          onClick={() => setSoundOn(!soundOn)}
          className="hero-fade absolute bottom-6 left-6 z-20 flex items-center gap-2 font-body text-[11px] font-semibold uppercase tracking-[0.25em] text-white/70 transition-colors hover:text-white focus:outline-none focus-visible:text-white focus-visible:underline md:left-8"
          style={{ "--d": "1300ms" }}
        >
          <SoundBars on={soundOn} />
          {soundOn ? "Sound off" : "Sound on"}
        </button>
      )}

      {/* Slow scroll cue */}
      <div className="hero-fade absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 md:flex" style={{ "--d": "1500ms" }} aria-hidden="true">
        <span className="font-body text-[10px] uppercase tracking-mega text-white/45">Scroll</span>
        <span className="h-10 w-px overflow-hidden bg-white/15">
          <span className="block h-1/2 w-full bg-throttle-orange animate-scroll-line" />
        </span>
      </div>

      {/* Loop progress (a reveal just plays once, so it has none) */}
      {hasVideo && !HERO_MEDIA.once && (
        <div className="absolute inset-x-0 bottom-0 z-20 h-px bg-white/10" aria-hidden="true">
          <div ref={progressRef} className="h-full origin-left bg-throttle-orange/80" style={{ transform: "scaleX(0)" }} />
        </div>
      )}
    </section>
  );
}

function SoundBars({ on }) {
  return (
    <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
      {[0.5, 1, 0.7, 0.35].map((h, i) => (
        <span
          key={i}
          className={`w-[2px] bg-current ${on ? "animate-sound-bar" : ""}`}
          style={{ height: on ? undefined : `${h * 30}%`, animationDelay: `${i * 120}ms` }}
        />
      ))}
    </span>
  );
}
