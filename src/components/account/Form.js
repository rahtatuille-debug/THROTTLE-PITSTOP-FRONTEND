"use client";

// Small form pieces shared by the sign-in and account pages, styled like
// checkout (.field / .field-label in globals.css).

import { useId, useState } from "react";
import { EyeIcon } from "@/components/Icons";

export function Field({ label, error, hint, optional = false, as = "input", className = "", children, ...props }) {
  const id = useId();
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined;
  const Tag = as;
  return (
    <div className={className}>
      <label className="field-label" htmlFor={id}>
        {label}
        {optional && <span className="ml-1 font-normal normal-case tracking-normal text-throttle-grey">(optional)</span>}
      </label>
      {children ? (
        children({ id, describedBy, invalid: Boolean(error) })
      ) : (
        <Tag
          id={id}
          className={`field ${as === "textarea" ? "resize-none" : ""} ${error ? "!border-red-500" : ""}`}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={describedBy}
          {...props}
        />
      )}
      {hint && !error && <p id={`${id}-hint`} className="mt-2 font-body text-xs text-throttle-grey">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-2 font-body text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function PasswordField({ label = "Password", error, hint, autoComplete = "current-password", ...props }) {
  const [shown, setShown] = useState(false);
  return (
    <Field label={label} error={error} hint={hint}>
      {({ id, describedBy, invalid }) => (
        <div className="relative">
          <input
            id={id}
            type={shown ? "text" : "password"}
            autoComplete={autoComplete}
            className={`field pr-12 ${invalid ? "!border-red-500" : ""}`}
            aria-invalid={invalid || undefined}
            aria-describedby={describedBy}
            {...props}
          />
          <button
            type="button"
            onClick={() => setShown((value) => !value)}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-throttle-grey hover:text-throttle-ink"
            aria-label={shown ? "Hide password" : "Show password"}
            aria-pressed={shown}
          >
            <EyeIcon className="h-5 w-5" off={shown} />
          </button>
        </div>
      )}
    </Field>
  );
}

export function FormAlert({ children, tone = "error" }) {
  if (!children) return null;
  const styles = tone === "error"
    ? "border-red-500 bg-red-50 text-red-700"
    : "border-green-600 bg-green-50 text-green-800";
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`border-l-4 px-5 py-4 font-body text-sm ${styles}`}>
      {children}
    </div>
  );
}

export function SubmitButton({ busy, children, busyLabel = "Please wait…", className = "btn-primary w-full", ...props }) {
  return (
    <button type="submit" className={className} disabled={busy} aria-busy={busy || undefined} {...props}>
      {busy ? busyLabel : children}
    </button>
  );
}

// Only follow `next` to a page on this site.
export function safeNext(next, fallback = "/account") {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}
