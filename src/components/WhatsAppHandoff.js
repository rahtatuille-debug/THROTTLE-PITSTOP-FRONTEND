"use client";

import { useEffect } from "react";
import { orderWhatsAppHref } from "@/lib/whatsappOrder";
import { ArrowRight } from "@/components/Icons";

// Opens WhatsApp with the order written out, once, straight after checkout;
// the button stays for anyone who comes back or whose browser didn't switch.
export default function WhatsAppHandoff({ order, auto }) {
  const href = orderWhatsAppHref(order);

  useEffect(() => {
    if (!auto) return;
    const key = `tp-whatsapp-order-${order.id}`;
    try {
      if (sessionStorage.getItem(key)) return;
    } catch {}
    const timer = window.setTimeout(() => {
      try { sessionStorage.setItem(key, "1"); } catch {}
      window.location.assign(href);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [auto, href, order.id]);

  return (
    <a href={href} className="btn-primary" target="_blank" rel="noreferrer">
      Send order on WhatsApp <ArrowRight />
    </a>
  );
}
