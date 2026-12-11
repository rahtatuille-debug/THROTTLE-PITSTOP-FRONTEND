// Keep public contact details and owner-supplied links in this file.
export const SHOP_LOCATION = ["Anwar Centre, Karen", "Nairobi, Kenya"];
export const SHOP_HOURS = [
  { days: "Monday – Saturday", time: "9:00 AM – 6:00 PM" },
  { days: "Sunday", time: "Closed" },
];
export const SHOP_PHONES = ["0715 109 107", "0712 496 142"];
export const SOCIAL_LINKS = []; // TODO: add verified Instagram and other shop profiles.

export function phoneHref(phone) {
  return `tel:+254${phone.replace(/\s/g, "").replace(/^0/, "")}`;
}

export const SHOP_MAP_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `Throttle Pitstop, ${SHOP_LOCATION.join(", ")}`
)}`;

export function whatsappHref(message = "") {
  const number = phoneHref(SHOP_PHONES[0]).replace("tel:+", "");
  return `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
