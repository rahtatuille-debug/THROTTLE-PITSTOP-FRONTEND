// A product launch page, built in Django admin (Launches) and told in
// chapters as you scroll: the opening, then whatever chapters staff add, in
// their order, then the buy section. Price and stock come from the product
// (refreshed every minute, see lib/api.js). A chapter whose photos haven't been added yet is skipped, never
// shown half-empty.

import Image from "next/image";
import { notFound } from "next/navigation";
import { getLaunch } from "@/lib/api";
import LaunchOpening from "@/components/launch/LaunchOpening";
import ScrollZoom from "@/components/launch/ScrollZoom";
import SpecCounter from "@/components/launch/SpecCounter";
import CompareSlider from "@/components/launch/CompareSlider";
import FittedStrip from "@/components/launch/FittedStrip";
import BuyBar from "@/components/launch/BuyBar";
import LightStreaks from "@/components/LightStreaks";
import Reveal from "@/components/Reveal";
import { SHOP_LOCATION } from "@/lib/shop";

async function loadLaunch(slug) {
  try {
    return await getLaunch(slug);
  } catch (err) {
    return null;
  }
}

export async function generateMetadata({ params }) {
  const launch = await loadLaunch(params.slug);
  if (!launch) return { title: "Launch | Throttle Pitstop" };
  const title = `${launch.product.name}: ${launch.subheadline || launch.headline} | Throttle Pitstop`;
  return {
    title,
    description: launch.subheadline || undefined,
    openGraph: { title, images: launch.hero_image ? [launch.hero_image] : undefined },
  };
}

function Copy({ chapter, className = "" }) {
  return (
    <Reveal className={className}>
      {chapter.eyebrow && <p className="font-body text-xs font-semibold uppercase tracking-mega text-throttle-orange">{chapter.eyebrow}</p>}
      {chapter.heading && (
        <h2 className="mt-4 font-display uppercase leading-[0.92] tracking-wide text-white bloom" style={{ fontSize: "clamp(2.6rem, 7vw, 5.5rem)" }}>
          {chapter.heading}
        </h2>
      )}
      {chapter.body && <p className="mt-6 max-w-2xl whitespace-pre-line font-body text-lg leading-relaxed text-white/80">{chapter.body}</p>}
    </Reveal>
  );
}

function Problem({ chapter }) {
  return (
    <section className="night relative py-28 text-white md:py-40">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 md:grid-cols-2">
        <Copy chapter={chapter} />
        {chapter.image && (
          <div className="relative aspect-[4/5] overflow-hidden glow-cool">
            <Image src={chapter.image} alt={chapter.heading || ""} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
        )}
      </div>
    </section>
  );
}

function Detail({ chapter, productName }) {
  if (!chapter.image) return <Problem chapter={chapter} />;
  return (
    <section className="night relative text-white">
      <div className="relative h-[110svh] min-h-[620px]">
        <ScrollZoom src={chapter.image} alt={chapter.heading || productName} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090c] via-[#07090c]/25 to-transparent" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-6 pb-20">
          <Copy chapter={chapter} className="max-w-3xl" />
        </div>
      </div>
    </section>
  );
}

function Specs({ chapter, specs }) {
  return (
    <section className="night relative py-28 text-white md:py-40">
      <div className="mx-auto max-w-7xl px-6">
        <Copy chapter={chapter} />
        {specs.length > 0 && (
          <div className="mt-16 grid grid-cols-2 gap-x-6 gap-y-12 sm:gap-x-12 sm:gap-y-14">
            {specs.map((spec, index) => <SpecCounter key={index} {...spec} />)}
          </div>
        )}
      </div>
    </section>
  );
}

function Compare({ chapter, productName }) {
  return (
    <section className="night relative py-28 text-white md:py-40">
      <div className="mx-auto max-w-7xl px-6">
        <Copy chapter={chapter} />
        <div className="mt-12 glow-cool">
          <CompareSlider
            before={chapter.image}
            after={chapter.image_after}
            beforeLabel={chapter.before_label}
            afterLabel={chapter.after_label}
            alt={productName}
          />
        </div>
      </div>
    </section>
  );
}

function Fitted({ chapter, photos }) {
  return (
    <section className="night relative py-28 text-white md:py-40">
      <div className="mx-auto max-w-7xl px-6">
        <Copy chapter={chapter} />
      </div>
      <FittedStrip photos={photos} />
    </section>
  );
}

function Story({ chapter }) {
  return (
    <section className="night relative py-28 text-white md:py-40">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 md:grid-cols-2">
        {chapter.image && (
          <div className="relative aspect-[4/3] overflow-hidden glow-orange md:order-2">
            <Image src={chapter.image} alt={chapter.heading || ""} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
        )}
        <Copy chapter={chapter} />
      </div>
    </section>
  );
}

function renderChapter(chapter, launch) {
  const name = launch.product.name;
  switch (chapter.kind) {
    case "problem":
      return <Problem chapter={chapter} />;
    case "detail":
      return <Detail chapter={chapter} productName={name} />;
    case "specs":
      return <Specs chapter={chapter} specs={launch.specs} />;
    case "compare":
      return chapter.image && chapter.image_after ? <Compare chapter={chapter} productName={name} /> : null;
    case "fitted":
      return launch.photos.length ? <Fitted chapter={chapter} photos={launch.photos} /> : null;
    default:
      return <Story chapter={chapter} />;
  }
}

export default async function LaunchPage({ params }) {
  const launch = await loadLaunch(params.slug);
  if (!launch) notFound();

  const chapters = launch.chapters.map((chapter, index) => ({ key: index, node: renderChapter(chapter, launch) })).filter((c) => c.node);
  // Specs and fitted photos added without a chapter of their own still show.
  const hasSpecs = launch.chapters.some((c) => c.kind === "specs");
  const hasFitted = launch.chapters.some((c) => c.kind === "fitted");

  return (
    <>
      <LaunchOpening launch={launch} />

      <div id="launch-story" className="scroll-mt-0">
        {chapters.map(({ key, node }, index) => (
          <div key={key}>
            {index > 0 && <LightStreaks />}
            {node}
          </div>
        ))}
        {!hasSpecs && launch.specs.length > 0 && <Specs chapter={{ heading: "The numbers." }} specs={launch.specs} />}
        {!hasFitted && launch.photos.length > 0 && <Fitted chapter={{ eyebrow: "Fitted on real bikes", heading: "Fitted at the pitstop." }} photos={launch.photos} />}
      </div>

      <LightStreaks />
      <section id="launch-buy" className="night relative py-24 text-white md:py-32">
        <div className="mx-auto max-w-7xl px-6 text-center">
          <p className="font-body text-xs font-semibold uppercase tracking-mega text-throttle-orange">{SHOP_LOCATION[0]}</p>
          <h2 className="mt-4 font-display uppercase leading-[0.9] tracking-wide text-white bloom" style={{ fontSize: "clamp(3rem, 9vw, 7rem)" }}>
            {launch.headline}
          </h2>
          <p className="mx-auto mt-6 max-w-xl font-body text-lg text-white/80">
            Order it here, or bring the bike in and we&apos;ll fit it while you wait.
          </p>
        </div>
        <div className="mx-auto mt-10 max-w-3xl border border-white/10 bg-white/[0.03]">
          <BuyBar product={launch.product} inline />
        </div>
      </section>
      <BuyBar product={launch.product} />
    </>
  );
}
