import Overview from "@/components/account/area/Overview";

export default function AccountPage({ searchParams }) {
  return <Overview welcome={searchParams?.welcome} />;
}
