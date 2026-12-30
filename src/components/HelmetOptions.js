"use client";

import { useHelmetSelection } from "@/context/HelmetSelection";

function titleCase(text) {
  return text.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

export function colourLabel(name) {
  return name ? titleCase(name) : "";
}

export default function HelmetOptions() {
  const selection = useHelmetSelection();
  if (!selection) return null;
  const { colourways, colourIndex, colour, chooseColour, size, setSize } = selection;
  const sizes = colour?.sizes || [];

  return (
    <div className="mt-8 space-y-7 border-t border-throttle-line pt-8">
      <fieldset>
        <legend className="flex w-full items-baseline justify-between font-body text-sm text-throttle-ink">
          <span className="font-semibold">Colour</span>
          <span className="text-throttle-grey">{colourLabel(colour?.name)}</span>
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {colourways.map((item, index) => {
            const active = colourIndex === index;
            const thumb = item.images?.[0]?.url;
            return (
              <button
                key={item.name}
                type="button"
                aria-pressed={active}
                onClick={() => chooseColour(index)}
                title={colourLabel(item.name)}
                className={`flex items-center gap-2 border px-2 py-2 pr-4 font-body text-xs transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  active ? "border-throttle-ink bg-throttle-ink text-white" : "border-throttle-line bg-white text-throttle-ink hover:border-throttle-ink"
                }`}
              >
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumb} alt="" className="h-9 w-9 bg-white object-contain" loading="lazy" />
                ) : null}
                {colourLabel(item.name)}
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="flex w-full items-baseline justify-between font-body text-sm text-throttle-ink">
          <span className="font-semibold">Size</span>
          <span className={size ? "text-throttle-grey" : "text-throttle-orange"}>{size || "Pick a size"}</span>
        </legend>
        <div className="mt-3 grid grid-cols-5 gap-2">
          {sizes.map((value) => {
            const active = size === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => setSize(value)}
                className={`h-12 border font-body text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  active ? "border-throttle-orange bg-throttle-orange text-white" : "border-throttle-line bg-white text-throttle-ink hover:border-throttle-ink"
                }`}
              >
                {value}
              </button>
            );
          })}
        </div>
        <p className="mt-3 font-body text-xs text-throttle-grey">
          Not sure of your size? Come and try it on at Anwar Center, or order and we&apos;ll confirm the fit with you before dispatch.
        </p>
      </fieldset>
    </div>
  );
}
