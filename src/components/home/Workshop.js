import Link from "next/link";
import Reveal from "@/components/Reveal";
import { ArrowRight } from "@/components/Icons";

export default function Workshop() {
  return (
    <section className="on-dark bg-brand-black text-white" aria-labelledby="workshop-heading">
      <Reveal className="site-container section-space grid gap-7 md:grid-cols-2 md:items-start">
        <div>
          <h2 id="workshop-heading" className="text-h2">Workshop</h2>
          <Link href="/services" className="text-link mt-4">See workshop services <ArrowRight /></Link>
        </div>
        <ul className="divide-y divide-grey-700 border-y border-grey-700">
          <li className="py-4">Motorcycle servicing</li>
          <li className="py-4">Motorcycle repairs</li>
        </ul>
      </Reveal>
    </section>
  );
}
