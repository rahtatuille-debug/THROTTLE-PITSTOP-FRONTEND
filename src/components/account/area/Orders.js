"use client";

import Link from "next/link";
import { useState } from "react";
import { accountApi } from "@/lib/account";
import { formatKES } from "@/lib/format";
import { BagIcon } from "@/components/Icons";
import { EmptyState, LoadError, Loading, SectionHeading, StatusBadge, formatDate, useAccountData } from "./ui";

export default function Orders() {
  const { data, error, loading, reload, setData } = useAccountData("account/orders/");
  const [more, setMore] = useState({ busy: false, error: "" });

  // Django's `next` link is to its own host; ask the proxy for the same page.
  async function loadMore() {
    const page = new URL(data.next).searchParams.get("page");
    setMore({ busy: true, error: "" });
    try {
      const next = await accountApi(`account/orders/?page=${encodeURIComponent(page)}`);
      setData({ ...next, results: [...data.results, ...next.results] });
      setMore({ busy: false, error: "" });
    } catch (err) {
      setMore({ busy: false, error: err.message });
    }
  }

  return (
    <div>
      <SectionHeading eyebrow="Orders" title="Your orders">
        Everything you&apos;ve ordered while signed in, newest first. The shop updates the status as your order is packed and sent.
      </SectionHeading>
      {loading ? <Loading /> : error ? <LoadError message={error} onRetry={reload} /> : data.results.length === 0 ? (
        <EmptyState icon={BagIcon} title="No orders yet" href="/shop" cta="Shop gear">
          Orders you placed as a guest aren&apos;t linked to this account, but your confirmation link still works.
        </EmptyState>
      ) : (
        <>
          <ul className="border-t border-throttle-line">
            {data.results.map((order) => (
              <li key={order.id} className="border-b border-throttle-line">
                <Link href={`/account/orders/${order.id}`} className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 py-5 md:grid-cols-[8rem_1fr_auto_8rem]">
                  <p className="font-display text-2xl tracking-wide text-throttle-ink group-hover:text-throttle-orange">#{order.id}</p>
                  <div className="col-span-2 row-start-2 min-w-0 md:col-span-1 md:row-start-auto">
                    <p className="truncate font-body text-sm text-throttle-ink">{order.item_names.join(", ")}</p>
                    <p className="font-body text-xs text-throttle-grey">
                      {formatDate(order.created_at)} · {order.item_count} item{order.item_count === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="justify-self-end"><StatusBadge status={order.status} label={order.status_label} /></div>
                  <p className="hidden text-right font-body text-sm font-semibold text-throttle-ink md:block">{formatKES(order.total)}</p>
                </Link>
              </li>
            ))}
          </ul>
          {data.next && (
            <div className="mt-8">
              <button type="button" onClick={loadMore} disabled={more.busy} className="btn-ghost-dark">
                {more.busy ? "Loading…" : "Show older orders"}
              </button>
              {more.error && <p role="alert" className="mt-3 font-body text-sm text-red-600">{more.error}</p>}
            </div>
          )}
        </>
      )}
    </div>
  );
}
