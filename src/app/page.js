import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import VisitBand from "@/components/VisitBand";
import LightStreaks from "@/components/LightStreaks";
import Hero from "@/components/home/Hero";
import ScrollThrottle from "@/components/home/ScrollThrottle";
import NewDrop from "@/components/home/NewDrop";
import Marquee from "@/components/home/Marquee";
import CategoryGrid from "@/components/home/CategoryGrid";
import Workshop from "@/components/home/Workshop";
import { ArrowRight } from "@/components/Icons";
import { getProducts } from "@/lib/catalogue";

export default async function HomePage() {
  let featuredProducts = [];
  let catalogueUnavailable = false;
  try {
    const data = await getProducts({ page_size: 4 });
    featuredProducts = (data.results || []).slice(0, 4);
  } catch (err) {
    catalogueUnavailable = true;
  }

  return (
    <>
      <Hero />
      <ScrollThrottle />
      <LightStreaks />
      <NewDrop />
      <Marquee />

      <CategoryGrid />

      {/* Featured products */}
      <section className="night text-white">
        <div className="max-w-7xl mx-auto px-6 py-28">
          <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-14">
            <div>
              <p className="eyebrow">New arrivals</p>
              <h2 className="display-lg mt-4 text-white bloom">Fresh on the shelf.</h2>
            </div>
            <Link href="/shop" className="btn-ghost-light self-start md:self-auto">
              View all gear <ArrowRight />
            </Link>
          </Reveal>

          {featuredProducts.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4">
              {featuredProducts.map((product, i) => (
                <Reveal key={product.id} delay={i * 100}>
                  <ProductCard product={product} tone="night" />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="border border-dashed border-white/20 p-14 text-center font-body text-white/75">
              <p>{catalogueUnavailable ? "We couldn’t load the latest gear right now. Please try again shortly." : "New gear is on the way. Check back soon."}</p>
              <Link href="/contact" className="inline-block mt-4 font-semibold text-white underline underline-offset-4">Contact the shop</Link>
            </div>
          )}
        </div>
      </section>

      <LightStreaks />
      <Workshop />
      <VisitBand />
    </>
  );
}
