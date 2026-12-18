"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { fieldErrors, sessionApi } from "@/lib/account";
import { FormAlert, PasswordField, SubmitButton } from "@/components/account/Form";

export default function ResetPasswordForm({ uid, token }) {
  const router = useRouter();
  const { setUser } = useAuth();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  if (!uid || !token) {
    return (
      <div className="space-y-6">
        <FormAlert>This link is incomplete. Open the link from the email again, or ask for a new one.</FormAlert>
        <Link href="/account/forgot-password" className="btn-dark">Get a new link</Link>
      </div>
    );
  }

  async function submit(event) {
    event.preventDefault();
    if (password !== confirm) {
      setErrors({ confirm: "The two passwords don't match." });
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const { user } = await sessionApi("/password-reset/confirm", { method: "POST", body: { uid, token, new_password: password } });
      setUser(user);
      router.replace("/account?welcome=reset");
      router.refresh();
    } catch (err) {
      setErrors(err.body ? fieldErrors(err.body) : { form: err.message });
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <FormAlert>
        {errors.token || errors.uid ? (
          <>
            {errors.token || errors.uid}{" "}
            <Link href="/account/forgot-password" className="font-semibold underline">Get a new link</Link>
          </>
        ) : errors.form}
      </FormAlert>
      <PasswordField
        label="New password"
        autoComplete="new-password"
        required
        minLength={8}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={errors.new_password}
        hint="At least 8 characters. Avoid common passwords and your name."
      />
      <PasswordField label="Type it again" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} error={errors.confirm} />
      <SubmitButton busy={busy} busyLabel="Saving…">Save and sign in</SubmitButton>
    </form>
  );
}
