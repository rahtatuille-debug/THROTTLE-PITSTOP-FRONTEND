import Image from "next/image";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import Reveal from "@/components/Reveal";
import VisitBand from "@/components/VisitBand";
import Hero from "@/components/home/Hero";
import CategoryGrid from "@/components/home/CategoryGrid";
import Workshop from "@/components/home/Workshop";
import { ArrowRight, ArrowUpRight } from "@/components/Icons";
import { getCategories, getProducts } from "@/lib/api";
import { whatsappHref } from "@/lib/shop";

const CATEGORY_LABELS = [
  ["Helmets", ["helmets"]],
  ["Jackets", ["jackets"]],
  ["Gloves", ["gloves"]],
  ["Boots", ["boots"]],
  ["Accessories", ["accessories", "spare-parts"]],
];

export default async function HomePage() {
  const [catalog, categoryData] = await Promise.all([
    getProducts().catch(() => null),
    getCategories().catch(() => null),
  ]);
  const products = catalog?.results || [];
  const liveCategories = categoryData?.results || categoryData || [];
  const categories = await Promise.all(CATEGORY_LABELS.map(async ([name, slugs]) => {
    const live = liveCategories.find((category) => slugs.includes(category.slug));
    const slug = live?.slug ?? slugs[0];
    let representative = products.find((product) => product.category?.slug === slug && product.primary_image);
    if (!representative && live && catalog?.next) {
      const categoryProducts = await getProducts({ category__slug: slug }).catch(() => null);
      representative = categoryProducts?.results.find((product) => product.primary_image);
    }
    return { name, slug, image: representative?.primary_image };
  }));

  return (
    <>
      <Hero />
      <CategoryGrid categories={categories} />

      <section className="border-y border-grey-700 bg-grey-900" aria-labelledby="featured-heading">
        <div className="site-container section-space">
          <Reveal className="mb-6 flex flex-wrap items-end justify-between gap-x-5 gap-y-2 sm:mb-9">
            <h2 id="featured-heading" className="text-h2">Featured gear</h2>
            <Link href="/shop" className="text-link text-small">Shop the gear <ArrowRight /></Link>
          </Reveal>
          {products.length ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4">
              {products.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          ) : (
            <p className="text-grey-secondary">{catalog ? "No products to show yet." : "The catalogue is temporarily unavailable."}</p>
          )}
        </div>
      </section>

      <section id="helmet-spa" className="on-orange spa-band site-container section-space scroll-mt-20" aria-labelledby="spa-heading">
        <Reveal className="grid items-center gap-7 md:grid-cols-2 md:gap-12">
          <div className="relative aspect-[4/3] bg-brand-black">
            <Image src="/images/helmet-spa.jpg" alt="Replace me with a photograph of the helmet spa" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
          <div>
            <h2 id="spa-heading" className="text-h2">Pitstop Helmet Spa</h2>
            <p className="mt-4 text-brand-black">Book a helmet steam clean at Throttle Pitstop.</p>
            <a href={whatsappHref("Hi Throttle Pitstop, I'd like to book a helmet steam clean.")} className="text-link mt-4">Book on WhatsApp <ArrowUpRight /></a>
          </div>
        </Reveal>
      </section>

      <Workshop />
      <VisitBand />
    </>
  );
}
