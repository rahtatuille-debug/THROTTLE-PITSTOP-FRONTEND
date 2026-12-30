"use client";

import Link from "next/link";
import { formatKES, itemOptions } from "@/lib/format";
import { whatsappHref } from "@/lib/shop";
import { orderWhatsAppHref } from "@/lib/whatsappOrder";
import { CheckIcon } from "@/components/Icons";
import { LoadError, Loading, Panel, StatusBadge, formatDateTime, useAccountData } from "./ui";

const STEPS = [
  { status: "pending", label: "Placed" },
  { status: "confirmed", label: "Confirmed" },
  { status: "dispatched", label: "On its way" },
  { status: "delivered", label: "Delivered" },
];

function Progress({ status }) {
  if (status === "cancelled") {
    return <p className="font-body text-sm text-throttle-grey">This order was cancelled. Questions? WhatsApp the shop.</p>;
  }
  const reached = STEPS.findIndex((step) => step.status === status);
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Order progress">
      {STEPS.map((step, i) => {
        const done = i <= reached;
        return (
          <li key={step.status} className="flex flex-col gap-3" aria-current={i === reached ? "step" : undefined}>
            <span className={`h-1.5 ${done ? "bg-throttle-orange" : "bg-throttle-line"}`} aria-hidden="true" />
            <span className={`flex items-center gap-1.5 font-body text-[11px] font-semibold uppercase tracking-[0.12em] sm:text-xs ${done ? "text-throttle-ink" : "text-throttle-grey"}`}>
              {done && <CheckIcon className="hidden h-3.5 w-3.5 text-throttle-orange sm:block" />}
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default function OrderDetail({ id }) {
  const { data: order, error, loading, reload } = useAccountData(`account/orders/${id}/`);

  return (
    <div>
      <Link href="/account/orders" className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-throttle-grey hover:text-throttle-ink">
        ← All orders
      </Link>
      {loading ? <div className="mt-8"><Loading /></div> : error ? <div className="mt-8"><LoadError message={error} onRetry={reload} /></div> : (
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-4">
              <h2 className="font-display text-5xl leading-none tracking-wide text-throttle-ink">Order #{order.id}</h2>
              <StatusBadge status={order.status} label={order.status_label} />
            </div>
            <p className="font-body text-sm text-throttle-grey">Placed {formatDateTime(order.created_at)}</p>
            <Progress status={order.status} />

            <Panel title="Items">
              <ul className="divide-y divide-throttle-line">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-4 py-4 font-body text-sm">
                    <span className="text-throttle-ink">{item.product_name} <span className="text-throttle-grey">× {item.quantity}</span>{itemOptions(item) && <span className="block text-xs text-throttle-grey mt-1">{itemOptions(item)}</span>}</span>
                    <span className="font-semibold text-throttle-ink">{formatKES(item.line_total)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex justify-between border-t border-throttle-ink pt-4">
                <span className="font-body text-sm font-semibold uppercase tracking-[0.14em] text-throttle-ink">Total</span>
                <span className="font-display text-3xl leading-none text-throttle-ink">{formatKES(order.total)}</span>
              </div>
            </Panel>
          </div>

          <aside className="space-y-8 lg:col-span-5">
            <Panel title="Delivery">
              <dl className="space-y-4 font-body text-sm">
                {[
                  ["Name", order.customer_name],
                  ["Phone", order.customer_phone],
                  ["Address", order.delivery_address],
                  ["Payment", order.payment_label],
                  ["Bike", order.bike],
                  ["Notes", order.notes],
                ].filter(([, value]) => value).map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-throttle-grey">{label}</dt>
                    <dd className="mt-1 whitespace-pre-line text-throttle-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            </Panel>
            <a
              href={order.status === "pending" ? orderWhatsAppHref(order) : whatsappHref(`Hi Throttle Pitstop, it's about order #${order.id}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-dark w-full"
            >
              {order.status === "pending" ? "Send this order on WhatsApp" : "Ask about this order"}
            </a>
          </aside>
        </div>
      )}
    </div>
  );
}
