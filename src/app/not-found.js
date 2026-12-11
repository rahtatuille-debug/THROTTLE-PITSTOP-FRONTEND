import Link from "next/link";
import PageHero from "@/components/PageHero";

export default function NotFound() {
  return (
    <>
      <PageHero title="Page not found" />
      <section className="site-container section-space">
        <Link href="/shop" className="text-link">Back to the shop</Link>
      </section>
    </>
  );
}
