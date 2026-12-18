"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { fieldErrors } from "@/lib/account";
import { Field, FormAlert, PasswordField, SubmitButton, safeNext } from "@/components/account/Form";

export default function RegisterForm({ next }) {
  const router = useRouter();
  const { register } = useAuth();
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", phone_number: "", password: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    setErrors({});
    setBusy(true);
    try {
      await register(form);
      router.replace(safeNext(next, "/account?welcome=new"));
      router.refresh();
    } catch (err) {
      setErrors(err.body ? fieldErrors(err.body) : { form: err.message });
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <FormAlert>{errors.form}</FormAlert>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <Field label="First name" autoComplete="given-name" required value={form.first_name} onChange={set("first_name")} error={errors.first_name} />
        <Field label="Last name" optional autoComplete="family-name" value={form.last_name} onChange={set("last_name")} error={errors.last_name} />
      </div>
      <Field label="Email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} error={errors.email} />
      <Field
        label="Phone number"
        optional
        type="tel"
        autoComplete="tel"
        placeholder="0712345678"
        value={form.phone_number}
        onChange={set("phone_number")}
        error={errors.phone_number}
        hint="For delivery calls and workshop updates."
      />
      <PasswordField
        autoComplete="new-password"
        required
        minLength={8}
        value={form.password}
        onChange={set("password")}
        error={errors.password}
        hint="At least 8 characters. Avoid common passwords and your name."
      />
      <SubmitButton busy={busy} busyLabel="Creating your account…">Create account</SubmitButton>
      <p className="font-body text-xs leading-relaxed text-throttle-grey">
        We use your details for your orders, workshop bookings and account, and nothing else.
        You can close your account at any time from Account details. Read our{" "}
        <Link href="/privacy" className="font-semibold text-throttle-ink link-underline">privacy policy</Link>.
      </p>
      <p className="font-body text-sm text-throttle-grey">
        Already have an account?{" "}
        <Link href={`/account/login${next ? `?next=${encodeURIComponent(safeNext(next))}` : ""}`} className="font-semibold text-throttle-ink link-underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
