import Link from "next/link";
import Reveal from "@/components/Reveal";
import { ArrowRight } from "@/components/Icons";

export default function Workshop() {
  return (
    <section className="on-dark bg-throttle-ink text-white" aria-labelledby="workshop-heading">
      <Reveal className="site-container section-space grid gap-7 md:grid-cols-2 md:items-start">
        <div>
          <h2 id="workshop-heading" className="text-h2">Workshop</h2>
          <Link href="/services" className="text-link mt-4">See workshop services <ArrowRight /></Link>
        </div>
        <ul className="divide-y divide-white/25 border-y border-white/25">
          <li className="py-4">Motorcycle servicing</li>
          <li className="py-4">Motorcycle repairs</li>
        </ul>
      </Reveal>
    </section>
  );
}
