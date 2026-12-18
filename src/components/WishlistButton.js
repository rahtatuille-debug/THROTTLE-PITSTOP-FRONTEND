"use client";

import { useState } from "react";
import { useWishlist } from "@/context/WishlistContext";
import { HeartIcon } from "@/components/Icons";

// A heart that saves a product. Works for guests too (kept in this browser
// until they sign in). variant="pill" is the labelled version for the
// product page; the default is a round icon button for cards.
export default function WishlistButton({ product, variant = "icon", className = "" }) {
  const { has, toggle } = useWishlist();
  const [error, setError] = useState("");
  const saved = has(product.id);
  const label = saved ? `Remove ${product.name} from saved gear` : `Save ${product.name} for later`;

  async function onClick(event) {
    event.preventDefault();
    event.stopPropagation();
    setError("");
    try {
      await toggle(product.id);
    } catch (err) {
      setError(err.message || "Couldn't save that. Try again.");
    }
  }

  if (variant === "pill") {
    return (
      <div className={className}>
        <button
          type="button"
          onClick={onClick}
          aria-pressed={saved}
          className={`inline-flex items-center gap-2 font-body text-sm font-semibold transition-colors ${
            saved ? "text-throttle-orange" : "text-throttle-ink hover:text-throttle-orange"
          }`}
        >
          <HeartIcon className="h-5 w-5" filled={saved} />
          {saved ? "Saved" : "Save for later"}
        </button>
        {error && <p role="alert" className="mt-2 font-body text-xs text-red-600">{error}</p>}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={label}
      title={error || (saved ? "Saved" : "Save for later")}
      className={`flex h-11 w-11 items-center justify-center rounded-full shadow-sm transition-colors duration-300 ${
        saved ? "bg-throttle-orange text-white" : "bg-white/90 text-throttle-ink hover:bg-white hover:text-throttle-orange"
      } ${className}`}
    >
      <HeartIcon className="h-5 w-5" filled={saved} />
    </button>
  );
}
