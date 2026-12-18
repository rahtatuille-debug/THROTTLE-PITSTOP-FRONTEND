"use client";

// Pieces shared by the account pages: loading data through the proxy, and
// the panels, badges and empty states they're built from.

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { accountApi } from "@/lib/account";

// const { data, error, loading, reload, setData } = useAccountData("account/bikes/")
export function useAccountData(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await accountApi(path));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    reload();
  }, [reload]);

  return { data, error, loading, reload, setData };
}

export function SectionHeading({ eyebrow, title, action, children }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="mt-3 font-display text-4xl leading-none tracking-wide text-throttle-ink md:text-5xl">{title}</h2>
        {children && <p className="mt-3 max-w-xl font-body text-sm text-throttle-grey">{children}</p>}
      </div>
      {action}
    </div>
  );
}

export function Panel({ title, action, children, className = "" }) {
  return (
    <section className={`border border-throttle-line bg-white p-6 md:p-8 ${className}`}>
      {(title || action) && (
        <div className="mb-6 flex items-center justify-between gap-4">
          {title && <h3 className="font-display text-2xl tracking-wide text-throttle-ink">{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Loading({ label = "Loading…" }) {
  return (
    <div className="space-y-3" role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      {[0, 1, 2].map((i) => (
        <div key={i} className="h-16 animate-pulse bg-throttle-cream" />
      ))}
    </div>
  );
}

export function LoadError({ message, onRetry }) {
  return (
    <div role="alert" className="border-l-4 border-red-500 bg-red-50 px-5 py-4 font-body text-sm text-red-700">
      {message}{" "}
      {onRetry && (
        <button type="button" onClick={onRetry} className="font-semibold underline underline-offset-2">
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children, href, cta }) {
  return (
    <div className="flex flex-col items-start gap-4 border border-dashed border-throttle-ink/20 bg-throttle-cream px-6 py-10 md:px-10">
      {Icon && (
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-throttle-orange">
          <Icon className="h-6 w-6" />
        </span>
      )}
      <div>
        <p className="font-display text-2xl tracking-wide text-throttle-ink">{title}</p>
        {children && <p className="mt-2 max-w-md font-body text-sm text-throttle-grey">{children}</p>}
      </div>
      {href && cta && <Link href={href} className="btn-dark !px-6 !py-3 !text-xs">{cta}</Link>}
    </div>
  );
}

const TONES = {
  pending: "bg-amber-100 text-amber-900",
  requested: "bg-amber-100 text-amber-900",
  confirmed: "bg-sky-100 text-sky-900",
  dispatched: "bg-violet-100 text-violet-900",
  in_progress: "bg-violet-100 text-violet-900",
  ready: "bg-green-100 text-green-900",
  delivered: "bg-green-100 text-green-900",
  completed: "bg-throttle-cream text-throttle-ink",
  cancelled: "bg-throttle-cream text-throttle-grey line-through decoration-1",
};

export function StatusBadge({ status, label }) {
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 font-body text-[11px] font-bold uppercase tracking-[0.14em] ${TONES[status] || "bg-throttle-cream text-throttle-ink"}`}>
      {label || status}
    </span>
  );
}

const DATE = new Intl.DateTimeFormat("en-KE", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Nairobi" });
const DAY = new Intl.DateTimeFormat("en-KE", { weekday: "short", day: "numeric", month: "short", timeZone: "Africa/Nairobi" });
const DATE_TIME = new Intl.DateTimeFormat("en-KE", {
  day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Africa/Nairobi",
});

export const formatDate = (value) => (value ? DATE.format(new Date(value)) : "");
export const formatDateTime = (value) => (value ? DATE_TIME.format(new Date(value)) : "");
// "2026-12-21" (a calendar day, no time) -> "Mon, 21 Dec"
export const formatDay = (value) => (value ? DAY.format(new Date(`${value}T12:00:00+03:00`)) : "");
