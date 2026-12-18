import Link from "next/link";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import VisitBand from "@/components/VisitBand";
import { ArrowRight, ShieldIcon, WalletIcon, WrenchIcon } from "@/components/Icons";

export const metadata = {
  title: "About | Throttle Pitstop",
  description: "Throttle Pitstop is a motorcycle gear shop and workshop at Anwar Center, Karen, Nairobi.",
};

const PILLARS = [
  { title: "The shop", body: "Helmets, jackets, gloves, boots and spare parts, on the shelf and ready to try on." },
  { title: "The workshop", body: "Servicing and repairs under the same roof, so gear and bike get sorted in one trip." },
  { title: "The riders", body: "Built for Nairobi's everyday riders, from daily commuters to weekend tourers." },
];

const VALUES = [
  {
    icon: ShieldIcon,
    title: "Protection first",
    body: "We stock gear for what it does in a fall, not just how it looks. Helmets carry their certification details, and we'll help you find the right fit.",
  },
  {
    icon: WrenchIcon,
    title: "Straight answers",
    body: "If your bike doesn't need a part, we'll tell you. Workshop jobs are quoted after we've seen the bike, before any work starts.",
  },
  {
    icon: WalletIcon,
    title: "Easy to buy from",
    body: "Order online and pay by M-Pesa or cash on delivery, or come in and pay at the counter. Questions about stock? Just call.",
  },
];

const RANGE = [
  { name: "Helmets", slug: "helmets", note: "Full-face and open-face, including Axor" },
  { name: "Jackets", slug: "jackets", note: "Armoured and abrasion-resistant" },
  { name: "Gloves", slug: "gloves", note: "Grip and knuckle protection" },
  { name: "Boots", slug: "boots", note: "Ankle support in all weather" },
  { name: "Spare parts", slug: "spare-parts", note: "Chains, sprockets and more" },
];

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="About us" title="Built for" accent="riders." watermark="ABOUT">
        Throttle Pitstop is a motorcycle and riding gear shop based at Anwar
        Center, Karen.
      </PageHero>

      <section className="max-w-7xl mx-auto px-6 py-24 md:py-32 grid grid-cols-1 gap-16 lg:grid-cols-12">
        <Reveal className="lg:col-span-5">
          <p className="eyebrow">Our story</p>
          <h2 className="display-md mt-4 text-throttle-ink">
            More than a shop. <span className="text-throttle-orange">A pitstop.</span>
          </h2>
        </Reveal>
        <Reveal delay={120} className="lg:col-span-7 font-body text-lg text-throttle-grey leading-relaxed space-y-6">
          <p>
            Every rider needs a place to pull in: for the right helmet, a
            jacket that actually protects, or a quick fix before the next ride.
            That&apos;s what we built in Karen.
          </p>
          <p>
            Throttle Pitstop puts riding gear and a motorcycle workshop under
            one roof at Anwar Center. You can try on a helmet, pick up a chain
            and sprockets, and have the bike looked at in the same visit.
          </p>
          <p>
            We ride these roads too: the morning traffic, the rain on Ngong
            Road, the weekend runs out of town. So we stock gear we&apos;d trust
            ourselves, and we give you a straight answer when you ask what you
            need.
          </p>
          <Link href="/shop" className="btn-dark !mt-10">
            Shop the gear <ArrowRight />
          </Link>
        </Reveal>
      </section>

      <section className="border-t border-throttle-line">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3">
          {PILLARS.map((pillar, i) => (
            <Reveal
              key={pillar.title}
              delay={i * 120}
              className="group relative border-b border-throttle-line p-10 md:border-b-0 md:border-r md:last:border-r-0 md:p-14"
            >
              <span className="font-display text-8xl leading-none text-outline text-throttle-ink/20 transition-colors duration-500 group-hover:text-throttle-orange">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display text-4xl tracking-wide text-throttle-ink mt-6">{pillar.title}</h3>
              <p className="font-body text-throttle-grey mt-3 leading-relaxed">{pillar.body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* What we stand for */}
      <section className="relative overflow-hidden bg-throttle-ink text-white grain">
        <div className="absolute inset-0 grid-lines" aria-hidden="true" />
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 md:py-32">
          <Reveal>
            <p className="eyebrow">What we stand for</p>
            <h2 className="display-lg mt-5">
              Ride safe. <span className="text-outline text-white">Ride often.</span>
            </h2>
          </Reveal>
          <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-3">
            {VALUES.map(({ icon: Icon, title, body }, i) => (
              <Reveal key={title} delay={i * 120} className="border border-white/10 bg-white/[0.02] p-8 md:p-10">
                <Icon className="w-7 h-7 text-throttle-orange" />
                <h3 className="font-display text-3xl tracking-wide mt-5">{title}</h3>
                <p className="font-body text-white/60 mt-3 leading-relaxed">{body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* The range */}
      <section className="max-w-7xl mx-auto px-6 py-24 md:py-32">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">On the shelf</p>
          <h2 className="display-md mt-4 text-throttle-ink">
            Head to toe. <span className="text-throttle-orange">And the bike.</span>
          </h2>
        </Reveal>
        <ul className="mt-12 divide-y divide-throttle-line border-y border-throttle-line">
          {RANGE.map((item, i) => (
            <Reveal as="li" key={item.slug} delay={i * 80}>
              <Link
                href={`/shop?category=${item.slug}`}
                className="group flex items-center justify-between gap-6 py-6 md:py-8"
              >
                <span className="flex items-baseline gap-6">
                  <span className="font-display text-2xl text-throttle-ink/20 transition-colors group-hover:text-throttle-orange">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-4xl md:text-5xl tracking-wide text-throttle-ink">{item.name}</span>
                </span>
                <span className="flex items-center gap-4 font-body text-sm text-throttle-grey">
                  <span className="hidden sm:inline">{item.note}</span>
                  <ArrowRight className="w-5 h-5 text-throttle-ink transition-transform group-hover:translate-x-1 group-hover:text-throttle-orange" />
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </section>

      <VisitBand />
    </>
  );
}
