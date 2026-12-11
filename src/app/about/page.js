import Link from "next/link";
import PageHero from "@/components/PageHero";
import { SHOP_LOCATION } from "@/lib/shop";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <>
      <PageHero title="About Throttle Pitstop" />
      <section className="site-container section-space">
        <div className="max-w-prose">
          <p>Throttle Pitstop is a motorcycle gear shop and workshop at {SHOP_LOCATION.join(", ")}.</p>
          <p className="mt-5 text-grey-secondary">TODO: Add the story of the shop and introduce the team.</p>
          <Link href="/contact" className="text-link mt-5">Visit the shop</Link>
        </div>
      </section>
    </>
  );
}
