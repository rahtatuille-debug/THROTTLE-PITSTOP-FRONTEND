"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { cartLineKey, useCart } from "@/context/CartContext";
import { createOrder, getDeliveryZones } from "@/lib/api";
import { formatKES } from "@/lib/format";
import { rememberOrder } from "@/lib/order-access";
import PageHero from "@/components/PageHero";

function Field({ label, id, children }) {
  return <div><label className="field-label" htmlFor={id}>{label}</label>{children}</div>;
}

function apiMessage(error) {
  const body = error.body;
  if (!body || typeof body !== "object") return "We couldn’t place your order. Please try again.";
  const message = Object.values(body).flat(3).filter((item) => typeof item === "string").join(" ");
  return message || "Review the items and delivery details, then try again.";
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart, hydrated } = useCart();
  const [zones, setZones] = useState(null);
  const [zoneCode, setZoneCode] = useState("");
  const [zoneError, setZoneError] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    getDeliveryZones().then((data) => {
      if (!active) return;
      setZones(data);
      setZoneCode(data.find(({ code }) => code === "karen-pickup")?.code || data[0]?.code || "");
    }).catch((requestError) => {
      if (!active) return;
      if (requestError.status === 404) setZones([]);
      else setZoneError(true);
    });
    return () => { active = false; };
  }, []);

  const selectedZone = zones?.find(({ code }) => code === zoneCode);
  const fee = selectedZone ? Number(selectedZone.fee) : 0;

  async function submit(event) {
    event.preventDefault();
    if (submitting) return;
    const form = new FormData(event.currentTarget);
    const phone = String(form.get("phone")).replace(/[ ()-]/g, "");
    if (!/^(?:0|\+?254)[17][0-9]{8}$/.test(phone)) {
      setError("Enter a Kenyan mobile number, such as 0712345678 or +254712345678.");
      event.currentTarget.elements.phone.focus();
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const order = await createOrder({
        customer_name: form.get("name"),
        customer_phone: phone,
        delivery_address: form.get("address") || "",
        payment_method: form.get("payment"),
        notes: form.get("notes"),
        ...(selectedZone && { delivery_zone: selectedZone.code }),
        items: items.map((item) => ({
          product_id: item.productId,
          ...(item.variantId && { variant_id: item.variantId }),
          quantity: item.quantity,
        })),
      });
      rememberOrder(order);
      clearCart();
      router.push(`/order-confirmation/${order.id}`);
    } catch (requestError) {
      setError(apiMessage(requestError));
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHero title="Checkout" />
      <section className="site-container section-space">
        {!hydrated ? <p role="status">Loading your cart…</p> : !items.length ? (
          <div><p>Your cart is empty.</p><Link href="/shop" className="text-link mt-3">Browse the shop</Link></div>
        ) : (
          <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_24rem] lg:gap-14">
            <div className="space-y-8">
              {error && <p role="alert" className="border border-transparent border-l-brand-orange bg-grey-900 text-white p-3 font-semibold">{error}</p>}
              <fieldset className="space-y-4">
                <legend className="heading mb-4 text-h3">Contact details</legend>
                <Field label="Full name" id="name"><input id="name" name="name" autoComplete="name" maxLength={150} required className="field" /></Field>
                <Field label="Mobile number" id="phone"><input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={20} required className="field" /></Field>
              </fieldset>
              <fieldset className="space-y-4 border-t border-grey-700 pt-5">
                <legend className="heading pr-3 text-h3">Delivery or pickup</legend>
                {zoneError ? <p role="alert" className="text-white border-l border-brand-orange">Delivery options could not load. Refresh this page and try again.</p> : zones === null ? (
                  <p role="status">Loading delivery options…</p>
                ) : zones.length > 0 && (
                  <Field label="Delivery zone" id="zone">
                    <select id="zone" className="field" value={zoneCode} onChange={(event) => setZoneCode(event.target.value)} required>
                      {zones.map((zone) => <option key={zone.code} value={zone.code}>{zone.name} · {formatKES(zone.fee)}</option>)}
                    </select>
                  </Field>
                )}
                {(selectedZone?.requires_address || zones?.length === 0) && (
                  <Field label="Delivery address" id="address"><textarea id="address" name="address" autoComplete="street-address" rows={3} maxLength={500} required className="field" /></Field>
                )}
                <Field label="Order notes (optional)" id="notes"><textarea id="notes" name="notes" rows={2} maxLength={1000} className="field" /></Field>
              </fieldset>
              <fieldset className="space-y-2 border-t border-grey-700 pt-5">
                <legend className="heading pr-3 text-h3">Payment method</legend>
                <label className="flex min-h-11 items-center gap-3"><input type="radio" name="payment" value="cod" defaultChecked /> Cash {selectedZone && !selectedZone.requires_address ? "on pickup" : "on delivery"}</label>
                <label className="flex min-h-11 items-center gap-3"><input type="radio" name="payment" value="mpesa" /> M-Pesa (the shop will contact you)</label>
              </fieldset>
            </div>
            <aside className="self-start border border-grey-700 bg-grey-900 p-5 sm:p-7">
              <h2 className="text-h3">Order summary</h2>
              <ul className="mt-4 divide-y divide-grey-700">
                {items.map((item) => <li key={cartLineKey(item)} className="flex justify-between gap-4 py-3 text-small"><span>{item.name}{item.options && ` · ${item.options}`} × {item.quantity}</span><span className="price shrink-0">{formatKES(item.price * item.quantity)}</span></li>)}
              </ul>
              <p className="flex justify-between gap-3 border-t border-grey-700 pt-3 text-small"><span>Delivery</span><span>{selectedZone ? formatKES(fee) : "Confirmed by the shop"}</span></p>
              <p className="mt-3 flex justify-between gap-3 font-semibold"><span>Total</span><span className="price">{formatKES(subtotal + fee)}</span></p>
              <button type="submit" disabled={submitting || zones === null || !items.length} className="btn-primary mt-5 w-full">{submitting ? "Placing order…" : "Place order"}</button>
            </aside>
          </form>
        )}
      </section>
    </>
  );
}
