"use client";

import { useEffect, useRef, useState } from "react";

const POSTER = "/video/agera-reveal-poster.jpg";
const END_FRAME = "/video/agera-reveal-end.jpg";

// Plays the smoke reveal once and holds on the final frame. Playback waits for
// the first-visit loading screen to lift so the reveal is not spent behind it.
// Reduced-motion visitors, and browsers that block autoplay, get the end frame.
export default function HeroVideo() {
  const videoRef = useRef(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setStill(true);
      return;
    }

    const root = document.documentElement;
    let observer;
    const play = () => {
      video.play().catch(() => setStill(true));
    };

    if (root.dataset.loadingScreen === undefined) play();
    else {
      observer = new MutationObserver(() => {
        if (root.dataset.loadingScreen === undefined) {
          observer.disconnect();
          play();
        }
      });
      observer.observe(root, { attributes: true, attributeFilter: ["data-loading-screen"] });
    }
    return () => observer?.disconnect();
  }, []);

  return (
    <div className="hero-video absolute inset-x-0 top-0 h-[64svh] lg:inset-y-0 lg:left-[18%] lg:right-auto lg:h-auto lg:w-[max(82%,160vh)]" aria-hidden="true">
      {still ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={END_FRAME} alt="" className="h-full w-full object-cover" />
      ) : (
        <video
          ref={videoRef}
          className="h-full w-full object-cover"
          poster={POSTER}
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
        >
          <source src="/video/agera-reveal.webm" type="video/webm" />
          <source src="/video/agera-reveal.mp4" type="video/mp4" />
        </video>
      )}
    </div>
  );
}
