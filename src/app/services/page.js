import Link from "next/link";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import VisitBand from "@/components/VisitBand";
import { SHOP_PHONES, phoneHref } from "@/lib/shop";
import { SERVICES, SERVICE_STEPS } from "@/lib/services";
import { ArrowRight, CheckIcon, PhoneIcon, WrenchIcon } from "@/components/Icons";

export const metadata = {
  title: "Services & Repairs | Throttle Pitstop",
  description: "Motorcycle servicing and repairs at Anwar Center, Karen. Call the workshop for a quote.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero eyebrow="Services & repairs" title="The" accent="workshop." watermark="SERVICE">
        Servicing and repairs next to the shop floor at Anwar Center, Karen.
        Bring the bike in, and we&apos;ll tell you what it needs before we start.
      </PageHero>

      {/* Service menu */}
      <section className="max-w-7xl mx-auto px-6 py-24 md:py-32">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">What we work on</p>
          <h2 className="display-md mt-4 text-throttle-ink">
            Keep it running. <span className="text-throttle-orange">Keep it safe.</span>
          </h2>
          <p className="font-body text-lg text-throttle-grey mt-6 leading-relaxed">
            From a routine service to tracking down a fault, the workshop
            handles the jobs that keep your bike on the road. Every job is
            quoted after we&apos;ve looked at the bike.
          </p>
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-px bg-throttle-line border border-throttle-line md:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, i) => (
            <Reveal key={service.title} delay={(i % 3) * 120} className="group relative bg-white p-8 md:p-10">
              <span className="absolute left-0 top-0 h-1 w-full origin-left scale-x-0 bg-throttle-orange transition-transform duration-500 group-hover:scale-x-100" aria-hidden="true" />
              <span className="font-display text-5xl leading-none text-throttle-ink/10 transition-colors duration-500 group-hover:text-throttle-orange">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display text-3xl tracking-wide text-throttle-ink mt-5">{service.title}</h3>
              <p className="font-body text-throttle-grey mt-3 leading-relaxed">{service.body}</p>
              <ul className="mt-6 space-y-2 font-body text-sm text-throttle-ink">
                {service.items.map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <CheckIcon className="w-4 h-4 shrink-0 text-throttle-orange" />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="relative overflow-hidden bg-throttle-ink text-white grain">
        <div className="absolute inset-0 grid-lines" aria-hidden="true" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 md:py-32">
          <Reveal>
            <p className="eyebrow">How it works</p>
            <h2 className="display-lg mt-5">
              In. Fixed. <span className="text-outline text-white">Out.</span>
            </h2>
          </Reveal>
          <ol className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICE_STEPS.map((step, i) => (
              <Reveal as="li" key={step.title} delay={i * 120} className="border border-white/10 bg-white/[0.02] p-8">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-throttle-orange font-display text-xl text-white">
                  {i + 1}
                </span>
                <h3 className="font-display text-3xl tracking-wide mt-6">{step.title}</h3>
                <p className="font-body text-white/60 mt-3 leading-relaxed">{step.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Call to book */}
      <section className="max-w-5xl mx-auto px-6 py-24 md:py-32">
        <Reveal className="relative overflow-hidden border border-throttle-line p-10 md:p-16">
          <div className="absolute right-0 top-0 h-full w-2 stripes" aria-hidden="true" />
          <WrenchIcon className="w-10 h-10 text-throttle-orange" />
          <h2 className="display-md mt-6 text-throttle-ink">
            Book the bike in. <span className="text-throttle-orange">Call the workshop.</span>
          </h2>
          <p className="font-body text-lg text-throttle-grey mt-6 max-w-2xl leading-relaxed">
            Tell us the make, model and what it needs, and we&apos;ll find a
            time. Need parts or new gear while you&apos;re at it? Browse the
            shop before you come in.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            {SHOP_PHONES.map((phone, i) => (
              <a key={phone} href={phoneHref(phone)} className={i === 0 ? "btn-primary" : "btn-ghost-dark"}>
                <PhoneIcon className="w-4 h-4" /> {phone}
              </a>
            ))}
            <Link href="/shop?category=spare-parts" className="btn-ghost-dark">
              Spare parts <ArrowRight />
            </Link>
          </div>
        </Reveal>
      </section>

      <VisitBand />
    </>
  );
}
