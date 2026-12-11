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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className={`${home ? "fixed" : "sticky"} on-dark inset-x-0 top-0 z-40 text-white transition-colors ${!home || scrolled ? "bg-brand-black" : "bg-brand-black"}`}>
        <div className="site-container grid h-16 grid-cols-[1fr_auto_1fr] items-center sm:h-20">
          <button type="button" aria-haspopup="dialog" aria-expanded={menuOpen} onClick={() => setMenuOpen(true)} className="icon-button justify-self-start gap-2">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="h-5 w-5">
              <path d="M3 8h18M3 16h18" />
            </svg>
            <span className="hidden text-small sm:inline">Menu</span><span className="sr-only sm:hidden">Menu</span>
          </button>
          <Link href="/" className="flex min-h-11 items-center justify-center">
            <Image src="/logo-mark.png" alt="Throttle Pitstop home" width={78} height={54} priority className="h-auto w-[64px] sm:w-[78px]" />
          </Link>
          <nav aria-label="Store" className="flex items-center justify-end gap-3 sm:gap-6">
            {NAV_LINKS.slice(0, 2).map(([href, name]) => (
              <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className="hidden min-h-11 items-center text-small font-semibold hover:text-brand-orange aria-[current=page]:text-brand-orange hover:underline sm:inline-flex">
                {name}
              </Link>
            ))}
            <button type="button" className="icon-button gap-1" aria-label={`Cart, ${itemCount} items`} aria-haspopup="dialog" aria-expanded={cartOpen} onClick={() => setCartOpen(true)}>
              <BagIcon />
              <span className="bg-brand-orange text-brand-black text-small tabular-nums">{itemCount}</span>
            </button>
          </nav>
        </div>
      </header>
      <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} title="Menu" className="on-dark fixed inset-0 m-0 h-[100dvh] w-full max-w-none bg-brand-black text-white sm:max-w-md">
        <nav aria-label="Main menu" className="flex flex-col px-5 py-5 sm:px-7">
          {[["/", "Home"], ...NAV_LINKS, ["/cart", "Cart"]].map(([href, name]) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={() => setMenuOpen(false)} className="heading border-b border-grey-700 py-4 text-h2 hover:text-brand-orange aria-[current=page]:text-brand-orange">
              {name}
            </Link>
          ))}
        </nav>
      </Dialog>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
