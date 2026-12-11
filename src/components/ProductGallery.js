"use client";

import Image from "next/image";
import { useState } from "react";
import ProductPlaceholder from "@/components/ProductPlaceholder";

export default function ProductGallery({ photos, name }) {
  const [active, setActive] = useState(0);
  const photo = photos[active];
  return (
    <div>
      <div className="relative aspect-square bg-throttle-cream">
        {photo ? (
          <Image src={photo.image} alt={photo.alt_text || name} fill sizes="(min-width: 1024px) 56vw, 100vw" priority={active === 0} className="object-contain" />
        ) : <ProductPlaceholder />}
      </div>
      {photos.length > 1 && (
        <div role="group" aria-label="Product photos" className="mt-3 flex flex-wrap gap-3">
          {photos.map((item, index) => (
            <button key={item.id || item.image} type="button" aria-pressed={index === active} aria-label={`View photo ${index + 1}`} onClick={() => setActive(index)} className={`relative h-16 w-16 border bg-throttle-cream ${index === active ? "border-throttle-ink" : "border-throttle-line"}`}>
              <Image src={item.image} alt="" fill sizes="64px" className="object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
