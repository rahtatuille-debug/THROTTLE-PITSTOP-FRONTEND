"use client";

// Chapter one of a launch: the product full screen, its name huge, one line.
// Reuses the home hero's letterbox and masked line reveal (globals.css), held
// until the rev-to-enter intro has gone.

import Link from "next/link";
import LaunchVideo from "./LaunchVideo";
import useIntroDone from "@/lib/useIntroDone";

export default function LaunchOpening({ launch }) {
  const started = useIntroDone();
  const { product } = launch;
  const long = launch.headline.length > 8;

  return (
    <section
      id="launch-opening"
      className={`hero-cinematic night relative isolate flex h-[100svh] min-h-[560px] items-end overflow-hidden bg-throttle-ink text-white ${started ? "is-started" : ""}`}
    >
      <LaunchVideo video={launch.hero_video} image={launch.hero_image} alt={product.name} priority className="-z-10 opacity-80" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#07090c] via-[#07090c]/55 to-[#07090c]/30" aria-hidden="true" />
      <div className="hero-grain pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />

      <div className="relative mx-auto w-full max-w-7xl px-6 pb-16 md:pb-20">
        <p className="hero-fade font-body text-xs font-semibold uppercase tracking-mega text-throttle-orange" style={{ "--d": "200ms" }}>
          New drop{product.category ? ` · ${product.category.name}` : ""}
        </p>
        <h1
          className="mt-4 font-display uppercase leading-[0.86] tracking-wide"
          style={{ fontSize: long ? "clamp(3.4rem, min(15vw, 18svh), 11rem)" : "clamp(5rem, min(30vw, 30svh), 17rem)" }}
        >
          <span className="block overflow-hidden pb-[0.04em]">
            <span className="hero-line block bloom" style={{ "--d": "350ms" }}>{launch.headline}</span>
          </span>
        </h1>
        {launch.subheadline && (
          <p className="hero-fade mt-6 max-w-xl font-body text-lg text-white/85 md:text-xl" style={{ "--d": "750ms" }}>
            {launch.subheadline}
          </p>
        )}
        <div className="hero-fade mt-8 flex flex-wrap items-center gap-6" style={{ "--d": "950ms" }}>
          <a href="#launch-story" className="btn-primary glow-orange">See it up close</a>
          <Link href={`/shop/${product.slug}`} className="font-body text-sm font-semibold uppercase tracking-[0.14em] text-white/80 underline-offset-8 hover:text-throttle-orange hover:underline">
            {product.name}
          </Link>
        </div>
      </div>

      <div className="letterbox letterbox-top" aria-hidden="true" />
      <div className="letterbox letterbox-bottom" aria-hidden="true" />
    </section>
  );
}
