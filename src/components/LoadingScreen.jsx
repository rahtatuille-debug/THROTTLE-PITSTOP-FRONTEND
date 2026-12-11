"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const MIN_DURATION_MS = 2500;
const MAX_DURATION_MS = 5000;
const SPIN_PERIOD_MS = 1400;
const EXIT_DURATION_MS = 600;
const HOLD_DURATION_MS = 250;
const SPIN_SETTLE_MS = 350;
const REDUCED_EXIT_MS = 300;
const BAR_FINISH_MS = 450;
const PROGRESS_EASE_MS = 180;
const CREEP_DURATION_MS = 1200;
const SESSION_KEY = "throttle-loading-screen-seen";
const DEADLINE_EVENT = "throttle-loading-deadline";

// Runs before paint; without JavaScript the overlay stays hidden. The deadline
// also clears it if the application bundle is slow or fails to hydrate.
export function LoadingScreenBootstrap() {
  return <>
    <style>{`
      .loading-screen { display: none; }
      html[data-loading-screen] .loading-screen { display: grid; }
      html[data-loading-screen] body { overflow: hidden; }
    `}</style>
    <script dangerouslySetInnerHTML={{ __html: `
    (() => {
      let seen = false;
      try { seen = sessionStorage.getItem("${SESSION_KEY}") === "1"; } catch {}
      if (seen) return;
      const root = document.documentElement;
      root.dataset.loadingScreen = performance.now();
      setTimeout(() => {
        delete root.dataset.loadingScreen;
        try { sessionStorage.setItem("${SESSION_KEY}", "1"); } catch {}
        window.dispatchEvent(new Event("${DEADLINE_EVENT}"));
      }, ${MAX_DURATION_MS});
    })();
  ` }} />
  </>;
}

const easeOut = (value) => 1 - (1 - value) ** 3;
const easeInOut = (value) => value < 0.5 ? 4 * value ** 3 : 1 - (-2 * value + 2) ** 3 / 2;
const clamp = (value) => Math.min(1, Math.max(0, value));

export default function LoadingScreen() {
  const pathname = usePathname();
  const firstPath = useRef(pathname);
  const finishRef = useRef(() => {});
  const panel = useRef(null);
  const logo = useRef(null);
  const bar = useRef(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.loadingScreen === undefined) {
      setVisible(false);
      return;
    }
    const started = Number(root.dataset.loadingScreen);
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = preference.matches;
    let stopped = false;
    let frame;
    let completed = 0;
    let progress = 0;
    let previous = performance.now();
    let completionStarted = null;
    let completionFrom = 0;
    let fullAt = Infinity;
    const cleanups = [];

    function finish() {
      if (stopped) return;
      stopped = true;
      window.cancelAnimationFrame(frame);
      delete root.dataset.loadingScreen;
      try { sessionStorage.setItem(SESSION_KEY, "1"); } catch {}
      setVisible(false);
    }
    finishRef.current = finish;
    const taskDone = () => { if (!stopped) completed += 1; };
    const syncMotion = () => { reduced = preference.matches; };
    preference.addEventListener("change", syncMotion);
    window.addEventListener(DEADLINE_EVENT, finish);
    const deadline = window.setTimeout(finish, Math.max(0, MAX_DURATION_MS - (performance.now() - started)));

    Promise.resolve(document.fonts?.ready).then(taskDone, taskDone);
    if (document.readyState === "complete") taskDone();
    else {
      window.addEventListener("load", taskDone, { once: true });
      cleanups.push(() => window.removeEventListener("load", taskDone));
    }

    // The current hero is an SVG, so this task resolves immediately. Images or
    // video posters placed in the hero later are requested eagerly underneath.
    const media = [...document.querySelectorAll("[data-loading-hero] img, [data-loading-hero] video[poster]")];
    Promise.all(media.map((element) => new Promise((resolve) => {
      const image = element.tagName === "VIDEO" ? new window.Image() : element;
      image.loading = "eager";
      image.fetchPriority = "high";
      const settle = () => resolve();
      image.addEventListener("load", settle, { once: true });
      image.addEventListener("error", settle, { once: true });
      cleanups.push(() => {
        image.removeEventListener("load", settle);
        image.removeEventListener("error", settle);
      });
      if (element.tagName === "VIDEO") image.src = element.poster;
      if (image.complete) resolve();
    }))).then(taskDone, taskDone);

    function tick(now) {
      if (stopped) return;
      const elapsed = now - started;
      const delta = Math.max(0, now - previous);
      previous = now;
      const exitDuration = reduced ? REDUCED_EXIT_MS : EXIT_DURATION_MS;
      const settleDuration = reduced ? 0 : SPIN_SETTLE_MS;
      // Reserve the hold, final turn and exit inside the five-second cap.
      const latestFull = MAX_DURATION_MS - HOLD_DURATION_MS - settleDuration - exitDuration;
      if (completionStarted === null && (
        (completed === 3 && elapsed >= MIN_DURATION_MS - BAR_FINISH_MS) ||
        elapsed >= latestFull - BAR_FINISH_MS
      )) {
        completionStarted = elapsed;
        completionFrom = progress;
        fullAt = Math.min(latestFull, Math.max(MIN_DURATION_MS, elapsed + BAR_FINISH_MS));
      }
      if (completionStarted !== null) {
        const amount = clamp((elapsed - completionStarted) / Math.max(1, fullAt - completionStarted));
        progress = completionFrom + (1 - completionFrom) * easeOut(amount);
      } else {
        const target = Math.min(0.9, completed / 3 * 0.85 + 0.05 * (1 - Math.exp(-elapsed / CREEP_DURATION_MS)));
        progress = Math.max(progress, progress + (target - progress) * (1 - Math.exp(-delta / PROGRESS_EASE_MS)));
      }
      bar.current.style.transform = `scaleX(${progress})`;

      const turnStart = fullAt + HOLD_DURATION_MS;
      const exitStart = turnStart + settleDuration;
      if (reduced) logo.current.style.transform = "rotateY(0deg)";
      else {
        const startAngle = turnStart / SPIN_PERIOD_MS * 360;
        const finalAngle = Math.ceil(startAngle / 360) * 360;
        const angle = elapsed < turnStart ? elapsed / SPIN_PERIOD_MS * 360
          : startAngle + (finalAngle - startAngle) * easeOut(clamp((elapsed - turnStart) / SPIN_SETTLE_MS));
        logo.current.style.transform = `rotateY(${angle}deg)`;
      }
      if (elapsed >= exitStart) {
        const amount = clamp((elapsed - exitStart) / exitDuration);
        panel.current.style.transform = reduced ? "none" : `translateY(${-100 * easeInOut(amount)}%)`;
        panel.current.style.opacity = reduced ? String(1 - amount) : "1";
        if (amount === 1) { finish(); return; }
      }
      frame = window.requestAnimationFrame(tick);
    }
    frame = window.requestAnimationFrame(tick);
    return () => {
      stopped = true;
      window.cancelAnimationFrame(frame);
      window.clearTimeout(deadline);
      preference.removeEventListener("change", syncMotion);
      window.removeEventListener(DEADLINE_EVENT, finish);
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  useEffect(() => {
    if (pathname !== firstPath.current) finishRef.current();
  }, [pathname]);

  if (!visible) return null;
  return (
    <>
      <div ref={panel} className="loading-screen pointer-events-none fixed inset-0 z-[100] place-items-center bg-throttle-ink" role="status" aria-live="polite">
        <span className="sr-only">Loading</span>
        <div aria-hidden="true" className="flex flex-col items-center gap-8">
          <div style={{ perspective: "800px" }}>
            <div ref={logo} style={{ backfaceVisibility: "visible", transformStyle: "preserve-3d" }}>
              <Image src="/logo-mark.png" alt="" width={595} height={408} priority className="h-auto w-[160px] md:w-[220px]" />
            </div>
          </div>
          <div className="h-1 w-[220px] overflow-hidden bg-throttle-loading-track md:w-[320px]">
            <div ref={bar} className="h-full w-full origin-left bg-throttle-loading-orange" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
      </div>

    </>
  );
}
