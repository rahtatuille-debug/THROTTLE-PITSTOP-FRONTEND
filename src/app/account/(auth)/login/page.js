import AuthShell from "@/components/account/AuthShell";
import LoginForm from "@/components/account/LoginForm";

export const metadata = { title: "Sign in | Throttle Pitstop" };

export default function LoginPage({ searchParams }) {
  return (
    <AuthShell eyebrow="Your account" title="Welcome" accent="back.">
      <LoginForm next={searchParams?.next} />
    </AuthShell>
  );
}
