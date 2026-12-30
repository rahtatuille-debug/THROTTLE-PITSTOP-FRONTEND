"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import ProductPlaceholder from "@/components/ProductPlaceholder";
import { useHelmetSelection } from "@/context/HelmetSelection";

export default function AxorGallery({ name, colourways }) {
  const selection = useHelmetSelection();
  const [localIndex, setLocalIndex] = useState(0);
  const colourIndex = selection ? selection.colourIndex : localIndex;
  const [imageIndex, setImageIndex] = useState(0);
  const colour = colourways[colourIndex] || colourways[0];
  const selectedImage = colour.images[imageIndex] || colour.images[0];

  // A new colourway starts from its first photo.
  useEffect(() => setImageIndex(0), [colourIndex]);

  return (
    <div>
      <div className="relative aspect-square overflow-hidden bg-throttle-cream">
        {selectedImage ? (
          <Image src={selectedImage.url} alt={`${name} in ${colour.name}, image ${imageIndex + 1}`} fill sizes="(min-width: 1024px) 58vw, 100vw" className="object-contain" priority />
        ) : <ProductPlaceholder label="Helmets" size="lg" />}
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
      {/* Without the shared selection (e.g. an unpriced helmet), the gallery keeps its own colour switcher. */}
      {!selection && colourways.length > 1 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {colourways.map((item, index) => (
            <button key={item.name} type="button" aria-pressed={localIndex === index} onClick={() => setLocalIndex(index)} className={`border px-4 py-3 font-body text-xs ${localIndex === index ? "border-throttle-ink bg-throttle-ink text-white" : "border-throttle-line bg-white text-throttle-ink"}`}>
              {item.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
