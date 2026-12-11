"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import SupportLinks from "@/components/SupportLinks";
import { getOrder } from "@/lib/api";
import { formatKES } from "@/lib/format";
import { orderAccess } from "@/lib/order-access";

export default function OrderConfirmationPage({ params }) {
  const [order, setOrder] = useState(null);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    const access = orderAccess(params.id);
    if (access.order) setOrder(access.order);
    else if (!access.token) setUnavailable(true);
    else getOrder(params.id, access.token).then((result) => {
      if (active) setOrder(result);
    }).catch(() => {
      if (active) setUnavailable(true);
    });
    return () => { active = false; };
  }, [params.id]);

  return (
    <>
      <PageHero title={unavailable ? "Order summary unavailable" : order ? "Order received" : "Order summary"} />
      <section className="site-container section-space">
        {unavailable ? (
          <div>
            <p>Open your confirmation in the browser tab used for checkout, or contact the shop for help.</p>
            <div className="mt-5 flex flex-wrap gap-2"><SupportLinks /></div>
          </div>
        ) : !order ? <p role="status">Loading your order…</p> : (
          <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:gap-14">
            <div>
              <p className="text-small text-throttle-grey">Order reference</p>
              <p className="mt-1 break-all font-semibold tabular-nums">{order.reference || `#${order.id}`}</p>
              <p className="mt-4 max-w-prose text-throttle-grey">Thanks, {order.customer_name}. {order.payment_method === "mpesa" ? "The shop will contact you about M-Pesa payment." : "The shop will confirm your order by phone."}</p>
              <div className="mt-5 flex flex-wrap gap-2"><SupportLinks /></div>
              <Link href="/shop" className="text-link mt-5">Back to the shop</Link>
            </div>
            <div className="self-start border border-throttle-line p-5 sm:p-7">
              <h2 className="text-h3">Items ordered</h2>
              <ul className="mt-4 divide-y divide-throttle-line">
                {order.items.map((item) => <li key={item.id} className="flex justify-between gap-3 py-3 text-small"><span>{item.product_name}{[item.size, item.colour].filter(Boolean).map((value) => ` · ${value}`)} × {item.quantity}</span><span className="price shrink-0">{formatKES(item.line_total)}</span></li>)}
              </ul>
              {order.delivery_fee != null && <p className="flex justify-between gap-3 border-t border-throttle-line pt-3 text-small"><span>Delivery</span><span className="price">{formatKES(order.delivery_fee)}</span></p>}
              <p className="mt-3 flex justify-between gap-3 font-semibold"><span>Total</span><span className="price">{formatKES(order.total)}</span></p>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
