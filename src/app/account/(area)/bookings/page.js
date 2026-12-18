import Bookings from "@/components/account/area/Bookings";

export const metadata = { title: "Workshop bookings | Throttle Pitstop", robots: { index: false, follow: false } };

export default function BookingsPage({ searchParams }) {
  return <Bookings booked={searchParams?.booked === "1"} />;
}
