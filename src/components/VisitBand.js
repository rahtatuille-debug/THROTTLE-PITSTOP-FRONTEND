import { SHOP_HOURS, SHOP_LOCATION, SHOP_MAP_URL, SHOP_PHONES, phoneHref, whatsappHref } from "@/lib/shop";
import Reveal from "@/components/Reveal";
import { ArrowUpRight } from "@/components/Icons";

export default function VisitBand() {
  return (
    <section className="on-orange" aria-labelledby="visit-heading">
      <Reveal className="site-container section-space grid gap-8 md:grid-cols-2">
        <div>
          <h2 id="visit-heading" className="text-h2">Visit us</h2>
          <address className="mt-4 not-italic text-brand-black">{SHOP_LOCATION.join(", ")}</address>
          <a href={SHOP_MAP_URL} className="text-link mt-2">Get directions <ArrowUpRight /></a>
        </div>
        <div>
          <ul className="space-y-2 text-brand-black">
            {SHOP_HOURS.map(({ days, time }) => <li key={days}>{days} · {time}</li>)}
          </ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={phoneHref(SHOP_PHONES[0])} className="btn-ghost-dark">Call {SHOP_PHONES[0]}</a>
            <a href={whatsappHref()} className="btn-primary">WhatsApp</a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
