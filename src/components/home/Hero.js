"use client";

import Image, { getImageProps } from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { reportHeroMediaReady } from "@/components/LoadingLights";
import { ArrowRight } from "@/components/Icons";
import { HERO_SLIDES } from "@/lib/hero";

export default function Hero() {
  const [initialMediaReady, setInitialMediaReady] = useState(false);
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const picture = useRef(null);
  const slide = HERO_SLIDES[index];
  const count = HERO_SLIDES.length;

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (hovered || focused || paused || reducedMotion || count < 2) return;
    const timer = window.setTimeout(() => setIndex((index + 1) % count), 8500);
    return () => window.clearTimeout(timer);
  }, [index, hovered, focused, paused, reducedMotion, count]);

  useEffect(() => {
    const layer = picture.current;
    if (reducedMotion) {
      layer.style.removeProperty("transform");
      return;
    }
    let frame = 0;
    function update() {
      layer.style.transform = `translateY(${Math.min(window.scrollY * 0.16, 88)}px)`;
      frame = 0;
    }
    function onScroll() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, [reducedMotion]);

  function onArrow(event) {
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!direction) return;
    event.preventDefault();
    setIndex((previous) => (previous + direction + count) % count);
  }

  const media = `/images/hero/hero-${slide.image}`;
  const mobile = getImageProps({ src: `${media}-mobile.jpg`, alt: "", width: 780, height: 1280, sizes: "100vw" });

  const desktop = index === 0
    ? getImageProps({ src: `${media}.jpg`, alt: "", fill: true, sizes: "100vw" })
    : null;

  function settleInitialMedia() {
    if (index !== 0) return;
    setInitialMediaReady(true);
    reportHeroMediaReady();
  }

  return (
    <section
      aria-label="Shop and workshop highlights"
      aria-roledescription="carousel"
      className="on-dark relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-brand-black text-white"
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
    >
      {desktop && (
        <>
          <link rel="preload" as="image" media="(max-width: 640px)" imageSrcSet={mobile.props.srcSet} imageSizes="100vw" fetchPriority="high" />
          <link rel="preload" as="image" media="(width > 640px)" imageSrcSet={desktop.props.srcSet} imageSizes="100vw" fetchPriority="high" />
        </>
      )}
      <picture ref={picture} className="absolute -inset-x-0 -top-24 bottom-0 -z-20 block">
        <source media="(max-width: 640px)" srcSet={mobile.props.srcSet} sizes="100vw" />
        <Image
          key={slide.image}
          src={`${media}.jpg`}
          alt=""
          fill
          sizes="100vw"
          loading={index === 0 ? "eager" : undefined}
          fetchPriority={index === 0 ? "high" : "auto"}
          onLoad={settleInitialMedia}
          onError={settleInitialMedia}
          className={`object-cover motion-safe:transition-opacity motion-safe:duration-200 ${index === 0 && !initialMediaReady ? "hero-media-pending" : ""}`}
        />
      </picture>
      <div className="absolute inset-0 -z-10 bg-brand-black/60" aria-hidden="true" />
      <div className="site-container pb-24 pt-36 text-center sm:pb-28">
        <div aria-live={focused || paused || reducedMotion ? "polite" : "off"} aria-atomic="true">
          <div key={slide.image} className="route-content">
            <p className="eyebrow mb-3">{slide.label}</p>
            <h1 className="mx-auto max-w-5xl text-hero">{slide.title}</h1>
            <Link href={slide.href} className="text-link bg-transparent text-white mt-4 sm:mt-6">{slide.action}<ArrowRight /></Link>
          </div>
        </div>
      </div>
      {count > 1 && (
        <div className="absolute inset-x-0 bottom-5 flex items-center justify-center gap-1" role="group" aria-label="Hero slides" onKeyDown={onArrow}>
          {HERO_SLIDES.map(({ label }, position) => (
            <button type="button" key={label} aria-label={`Show ${label} slide`} aria-pressed={position === index} onClick={() => setIndex(position)} className="icon-button bg-brand-black px-2">
              <span className={`h-0.5 w-7 sm:w-9 ${position === index ? "bg-brand-orange" : "bg-grey-secondary"}`} />
            </button>
          ))}
          {!reducedMotion && (
            <button type="button" aria-label={paused ? "Play slides" : "Pause slides"} onClick={() => setPaused(!paused)} className="icon-button bg-brand-black">
              <svg aria-hidden="true" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-4 w-4">
                {paused ? <path d="m6 4 8 5-8 5z" /> : <path d="M6 4v10M12 4v10" />}
              </svg>
            </button>
          )}
        </div>
      )}
    </section>
  );
}
