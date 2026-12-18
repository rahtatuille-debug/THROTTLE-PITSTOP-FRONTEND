"use client";

// The account area's banner and tabs. The middleware has already sent
// signed-out visitors to the sign-in page; this only reads who's signed in.

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import PageHero from "@/components/PageHero";

const TABS = [
  { href: "/account", label: "Overview" },
  { href: "/account/orders", label: "Orders" },
  { href: "/account/bookings", label: "Bookings" },
  { href: "/account/garage", label: "Garage" },
  { href: "/account/wishlist", label: "Saved" },
  { href: "/account/details", label: "Details" },
];

function isActive(pathname, href) {
  return href === "/account" ? pathname === "/account" : pathname.startsWith(href);
}

export default function AccountFrame({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [leaving, setLeaving] = useState(false);

  async function signOut() {
    setLeaving(true);
    await logout().catch(() => {});
    router.replace("/");
    router.refresh();
  }

  return (
    <>
      <PageHero eyebrow="Your account" title={user?.first_name ? "Hi" : "Your"} accent={user?.first_name ? `${user.first_name}.` : "account."} watermark="RIDE" compactMobile />
      <div className="border-b border-throttle-line bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-6">
          <nav aria-label="Account" className="no-scrollbar -mx-6 flex flex-1 overflow-x-auto px-6">
            {TABS.map((tab) => {
              const active = isActive(pathname, tab.href);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative shrink-0 px-4 py-5 font-body text-xs font-semibold uppercase tracking-[0.16em] transition-colors first:pl-0 ${
                    active ? "text-throttle-ink" : "text-throttle-grey hover:text-throttle-ink"
                  }`}
                >
                  {tab.label}
                  {active && <span className="absolute inset-x-4 bottom-0 h-0.5 bg-throttle-orange first:left-0" aria-hidden="true" />}
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={signOut}
            disabled={leaving}
            className="hidden shrink-0 font-body text-xs font-semibold uppercase tracking-[0.16em] text-throttle-grey hover:text-throttle-ink md:block"
          >
            {leaving ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-6 py-12 md:py-16">
        {children}
        <button
          type="button"
          onClick={signOut}
          disabled={leaving}
          className="btn-ghost-dark mt-16 w-full md:hidden"
        >
          {leaving ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </>
  );
}
