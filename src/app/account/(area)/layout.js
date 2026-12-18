import AccountFrame from "@/components/account/area/AccountFrame";

export const metadata = {
  title: "Your account | Throttle Pitstop",
  robots: { index: false, follow: false },
};

export default function AccountLayout({ children }) {
  return <AccountFrame>{children}</AccountFrame>;
}
