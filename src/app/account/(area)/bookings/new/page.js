import BookingForm from "@/components/account/area/BookingForm";
import { getBookingOptions } from "@/lib/api";
import { getProduct } from "@/lib/catalogue";

export const metadata = { title: "Book the workshop | Throttle Pitstop", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

// /account/bookings/new?service=fitting&product=<slug> comes from a product's
// "Book fitting" button.
export default async function NewBookingPage({ searchParams }) {
  const slug = typeof searchParams?.product === "string" ? searchParams.product : null;
  const [options, product] = await Promise.all([
    getBookingOptions().catch(() => null),
    slug ? getProduct(slug).catch(() => null) : null,
  ]);
  return (
    <BookingForm
      options={options}
      initialService={searchParams?.service}
      product={product ? { slug: product.slug, name: product.name } : null}
    />
  );
}
