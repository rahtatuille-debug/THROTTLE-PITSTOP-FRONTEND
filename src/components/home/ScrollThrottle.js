"use client";

// "Scroll is the throttle": a pinned section where scrolling scrubs an image
// sequence on a canvas (smoother on iOS than seeking a video), revs the
// tachometer and fades text beats in at set points.
//
// - Frames come from scripts/make-frames.sh (lib/media.js reads its manifest):
//   portrait "sm" frames on phones, landscape "lg" frames elsewhere.
// - Nothing loads until the visitor scrolls towards the section. Frames then load coarse to
//   fine (every 24th, then every 12th, ...), so scrubbing always has a nearby
//   frame to show while the rest arrive.
// - The draw loop only runs while the section is on screen.
// - With reduced motion (and before scripts run) it's a static key frame with
//   the text and the gauge at the redline, no pinning.
// - The engine sound follows scroll speed, only if the visitor turned sound on.

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "@/components/Icons";
import RevGauge, { IDLE_RPM } from "@/components/home/RevGauge";
import { createEngineSound } from "@/components/intro/engineSound";
import { SEQUENCE_MEDIA } from "@/lib/media";
import { isSoundOn, onSoundChange } from "@/lib/sound";

const BEATS = [
  { from: 0.04, to: 0.27, kicker: "Throttle Pitstop", text: "Kit that earns its keep." },
  { from: 0.3, to: 0.51, kicker: "In store", text: "Helmets. Lights. Gear." },
  { from: 0.54, to: 0.75, kicker: "Workshop", text: "Fitted at the pitstop." },
  { from: 0.79, to: 1.01, kicker: "Karen, Nairobi", text: "Light up the ride home.", cta: true },
];
const FADE = 0.05;
const TOP_RPM = 11800;
const STRIDES = [24, 12, 6, 3, 1];
const PARALLEL = 6;

const { dir, count } = SEQUENCE_MEDIA;
const frameUrl = (size, i) => `${dir}/${size}/${String(i + 1).padStart(4, "0")}.webp`;
const keyIndex = Math.round(SEQUENCE_MEDIA.keyFrame * (count - 1));
const clamp = (v) => Math.min(1, Math.max(0, v));

function beatOpacity(beat, p) {
  if (beat.cta) return clamp((p - beat.from) / FADE);
  return Math.min(clamp((p - beat.from) / FADE), clamp((beat.to - p) / FADE));
}

export default function ScrollThrottle() {
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPinned(!motion.matches && count > 0);
    update();
    motion.addEventListener?.("change", update);
    return () => motion.removeEventListener?.("change", update);
  }, []);

  return pinned ? <Pinned /> : <StaticSequence />;
}

function Beat({ beat, index, style, beatRef }) {
  return (
    <div ref={beatRef} className="max-w-xl" style={style}>
      <p className="eyebrow">{`0${index + 1}`} · {beat.kicker}</p>
      <h2 className="mt-4 font-display uppercase leading-[0.9] tracking-wide text-white bloom" style={{ fontSize: "clamp(2.6rem, 8vw, 6.5rem)" }}>
        {beat.text}
      </h2>
      {beat.cta && (
        <Link href="/shop" className="btn-primary glow-orange mt-8">
          Shop the gear <ArrowRight />
        </Link>
      )}
    </div>
  );
}

function StaticSequence() {
  return (
    <section className="night relative overflow-hidden text-white" aria-label="Scroll is the throttle">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-24 lg:grid-cols-12 lg:items-center">
        <div className="relative aspect-video overflow-hidden lg:col-span-7">
          <Image src={frameUrl("lg", keyIndex)} alt={SEQUENCE_MEDIA.alt} fill sizes="(min-width: 1024px) 58vw, 100vw" className="object-cover" />
        </div>
        <div className="lg:col-span-5">
          <RevGauge className="mx-auto w-full max-w-[14rem]" initialRpm={TOP_RPM} />
        </div>
        <div className="grid gap-12 lg:col-span-12 lg:grid-cols-2">
          {BEATS.map((beat, i) => <Beat key={beat.text} beat={beat} index={i} />)}
        </div>
      </div>
    </section>
  );
}

function Pinned() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const gaugeRef = useRef(null);
  const barRef = useRef(null);
  const beats = useRef([]);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d", { alpha: false });
    const size = window.innerWidth < 768 || window.innerHeight > window.innerWidth * 1.1 ? "sm" : "lg";
    const images = new Array(count);
    let needsDraw = true;
    let drawn = -1;
    let shownP = -1;
    let p = 0;
    let lastP = 0;
    let lastTime = performance.now();
    let frame = 0;
    let running = false;
    let loading = false;
    let disposed = false;
    let engine = null;
    let soundOn = isSoundOn();
    let soundEngaged = false;
    const beatShown = BEATS.map(() => -1);

    // ---- Frames: coarse to fine, a few at a time ----
    function loadFrames() {
      if (loading) return;
      loading = true;
      const order = [];
      const seen = new Set();
      [0, count - 1].concat(...STRIDES.map((s) => Array.from({ length: Math.ceil(count / s) }, (_, k) => k * s)))
        .forEach((i) => { if (i < count && !seen.has(i)) { seen.add(i); order.push(i); } });
      let next = 0;
      const pump = () => {
        if (disposed || next >= order.length) return;
        const i = order[next++];
        const img = new window.Image();
        img.decoding = "async";
        img.src = frameUrl(size, i);
        const done = () => {
          images[i] = img;
          needsDraw = true;
          pump();
        };
        (img.decode ? img.decode() : new Promise((resolve) => { img.onload = resolve; })).then(done, pump);
      };
      for (let k = 0; k < PARALLEL; k += 1) pump();
    }

    function nearest(i) {
      for (let d = 0; d < count; d += 1) {
        if (images[i - d]) return images[i - d];
        if (images[i + d]) return images[i + d];
      }
      return null;
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      needsDraw = true;
    }

    function draw(index) {
      const img = nearest(index);
      if (!img) return;
      const cw = canvas.width;
      const ch = canvas.height;
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
    }

    // ---- Sound (only when the visitor has turned it on) ----
    function syncSound(visible) {
      if (soundOn && visible) {
        if (!engine) engine = createEngineSound();
        engine?.resume();
      } else if (engine) {
        const old = engine;
        engine = null;
        old.fadeOut(0.3);
        window.setTimeout(() => old.stop(), 400);
      }
    }

    function tick(now) {
      if (!running) return;
      const dt = Math.max(0.001, Math.min(0.1, (now - lastTime) / 1000));
      lastTime = now;

      const rect = section.getBoundingClientRect();
      // The engine only runs while the sequence fills the screen, so it never
      // plays under the hero video or the next section.
      const engaged = rect.top < window.innerHeight * 0.4 && rect.bottom > window.innerHeight * 0.6;
      if (engaged !== soundEngaged) {
        soundEngaged = engaged;
        syncSound(engaged);
      }
      const target = clamp(-rect.top / (rect.height - window.innerHeight));
      // A touch of easing so each frame step lands smoothly.
      p += (target - p) * Math.min(1, dt * 14);
      if (Math.abs(target - p) < 0.0005) p = target;

      const index = Math.round(p * (count - 1));
      if (index !== drawn || needsDraw) {
        draw(index);
        drawn = index;
        needsDraw = false;
      }

      if (Math.abs(p - shownP) > 0.0004) {
        gaugeRef.current?.set(IDLE_RPM + (TOP_RPM - IDLE_RPM) * p ** 1.15);
        barRef.current.style.transform = `scaleX(${p})`;
        BEATS.forEach((beat, i) => {
          const o = beatOpacity(beat, p);
          if (Math.abs(o - beatShown[i]) < 0.01) return;
          const el = beats.current[i];
          el.style.opacity = o.toFixed(3);
          el.style.transform = `translate3d(0, ${((1 - o) * 32).toFixed(1)}px, 0)`;
          el.style.visibility = o < 0.01 ? "hidden" : "visible";
          beatShown[i] = o;
        });
        shownP = p;
      }

      if (engine) {
        // Scroll speed is the throttle: faster scrolling, higher revs.
        const speed = Math.abs(p - lastP) / dt;
        engine.update(IDLE_RPM + Math.min(1, speed * 2.2) * 9000 + p * 1500, speed > 0.02);
      }
      lastP = p;
      frame = requestAnimationFrame(tick);
    }

    // Start fetching frames once the section's top is in the lower part of the
    // screen, i.e. the visitor has started scrolling towards it, not on page load.
    const near = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) loadFrames();
    }, { rootMargin: "0px 0px -15% 0px" });
    const onScreen = new IntersectionObserver(([entry]) => {
      const visible = entry.isIntersecting;
      if (!visible) {
        soundEngaged = false;
        syncSound(false);
      }
      if (visible && !running) {
        running = true;
        lastTime = performance.now();
        frame = requestAnimationFrame(tick);
      } else if (!visible && running) {
        running = false;
        cancelAnimationFrame(frame);
      }
    });
    near.observe(section);
    onScreen.observe(section);
    const resizer = new ResizeObserver(resize);
    resizer.observe(canvas);
    resize();

    const stopSound = onSoundChange((on) => {
      soundOn = on;
      syncSound(soundEngaged);
    });
    // Browsers allow sound only after a tap or key press.
    const unlock = () => engine?.resume();
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);

    return () => {
      disposed = true;
      running = false;
      cancelAnimationFrame(frame);
      near.disconnect();
      onScreen.disconnect();
      resizer.disconnect();
      stopSound();
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      engine?.stop();
    };
  }, []);

  return (
    <section ref={sectionRef} className="night relative text-white" style={{ height: "380vh" }} aria-label="Scroll is the throttle">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {/* First frame underneath, until the canvas has drawn */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={frameUrl("sm", 0)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover md:hidden" aria-hidden="true" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={frameUrl("lg", 0)} alt="" loading="lazy" className="absolute inset-0 hidden h-full w-full object-cover md:block" aria-hidden="true" />
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" role="img" aria-label={SEQUENCE_MEDIA.alt} />

        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/40 md:bg-gradient-to-r md:from-black/80 md:via-black/25 md:to-transparent" aria-hidden="true" />

        <div className="absolute right-4 top-24 w-28 sm:w-36 md:right-[6vw] md:top-1/2 md:w-[min(28vw,20rem)] md:-translate-y-1/2">
          <RevGauge ref={gaugeRef} className="w-full" />
        </div>

        <div className="absolute inset-x-6 bottom-20 md:bottom-auto md:left-[6vw] md:right-auto md:top-1/2 md:-translate-y-1/2">
          {BEATS.map((beat, i) => (
            <div key={beat.text} className={i === 0 ? "relative" : "absolute inset-x-0 bottom-0 md:bottom-auto md:top-0"}>
              <Beat
                beat={beat}
                index={i}
                beatRef={(el) => { beats.current[i] = el; }}
                style={{ opacity: 0, visibility: "hidden", willChange: "opacity, transform" }}
              />
            </div>
          ))}
        </div>

        <div className="absolute inset-x-6 bottom-8 flex items-center gap-4 md:inset-x-[6vw]" aria-hidden="true">
          <span className="font-body text-[10px] uppercase tracking-mega text-white/60">Scroll is the throttle</span>
          <span className="h-px flex-1 bg-white/15">
            <span ref={barRef} className="block h-full origin-left bg-throttle-orange" style={{ transform: "scaleX(0)" }} />
          </span>
        </div>
      </div>
    </section>
  );
}
