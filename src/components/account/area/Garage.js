"use client";

import { BikeIcon } from "@/components/Icons";
import CrudList from "./CrudList";
import { SectionHeading, useAccountData } from "./ui";

const NEXT_YEAR = new Date().getFullYear() + 1;

const FIELDS = [
  { name: "make", label: "Make", required: true, placeholder: "e.g. BMW", maxLength: 60 },
  { name: "model", label: "Model", required: true, placeholder: "e.g. F 800 GS", maxLength: 80 },
  { name: "year", label: "Year", type: "number", optional: true, min: 1950, max: NEXT_YEAR, inputMode: "numeric" },
  { name: "nickname", label: "Nickname", optional: true, maxLength: 60 },
  { name: "registration", label: "Number plate", optional: true, placeholder: "e.g. KMEA 123B", maxLength: 20 },
  { name: "notes", label: "Notes", type: "textarea", optional: true, wide: true, placeholder: "Mods, tyre sizes, anything the workshop should know" },
];

export default function Garage() {
  const state = useAccountData("account/bikes/");
  return (
    <div>
      <SectionHeading eyebrow="Garage" title="Your bikes">
        Keep your bikes on file so bookings and orders say which one they&apos;re for, and the workshop knows what&apos;s coming in.
      </SectionHeading>
      <CrudList
        path="account/bikes/"
        {...state}
        fields={FIELDS}
        blank={{ make: "", model: "", year: "", nickname: "", registration: "", notes: "" }}
        toPayload={(v) => ({ ...v, year: v.year === "" || v.year == null ? null : Number(v.year) })}
        addLabel="Add a bike"
        empty={{ icon: BikeIcon, title: "Your garage is empty", text: "Add the bike you ride. You can add up to ten." }}
        renderItem={(bike) => (
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-throttle-cream text-throttle-orange"><BikeIcon className="h-5 w-5" /></span>
            <div>
              <p className="font-display text-2xl leading-none tracking-wide text-throttle-ink">
                {bike.make} {bike.model} {bike.year && <span className="text-throttle-grey">{bike.year}</span>}
              </p>
              <p className="mt-2 font-body text-sm text-throttle-grey">
                {[bike.nickname && `“${bike.nickname}”`, bike.registration].filter(Boolean).join(" · ") || "No plate or nickname"}
              </p>
              {bike.notes && <p className="mt-2 whitespace-pre-line font-body text-sm text-throttle-ink">{bike.notes}</p>}
            </div>
          </div>
        )}
      />
    </div>
  );
}
