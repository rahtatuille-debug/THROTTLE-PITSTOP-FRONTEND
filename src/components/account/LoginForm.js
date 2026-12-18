"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Field, FormAlert, PasswordField, SubmitButton, safeNext } from "@/components/account/Form";

export default function LoginForm({ next }) {
  const router = useRouter();
  const { login, signedIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const destination = safeNext(next);

  // Already signed in (e.g. the back button): carry on.
  useEffect(() => {
    if (signedIn) router.replace(destination);
  }, [signedIn, destination, router]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email, password);
      router.replace(destination);
      router.refresh();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6" noValidate={false}>
      <FormAlert>{error}</FormAlert>
      <Field label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <PasswordField required value={password} onChange={(e) => setPassword(e.target.value)} />
      <div className="flex items-center justify-between font-body text-sm">
        <Link href="/account/forgot-password" className="font-semibold text-throttle-ink link-underline">Forgotten your password?</Link>
      </div>
      <SubmitButton busy={busy} busyLabel="Signing in…">Sign in</SubmitButton>
      <p className="font-body text-sm text-throttle-grey">
        New here?{" "}
        <Link href={`/account/register${next ? `?next=${encodeURIComponent(destination)}` : ""}`} className="font-semibold text-throttle-ink link-underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
