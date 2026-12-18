import Link from "next/link";
import Image from "next/image";
import { formatKES } from "@/lib/format";
import ProductPlaceholder from "@/components/ProductPlaceholder";
import { ArrowUpRight } from "@/components/Icons";
import WishlistButton from "@/components/WishlistButton";

// tone="night": the glossy dark card with a light sweep on hover, for dark
// sections. The photo sits on a lit "plinth" so white-background product shots
// still look at home.
export default function ProductCard({ product, tone = "light" }) {
  const night = tone === "night";
  return (
    <div className="relative">
      <Link href={`/shop/${product.slug}`} className={`group block ${night ? "card-night p-3 sm:p-4" : ""}`}>
        <div className={`relative aspect-[4/5] overflow-hidden ${night ? "bg-[radial-gradient(ellipse_at_50%_35%,#f4f2ef_0%,#d9d6d1_70%,#bdb9b3_100%)]" : "bg-throttle-cream"}`}>
          {product.primary_image ? (
            <Image
              src={product.primary_image}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="object-contain object-center p-3"
            />
          ) : (
            <div className="absolute inset-0">
              <ProductPlaceholder label={product.category?.name} />
            </div>
          )}

          {/* Orange wipe from the bottom on hover */}
          <div
            className="absolute inset-x-0 bottom-0 h-1 bg-throttle-orange origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
            aria-hidden="true"
          />

          <span className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-white text-throttle-ink opacity-0 translate-y-2 scale-75 transition-all duration-500 group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100 group-hover:bg-throttle-orange group-hover:text-white">
            <ArrowUpRight className="w-5 h-5" />
          </span>

          {!product.catalogue_only && !product.in_stock ? (
            <span className="absolute top-4 left-4 bg-white text-throttle-ink text-[10px] font-body font-bold uppercase tracking-[0.18em] px-3 py-1.5">
              Sold out
            </span>
          ) : (
            <span className="absolute top-4 left-4 bg-throttle-ink/80 backdrop-blur text-white text-[10px] font-body font-bold uppercase tracking-[0.18em] px-3 py-1.5">
              {product.category?.name}
            </span>
          )}
        </div>

        <div className={`pt-4 flex flex-wrap flex-col gap-2 sm:pt-5 sm:flex-row sm:items-start sm:justify-between sm:gap-4 ${night ? "px-1 pb-1" : ""}`}>
          <h3 className={`font-body text-sm sm:text-base font-semibold leading-snug transition-colors group-hover:text-throttle-orange ${night ? "text-white" : "text-throttle-ink"}`}>
            {product.name}
          </h3>
          <p className={`font-display text-2xl tracking-wide whitespace-nowrap leading-none pt-0.5 ${night ? "text-white" : "text-throttle-ink"}`}>
            {product.price == null ? "Enquire" : formatKES(product.price)}
          </p>
        </div>
      </Link>
      {/* Outside the link so it's its own button, not a nested control. */}
      <WishlistButton product={product} className={`absolute ${night ? "right-6 top-6 sm:right-7 sm:top-7" : "right-3 top-3"}`} />
    </div>
  );
}
