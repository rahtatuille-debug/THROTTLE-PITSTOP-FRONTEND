"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import CartDrawer from "@/components/CartDrawer";
import Dialog from "@/components/Dialog";
import { BagIcon } from "@/components/Icons";

const NAV_LINKS = [
  ["/", "Home"],
  ["/shop", "Shop"],
  ["/services", "Services"],
  ["/about", "About"],
  ["/contact", "Contact"],
];

export default function Header() {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const home = pathname === "/";
  const overHero = home && !scrolled;
  const isActive = (href) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  return (
    <>
      <header className={`${home ? "fixed" : "sticky"} on-dark inset-x-0 top-0 z-40 text-white transition-colors ${overHero ? "header-over-hero bg-transparent" : "bg-brand-black"}`}>
        <div className="site-container flex h-[60px] items-center gap-6 lg:h-[72px] lg:gap-8">
          <Link href="/" className="flex min-h-11 shrink-0 items-center">
            <Image src="/logo-mark.png" alt="Throttle Pitstop home" width={595} height={408} priority className="h-[34px] w-auto lg:h-11" />
          </Link>
          <nav aria-label="Main navigation" className="hidden items-center gap-5 lg:flex xl:gap-7">
            {NAV_LINKS.map(([href, name]) => (
              <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} className={`inline-flex min-h-11 items-center text-small font-semibold decoration-brand-orange decoration-2 underline-offset-8 hover:underline aria-[current=page]:underline ${overHero ? "text-white" : "hover:text-brand-orange aria-[current=page]:text-brand-orange"}`}>
                {name}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3 lg:gap-5">
            <button type="button" className="icon-button gap-2" aria-label={`Cart, ${itemCount} items`} aria-haspopup="dialog" aria-expanded={cartOpen} onClick={() => setCartOpen(true)}>
              <BagIcon />
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-orange px-1 text-small tabular-nums text-brand-black">{itemCount}</span>
            </button>
            <Link href="/shop" className="btn-primary hidden lg:inline-flex">Shop gear</Link>
            <button type="button" aria-haspopup="dialog" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)} className="icon-button lg:hidden">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="h-5 w-5">
                <path d="M3 8h18M3 16h18" />
              </svg>
              <span className="sr-only">Menu</span>
            </button>
          </div>
        </div>
      </header>
      <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} title="Menu" className="on-dark fixed inset-0 m-0 h-[100dvh] w-full max-w-none overflow-y-auto bg-brand-black text-white">
        <nav aria-label="Main menu" className="flex flex-col px-5 py-5 sm:px-7">
          {NAV_LINKS.map(([href, name]) => (
            <Link key={href} href={href} aria-current={isActive(href) ? "page" : undefined} onClick={() => setMenuOpen(false)} className="heading border-b border-grey-700 py-4 text-h2 hover:text-brand-orange aria-[current=page]:text-brand-orange">
              {name}
            </Link>
          ))}
        </nav>
      </Dialog>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
