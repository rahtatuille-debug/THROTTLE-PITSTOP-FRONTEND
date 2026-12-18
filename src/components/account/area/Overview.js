"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { formatKES } from "@/lib/format";
import { ArrowRight, BagIcon, BikeIcon, CalendarIcon, HeartIcon } from "@/components/Icons";
import { FormAlert } from "@/components/account/Form";
import { EmptyState, LoadError, Loading, Panel, StatusBadge, formatDate, formatDateTime, formatDay, useAccountData } from "./ui";

const WELCOME = {
  new: "Your account is ready. Orders you place while signed in will show up here.",
  reset: "Your password has been changed and you're signed in.",
};

function MoreLink({ href, children }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 font-body text-xs font-semibold uppercase tracking-[0.16em] text-throttle-ink hover:text-throttle-orange">
      {children} <ArrowRight className="h-3.5 w-3.5" />
    </Link>
  );
}

export default function Overview({ welcome }) {
  const { user } = useAuth();
  const { count: savedCount } = useWishlist();
  const orders = useAccountData("account/orders/");
  const bookings = useAccountData("account/bookings/");
  const bikes = useAccountData("account/bikes/");

  const recentOrders = orders.data?.results?.slice(0, 3) ?? [];
  const openBookings = (bookings.data ?? []).filter((b) => !["completed", "cancelled"].includes(b.status));

  return (
    <div className="space-y-8">
      {WELCOME[welcome] && <FormAlert tone="success">{WELCOME[welcome]}</FormAlert>}

      {user && !user.phone_number && (
        <div className="flex flex-col gap-3 border-l-4 border-throttle-orange bg-throttle-cream px-5 py-4 font-body text-sm text-throttle-ink sm:flex-row sm:items-center sm:justify-between">
          <span>Add a phone number so the workshop can call you about bookings and deliveries.</span>
          <Link href="/account/details" className="font-semibold link-underline">Add phone number</Link>
        </div>
      )}

      <div className="grid grid-cols-2 gap-px border border-throttle-line bg-throttle-line md:grid-cols-4">
        {[
          { icon: BagIcon, label: "Orders", value: orders.data?.count, href: "/account/orders" },
          { icon: CalendarIcon, label: "Open bookings", value: bookings.data ? openBookings.length : undefined, href: "/account/bookings" },
          { icon: BikeIcon, label: "Bikes", value: bikes.data?.length, href: "/account/garage" },
          { icon: HeartIcon, label: "Saved", value: savedCount, href: "/account/wishlist" },
        ].map(({ icon: Icon, label, value, href }) => (
          <Link key={label} href={href} className="group bg-white p-5 transition-colors hover:bg-throttle-cream md:p-6">
            <Icon className="h-5 w-5 text-throttle-orange" />
            <p className="mt-4 font-display text-4xl leading-none text-throttle-ink">{value ?? "–"}</p>
            <p className="mt-2 font-body text-xs font-semibold uppercase tracking-[0.16em] text-throttle-grey group-hover:text-throttle-ink">{label}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Panel title="Recent orders" action={<MoreLink href="/account/orders">All orders</MoreLink>}>
          {orders.loading ? <Loading /> : orders.error ? <LoadError message={orders.error} onRetry={orders.reload} /> : recentOrders.length === 0 ? (
            <EmptyState icon={BagIcon} title="No orders yet" href="/shop" cta="Shop gear">
              Orders placed while you&apos;re signed in are tracked here.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-throttle-line">
              {recentOrders.map((order) => (
                <li key={order.id}>
                  <Link href={`/account/orders/${order.id}`} className="flex items-center justify-between gap-4 py-4 hover:text-throttle-orange">
                    <div className="min-w-0">
                      <p className="font-body text-sm font-semibold text-throttle-ink">Order #{order.id}</p>
                      <p className="truncate font-body text-xs text-throttle-grey">{formatDate(order.created_at)} · {order.item_names.join(", ")}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <StatusBadge status={order.status} label={order.status_label} />
                      <span className="font-body text-sm font-semibold text-throttle-ink">{formatKES(order.total)}</span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Workshop" action={<MoreLink href="/account/bookings">All bookings</MoreLink>}>
          {bookings.loading ? <Loading /> : bookings.error ? <LoadError message={bookings.error} onRetry={bookings.reload} /> : openBookings.length === 0 ? (
            <EmptyState icon={CalendarIcon} title="Nothing booked" href="/account/bookings/new" cta="Book the workshop">
              Pick a service and a day, and the workshop will confirm by phone.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-throttle-line">
              {openBookings.map((booking) => (
                <li key={booking.id} className="flex items-center justify-between gap-4 py-4">
                  <div className="min-w-0">
                    <p className="font-body text-sm font-semibold text-throttle-ink">{booking.service_label}</p>
                    <p className="truncate font-body text-xs text-throttle-grey">
                      {booking.confirmed_for ? `Confirmed for ${formatDateTime(booking.confirmed_for)}` : `${formatDay(booking.preferred_date)}, ${booking.time_label}`}
                    </p>
                  </div>
                  <StatusBadge status={booking.status} label={booking.status_label} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
