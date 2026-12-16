"use client";

// A spec number that counts up when it scrolls into view. The server renders
// the final number, so it's right without scripts or with reduced motion.

import { useEffect, useRef, useState } from "react";
import useInView, { prefersReducedMotion } from "./useInView";

const format = (n, decimals) => n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export default function SpecCounter({ prefix = "", value, unit = "", label }) {
  const ref = useRef(null);
  const numberRef = useRef(null);
  const inView = useInView(ref);
  const decimals = Number.isInteger(value) ? 0 : 1;
  const [armed, setArmed] = useState(false);

  // Only count up for numbers that start off screen.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.top > window.innerHeight) {
      numberRef.current.textContent = format(0, decimals);
      setArmed(true);
    }
  }, [decimals]);

  useEffect(() => {
    if (!inView || !armed) return undefined;
    const start = performance.now();
    const duration = 1400;
    let raf;
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 4;
      numberRef.current.textContent = format(value * eased, decimals);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, armed, value, decimals]);

  return (
    <div ref={ref} className="glow-edge pt-6">
      <p className="font-display leading-none tracking-wide text-white bloom" style={{ fontSize: "clamp(2.4rem, 10vw, 6.5rem)" }}>
        {prefix && <span className="text-throttle-orange">{prefix}</span>}
        <span ref={numberRef} className="tabular-nums">{format(value, decimals)}</span>
        {unit && <span className="ml-1 text-[0.45em] text-white/70">{unit}</span>}
      </p>
      <p className="mt-3 font-body text-xs uppercase tracking-[0.18em] text-white/70 sm:text-sm">{label}</p>
    </div>
  );
}
