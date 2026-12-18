"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { accountApi, fieldErrors } from "@/lib/account";
import { PinIcon } from "@/components/Icons";
import { Field, FormAlert, PasswordField, SubmitButton } from "@/components/account/Form";
import CrudList from "./CrudList";
import { Panel, SectionHeading, formatDate, useAccountData } from "./ui";

function useFormState() {
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  async function run(task, success) {
    setBusy(true);
    setErrors({});
    setDone("");
    try {
      await task();
      setDone(success);
    } catch (err) {
      setErrors(err.body ? fieldErrors(err.body) : { form: err.message });
    } finally {
      setBusy(false);
    }
  }
  return { errors, busy, done, run };
}

function Profile() {
  const { user, setUser } = useAuth();
  const [values, setValues] = useState(null);
  const { errors, busy, done, run } = useFormState();

  useEffect(() => {
    if (user && !values) setValues({ first_name: user.first_name, last_name: user.last_name, email: user.email, phone_number: user.phone_number, current_password: "" });
  }, [user, values]);

  if (!values) return null;
  const emailChanged = values.email.trim().toLowerCase() !== user.email.toLowerCase();
  const set = (key) => (e) => setValues({ ...values, [key]: e.target.value });

  function submit(event) {
    event.preventDefault();
    run(async () => {
      const body = { first_name: values.first_name, last_name: values.last_name, phone_number: values.phone_number };
      if (emailChanged) Object.assign(body, { email: values.email, current_password: values.current_password });
      const updated = await accountApi("auth/me/", { method: "PATCH", body });
      setUser(updated);
      setValues({ ...values, email: updated.email, phone_number: updated.phone_number, current_password: "" });
    }, "Your details are saved.");
  }

  return (
    <Panel title="Profile">
      <form onSubmit={submit} className="space-y-5">
        <FormAlert>{errors.form}</FormAlert>
        <FormAlert tone="success">{done}</FormAlert>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="First name" autoComplete="given-name" required value={values.first_name} onChange={set("first_name")} error={errors.first_name} />
          <Field label="Last name" optional autoComplete="family-name" value={values.last_name} onChange={set("last_name")} error={errors.last_name} />
          <Field label="Email" type="email" autoComplete="email" required value={values.email} onChange={set("email")} error={errors.email} />
          <Field label="Phone" type="tel" autoComplete="tel" value={values.phone_number} onChange={set("phone_number")} error={errors.phone_number} hint="For delivery and workshop calls." optional />
        </div>
        {emailChanged && (
          <PasswordField label="Your password, to change your email" required value={values.current_password} onChange={set("current_password")} error={errors.current_password} />
        )}
        <SubmitButton busy={busy} busyLabel="Saving…" className="btn-dark !px-6 !py-3 !text-xs">Save details</SubmitButton>
        <p className="font-body text-xs text-throttle-grey">Member since {formatDate(user.date_joined)}</p>
      </form>
    </Panel>
  );
}

function Addresses() {
  const state = useAccountData("account/addresses/");
  return (
    <Panel title="Delivery addresses">
      <p className="-mt-3 mb-6 font-body text-sm text-throttle-grey">Your default address fills in checkout for you.</p>
      <CrudList
        path="account/addresses/"
        {...state}
        resort
        fields={[
          { name: "label", label: "Label", optional: true, placeholder: "Home, Work…", maxLength: 40 },
          { name: "recipient_name", label: "Name", required: true, autoComplete: "name" },
          { name: "phone", label: "Phone", type: "tel", required: true, autoComplete: "tel" },
          { name: "address", label: "Address", type: "textarea", required: true, wide: true, placeholder: "Estate, road, building and house number" },
          { name: "directions", label: "Directions for the rider", type: "textarea", optional: true, wide: true, placeholder: "Gate colour, landmarks…" },
          { name: "is_default", label: "Use this address by default", type: "checkbox" },
        ]}
        blank={{ label: "", recipient_name: "", phone: "", address: "", directions: "", is_default: false }}
        addLabel="Add an address"
        empty={{ icon: PinIcon, title: "No saved addresses", text: "Save one here, or tick “Save this address” at checkout." }}
        renderItem={(a) => (
          <div className="font-body text-sm">
            <p className="flex flex-wrap items-center gap-3 font-semibold text-throttle-ink">
              {a.label || a.recipient_name}
              {a.is_default && <span className="rounded-full bg-throttle-orange px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-throttle-ink">Default</span>}
            </p>
            <p className="mt-1 text-throttle-ink">{a.label ? `${a.recipient_name} · ` : ""}{a.phone}</p>
            <p className="mt-1 whitespace-pre-line text-throttle-grey">{a.address}</p>
          </div>
        )}
      />
    </Panel>
  );
}

function ChangePassword() {
  const [values, setValues] = useState({ current_password: "", new_password: "", confirm: "" });
  const { errors, busy, done, run } = useFormState();
  const [mismatch, setMismatch] = useState("");
  const set = (key) => (e) => setValues({ ...values, [key]: e.target.value });

  function submit(event) {
    event.preventDefault();
    if (values.new_password !== values.confirm) {
      setMismatch("The new passwords don't match.");
      return;
    }
    setMismatch("");
    run(async () => {
      await accountApi("auth/password/", { method: "POST", body: { current_password: values.current_password, new_password: values.new_password } });
      setValues({ current_password: "", new_password: "", confirm: "" });
    }, "Password changed. Any other devices have been signed out.");
  }

  return (
    <Panel title="Password">
      <form onSubmit={submit} className="space-y-5">
        <FormAlert>{errors.form}</FormAlert>
        <FormAlert tone="success">{done}</FormAlert>
        <PasswordField label="Current password" required value={values.current_password} onChange={set("current_password")} error={errors.current_password} />
        <PasswordField label="New password" autoComplete="new-password" required value={values.new_password} onChange={set("new_password")} error={errors.new_password} hint="At least 8 characters. Not just numbers." />
        <PasswordField label="New password again" autoComplete="new-password" required value={values.confirm} onChange={set("confirm")} error={mismatch} />
        <SubmitButton busy={busy} busyLabel="Changing…" className="btn-dark !px-6 !py-3 !text-xs">Change password</SubmitButton>
      </form>
    </Panel>
  );
}

function CloseAccount() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const { errors, busy, run } = useFormState();

  function submit(event) {
    event.preventDefault();
    run(async () => {
      await accountApi("auth/delete/", { method: "POST", body: { password } });
      setUser(null);
      router.replace("/?account=closed");
      router.refresh();
    }, "");
  }

  return (
    <Panel title="Close account">
      <p className="font-body text-sm text-throttle-grey">
        Removes your details, addresses, bikes and saved gear, and cancels open bookings. Past orders and bookings stay on the
        shop&apos;s records, without your account.
      </p>
      {open ? (
        <form onSubmit={submit} className="mt-5 space-y-5">
          <FormAlert>{errors.form}</FormAlert>
          <PasswordField label="Your password, to confirm" required value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />
          <div className="flex flex-wrap items-center gap-4">
            <SubmitButton busy={busy} busyLabel="Closing…" className="btn !bg-red-600 !px-6 !py-3 !text-xs text-white hover:!bg-red-700">Close my account</SubmitButton>
            <button type="button" onClick={() => setOpen(false)} className="font-body text-sm font-semibold text-throttle-ink link-underline">Keep my account</button>
          </div>
        </form>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="mt-5 font-body text-sm font-semibold text-red-600 hover:underline">
          Close my account…
        </button>
      )}
    </Panel>
  );
}

export default function Details() {
  return (
    <div>
      <SectionHeading eyebrow="Details" title="Account details" />
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-7">
          <Profile />
          <Addresses />
        </div>
        <div className="space-y-8 lg:col-span-5">
          <ChangePassword />
          <CloseAccount />
        </div>
      </div>
    </div>
  );
}
