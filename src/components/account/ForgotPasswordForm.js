"use client";

import Link from "next/link";
import { useState } from "react";
import { sessionApi } from "@/lib/account";
import { SHOP_WHATSAPP } from "@/lib/shop";
import { Field, FormAlert, SubmitButton } from "@/components/account/Form";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await sessionApi("/password-reset", { method: "POST", body: { email } });
      setSent(true);
    } catch (err) {
      setError(err.status === 429 ? "Too many requests. Please wait a while and try again." : err.message);
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="space-y-6">
        <FormAlert tone="success">
          If there&apos;s an account for <strong>{email}</strong>, we&apos;ve emailed it a link to choose a new
          password. The link works for 2 hours. Check your spam folder if it doesn&apos;t arrive.
        </FormAlert>
        <p className="font-body text-sm text-throttle-grey">
          No email? Call the shop on {SHOP_WHATSAPP} and we&apos;ll reset it for you.
        </p>
        <Link href="/account/login" className="btn-dark">Back to sign in</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <FormAlert>{error}</FormAlert>
      <p className="font-body text-throttle-grey">Enter the email you signed up with and we&apos;ll send you a link to choose a new password.</p>
      <Field label="Email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <SubmitButton busy={busy} busyLabel="Sending…">Email me a link</SubmitButton>
      <p className="font-body text-sm text-throttle-grey">
        Remembered it? <Link href="/account/login" className="font-semibold text-throttle-ink link-underline">Sign in</Link>
      </p>
    </form>
  );
}
