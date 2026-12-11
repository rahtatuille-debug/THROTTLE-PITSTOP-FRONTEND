"use client";

import { useEffect, useState } from "react";
import { useCart, cartLineKey } from "@/context/CartContext";
import { formatKES } from "@/lib/format";
import SupportLinks from "@/components/SupportLinks";

export default function AddToCartButton({ product }) {
  const { addItem, items } = useCart();
  const variants = product.variants || [];
  const [variantId, setVariantId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const variant = variants.find(({ id }) => String(id) === variantId);
  const stock = variant?.stock ?? (variants.length ? 0 : product.stock);
  const inCart = items.find((item) => cartLineKey(item) === cartLineKey({ productId: product.id, variantId: variant?.id }))?.quantity || 0;
  const limit = Math.min(999, Math.max(0, stock - inCart));

  useEffect(() => {
    if (!added) return;
    const timer = window.setTimeout(() => setAdded(false), 2000);
    return () => window.clearTimeout(timer);
  }, [added]);

  function add() {
    if (limit < 1) return;
    addItem(product, Math.min(quantity, limit), variant);
    setAdded(true);
  }

  const price = formatKES(variant?.price ?? product.price);
  const buttonText = added ? "Added to cart" : limit > 0 || (variants.length > 0 && !variant) ? "Add to cart" : stock > 0 ? "Stock limit reached" : "Sold out";
  return (
    <div className="mt-5">
      <p className="price text-h3">{price}</p>
      {variants.length > 0 && (
        <div className="mt-5">
          <label htmlFor="variant" className="field-label">Size and colour</label>
          <select id="variant" value={variantId} onChange={(event) => { setVariantId(event.target.value); setQuantity(1); setAdded(false); }} className="field">
            <option value="">Select an option</option>
            {variants.map((option) => (
              <option key={option.id} value={option.id}>
                {[option.size, option.colour].filter(Boolean).join(" / ")}{option.stock ? "" : " · Sold out"} · {formatKES(option.price)}
              </option>
            ))}
          </select>
        </div>
      )}
      {(!variants.length || variant) && (
        <p className="mt-3 text-small text-throttle-grey">{stock > 0 ? `${stock} in stock` : "Sold out"}</p>
      )}
      <div className="mt-5 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="quantity" className="field-label">Quantity</label>
          <input id="quantity" type="number" inputMode="numeric" min="1" max={Math.max(1, limit)} className="field w-24" value={Math.min(quantity, Math.max(limit, 1))}
            disabled={!limit} onChange={(event) => setQuantity(Math.min(Math.max(1, Math.trunc(Number(event.target.value)) || 1), limit))} />
        </div>
        <button type="button" onClick={add} disabled={!limit} className="btn-primary hidden sm:inline-flex">{buttonText}</button>
      </div>
      <span className="sr-only" role="status">{added ? `${product.name} added to cart` : ""}</span>
      <div className="sticky-tools fixed inset-x-0 bottom-0 z-30 flex justify-center gap-2 border-t border-throttle-line bg-white px-3 pt-2 sm:hidden">
        <button type="button" onClick={add} disabled={!limit} className="btn-primary flex-1 px-3">{buttonText}</button>
        <SupportLinks message={`Hi Throttle Pitstop, I'd like to ask about ${product.name}.`} />
      </div>
    </div>
  );
}
