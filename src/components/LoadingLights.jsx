"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const SESSION_KEY = "throttle-loading-seen";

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

const LAST_LIGHT_MS = 640;
const EARLY_HOLD_MS = 100;
const DARK_BEAT_MS = 32;
const SLIDE_MS = 400;
const FADE_MS = 200;
const DEADLINE_MS = 1900;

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
      const latestLightsOut = DEADLINE_MS - exitDuration - (reduced ? 0 : DARK_BEAT_MS);
      const readyElapsed = readyAt === null ? Infinity : readyAt - start;
      const earliestLightsOut = LAST_LIGHT_MS + EARLY_HOLD_MS;
      const lightsOut = reduced
        ? Math.min(readyElapsed, latestLightsOut)
        : Math.min(Math.max(readyElapsed, earliestLightsOut), latestLightsOut);

      function at(time, callback) {
        timers.push(window.setTimeout(callback, Math.max(0, time - elapsed())));
      }
      if (elapsed() >= DEADLINE_MS) {
        delete root.dataset.loadingLights;
        return;
      }
      if (!reduced) at(lightsOut, () => setPhase("dark"));
      const exitAt = lightsOut + (reduced ? 0 : DARK_BEAT_MS);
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
    <div ref={cover} className="loading-cover pointer-events-none fixed inset-0 z-50" data-phase={phase}>
      <div className="loading-panel absolute inset-0 grid place-items-center bg-throttle-ink">
        <div aria-hidden="true" className="loading-signals flex gap-[clamp(0.75rem,3vw,2.25rem)]">
          {Array.from({ length: 5 }, (_, index) => (
            <span key={index} className="relative size-[clamp(2.1rem,12vw,6.5rem)] rounded-full bg-throttle-signal-off">
              <span className="loading-signal absolute inset-0 rounded-full bg-throttle-signal-red" style={{ "--signal-delay": `${index * 160}ms` }} />
            </span>
          ))}
        </div>
        <span className="sr-only" role="status" aria-live="polite">Loading</span>
      </div>
    </div>
  );
}
