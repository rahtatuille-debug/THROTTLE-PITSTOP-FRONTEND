import PageHero from "@/components/PageHero";
import { SHOP_HOURS, SHOP_LOCATION, SHOP_MAP_URL, SHOP_PHONES, phoneHref, whatsappHref } from "@/lib/shop";

export const metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <>
      <PageHero title="Contact" />
      <section className="site-container section-space grid gap-9 md:grid-cols-3">
        <div>
          <h2 className="text-h3">Find us</h2>
          <address className="mt-3 not-italic text-grey-secondary">{SHOP_LOCATION.join(", ")}</address>
          <a href={SHOP_MAP_URL} className="text-link mt-2">Get directions</a>
        </div>
        <div>
          <h2 className="text-h3">Opening hours</h2>
          <dl className="mt-3 space-y-2 text-grey-secondary">
            {SHOP_HOURS.map(({ days, time }) => <div key={days}><dt>{days}</dt><dd>{time}</dd></div>)}
          </dl>
        </div>
        <div>
          <h2 className="text-h3">Call the shop</h2>
          <ul className="mt-3">
            {SHOP_PHONES.map((phone) => <li key={phone}><a className="text-link" href={phoneHref(phone)}>{phone}</a></li>)}
          </ul>
          <a href={whatsappHref()} className="btn-primary mt-3">WhatsApp</a>
        </div>
      </section>
    </>
  );
}
