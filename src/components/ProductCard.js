"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { getProduct } from "@/lib/api";
import { formatKES } from "@/lib/format";
import ProductPlaceholder from "@/components/ProductPlaceholder";

const SIZES = "(min-width: 1280px) 320px, (min-width: 1024px) 24vw, (min-width: 768px) 33vw, 50vw";

export default function ProductCard({ product }) {
  const queried = useRef(false);
  const [alternate, setAlternate] = useState(product.secondary_image || product.images?.[1]?.image);

  async function loadAlternate() {
    if (queried.current || alternate || !product.primary_image || !window.matchMedia("(hover: hover)").matches) return;
    queried.current = true;
    try {
      const detail = await getProduct(product.slug);
      setAlternate(detail.images?.[1]?.image);
    } catch {
      // The primary image stays visible if the second image cannot load.
    }
  }

  return (
    <Link href={`/shop/${product.slug}`} onPointerEnter={loadAlternate} onFocus={loadAlternate} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-grey-900">
        {product.primary_image
          ? <Image src={product.primary_image} alt="" fill sizes={SIZES} className="object-cover" />
          : <ProductPlaceholder />}
        {alternate && (
          <Image src={alternate} alt="" fill sizes={SIZES} className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />
        )}
      </div>
      <p className="mt-3 font-semibold group-hover:bg-brand-black group-hover:text-brand-orange group-hover:underline group-hover:underline-offset-4">{product.name}</p>
      <p className="price mt-1 text-small">{formatKES(product.price)}</p>
    </Link>
  );
}
