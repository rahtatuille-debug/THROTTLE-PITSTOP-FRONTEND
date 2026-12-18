import AuthShell from "@/components/account/AuthShell";
import ResetPasswordForm from "@/components/account/ResetPasswordForm";

export const metadata = { title: "Choose a new password | Throttle Pitstop" };

export default function ResetPasswordPage({ searchParams }) {
  return (
    <AuthShell eyebrow="Your account" title="New" accent="password." aside={false}>
      <ResetPasswordForm uid={searchParams?.uid} token={searchParams?.token} />
    </AuthShell>
  );
}
