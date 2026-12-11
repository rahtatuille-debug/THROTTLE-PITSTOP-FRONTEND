"use client";

import { useState } from "react";
import Image from "next/image";
import ProductPlaceholder from "@/components/ProductPlaceholder";
import { SHOP_PHONES, phoneHref } from "@/lib/shop";

export default function AxorGallery({ name, colourways }) {
  const [colourIndex, setColourIndex] = useState(0);
  const [imageIndex, setImageIndex] = useState(0);
  const colour = colourways[colourIndex];
  const selectedImage = colour.images[imageIndex];

  return (
    <div>
      <div className="relative aspect-square overflow-hidden bg-throttle-cream">
        {selectedImage ? (
          <Image src={selectedImage.url} alt={`${name} — ${colour.name}, official image ${imageIndex + 1}`} fill sizes="(min-width: 1024px) 58vw, 100vw" className="object-contain" priority />
        ) : <ProductPlaceholder label="Image UNVERIFIED" size="lg" />}
      </div>
      {colour.images.length > 1 && (
        <div className="mt-4 flex gap-3 overflow-x-auto pb-2" aria-label="Product images">
          {colour.images.map((item, index) => (
            <button key={item.url} type="button" onClick={() => setImageIndex(index)} aria-label={`View ${colour.name} image ${index + 1}`} aria-pressed={imageIndex === index} className={`relative h-20 w-20 shrink-0 border-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${imageIndex === index ? "border-throttle-orange" : "border-throttle-line"}`}>
              <Image src={item.url} alt="" fill sizes="80px" className="object-contain" />
            </button>
          ))}
        </div>
      )}
      <fieldset className="mt-8">
        <legend className="font-body text-sm font-semibold">Colourway</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {colourways.map((item, index) => (
            <button key={item.name} type="button" aria-pressed={colourIndex === index} onClick={() => { setColourIndex(index); setImageIndex(0); }} className={`border px-4 py-3 font-body text-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${colourIndex === index ? "border-throttle-ink bg-throttle-ink text-white" : "border-throttle-line bg-white text-throttle-ink"}`}>
              {item.name}
            </button>
          ))}
        </div>
      </fieldset>
      <p className="mt-5 font-body text-sm" aria-live="polite"><strong>{colour.name}</strong> — Axor-listed sizes: {colour.sizes.join(", ")}</p>
      <a href={phoneHref(SHOP_PHONES[0])} className="btn-primary mt-6">Enquire about this helmet</a>
      <p className="mt-3 font-body text-sm text-throttle-grey">Call for pricing and help choosing your size and colourway.</p>
    </div>
  );
}
