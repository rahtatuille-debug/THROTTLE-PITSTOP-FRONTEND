"use client";

import Link from "next/link";
import PageHero from "@/components/PageHero";
import CartItems from "@/components/CartItems";
import SupportLinks from "@/components/SupportLinks";
import { useCart } from "@/context/CartContext";
import { formatKES } from "@/lib/format";

export default function CartPage() {
  const { items, subtotal, hydrated } = useCart();

  return (
    <>
      <PageHero title="Your cart" />
      <section className="site-container section-space pb-28">
        {!hydrated ? <p role="status">Loading cart…</p> : !items.length ? (
          <div><p>Your cart is empty.</p><Link href="/shop" className="text-link mt-3">Browse the shop</Link></div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:gap-14">
            <CartItems />
            <div className="self-start bg-grey-900 border border-grey-700 p-5">
              <h2 className="text-h3">Subtotal</h2>
              <p className="price mt-2 text-h3">{formatKES(subtotal)}</p>
              <p className="mt-2 text-small text-grey-secondary">Choose delivery or pickup at checkout.</p>
              <Link href="/checkout" className="btn-primary mt-5 hidden w-full sm:inline-flex">Checkout</Link>
            </div>
          </div>
        )}
        <div className="sticky-tools fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-grey-700 bg-grey-900 px-3 pt-2 sm:hidden">
          <Link href={items.length ? "/checkout" : "/shop"} className="btn-primary flex-1">{items.length ? "Checkout" : "Shop gear"}</Link>
          <SupportLinks />
        </div>
      </section>
    </>
  );
}
