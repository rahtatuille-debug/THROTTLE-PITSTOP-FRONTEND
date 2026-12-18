"use client";

import Link from "next/link";
import { useState } from "react";
import { accountApi } from "@/lib/account";
import { CalendarIcon } from "@/components/Icons";
import { FormAlert } from "@/components/account/Form";
import { EmptyState, LoadError, Loading, SectionHeading, StatusBadge, formatDate, formatDateTime, formatDay, useAccountData } from "./ui";

function BookingCard({ booking, onCancelled }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function cancel() {
    setBusy(true);
    setError("");
    try {
      onCancelled(await accountApi(`account/bookings/${booking.id}/cancel/`, { method: "POST" }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <li className="border border-throttle-line bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-display text-2xl tracking-wide text-throttle-ink">{booking.service_label}</p>
          <p className="mt-1 font-body text-sm text-throttle-ink">
            {booking.confirmed_for ? (
              <><span className="font-semibold">Confirmed for {formatDateTime(booking.confirmed_for)}</span></>
            ) : (
              <>Asked for {formatDay(booking.preferred_date)}, {booking.time_label}</>
            )}
          </p>
        </div>
        <StatusBadge status={booking.status} label={booking.status_label} />
      </div>

      <dl className="mt-5 grid gap-4 font-body text-sm sm:grid-cols-2">
        {booking.bike_description && (
          <div><dt className="text-xs font-semibold uppercase tracking-[0.14em] text-throttle-grey">Bike</dt><dd className="mt-1">{booking.bike_description}</dd></div>
        )}
        {booking.product_name && (
          <div><dt className="text-xs font-semibold uppercase tracking-[0.14em] text-throttle-grey">Fitting</dt><dd className="mt-1">{booking.product_name}</dd></div>
        )}
        {booking.details && (
          <div className="sm:col-span-2"><dt className="text-xs font-semibold uppercase tracking-[0.14em] text-throttle-grey">Your notes</dt><dd className="mt-1 whitespace-pre-line">{booking.details}</dd></div>
        )}
      </dl>

      {booking.shop_message && (
        <div className="mt-5 border-l-4 border-throttle-orange bg-throttle-cream px-4 py-3 font-body text-sm text-throttle-ink">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-throttle-grey">From the workshop</p>
          <p className="mt-1 whitespace-pre-line">{booking.shop_message}</p>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-throttle-line pt-4">
        <p className="font-body text-xs text-throttle-grey">Booked {formatDate(booking.created_at)} · Ref B{booking.id}</p>
        {booking.can_cancel && (
          confirming ? (
            <div className="flex items-center gap-4 font-body text-sm">
              <span className="text-throttle-ink">Cancel this booking?</span>
              <button type="button" onClick={cancel} disabled={busy} className="font-semibold text-red-600 hover:underline">
                {busy ? "Cancelling…" : "Yes, cancel"}
              </button>
              <button type="button" onClick={() => setConfirming(false)} disabled={busy} className="font-semibold text-throttle-ink hover:underline">Keep it</button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirming(true)} className="font-body text-sm font-semibold text-throttle-ink link-underline">
              Cancel booking
            </button>
          )
        )}
      </div>
      {error && <div className="mt-4"><FormAlert>{error}</FormAlert></div>}
    </li>
  );
}

export default function Bookings({ booked }) {
  const { data, error, loading, reload, setData } = useAccountData("account/bookings/");
  const open = (data ?? []).filter((b) => !["completed", "cancelled"].includes(b.status));
  const past = (data ?? []).filter((b) => ["completed", "cancelled"].includes(b.status));
  const replace = (updated) => setData((rows) => rows.map((row) => (row.id === updated.id ? updated : row)));

  return (
    <div>
      <SectionHeading
        eyebrow="Workshop"
        title="Bookings"
        action={<Link href="/account/bookings/new" className="btn-primary !px-6 !py-3 !text-xs">Book the workshop</Link>}
      >
        Ask for a day and the workshop will call to confirm a time. You&apos;ll see their reply here too.
      </SectionHeading>
      {booked && <div className="mb-8"><FormAlert tone="success">Booking sent. The workshop will call you to confirm, usually the same working day.</FormAlert></div>}
      {loading ? <Loading /> : error ? <LoadError message={error} onRetry={reload} /> : data.length === 0 ? (
        <EmptyState icon={CalendarIcon} title="No bookings yet" href="/account/bookings/new" cta="Book the workshop">
          Servicing, brakes, chains, tyres, electrics and fitting gear you&apos;ve bought.
        </EmptyState>
      ) : (
        <div className="space-y-12">
          {open.length > 0 && (
            <ul className="space-y-4">{open.map((b) => <BookingCard key={b.id} booking={b} onCancelled={replace} />)}</ul>
          )}
          {past.length > 0 && (
            <div>
              <h3 className="mb-4 font-body text-xs font-semibold uppercase tracking-[0.16em] text-throttle-grey">Past bookings</h3>
              <ul className="space-y-4 opacity-80">{past.map((b) => <BookingCard key={b.id} booking={b} onCancelled={replace} />)}</ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
