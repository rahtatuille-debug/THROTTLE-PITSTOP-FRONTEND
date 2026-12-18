import Link from "next/link";
import PageHero from "@/components/PageHero";
import { BikeIcon, CalendarIcon, HeartIcon, BagIcon } from "@/components/Icons";

const PERKS = [
  { icon: BagIcon, text: "Track your orders" },
  { icon: CalendarIcon, text: "Book the workshop online" },
  { icon: BikeIcon, text: "Keep your bikes on file" },
  { icon: HeartIcon, text: "Save gear for later" },
];

// The frame for the sign-in pages: the dark page banner, then the form on
// the left and what an account gets you on the right.
export default function AuthShell({ eyebrow, title, accent, intro, children, aside = true }) {
  return (
    <>
      <PageHero eyebrow={eyebrow} title={title} accent={accent} watermark="RIDE" compactMobile>
        {intro}
      </PageHero>
      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-14 px-6 py-14 md:py-20 lg:grid-cols-12">
        <div className="lg:col-span-6 xl:col-span-5">{children}</div>
        {aside && (
          <aside className="lg:col-span-5 lg:col-start-8">
            <div className="border border-throttle-line bg-throttle-cream p-8">
              <p className="eyebrow">Your Throttle Pitstop account</p>
              <ul className="mt-6 space-y-4">
                {PERKS.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-4 font-body text-sm text-throttle-ink">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-throttle-orange">
                      <Icon className="h-5 w-5" />
                    </span>
                    {text}
                  </li>
                ))}
              </ul>
              <p className="mt-6 font-body text-sm text-throttle-grey">
                You can still check out as a guest. <Link href="/shop" className="font-semibold text-throttle-ink link-underline">Back to the shop</Link>
              </p>
            </div>
          </aside>
        )}
      </section>
    </>
  );
}
