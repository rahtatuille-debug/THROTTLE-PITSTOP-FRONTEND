import AuthShell from "@/components/account/AuthShell";
import RegisterForm from "@/components/account/RegisterForm";

export const metadata = { title: "Create an account | Throttle Pitstop" };

export default function RegisterPage({ searchParams }) {
  return (
    <AuthShell eyebrow="Your account" title="Join the" accent="pitstop.">
      <RegisterForm next={searchParams?.next} />
    </AuthShell>
  );
}
