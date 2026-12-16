"use client";

// Before / after: drag (or use the arrow keys on the handle) to wipe between
// two photos of the same scene. The handle is a real range input, so it works
// with the keyboard and screen readers.

import Image from "next/image";
import { useRef, useState } from "react";

export default function CompareSlider({ before, after, beforeLabel = "Without", afterLabel = "With", alt = "" }) {
  const [split, setSplit] = useState(50);
  const boxRef = useRef(null);

  function fromPointer(event) {
    const rect = boxRef.current.getBoundingClientRect();
    setSplit(Math.min(100, Math.max(0, ((event.clientX - rect.left) / rect.width) * 100)));
  }

  return (
    <div
      ref={boxRef}
      className="relative aspect-[4/3] w-full select-none overflow-hidden md:aspect-[16/9]"
      style={{ touchAction: "pan-y" }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        fromPointer(event);
      }}
      onPointerMove={(event) => {
        if (event.buttons || event.pointerType === "touch") fromPointer(event);
      }}
    >
      <Image src={before} alt={`${alt} ${beforeLabel.toLowerCase()}`.trim()} fill sizes="100vw" className="object-cover" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${split}%)` }}>
        <Image src={after} alt={`${alt} ${afterLabel.toLowerCase()}`.trim()} fill sizes="100vw" className="object-cover" />
      </div>

      <span className="absolute left-4 top-4 bg-black/70 px-3 py-1.5 font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-white">{beforeLabel}</span>
      <span className="absolute right-4 top-4 bg-throttle-orange px-3 py-1.5 font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-throttle-ink">{afterLabel}</span>

      <div className="pointer-events-none absolute inset-y-0 w-px bg-white shadow-[0_0_14px_rgba(255,255,255,0.8)]" style={{ left: `${split}%` }} aria-hidden="true">
        <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-black/60 font-body text-white backdrop-blur">
          ‹ ›
        </span>
      </div>

      <label className="sr-only" htmlFor="compare-range">Compare {beforeLabel.toLowerCase()} and {afterLabel.toLowerCase()}</label>
      <input
        id="compare-range"
        type="range"
        min={0}
        max={100}
        value={Math.round(split)}
        onChange={(event) => setSplit(Number(event.target.value))}
        className="peer absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
      <span className="pointer-events-none absolute inset-0 ring-throttle-orange peer-focus-visible:ring-2" aria-hidden="true" />
    </div>
  );
}
