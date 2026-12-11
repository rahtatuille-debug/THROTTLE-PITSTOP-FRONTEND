import Link from "next/link";
import { SHOP_LOCATION, SHOP_HOURS, SHOP_PHONES, SHOP_MAP_URL, SOCIAL_LINKS, phoneHref, whatsappHref } from "@/lib/shop";

export default function Footer() {
  return (
    <footer className="on-dark bg-throttle-ink text-white">
      <div className="site-container grid gap-9 py-12 text-small sm:grid-cols-3 sm:py-16">
        <div>
          <h2 className="text-h3">Throttle Pitstop</h2>
          <a href={SHOP_MAP_URL} className="mt-4 flex min-h-11 items-center text-white/80 underline underline-offset-4">
            {SHOP_LOCATION.join(", ")}
          </a>
          <a href={phoneHref(SHOP_PHONES[0])} className="inline-flex min-h-11 items-center">{SHOP_PHONES[0]}</a>
          <a href={whatsappHref()} className="ml-4 inline-flex min-h-11 items-center underline underline-offset-4">WhatsApp</a>
        </div>
        <div>
          <h2 className="text-h3">Opening hours</h2>
          <ul className="mt-4 space-y-2 text-white/80">
            {SHOP_HOURS.map(({ days, time }) => <li key={days}>{days} · {time}</li>)}
          </ul>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap content-start gap-x-5">
          {[["/shop", "Shop"], ["/services", "Services"], ["/about", "About"], ["/contact", "Contact"]].map(([href, label]) => (
            <Link key={href} href={href} className="inline-flex min-h-11 items-center hover:underline">{label}</Link>
          ))}
          {SOCIAL_LINKS.map(({ href, label }) => <a key={href} href={href} className="inline-flex min-h-11 items-center hover:underline">{label}</a>)}
        </nav>
      </div>
    </footer>
  );
}
