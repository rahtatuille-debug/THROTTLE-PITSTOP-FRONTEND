import PageHero from "@/components/PageHero";
import { whatsappHref } from "@/lib/shop";

export const metadata = { title: "Services" };

export default function ServicesPage() {
  return (
    <>
      <PageHero title="Workshop services" />
      <section className="site-container section-space">
        <div className="grid gap-9 md:grid-cols-2">
          <div>
            <h2 className="text-h3">Motorcycle servicing and repairs</h2>
            <p className="mt-4 max-w-prose text-grey-secondary">TODO: Add confirmed workshop services, prices, and booking details.</p>
            <a href={whatsappHref("Hi Throttle Pitstop, I'd like to ask about workshop services.")} className="text-link mt-3">Ask the workshop</a>
          </div>
          <div>
            <h2 className="text-h3">Pitstop Helmet Spa</h2>
            <p className="mt-4 text-grey-secondary">Book a helmet steam clean.</p>
            <a href={whatsappHref("Hi Throttle Pitstop, I'd like to book a helmet steam clean.")} className="text-link mt-3">Book on WhatsApp</a>
          </div>
        </div>
      </section>
    </>
  );
}
