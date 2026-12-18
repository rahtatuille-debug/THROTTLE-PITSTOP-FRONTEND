"use client";

// Checkout writes the bag and the customer's details into a WhatsApp message
// to the shop (lib/whatsappOrder.js). Nothing is sent to the backend except,
// for signed-in customers who ask, a new saved address.

import { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import Link from "next/link";
import Image from "next/image";
import { accountApi } from "@/lib/account";
import { SHOP_HOURS, SHOP_WHATSAPP, whatsappHref } from "@/lib/shop";
import { buildOrderMessage } from "@/lib/whatsappOrder";
import { useAuth } from "@/context/AuthContext";
import { formatKES } from "@/lib/format";
import PageHero from "@/components/PageHero";
import ProductPlaceholder from "@/components/ProductPlaceholder";
import { ArrowRight, WalletIcon } from "@/components/Icons";

const PAYMENT_OPTIONS = [
  { value: "cod", label: "Cash on delivery", detail: "Pay when your order arrives." },
  { value: "mpesa", label: "M-Pesa", detail: "We'll send the M-Pesa details on WhatsApp." },
];

function Step({ number, title, children }) {
  return (
    <fieldset className="border-t border-throttle-line pt-8">
      <legend className="flex items-center gap-4 pr-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-throttle-ink font-display text-lg text-white">
          {number}
        </span>
        <span className="font-display text-3xl tracking-wide text-throttle-ink">{title}</span>
      </legend>
      <div className="mt-6 space-y-5">{children}</div>
    </fieldset>
  );
}

// Loose Kenyan phone check - starts with 0 or +254, 7-13 digits total.
// Not trying to be a full validator, just enough to catch obvious typos.
function isLikelyKenyanPhone(value) {
  return /^(\+254|0)\d{7,12}$/.test(value.replace(/\s/g, ""));
}

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const { user, signedIn, status } = useAuth();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [notes, setNotes] = useState("");

  const [phoneError, setPhoneError] = useState("");
  // The WhatsApp link once the order has been written out, so it can be
  // opened again if the app didn't open; `done` once they say it's sent.
  const [sentHref, setSentHref] = useState("");
  const [done, setDone] = useState(false);

  // Signed-in extras: saved addresses fill the form, and the order can be
  // tagged with a bike from the garage.
  const [addresses, setAddresses] = useState([]);
  const [addressId, setAddressId] = useState("");
  const [bikes, setBikes] = useState([]);
  const [bikeId, setBikeId] = useState("");
  const [saveAddress, setSaveAddress] = useState(false);
  const prefilled = useRef(false);

  function applyAddress(address) {
    setAddressId(address ? String(address.id) : "");
    if (!address) return;
    setCustomerName(address.recipient_name);
    setCustomerPhone(address.phone);
    setDeliveryAddress([address.address, address.directions].filter(Boolean).join("\n"));
  }

  useEffect(() => {
    if (!signedIn || prefilled.current) return;
    prefilled.current = true;
    (async () => {
      const [savedAddresses, savedBikes] = await Promise.all([
        accountApi("account/addresses/").catch(() => []),
        accountApi("account/bikes/").catch(() => []),
      ]);
      setAddresses(savedAddresses);
      setBikes(savedBikes);
      if (savedBikes.length === 1) setBikeId(String(savedBikes[0].id));
      // Don't overwrite anything already typed.
      const untouched = (value) => !value.trim();
      const fallback = savedAddresses.find((a) => a.is_default) || savedAddresses[0];
      if (fallback && untouched(customerName) && untouched(customerPhone) && untouched(deliveryAddress)) {
        applyAddress(fallback);
      } else {
        setCustomerName((v) => v || [user.first_name, user.last_name].filter(Boolean).join(" "));
        setCustomerPhone((v) => v || user.phone_number || "");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signedIn]);

  const selectedAddress = addresses.find((a) => String(a.id) === addressId);
  const editedSaved = selectedAddress
    && deliveryAddress.trim() !== [selectedAddress.address, selectedAddress.directions].filter(Boolean).join("\n").trim();
  const canSaveAddress = signedIn && addresses.length < 10 && (!selectedAddress || editedSaved);

  function handleSubmit(e) {
    e.preventDefault();

    if (!isLikelyKenyanPhone(customerPhone)) {
      setPhoneError("Enter a valid phone number, e.g. 0712345678 or +254712345678.");
      return;
    }
    setPhoneError("");

    const bike = bikes.find((b) => String(b.id) === bikeId);
    const href = whatsappHref(buildOrderMessage({
      items,
      subtotal,
      name: customerName,
      phone: customerPhone,
      address: deliveryAddress,
      bike: bike?.label,
      notes,
      payment: paymentMethod,
      origin: window.location.origin,
    }));
    // Open WhatsApp first, while the tap still counts as the visitor's own:
    // phones block a new window opened after waiting on anything else.
    window.open(href, "_blank", "noopener,noreferrer");
    setSentHref(href);
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (signedIn && saveAddress && canSaveAddress) {
      setSaveAddress(false);
      accountApi("account/addresses/", {
        method: "POST",
        body: {
          recipient_name: customerName,
          phone: customerPhone,
          address: deliveryAddress,
          is_default: addresses.length === 0,
        },
      })
        .then((saved) => {
          setAddresses((list) => [...list, saved]);
          setAddressId(String(saved.id));
        })
        .catch(() => {}); // the order matters more than the address book
    }
  }

  function finish() {
    clearCart();
    setDone(true);
    window.scrollTo({ top: 0 });
  }

  if (done) {
    return (
      <>
        <PageHero eyebrow="Order sent" title="Thanks," accent="rider." watermark="SENT" />
        <section className="max-w-3xl mx-auto px-6 py-20 text-center">
          <p className="font-body text-lg text-throttle-ink">
            We&apos;ll reply on WhatsApp to confirm stock, delivery and payment.
          </p>
          <p className="mt-3 font-body text-sm text-throttle-grey">
            {SHOP_HOURS.map((h) => `${h.days}: ${h.time}`).join(" · ")}. Questions? WhatsApp or call {SHOP_WHATSAPP}.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="btn-primary">Keep shopping <ArrowRight /></Link>
            <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" className="btn-ghost-dark">Open WhatsApp</a>
          </div>
        </section>
      </>
    );
  }

  if (items.length === 0) {
    return (
      <>
        <PageHero eyebrow="Checkout" title="Your bag is" accent="empty." watermark="BAG" />
        <section className="max-w-3xl mx-auto px-6 py-24 text-center">
          <p className="font-body text-throttle-grey">
            Add some gear before checking out.
          </p>
          <Link href="/shop" className="btn-primary mt-8">
            Browse the shop <ArrowRight />
          </Link>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHero eyebrow="Checkout" title="Order on" accent="WhatsApp." watermark="GO" />

      <section className="max-w-7xl mx-auto px-6 py-16 md:py-20 grid grid-cols-1 gap-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {sentHref ? (
            <div role="status" className="mb-10 border-l-4 border-green-600 bg-green-50 px-5 py-5 font-body text-sm text-throttle-ink">
              <p className="font-semibold">Your order is written out in WhatsApp. Press send there to place it.</p>
              <p className="mt-1 text-throttle-grey">We&apos;ll reply on WhatsApp to confirm stock, delivery and payment.</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" onClick={finish} className="btn-dark">
                  I&apos;ve sent it <ArrowRight />
                </button>
                <a href={sentHref} target="_blank" rel="noopener noreferrer" className="btn-ghost-dark">
                  WhatsApp didn&apos;t open?
                </a>
              </div>
            </div>
          ) : status === "signed-out" && (
            <p className="mb-10 flex flex-wrap items-center gap-x-2 gap-y-1 bg-throttle-cream px-5 py-4 font-body text-sm text-throttle-ink">
              Ordering as a guest.
              <Link href="/account/login?next=/checkout" className="font-semibold link-underline">Sign in</Link>
              to fill in your saved address and bike.
            </p>
          )}

          <form id="checkout-form" onSubmit={handleSubmit} className="space-y-12">
            <Step number="1" title="Your details">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="field-label" htmlFor="customerName">
                    Full name
                  </label>
                  <input
                    id="customerName"
                    required
                    autoComplete="name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="field"
                  />
                </div>

                <div>
                  <label className="field-label" htmlFor="customerPhone">
                    Phone number
                  </label>
                  <input
                    id="customerPhone"
                    required
                    type="tel"
                    autoComplete="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="0712345678"
                    className={`field ${phoneError ? "!border-red-500" : ""}`}
                    aria-invalid={Boolean(phoneError)}
                  />
                  {phoneError && (
                    <p className="font-body text-xs text-red-600 mt-2">{phoneError}</p>
                  )}
                </div>
              </div>
            </Step>

            <Step number="2" title="Delivery">
              {addresses.length > 0 && (
                <div>
                  <label className="field-label" htmlFor="savedAddress">Saved addresses</label>
                  <select
                    id="savedAddress"
                    value={addressId}
                    onChange={(e) => applyAddress(addresses.find((a) => String(a.id) === e.target.value))}
                    className="field"
                  >
                    <option value="">A new address</option>
                    {addresses.map((a) => (
                      <option key={a.id} value={a.id}>
                        {(a.label || a.recipient_name) + " · " + a.address.split("\n")[0]}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="field-label" htmlFor="deliveryAddress">
                  Delivery address
                </label>
                <textarea
                  id="deliveryAddress"
                  required
                  rows={3}
                  autoComplete="street-address"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Estate, street, building, and any landmarks"
                  className="field resize-none"
                />
                {canSaveAddress && (
                  <label className="mt-3 flex items-center gap-3 font-body text-sm text-throttle-ink">
                    <input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} className="h-4 w-4 accent-throttle-orange" />
                    Save this address to my account
                  </label>
                )}
              </div>

              {bikes.length > 0 && (
                <div>
                  <label className="field-label" htmlFor="bike">
                    For which bike? <span className="text-throttle-grey normal-case tracking-normal font-normal">(optional)</span>
                  </label>
                  <select id="bike" value={bikeId} onChange={(e) => setBikeId(e.target.value)} className="field">
                    <option value="">Not for a particular bike</option>
                    {bikes.map((bike) => (
                      <option key={bike.id} value={bike.id}>{bike.label}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="field-label" htmlFor="notes">
                  Notes <span className="text-throttle-grey normal-case tracking-normal font-normal">(optional)</span>
                </label>
                <textarea
                  id="notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Sizing questions, delivery times, gate codes..."
                  className="field resize-none"
                />
              </div>
            </Step>

            <Step number="3" title="Payment">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {PAYMENT_OPTIONS.map((option) => {
                  const selected = paymentMethod === option.value;
                  return (
                    <label
                      key={option.value}
                      className={`relative flex cursor-pointer items-start gap-4 border-2 p-5 transition-all duration-300 ${
                        selected
                          ? "border-throttle-orange bg-throttle-orange/5 shadow-[0_10px_30px_-15px_rgba(245,128,33,0.6)]"
                          : "border-throttle-line hover:border-throttle-ink/30"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={option.value}
                        checked={selected}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        className="sr-only peer"
                      />
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors peer-focus-visible:ring-4 peer-focus-visible:ring-throttle-orange/30 ${
                          selected ? "border-throttle-orange" : "border-throttle-ink/25"
                        }`}
                      >
                        <span className={`h-2.5 w-2.5 rounded-full bg-throttle-orange transition-transform duration-300 ${selected ? "scale-100" : "scale-0"}`} />
                      </span>
                      <span>
                        <span className="block font-body font-semibold text-throttle-ink">{option.label}</span>
                        <span className="block font-body text-xs text-throttle-grey mt-1">{option.detail}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </Step>
          </form>
        </div>

        <aside className="lg:col-span-5">
          <div className="lg:sticky lg:top-28 relative overflow-hidden bg-throttle-ink text-white grain">
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-throttle-orange/25 blur-3xl" aria-hidden="true" />
            <div className="relative z-10 p-8">
              <p className="eyebrow">Order summary</p>
              <ul className="mt-6 divide-y divide-white/10">
                {items.map((item) => (
                  <li key={item.productId} className="flex items-center gap-4 py-4">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden bg-throttle-steel">
                      {item.primaryImage ? (
                        <Image src={item.primaryImage} alt={item.name} fill sizes="64px" className="object-cover" />
                      ) : (
                        <ProductPlaceholder label={item.name.split(" ")[0]} size="sm" />
                      )}
                      <span className="absolute right-0 top-0 flex h-5 min-w-5 items-center justify-center bg-throttle-orange px-1 font-body text-[10px] font-bold">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-body text-sm text-white leading-snug">{item.name}</p>
                    </div>
                    <p className="font-body text-sm font-semibold text-white whitespace-nowrap">
                      {formatKES(item.price * item.quantity)}
                    </p>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-2 border-t border-white/10 pt-6 font-body text-sm">
                <div className="flex justify-between text-white/60">
                  <span>Subtotal</span>
                  <span>{formatKES(subtotal)}</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>Delivery</span>
                  <span>Confirmed on WhatsApp</span>
                </div>
              </div>

              <div className="mt-6 flex items-end justify-between border-t border-white/10 pt-6">
                <span className="font-body text-[11px] font-semibold uppercase tracking-[0.2em] text-white/60">Total</span>
                <span className="font-display text-5xl tracking-wide leading-none">{formatKES(subtotal)}</span>
              </div>

              <button type="submit" form="checkout-form" className="btn-primary w-full mt-8">
                {sentHref ? "Send again on WhatsApp" : "Send order on WhatsApp"} <ArrowRight />
              </button>
              <p className="mt-4 text-center font-body text-xs text-white/60">
                Opens WhatsApp to {SHOP_WHATSAPP} with your order written out, ready to send.
              </p>
              <p className="mt-3 flex items-center justify-center gap-2 font-body text-xs text-white/45">
                <WalletIcon className="w-4 h-4" /> No card needed. M-Pesa or cash.
              </p>
              <p className="mt-2 text-center font-body text-xs text-white/45">
                Your order goes straight to the shop on WhatsApp; this site keeps no copy. <Link href="/privacy" className="underline underline-offset-2 hover:text-white">Privacy policy</Link>
              </p>
            </div>
          </div>
        </aside>
      </section>
    </>
  );
}
