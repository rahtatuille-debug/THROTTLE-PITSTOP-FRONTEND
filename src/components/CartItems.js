"use client";

import Image from "next/image";
import Link from "next/link";
import { cartLineKey, useCart } from "@/context/CartContext";
import { formatKES } from "@/lib/format";
import ProductPlaceholder from "@/components/ProductPlaceholder";

export default function CartItems({ onNavigate }) {
  const { items, updateQuantity, removeItem } = useCart();
  return (
    <ul className="divide-y divide-grey-700">
      {items.map((item) => {
        const key = cartLineKey(item);
        return (
          <li key={key} className="grid grid-cols-[64px_minmax(0,1fr)] gap-3 py-5 sm:grid-cols-[88px_minmax(0,1fr)] sm:gap-5">
            <div className="relative aspect-square bg-grey-900">
              {item.primaryImage ? <Image src={item.primaryImage} alt="" fill sizes="(min-width: 640px) 88px, 64px" className="object-cover" /> : <ProductPlaceholder />}
            </div>
            <div>
              <Link href={`/shop/${item.slug}`} onClick={onNavigate} className="inline-flex min-h-11 items-center font-semibold text-brand-orange bg-brand-black hover:underline">{item.name}</Link>
              {item.options && <p className="text-small text-grey-secondary">{item.options}</p>}
              <p className="price mt-1 text-small">{formatKES(item.price * item.quantity)}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-3">
                <div className="flex items-center border border-grey-700">
                  <button type="button" className="icon-button" aria-label={`Decrease quantity of ${item.name}`} onClick={() => updateQuantity(key, item.quantity - 1)}>−</button>
                  <span className="w-6 text-center text-small tabular-nums">{item.quantity}</span>
                  <button type="button" className="icon-button disabled:text-grey-secondary" disabled={item.quantity >= (item.maxStock ?? 999)} aria-label={`Increase quantity of ${item.name}`} onClick={() => updateQuantity(key, item.quantity + 1)}>+</button>
                </div>
                <button type="button" className="min-h-11 text-small bg-brand-black text-brand-orange underline underline-offset-4" onClick={() => removeItem(key)} aria-label={`Remove ${item.name}`}>Remove</button>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
