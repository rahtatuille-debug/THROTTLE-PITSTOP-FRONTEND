"use client";

// A close-up that slowly zooms and pans as it scrolls through the screen.
// Transform only, driven by requestAnimationFrame while on screen. Static when
// motion is reduced.

import Image from "next/image";
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./useInView";

export default function ScrollZoom({ src, alt, from = 1.05, to = 1.35, pan = 6 }) {
  const frameRef = useRef(null);
  const imageRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const box = frameRef.current;
    const img = imageRef.current;
    let raf = 0;
    let running = false;
    const tick = () => {
      const rect = box.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / (window.innerHeight + rect.height)));
      img.style.transform = `translate3d(${(-pan / 2 + pan * t).toFixed(2)}%, ${(pan / 2 - pan * t).toFixed(2)}%, 0) scale(${(from + (to - from) * t).toFixed(4)})`;
      if (running) raf = requestAnimationFrame(tick);
    };
    const observer = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting;
      cancelAnimationFrame(raf);
      if (running) raf = requestAnimationFrame(tick);
    });
    observer.observe(box);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [from, to, pan]);

  return (
    <div ref={frameRef} className="relative h-full w-full overflow-hidden">
      <div ref={imageRef} className="absolute inset-0" style={{ transform: `scale(${from})`, willChange: "transform" }}>
        <Image src={src} alt={alt} fill sizes="100vw" className="object-cover" />
      </div>
    </div>
  );
}
