import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { ArrowRight } from "@/components/Icons";

export default function CategoryGrid({ categories }) {
  return (
    <section className="site-container section-space" aria-labelledby="category-heading">
      <Reveal className="mb-6 flex flex-wrap items-end justify-between gap-x-5 gap-y-2 sm:mb-9">
        <h2 id="category-heading" className="text-h2">Shop by category</h2>
        <Link className="text-link text-small" href="/shop">All gear <ArrowRight /></Link>
      </Reveal>
      <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-5">
        {categories.map(({ name, slug, image }, index) => (
          <Link
            key={name}
            href={`/shop?category__slug=${encodeURIComponent(slug)}`}
            className={`group relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden bg-grey-900 ${index === 4 ? "col-span-2 aspect-[2.05] lg:col-span-1 lg:aspect-[4/5]" : ""}`}
          >
            {image && <Image src={image} alt="" fill sizes={index === 4 ? "(min-width: 1024px) 20vw, 100vw" : "(min-width: 1024px) 20vw, 50vw"} className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105" />}
            <span className="relative mr-auto flex min-h-11 items-center gap-2 bg-brand-black px-3 text-small font-semibold text-brand-orange sm:px-4">
              {name}<ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
