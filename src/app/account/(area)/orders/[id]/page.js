import { notFound } from "next/navigation";
import OrderDetail from "@/components/account/area/OrderDetail";

export const metadata = { title: "Order | Throttle Pitstop", robots: { index: false, follow: false } };

export default function OrderPage({ params }) {
  if (!/^\d+$/.test(params.id)) notFound();
  return <OrderDetail id={params.id} />;
}
