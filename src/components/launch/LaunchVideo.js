"use client";

// A muted, looping background video over its still. The still is what renders
// first (and what stays if the video fails, data saving is on or motion is
// reduced); the video fades in once it actually plays and pauses off screen.

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./useInView";

export default function LaunchVideo({ video, image, alt = "", priority = false, className = "" }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !video || prefersReducedMotion() || navigator.connection?.saveData) return undefined;
    el.src = video;
    el.play().catch(() => {});
    const onPlaying = () => setPlaying(true);
    el.addEventListener("playing", onPlaying);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => {});
      else el.pause();
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      el.removeEventListener("playing", onPlaying);
    };
  }, [video]);

  return (
    <div className={`absolute inset-0 ${className}`}>
      {image && <Image src={image} alt={alt} fill priority={priority} sizes="100vw" className="object-cover" />}
      {video && (
        <video
          ref={ref}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${playing ? "opacity-100" : "opacity-0"}`}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
        />
      )}
    </div>
  );
}
