"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CX, CY } from "@/lib/tachometer";
import IntroDial, { INTRO_GAUGE, INTRO_TICKS, IntroDialLit } from "./IntroDial";
import { createEngineSound, isSoundMuted, preloadEngineSound, setSoundMuted } from "./engineSound";

const SESSION_KEY = "throttle-loading-screen-seen";
const DEADLINE_EVENT = "throttle-loading-deadline";
// If the app hasn't hydrated by then (slow or failed bundle), the bootstrap
// script removes the intro on its own so it can never leave a black screen.
const HYDRATION_DEADLINE_MS = 4000;
// Last-resort cap, whatever happens.
const HARD_DEADLINE_MS = 45000;
const IDLE_ENTER_MS = 8000;

const IDLE_RPM = 1100;
const LIMITER_RPM = 11000;
const TOP_RPM = 12000;
// Motion-blur ghosts that trail the needle while it moves: [lag s, opacity].
const GHOSTS = [[0.012, 0.42], [0.024, 0.3], [0.038, 0.2], [0.054, 0.13], [0.072, 0.08]];
const DEG_PER_RPM = 270 / 12000;
const TILT = "perspective(1100px) rotateX(16deg) rotateY(-14deg)";

// [top %, delay ms, thickness px] for the launch light streaks.
const STREAKS = [
  [8, 60, 2], [14, 0, 4], [20, 110, 2], [26, 30, 6], [32, 140, 3], [38, 10, 5],
  [44, 80, 3], [50, 0, 8], [56, 50, 4], [62, 120, 3], [68, 20, 6], [74, 90, 2],
  [80, 40, 5], [86, 130, 3], [92, 70, 2],
];

const SHAKE = [
  { transform: "translate3d(0, 0, 0)" },
  { transform: "translate3d(-7px, 3px, 0)" },
  { transform: "translate3d(6px, -4px, 0)" },
  { transform: "translate3d(-4px, -2px, 0)" },
  { transform: "translate3d(3px, 4px, 0)" },
  { transform: "translate3d(0, 0, 0)" },
];

const easeInOut = (v) => (v < 0.5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2);
const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

// Runs before paint. Shows the intro only on the first visit to the home page
// in this tab; a deep link marks the session as seen so the intro never
// interrupts someone mid-browse. Without JavaScript the intro stays hidden.
export function RevIntroBootstrap() {
  return (
    <>
      <style>{`
        .loading-screen { display: none; }
        html[data-loading-screen] .loading-screen { display: block; }
        html[data-loading-screen] body { overflow: hidden; }
      `}</style>
      <script
        dangerouslySetInnerHTML={{
          __html: `
    (() => {
      const root = document.documentElement;
      const markSeen = () => { try { sessionStorage.setItem("${SESSION_KEY}", "1"); } catch {} };
      let seen = false;
      try { seen = sessionStorage.getItem("${SESSION_KEY}") === "1"; } catch {}
      if (seen) return;
      if (location.pathname !== "/") { markSeen(); return; }
      root.dataset.loadingScreen = "";
      const clear = () => {
        if (root.dataset.loadingScreen === undefined) return;
        delete root.dataset.loadingScreen;
        markSeen();
        window.dispatchEvent(new Event("${DEADLINE_EVENT}"));
      };
      setTimeout(() => { if (root.dataset.introReady !== "1") clear(); }, ${HYDRATION_DEADLINE_MS});
      setTimeout(clear, ${HARD_DEADLINE_MS});
    })();
  `,
        }}
      />
    </>
  );
}

function SoundIcon({ muted }) {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" strokeLinejoin="round" />
      {muted ? (
        <path d="M16 9.5l5 5M21 9.5l-5 5" strokeLinecap="round" />
      ) : (
        <path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11" strokeLinecap="round" />
      )}
    </svg>
  );
}

export default function RevIntro() {
  const pathname = usePathname();
  const firstPath = useRef(pathname);
  const controls = useRef({});
  const engine = useRef(null);
  const mutedRef = useRef(false);

  const overlayRef = useRef(null);
  const stageRef = useRef(null);
  const gaugeRef = useRef(null);
  const buttonRef = useRef(null);
  const needleRef = useRef(null);
  const rpmRef = useRef(null);
  const glowRef = useRef(null);
  const redlineRef = useRef(null);
  const ticks = useRef([]);
  const ghosts = useRef([]);
  const flareRef = useRef(null);
  const streaks = useRef([]);

  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.loadingScreen === undefined) {
      setVisible(false);
      return undefined;
    }
    root.dataset.introReady = "1";

    const overlay = overlayRef.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motion.matches;
    setReduced(reducedMotion);
    mutedRef.current = isSoundMuted();
    setMuted(mutedRef.current);
    // Fetch the engine recording now so it's ready by the first press.
    if (!mutedRef.current) preloadEngineSound();

    // Keep keyboard and screen-reader focus inside the intro while it's up.
    const inerted = [...overlay.parentElement.children].filter((el) => el !== overlay && !el.inert && el.tagName !== "SCRIPT");
    inerted.forEach((el) => { el.inert = true; });
    buttonRef.current?.focus({ preventScroll: true });

    let held = false;
    let autoFill = null; // single-tap fill (reduced motion, screen readers)
    let launching = false;
    let exiting = false;
    let finished = false;
    let rpm = IDLE_RPM;
    let needle = IDLE_RPM;
    let velocity = 0;
    let launchAt = 0;
    let lastInput = 0;
    let lit = -1;
    let shownRpm = -1;
    let shownGlow = -1;
    let shownFlare = -1;
    let ghostsShown = true;
    let previous = performance.now();
    let frame;
    let idleTimer;
    const timers = [];
    const animations = [];
    const canAnimate = typeof overlay.animate === "function";

    function finish() {
      if (finished) return;
      finished = true;
      window.cancelAnimationFrame(frame);
      window.clearTimeout(idleTimer);
      timers.forEach((timer) => window.clearTimeout(timer));
      delete root.dataset.loadingScreen;
      delete root.dataset.introReady;
      try { sessionStorage.setItem(SESSION_KEY, "1"); } catch {}
      inerted.forEach((el) => { el.inert = false; });
      engine.current?.stop();
      engine.current = null;
      if (overlay.contains(document.activeElement)) document.activeElement.blur();
      setVisible(false);
    }

    // Skip, Escape, the idle timeout and reduced motion: a plain fade.
    function exitQuietly(duration) {
      if (exiting || finished) return;
      exiting = true;
      held = false;
      overlay.style.pointerEvents = "none";
      engine.current?.fadeOut(duration / 1000);
      if (!canAnimate) { finish(); return; }
      const fade = overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration, easing: "ease-out", fill: "forwards" });
      fade.onfinish = finish;
      animations.push(fade);
      timers.push(window.setTimeout(finish, duration + 250));
    }

    function scheduleIdle() {
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        if (!held && !autoFill && !launching) exitQuietly(500);
      }, IDLE_ENTER_MS);
    }

    function startEngine() {
      if (mutedRef.current || finished) return;
      if (!engine.current) engine.current = createEngineSound();
      engine.current?.resume();
    }

    function press() {
      if (launching || exiting) return;
      lastInput = performance.now();
      window.clearTimeout(idleTimer);
      startEngine();
      if (reducedMotion) {
        if (!autoFill) autoFill = { from: rpm, at: performance.now() };
        return;
      }
      held = true;
    }

    function release() {
      // Touch browsers only allow sound once the finger lifts, so try again.
      engine.current?.resume();
      lastInput = performance.now();
      if (!held) return;
      held = false;
      if (!launching && !exiting) scheduleIdle();
    }

    function launch() {
      launching = true;
      held = false;
      launchAt = performance.now();
      window.clearTimeout(idleTimer);
      try { navigator.vibrate?.([28, 40, 28]); } catch {}
      engine.current?.limiter();
      if (reducedMotion || !canAnimate) { exitQuietly(400); return; }

      exiting = true;
      overlay.style.pointerEvents = "none";
      animations.push(stageRef.current.animate(SHAKE, { duration: 340, easing: "linear" }));
      streaks.current.forEach((el, i) => {
        if (!el) return;
        animations.push(el.animate(
          [
            { transform: "translate3d(-60vw, 0, 0) scaleX(0.5)", opacity: 0 },
            { opacity: 1, offset: 0.3 },
            { transform: "translate3d(160vw, 0, 0) scaleX(1.6)", opacity: 0 },
          ],
          { duration: 380 + (i % 4) * 40, delay: 90 + STREAKS[i][1], easing: "cubic-bezier(0.2, 0.7, 0.3, 1)", fill: "both" },
        ));
      });
      animations.push(gaugeRef.current.animate(
        [{ transform: "scale(1)", opacity: 1 }, { transform: "scale(1.8)", opacity: 0 }],
        { duration: 600, delay: 400, easing: "cubic-bezier(0.6, 0, 0.9, 0.6)", fill: "forwards" },
      ));
      const fade = overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 680, easing: "ease-in", fill: "forwards" });
      fade.onfinish = finish;
      animations.push(fade);
      timers.push(window.setTimeout(finish, 1400));
    }

    function autoRev() {
      if (launching || exiting || autoFill) return;
      window.clearTimeout(idleTimer);
      startEngine();
      autoFill = { from: rpm, at: performance.now() };
    }

    function render(value, speed) {
      const angle = INTRO_GAUGE.angleFor(value / 1000);
      needleRef.current.style.transform = `rotate(${angle}deg)`;

      // Ghost needles trail behind by how far it moved over the last few frames.
      const blur = clamp(Math.abs(speed) / 24000);
      if (blur > 0.03) {
        GHOSTS.forEach(([lag, strength], i) => {
          const ghost = ghosts.current[i];
          if (!ghost) return;
          const offset = Math.max(-38, Math.min(38, speed * lag * DEG_PER_RPM));
          ghost.style.transform = `rotate(${angle - offset}deg)`;
          ghost.style.opacity = (strength * blur).toFixed(3);
        });
        ghostsShown = true;
      } else if (ghostsShown) {
        ghosts.current.forEach((ghost) => { if (ghost) ghost.style.opacity = "0"; });
        ghostsShown = false;
      }

      const display = Math.round(value / 50) * 50;
      if (display !== shownRpm) {
        rpmRef.current.textContent = display.toLocaleString("en-US");
        shownRpm = display;
      }
      const litIndex = Math.min(INTRO_TICKS.length - 1, Math.floor(value / 125));
      if (litIndex !== lit) {
        const from = Math.max(0, Math.min(lit, litIndex) + 1);
        const to = Math.max(lit, litIndex);
        for (let i = from; i <= to; i += 1) {
          const tick = ticks.current[i];
          if (!tick) continue;
          tick.setAttribute("opacity", i <= litIndex ? "1" : "0");
        }
        lit = litIndex;
      }

      const flare = value / TOP_RPM;
      if (Math.abs(flare - shownFlare) > 0.01) {
        flareRef.current.style.opacity = (0.35 + 0.65 * flare).toFixed(2);
        flareRef.current.style.transform = `translate(-50%, -50%) scale(${(0.75 + 0.55 * flare).toFixed(3)})`;
        shownFlare = flare;
      }
      const glow = clamp((value - 8500) / 2500);
      if (Math.abs(glow - shownGlow) > 0.02) {
        glowRef.current.style.opacity = glow.toFixed(2);
        redlineRef.current?.setAttribute("opacity", glow.toFixed(2));
        shownGlow = glow;
      }
    }

    function tick(now) {
      if (finished) return;
      const dt = Math.min(0.05, Math.max(0, (now - previous) / 1000));
      previous = now;
      let target;

      if (launching) {
        // Bounce off the limiter twice while the launch plays.
        const t = now - launchAt;
        target = t < 60 ? 11300 : t < 120 ? 10200 : t < 180 ? 11400 : t < 240 ? 10300 : 11900;
      } else if (autoFill) {
        const p = clamp((now - autoFill.at) / 700);
        rpm = autoFill.from + (LIMITER_RPM + 300 - autoFill.from) * easeInOut(p);
        target = rpm;
      } else if (held) {
        // Throttle open: quick off idle, easing as it nears the top.
        rpm += (14000 - rpm) * 0.95 * dt;
        target = rpm + (Math.random() - 0.5) * 240 * (rpm / TOP_RPM);
      } else {
        // Throttle closed: revs fall back to a slightly lumpy idle.
        rpm += (IDLE_RPM - rpm) * 3.2 * dt;
        target = reducedMotion ? rpm : rpm + Math.sin(now / 140) * 35 + (Math.random() - 0.5) * 30;
      }

      if (reducedMotion) {
        needle = target;
        velocity = 0;
      } else {
        // Under-damped spring, so the needle overshoots and bounces back.
        velocity += (260 * (target - needle) - 15 * velocity) * dt;
        needle += velocity * dt;
      }
      needle = clamp(needle, 0, TOP_RPM);
      render(needle, velocity);

      if (!launching && !exiting) {
        engine.current?.update(needle, held || Boolean(autoFill));
        if ((held || autoFill) && needle >= LIMITER_RPM) launch();
      }
      frame = window.requestAnimationFrame(tick);
    }

    const isControl = (target) => Boolean(target?.closest?.("[data-intro-control]"));
    const onPointerDown = (event) => {
      if (event.button > 0 || isControl(event.target)) return;
      event.preventDefault();
      try { overlay.setPointerCapture(event.pointerId); } catch {}
      press();
    };
    const onPointerUp = () => release();
    const onContextMenu = (event) => event.preventDefault();
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        exitQuietly(250);
        return;
      }
      if ((event.key !== " " && event.key !== "Enter") || isControl(event.target)) return;
      event.preventDefault();
      if (!event.repeat) press();
    };
    const onKeyUp = (event) => {
      if ((event.key !== " " && event.key !== "Enter") || isControl(event.target)) return;
      event.preventDefault();
      release();
    };
    const onVisibility = () => {
      if (document.hidden) {
        release();
        engine.current?.suspend();
      } else {
        engine.current?.resume();
      }
    };
    const onMotionChange = () => {
      reducedMotion = motion.matches;
      setReduced(reducedMotion);
    };

    overlay.addEventListener("pointerdown", onPointerDown);
    overlay.addEventListener("contextmenu", onContextMenu);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onPointerUp);
    window.addEventListener(DEADLINE_EVENT, finish);
    document.addEventListener("visibilitychange", onVisibility);
    motion.addEventListener?.("change", onMotionChange);

    controls.current = {
      skip: () => exitQuietly(250),
      finish,
      startEngine,
      // A click with no press or release just before it comes from a screen reader or other
      // assistive tech: rev all the way for them.
      activate: () => { if (performance.now() - lastInput > 600) autoRev(); },
    };

    scheduleIdle();
    frame = window.requestAnimationFrame(tick);

    return () => {
      finished = true;
      window.cancelAnimationFrame(frame);
      window.clearTimeout(idleTimer);
      timers.forEach((timer) => window.clearTimeout(timer));
      animations.forEach((animation) => animation.cancel?.());
      overlay.removeEventListener("pointerdown", onPointerDown);
      overlay.removeEventListener("contextmenu", onContextMenu);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onPointerUp);
      window.removeEventListener(DEADLINE_EVENT, finish);
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener?.("change", onMotionChange);
      inerted.forEach((el) => { el.inert = false; });
      engine.current?.stop();
      engine.current = null;
    };
  }, []);

  // The intro covers the page, but if the route changes anyway, get out of
  // the way.
  useEffect(() => {
    if (pathname !== firstPath.current) controls.current.finish?.();
  }, [pathname]);

  function toggleMute() {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    setSoundMuted(next);
    if (next) {
      engine.current?.stop();
      engine.current = null;
    } else {
      controls.current.startEngine?.();
    }
  }

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      className="loading-screen rev-intro fixed inset-0 z-[100] overflow-hidden text-white"
      style={{ background: "radial-gradient(ellipse at 50% 45%, #0f2d38 0%, #071419 45%, #030709 100%)" }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rev-intro-title"
      aria-describedby="rev-intro-help"
    >
      <div className="pointer-events-none absolute inset-0 grid-lines opacity-50" aria-hidden="true" />

      <div ref={stageRef} className="relative flex h-full flex-col items-center justify-between px-6 py-8 md:py-10">
        <Image src="/logo-mark.png" alt="Throttle Pitstop" width={595} height={408} priority className="h-auto w-[88px] md:w-[112px]" />
        <h2 id="rev-intro-title" className="sr-only">Rev to enter Throttle Pitstop</h2>

        <div ref={gaugeRef} className="relative aspect-square w-[min(84vw,54vh,460px)]">
          <div className="relative h-full w-full" style={{ transform: TILT }}>
            <div
              className="pointer-events-none absolute inset-[4%] rounded-full bg-[#1fb8e0]/25 blur-[60px]"
              aria-hidden="true"
            />
            <div
              ref={glowRef}
              className="pointer-events-none absolute inset-[6%] rounded-full bg-[#ff3b1f]/45 blur-[70px]"
              style={{ opacity: 0, willChange: "opacity" }}
              aria-hidden="true"
            />
            <button
              ref={buttonRef}
              type="button"
              className="rev-intro-gauge relative block h-full w-full rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5FE3FF] focus-visible:ring-offset-8 focus-visible:ring-offset-[#04090c]"
              aria-label="Hold to rev"
              aria-describedby="rev-intro-help"
              onClick={() => controls.current.activate?.()}
            >
              <IntroDial className="h-full w-full drop-shadow-[0_24px_40px_rgba(0,0,0,0.6)]" style={{ willChange: "transform" }} aria-hidden="true" />
              <IntroDialLit
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
                tickRef={(i) => (el) => { ticks.current[i] = el; }}
                redlineRef={redlineRef}
              />
              <span
                ref={flareRef}
                className="pointer-events-none absolute left-1/2 top-1/2 h-[46%] w-[46%] rounded-full mix-blend-screen"
                style={{
                  opacity: 0.4,
                  transform: "translate(-50%, -50%) scale(0.8)",
                  background: "radial-gradient(circle, rgba(255,240,245,0.95) 0%, rgba(255,90,120,0.55) 14%, rgba(255,60,90,0.18) 38%, transparent 68%)",
                  willChange: "transform, opacity",
                }}
                aria-hidden="true"
              />
              <span className="pointer-events-none absolute left-1/2 top-[57%] -translate-x-1/2 text-center" aria-hidden="true">
                <span ref={rpmRef} className="block font-display text-[clamp(1.6rem,6.5vmin,2.75rem)] leading-none tabular-nums tracking-wide text-[#8CEBFF] [text-shadow:0_0_14px_rgba(95,227,255,0.6)]">
                  1,100
                </span>
              </span>
              {GHOSTS.map((_, i) => (
                <svg
                  key={i}
                  ref={(el) => { ghosts.current[i] = el; }}
                  viewBox="0 0 400 400"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                  style={{ opacity: 0, willChange: "transform, opacity" }}
                  aria-hidden="true"
                >
                  <polygon points={`${CX - 6},${CY - 26} ${CX + 6},${CY - 26} ${CX + 2},${CY - 170} ${CX - 2},${CY - 170}`} fill="#FF3B5C" />
                </svg>
              ))}
              <svg
                ref={needleRef}
                viewBox="0 0 400 400"
                className="pointer-events-none absolute inset-0 h-full w-full"
                style={{ transform: `rotate(${INTRO_GAUGE.angleFor(IDLE_RPM / 1000)}deg)`, willChange: "transform" }}
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="intro-needle" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="0%" stopColor="#FF2A4A" stopOpacity="0.5" />
                    <stop offset="70%" stopColor="#FF4A3A" />
                    <stop offset="100%" stopColor="#FF8A5A" />
                  </linearGradient>
                </defs>
                {/* Wide soft layers stand in for a glow filter, which would be costly to rotate. */}
                <polygon points={`${CX - 16},${CY - 22} ${CX + 16},${CY - 22} ${CX + 7},${CY - 176} ${CX - 7},${CY - 176}`} fill="#FF3050" opacity="0.12" />
                <polygon points={`${CX - 10},${CY - 24} ${CX + 10},${CY - 24} ${CX + 4.5},${CY - 173} ${CX - 4.5},${CY - 173}`} fill="#FF3050" opacity="0.25" />
                <polygon points={`${CX - 6},${CY - 26} ${CX + 6},${CY - 26} ${CX + 2},${CY - 170} ${CX - 2},${CY - 170}`} fill="url(#intro-needle)" />
                <polygon points={`${CX - 1.6},${CY - 30} ${CX + 1.6},${CY - 30} ${CX + 0.6},${CY - 166} ${CX - 0.6},${CY - 166}`} fill="#FFE4EA" opacity="0.9" />
              </svg>
              <svg viewBox="0 0 400 400" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
                <defs>
                  <radialGradient id="intro-cap" cx="40%" cy="35%" r="70%">
                    <stop offset="0%" stopColor="#F2FAFC" />
                    <stop offset="45%" stopColor="#7E959C" />
                    <stop offset="100%" stopColor="#1A262A" />
                  </radialGradient>
                </defs>
                <circle cx={CX} cy={CY} r="27" fill="none" stroke="#FF3B5C" strokeOpacity="0.35" strokeWidth="4" />
                <circle cx={CX} cy={CY} r="22" fill="url(#intro-cap)" stroke="#0B161A" strokeWidth="2" />
                <circle cx={CX} cy={CY} r="7" fill="#0B161A" />
              </svg>
              {/* Glass glare */}
              <span
                className="pointer-events-none absolute inset-[3%] rounded-full"
                style={{
                  background: "linear-gradient(150deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0.06) 32%, transparent 46%, transparent 78%, rgba(255,255,255,0.05) 100%)",
                }}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <div className="text-center">
          <p className="font-display text-4xl tracking-[0.14em] md:text-5xl" aria-hidden="true">
            Hold to <span className="text-throttle-orange">rev</span>
          </p>
          <p id="rev-intro-help" className="mt-2 font-body text-sm text-white/55">
            {reduced ? (
              "Tap the gauge or press Space to rev"
            ) : (
              <>
                <span className="[@media(pointer:coarse)]:hidden">Hold the mouse button or Space</span>
                <span className="hidden [@media(pointer:coarse)]:inline">Press and hold the gauge</span>
              </>
            )}
            <span className="sr-only">
              . Hit the redline to enter the site. Releasing early lets the revs drop. Press Escape or choose Skip intro to go straight in.
            </span>
          </p>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {STREAKS.map(([top, , thickness], i) => (
          <span
            key={top}
            ref={(el) => { streaks.current[i] = el; }}
            className="absolute left-0 w-[55vw] rounded-full"
            style={{
              top: `${top}%`,
              height: thickness,
              opacity: 0,
              background: "linear-gradient(90deg, transparent, #FF6600 40%, #FFB074 85%, #FFFFFF)",
              boxShadow: "0 0 14px 2px rgba(255, 102, 0, 0.7)",
            }}
          />
        ))}
      </div>

      <button
        type="button"
        data-intro-control
        onClick={toggleMute}
        aria-pressed={muted}
        aria-label="Mute engine sound"
        className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:border-throttle-orange hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-throttle-orange md:right-6 md:top-6"
      >
        <SoundIcon muted={muted} />
      </button>

      <button
        type="button"
        data-intro-control
        onClick={() => controls.current.skip?.()}
        className="absolute left-4 top-5 px-3 py-2 font-body text-xs font-semibold uppercase tracking-[0.2em] text-white/55 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-throttle-orange md:bottom-6 md:left-auto md:right-6 md:top-auto"
      >
        Skip intro
      </button>
    </div>
  );
}
