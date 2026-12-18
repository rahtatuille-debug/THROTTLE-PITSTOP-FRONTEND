import AuthShell from "@/components/account/AuthShell";
import ForgotPasswordForm from "@/components/account/ForgotPasswordForm";

export const metadata = { title: "Forgotten password | Throttle Pitstop" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell eyebrow="Your account" title="Forgotten your" accent="password?" aside={false}>
      <ForgotPasswordForm />
    </AuthShell>
  );
}
