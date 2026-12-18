// "New drop": a banner for the newest published launch page. Renders nothing
// when there's no launch or the API can't be reached, so the home page never
// breaks because of it.

import Image from "next/image";
import Link from "next/link";
import { getLaunches } from "@/lib/api";
import { formatKES } from "@/lib/format";
import { ArrowRight } from "@/components/Icons";

export default async function NewDrop() {
  let launch = null;
  try {
    const launches = await getLaunches();
    launch = Array.isArray(launches) ? launches[0] : launches?.results?.[0];
  } catch (err) {
    return null;
  }
  if (!launch) return null;
  const price = Number(launch.product.price);

  return (
    <section className="night relative text-white" aria-label="New drop">
      <Link href={`/launch/${launch.slug}`} className="group mx-auto grid max-w-7xl items-center gap-8 px-6 py-14 md:grid-cols-[1fr_1.2fr] md:py-20">
        <div className="card-night relative aspect-[16/10] overflow-hidden glow-cool">
          {launch.hero_image && (
            <Image
              src={launch.hero_image}
              alt={launch.product.name}
              fill
              sizes="(min-width: 768px) 45vw, 100vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 motion-reduce:transition-none"
            />
          )}
        </div>
        <div>
          <p className="font-body text-xs font-semibold uppercase tracking-mega text-throttle-orange">
            <span className="mr-3 inline-block h-2 w-2 animate-pulse rounded-full bg-throttle-orange align-middle motion-reduce:animate-none" aria-hidden="true" />
            New drop
          </p>
          <h2 className="mt-4 font-display uppercase leading-[0.9] tracking-wide text-white bloom" style={{ fontSize: "clamp(3rem, 8vw, 6.5rem)" }}>
            {launch.headline}
          </h2>
          {launch.subheadline && <p className="mt-4 max-w-lg font-body text-lg text-white/80">{launch.subheadline}</p>}
          <p className="mt-8 inline-flex items-center gap-3 font-body text-sm font-semibold uppercase tracking-[0.14em] text-white transition-colors group-hover:text-throttle-orange">
            See the {launch.product.name}
            {price > 0 && <span className="text-white/60">· {formatKES(price)}</span>}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </p>
        </div>
      </Link>
    </section>
  );
}
