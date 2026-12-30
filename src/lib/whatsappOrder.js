import { formatKES, itemOptions } from "@/lib/format";
import { whatsappHref } from "@/lib/shop";

// The message a customer sends the shop after placing an order on the site.
export function orderMessage(order) {
  const lines = [`Hi Throttle Pitstop, I've just placed order #${order.id} on the website.`, ""];
  for (const item of order.items || []) {
    const options = itemOptions(item);
    lines.push(`• ${item.quantity} × ${item.product_name}${options ? ` (${options})` : ""}: ${formatKES(item.line_total)}`);
  }
  lines.push("", `Total: ${formatKES(order.total)}`, "", `Name: ${order.customer_name}`, `Phone: ${order.customer_phone}`);
  if (order.delivery_address) lines.push(`Delivery: ${order.delivery_address}`);
  if (order.bike) lines.push(`Bike: ${order.bike}`);
  if (order.notes) lines.push(`Notes: ${order.notes}`);
  return lines.join("\n");
}

export function orderWhatsAppHref(order) {
  return whatsappHref(orderMessage(order));
}
