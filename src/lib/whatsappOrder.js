// Orders are placed on WhatsApp: checkout writes the bag and the customer's
// details into one message for the shop's WhatsApp line (lib/shop.js). The
// site itself keeps no copy. *Text* shows in bold on WhatsApp.

import { formatKES } from "@/lib/format";

export const PAYMENT_LABELS = {
  cod: "Cash on delivery",
  mpesa: "M-Pesa",
};

// origin: the site's address (window.location.origin), so each item carries a
// link the shop can tap to see exactly which product it is.
export function buildOrderMessage({ items, subtotal, name, phone, address, bike, notes, payment, origin = "" }) {
  const lines = ["Hi Throttle Pitstop, I'd like to order:", ""];
  items.forEach((item, i) => {
    lines.push(`${i + 1}. *${item.name}* × ${item.quantity}: ${formatKES(item.price * item.quantity)}`);
    if (origin && item.slug) lines.push(`   ${origin}/shop/${item.slug}`);
  });
  lines.push("", `*Total: ${formatKES(subtotal)}* (plus delivery, to be confirmed)`, "");
  lines.push(`Name: ${name.trim()}`);
  lines.push(`Phone: ${phone.trim()}`);
  lines.push(`Deliver to: ${address.trim().replace(/\s*\n\s*/g, ", ")}`);
  if (bike) lines.push(`For my bike: ${bike}`);
  lines.push(`Paying by: ${PAYMENT_LABELS[payment] || payment}`);
  if (notes.trim()) lines.push(`Notes: ${notes.trim().replace(/\s*\n\s*/g, " ")}`);
  return lines.join("\n");
}
