"use client";

// The launch page's sticky buy bar. It slides up once the opening screen has
// scrolled away and steps aside at the top and at the buy section at the end.
// Price and stock come live from the product; Add to cart only shows when the
// product can actually be bought online.

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatKES } from "@/lib/format";
import { SHOP_WHATSAPP, whatsappHref } from "@/lib/shop";
import { BagIcon, CheckIcon } from "@/components/Icons";

export default function BuyBar({ product, inline = false }) {
  const { addItem } = useCart();
  const [shown, setShown] = useState(inline);
  const [added, setAdded] = useState(false);
  const price = Number(product.price);
  const canBuy = !product.catalogue_only && product.in_stock;

  // Shown between the opening and the buy section at the end of the page (and
  // not over the footer below it).
  useEffect(() => {
    if (inline) return undefined;
    const opening = document.getElementById("launch-opening");
    const buy = document.getElementById("launch-buy");
    let atOpening = Boolean(opening);
    let atBuy = false;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.target === opening) atOpening = entry.isIntersecting;
        else atBuy = entry.isIntersecting || entry.boundingClientRect.top < 0;
      });
      setShown(!atOpening && !atBuy);
    }, { threshold: 0.05 });
    [opening, buy].filter(Boolean).forEach((el) => observer.observe(el));
    setShown(!atOpening);
    return () => observer.disconnect();
  }, [inline]);

  function add() {
    addItem(product, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  }

  const status = product.catalogue_only
    ? "Order through the shop"
    : product.in_stock ? "In stock at the pitstop" : "Sold out for now";

  const body = (
    <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
      <div className="min-w-0 flex-1">
        <p className="truncate font-body text-sm font-semibold text-white">{product.name}</p>
        <p className="font-body text-xs text-white/70">
          <span className="font-semibold text-throttle-orange-light">{price > 0 ? formatKES(price) : "Ask for price"}</span>
          <span className="mx-2 text-white/40" aria-hidden="true">·</span>
          {status}
        </p>
      </div>
      <div className="flex gap-2">
        {canBuy && (
          <button type="button" onClick={add} className="btn-primary flex-1 whitespace-nowrap px-3 py-3 text-xs tracking-[0.1em] sm:flex-none sm:px-5 sm:text-sm sm:tracking-[0.14em]" aria-live="polite">
            {added ? <CheckIcon className="h-4 w-4" /> : <BagIcon className="h-4 w-4" />}
            {added ? "Added" : "Add to bag"}
          </button>
        )}
        {/* Online booking; signed-out riders are asked to sign in first and land back on the form. */}
        <Link
          href={`/account/bookings/new?service=fitting&product=${encodeURIComponent(product.slug)}`}
          className="btn-ghost-light flex-1 whitespace-nowrap px-3 py-3 text-xs tracking-[0.1em] sm:flex-none sm:px-5 sm:text-sm sm:tracking-[0.14em]"
        >
          Book fitting
        </Link>
        <a
          href={whatsappHref(`Hi Throttle Pitstop, I'm interested in the ${product.name}.`)}
          className={`${canBuy ? "btn-ghost-light" : "btn-primary"} flex-1 whitespace-nowrap px-3 py-3 text-xs tracking-[0.1em] sm:flex-none sm:px-5 sm:text-sm sm:tracking-[0.14em]`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp the shop on ${SHOP_WHATSAPP}`}
        >
          WhatsApp<span className="hidden lg:inline"> {SHOP_WHATSAPP}</span>
        </a>
      </div>
    </div>
  );

  if (inline) return body;

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#07090c]/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl transition-[transform,visibility] duration-500 ease-out motion-reduce:transition-none ${shown ? "visible translate-y-0" : "invisible translate-y-full"}`}
    >
      {body}
    </div>
  );
}
