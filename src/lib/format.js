export function formatKES(amount) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(amount);
}

// "Black Multi · Size L" for a helmet line (cart item or order item); "" otherwise.
export function itemOptions(item) {
  const colour = item?.colour ? item.colour.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()) : "";
  return [colour, item?.size ? `Size ${item.size}` : ""].filter(Boolean).join(" · ");
}
