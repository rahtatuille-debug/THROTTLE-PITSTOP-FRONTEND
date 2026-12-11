"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const SESSION_KEY = "throttle-loading-seen";
const LIGHT_COUNT = 5;
const INTRO_MS = 300;
const LIGHT_INTERVAL_MS = 500;
const HOLD_MS = 700;
const GO_PAUSE_MS = 200;
const SLIDE_MS = 500;
const FADE_MS = 300;
const DEADLINE_MS = 5000;
const FRAME_MARGIN_MS = 75;

const LIGHTS_OUT_MS = INTRO_MS + LIGHT_COUNT * LIGHT_INTERVAL_MS + HOLD_MS;
const REVEAL_MS = LIGHTS_OUT_MS + GO_PAUSE_MS;

// Set the first-visit flag before the home page paints. The overlay also
// has a CSS deadline so it clears even if hydration is delayed.
export function LoadingLightsBootstrap() {
  return (
    <script dangerouslySetInnerHTML={{ __html: `
      try {
        if (!sessionStorage.getItem("${SESSION_KEY}")) {
          sessionStorage.setItem("${SESSION_KEY}", "1");
          if (location.pathname === "/") {
            document.documentElement.dataset.loadingLights = performance.now();
          }
        }
      } catch {}
    ` }} />
  );
}

export function reportHeroMediaReady() {
  const root = document.documentElement;
  if (root.dataset.loadingLights === undefined || root.dataset.heroMediaReady !== undefined) return;
  root.dataset.heroMediaReady = performance.now();
  window.dispatchEvent(new Event("hero-media-ready"));
}

export default function LoadingLights() {
  const pathname = usePathname();
  const cover = useRef(null);
  const [phase, setPhase] = useState("lighting");
  const [readyAt, setReadyAt] = useState(null);

  useEffect(() => {
    const root = document.documentElement;
    if (pathname !== "/") {
      delete root.dataset.loadingLights;
      return;
    }
    function sync() {
      if (root.dataset.heroMediaReady !== undefined) {
        setReadyAt(Number(root.dataset.heroMediaReady));
      }
    }
    sync();
    window.addEventListener("hero-media-ready", sync);
    return () => window.removeEventListener("hero-media-ready", sync);
  }, [pathname]);

  useEffect(() => {
    const root = document.documentElement;
    const started = root.dataset.loadingLights;
    if (started === undefined) return;

    const timers = [];
    let frame;
    function schedule() {
      const animation = cover.current?.getAnimations()[0];
      // The lights and fallback start at the first styled paint, which can
      // come after the bootstrap script when CSS is still downloading.
      if (animation && animation.startTime === null) {
        frame = window.requestAnimationFrame(schedule);
        return;
      }
      const start = animation?.startTime ?? Number(started);
      const elapsed = () => performance.now() - start;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const exitDuration = reduced ? FADE_MS : SLIDE_MS;
      const latestExit = DEADLINE_MS - FRAME_MARGIN_MS - exitDuration;
      const readyElapsed = readyAt === null ? Infinity : readyAt - start;
      const earliestExit = reduced ? 0 : REVEAL_MS;
      const exitAt = Math.min(Math.max(readyElapsed, earliestExit), latestExit);

      function at(time, callback) {
        timers.push(window.setTimeout(callback, Math.max(0, time - elapsed())));
      }
      if (elapsed() >= DEADLINE_MS) {
        delete root.dataset.loadingLights;
        return;
      }
      at(exitAt, () => setPhase("exiting"));
      at(exitAt + exitDuration, () => {
        delete root.dataset.loadingLights;
        setPhase("done");
      });
    }
    frame = window.requestAnimationFrame(schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      timers.forEach(window.clearTimeout);
    };
  }, [readyAt, pathname]);

  if (phase === "done") return null;
  return (
    <div
      ref={cover}
      className="loading-cover pointer-events-none fixed inset-0 z-50"
      data-phase={phase}
      style={{
        "--loading-deadline": `${DEADLINE_MS}ms`,
        "--loading-slide": `${SLIDE_MS}ms`,
        "--loading-fade": `${FADE_MS}ms`,
        "--lights-out": `${LIGHTS_OUT_MS}ms`,
      }}
    >
      <div className="loading-panel absolute inset-0 grid place-items-center bg-throttle-loading-black">
        <div aria-hidden="true" className="loading-signals flex gap-[clamp(0.75rem,3vw,2.25rem)]">
          {Array.from({ length: LIGHT_COUNT }, (_, index) => (
            <span key={index} className="relative size-[clamp(2.1rem,12vw,6.5rem)] rounded-full bg-throttle-signal-off">
              <span className="loading-signal absolute inset-0 rounded-full bg-throttle-signal-red" style={{ "--signal-delay": `${INTRO_MS + (index + 1) * LIGHT_INTERVAL_MS}ms` }} />
            </span>
          ))}
        </div>
        <span className="sr-only" role="status" aria-live="polite">Loading</span>
      </div>
    </div>
  );
}
