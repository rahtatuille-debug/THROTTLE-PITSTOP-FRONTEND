"use client";

import { useWishlist } from "@/context/WishlistContext";
import ProductCard from "@/components/ProductCard";
import { HeartIcon } from "@/components/Icons";
import { EmptyState, LoadError, Loading, SectionHeading } from "./ui";

export default function Wishlist() {
  const { items, reload } = useWishlist();
  return (
    <div>
      <SectionHeading eyebrow="Saved" title="Saved gear">
        Tap the heart on any product to keep it here. Prices and stock are live.
      </SectionHeading>
      {items === null ? (
        <Loading />
      ) : items === undefined ? (
        <LoadError message="Your saved gear couldn't load." onRetry={reload} />
      ) : items.length === 0 ? (
        <EmptyState icon={HeartIcon} title="Nothing saved yet" href="/shop" cta="Browse the shop">
          Hearts you tapped before signing in are moved here automatically.
        </EmptyState>
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {items.map(({ product }) => <ProductCard key={product.id} product={product} />)}
        </div>
      )}
    </div>
  );
}
