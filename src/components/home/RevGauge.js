"use client";

// Tachometer for the home page's "scroll is the throttle" section. The parent
// drives it through a ref (gauge.current.set(rpm)), so scrolling moves the
// needle, counts the rpm, lights the ticks and makes the redline glow without
// re-rendering React. Rendered on the server at idle, so it shows even without
// scripts. The dial face is shared with the intro (components/TachDial.js).

import { forwardRef, useImperativeHandle, useRef } from "react";
import TachDial from "@/components/TachDial";
import { CX, CY, MAX_RPM, REDLINE_START, TICKS, angleFor, tickStyle } from "@/lib/tachometer";

export const IDLE_RPM = 1100;
const LIT = "#FF6600";
const LIT_RED = "#FFB074";

const RevGauge = forwardRef(function RevGauge({ className = "", initialRpm = IDLE_RPM }, ref) {
  const needleRef = useRef(null);
  const rpmRef = useRef(null);
  const glowRef = useRef(null);
  const ticks = useRef([]);
  const shown = useRef({ lit: -1, rpm: -1, glow: -1 });

  useImperativeHandle(ref, () => ({
    set(rpm) {
      const value = Math.max(0, Math.min(MAX_RPM * 1000, rpm));
      needleRef.current.style.transform = `rotate(${angleFor(value / 1000)}deg)`;

      const display = Math.round(value / 50) * 50;
      if (display !== shown.current.rpm) {
        rpmRef.current.textContent = display.toLocaleString("en-US");
        shown.current.rpm = display;
      }

      const litIndex = Math.floor(value / 250);
      const before = shown.current.lit;
      if (litIndex !== before) {
        for (let i = Math.max(0, Math.min(before, litIndex) + 1); i <= Math.max(before, litIndex); i += 1) {
          const tick = ticks.current[i];
          if (!tick) continue;
          const lit = i <= litIndex;
          tick.setAttribute("stroke", lit ? (TICKS[i] >= REDLINE_START ? LIT_RED : LIT) : tickStyle(TICKS[i]).color);
        }
        shown.current.lit = litIndex;
      }

      const glow = Math.max(0, Math.min(1, (value - 8500) / 2500));
      if (Math.abs(glow - shown.current.glow) > 0.02) {
        glowRef.current.style.opacity = glow.toFixed(2);
        shown.current.glow = glow;
      }
    },
  }), []);

  return (
    <div className={`relative aspect-square ${className}`}>
      <div className="absolute inset-[12%] rounded-full bg-throttle-orange/15 blur-[60px]" aria-hidden="true" />
      {/* Redline glow, faded in as the needle nears the top (a cheap CSS opacity) */}
      <div
        ref={glowRef}
        className="absolute inset-[6%] rounded-full bg-throttle-loading-orange/50 blur-[50px]"
        style={{ opacity: 0, willChange: "opacity" }}
        aria-hidden="true"
      />

      <TachDial
        idPrefix="scroll"
        className="relative h-full w-full"
        aria-hidden="true"
        tickRef={(i) => (el) => { ticks.current[i] = el; }}
      >
        <text x={CX} y={CY + 88} textAnchor="middle" className="font-body" fontSize="11" letterSpacing="4" fill="rgba(255,255,255,0.6)">
          RPM
        </text>
      </TachDial>

      <svg viewBox="0 0 400 400" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        <g
          ref={needleRef}
          style={{ transform: `rotate(${angleFor(initialRpm / 1000)}deg)`, transformOrigin: `${CX}px ${CY}px`, willChange: "transform" }}
        >
          <polygon points={`${CX - 9},${CY + 22} ${CX + 9},${CY + 22} ${CX + 4},${CY - 154} ${CX - 4},${CY - 154}`} fill="#FF6600" opacity="0.2" />
          <polygon points={`${CX - 5},${CY + 20} ${CX + 5},${CY + 20} ${CX + 1.5},${CY - 150} ${CX - 1.5},${CY - 150}`} fill="#F58021" />
        </g>
        <circle cx={CX} cy={CY} r="16" fill="#0A0A0A" stroke="#F58021" strokeWidth="3" />
        <circle cx={CX} cy={CY} r="5" fill="#F58021" />
      </svg>

      <span className="pointer-events-none absolute left-1/2 top-[60%] -translate-x-1/2 font-display text-[clamp(1.2rem,4vw,2.4rem)] leading-none tabular-nums tracking-wide text-white" aria-hidden="true">
        <span ref={rpmRef}>{(Math.round(initialRpm / 50) * 50).toLocaleString("en-US")}</span>
      </span>
    </div>
  );
});

export default RevGauge;
