// "Fitted on real bikes": a swipeable strip of customer bikes, snapping one
// photo at a time on phones.

import Image from "next/image";

export default function FittedStrip({ photos }) {
  return (
    <div className="mt-12 flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 [scrollbar-width:thin] md:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
      {photos.map((photo, index) => (
        <figure key={`${photo.image}-${index}`} className="card-night relative w-[78vw] max-w-[440px] shrink-0 snap-start overflow-hidden">
          <div className="relative aspect-[4/5]">
            <Image src={photo.image} alt={photo.caption || "A customer's bike, fitted at the pitstop"} fill sizes="(min-width: 768px) 440px, 78vw" className="object-cover" />
          </div>
          {photo.caption && <figcaption className="p-4 font-body text-sm text-white/80">{photo.caption}</figcaption>}
        </figure>
      ))}
    </div>
  );
}
