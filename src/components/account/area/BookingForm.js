"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { accountApi, fieldErrors } from "@/lib/account";
import { SHOP_WHATSAPP } from "@/lib/shop";
import { Field, FormAlert, SubmitButton } from "@/components/account/Form";
import { LoadError, Loading, Panel, SectionHeading, useAccountData } from "./ui";

// The workshop's calendar is Nairobi's, whatever the visitor's clock says.
function nairobiDay(offsetDays = 0) {
  const date = new Date(Date.now() + offsetDays * 86400000);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Nairobi" }).format(date); // YYYY-MM-DD
}

// Monday = 0 … Sunday = 6, as Django counts them.
function weekday(isoDay) {
  return (new Date(`${isoDay}T12:00:00Z`).getUTCDay() + 6) % 7;
}

export default function BookingForm({ options, initialService, product }) {
  const router = useRouter();
  const { user } = useAuth();
  const bikes = useAccountData("account/bikes/");
  const services = options?.services ?? [];
  const times = options?.times ?? [];
  const windowDays = options?.window_days ?? 60;
  const closed = options?.closed_weekdays ?? [6];

  const [form, setForm] = useState(() => ({
    service: services.some((s) => s.value === initialService) ? initialService : services[0]?.value ?? "service",
    bike: "",
    preferred_date: "",
    preferred_time: times[0]?.value ?? "morning",
    details: "",
    contact_phone: null, // null until edited: shows the profile phone
  }));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const minDay = useMemo(() => nairobiDay(0), []);
  const maxDay = useMemo(() => nairobiDay(windowDays), [windowDays]);
  const phone = form.contact_phone ?? user?.phone_number ?? "";

  const set = (key) => (event) => {
    const value = event.target.value;
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  async function submit(event) {
    event.preventDefault();
    if (form.preferred_date && closed.includes(weekday(form.preferred_date))) {
      setErrors({ preferred_date: "The workshop is closed on Sundays. Pick another day." });
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      await accountApi("account/bookings/", {
        method: "POST",
        body: {
          service: form.service,
          bike: form.bike ? Number(form.bike) : null,
          product: form.service === "fitting" && product ? product.slug : null,
          preferred_date: form.preferred_date,
          preferred_time: form.preferred_time,
          details: form.details,
          contact_phone: phone,
        },
      });
      router.push("/account/bookings?booked=1");
    } catch (err) {
      setErrors(err.body ? fieldErrors(err.body) : { form: err.message });
      setBusy(false);
    }
  }

  if (!options) {
    return (
      <LoadError message={`The booking form couldn't load. Try again in a minute, or WhatsApp the shop on ${SHOP_WHATSAPP}.`} onRetry={() => router.refresh()} />
    );
  }

  return (
    <div>
      <Link href="/account/bookings" className="font-body text-xs font-semibold uppercase tracking-[0.16em] text-throttle-grey hover:text-throttle-ink">
        ← Bookings
      </Link>
      <div className="mt-6">
        <SectionHeading eyebrow="Workshop" title="Book the workshop">
          Tell us what the bike needs and when suits you. This is a request: the workshop calls to confirm the time.
        </SectionHeading>
      </div>

      <form onSubmit={submit} className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-8">
          <FormAlert>{errors.form || errors.product}</FormAlert>

          <Panel title="What needs doing?">
            <fieldset>
              <legend className="sr-only">Service</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {services.map((service) => (
                  <label
                    key={service.value}
                    className={`flex cursor-pointer items-center gap-3 border px-4 py-4 font-body text-sm transition-colors ${
                      form.service === service.value ? "border-throttle-ink bg-throttle-cream text-throttle-ink" : "border-throttle-line hover:border-throttle-ink/40"
                    }`}
                  >
                    <input type="radio" name="service" value={service.value} checked={form.service === service.value} onChange={set("service")} className="accent-throttle-orange" />
                    {service.label}
                  </label>
                ))}
              </div>
            </fieldset>
            {form.service === "fitting" && product && (
              <p className="mt-5 border-l-4 border-throttle-orange bg-throttle-cream px-4 py-3 font-body text-sm">
                Fitting: <span className="font-semibold">{product.name}</span>
              </p>
            )}
            <Field
              className="mt-6"
              as="textarea"
              rows={4}
              label="Anything we should know?"
              optional
              placeholder="Noises, warning lights, the last service, parts you're bringing…"
              value={form.details}
              onChange={set("details")}
              error={errors.details}
              maxLength={2000}
            />
          </Panel>

          <Panel title="When suits you?">
            <div className="grid gap-6 sm:grid-cols-2">
              <Field
                label="Day"
                type="date"
                required
                min={minDay}
                max={maxDay}
                value={form.preferred_date}
                onChange={set("preferred_date")}
                error={errors.preferred_date}
                hint="Monday to Saturday. Closed on Sundays."
              />
              <fieldset>
                <legend className="field-label">Time of day</legend>
                <div className="space-y-2">
                  {times.map((time) => (
                    <label key={time.value} className="flex cursor-pointer items-center gap-3 font-body text-sm">
                      <input type="radio" name="preferred_time" value={time.value} checked={form.preferred_time === time.value} onChange={set("preferred_time")} className="accent-throttle-orange" />
                      {time.label}
                    </label>
                  ))}
                </div>
                {errors.preferred_time && <p className="mt-2 font-body text-xs text-red-600">{errors.preferred_time}</p>}
              </fieldset>
            </div>
          </Panel>
        </div>

        <aside className="space-y-8 lg:col-span-4">
          <Panel title="Your bike">
            {bikes.loading ? <Loading /> : bikes.error ? <LoadError message={bikes.error} onRetry={bikes.reload} /> : (
              <>
                {bikes.data.length > 0 && (
                  <Field label="Which bike?" optional error={errors.bike}>
                    {({ id, describedBy }) => (
                      <select id={id} aria-describedby={describedBy} className="field" value={form.bike} onChange={set("bike")}>
                        <option value="">Not listed / not sure</option>
                        {bikes.data.map((bike) => (
                          <option key={bike.id} value={bike.id}>{bike.label}</option>
                        ))}
                      </select>
                    )}
                  </Field>
                )}
                {bikes.data.length === 0 && (
                  <p className="font-body text-sm text-throttle-grey">
                    No bikes in your garage yet. Describe it in the notes, or{" "}
                    <Link href="/account/garage" className="font-semibold text-throttle-ink link-underline">add one to your garage</Link>.
                  </p>
                )}
              </>
            )}
          </Panel>

          <Panel title="How we reach you">
            <Field
              label="Phone"
              type="tel"
              autoComplete="tel"
              required
              value={phone}
              onChange={set("contact_phone")}
              error={errors.contact_phone}
              hint="The workshop calls this number to confirm."
            />
          </Panel>

          <SubmitButton busy={busy} busyLabel="Sending…">Send booking request</SubmitButton>
          <p className="font-body text-xs text-throttle-grey">Prefer to talk? WhatsApp or call {SHOP_WHATSAPP}.</p>
        </aside>
      </form>
    </div>
  );
}
