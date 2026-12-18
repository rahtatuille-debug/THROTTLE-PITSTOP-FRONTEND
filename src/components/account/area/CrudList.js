"use client";

// A list of the customer's own things (bikes, addresses) with add, edit and
// remove, all inline. `renderItem` draws a row; `fields` describes the form.

import { useState } from "react";
import { accountApi, fieldErrors } from "@/lib/account";
import { Field, FormAlert, SubmitButton } from "@/components/account/Form";
import { EmptyState, LoadError, Loading } from "./ui";

function ItemForm({ fields, initial, onSave, onCancel, saveLabel }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setErrors({});
    try {
      await onSave(values);
    } catch (err) {
      setErrors(err.body ? fieldErrors(err.body) : { form: err.message });
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5 border border-throttle-ink bg-throttle-cream p-6">
      <FormAlert>{errors.form}</FormAlert>
      <div className="grid gap-5 sm:grid-cols-2">
        {fields.map(({ name, type = "text", wide, ...field }) =>
          type === "checkbox" ? (
            <label key={name} className="flex items-center gap-3 font-body text-sm sm:col-span-2">
              <input type="checkbox" checked={Boolean(values[name])} onChange={(e) => setValues({ ...values, [name]: e.target.checked })} className="h-4 w-4 accent-throttle-orange" />
              {field.label}
            </label>
          ) : (
            <Field
              key={name}
              className={wide ? "sm:col-span-2" : ""}
              as={type === "textarea" ? "textarea" : "input"}
              type={type === "textarea" ? undefined : type}
              rows={type === "textarea" ? 3 : undefined}
              value={values[name] ?? ""}
              onChange={(e) => setValues({ ...values, [name]: e.target.value })}
              error={errors[name]}
              {...field}
            />
          ),
        )}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <SubmitButton busy={busy} busyLabel="Saving…" className="btn-dark !px-6 !py-3 !text-xs">{saveLabel}</SubmitButton>
        <button type="button" onClick={onCancel} className="font-body text-sm font-semibold text-throttle-ink link-underline">Cancel</button>
      </div>
    </form>
  );
}

export default function CrudList({ path, data, error, loading, reload, setData, fields, blank, toPayload = (v) => v, renderItem, empty, addLabel, max = 10, resort }) {
  const [editing, setEditing] = useState(null); // "new" | id | null
  const [removing, setRemoving] = useState(null);
  const [actionError, setActionError] = useState("");

  const settle = (rows) => setData(resort ? resort(rows) : rows);

  async function create(values) {
    const row = await accountApi(path, { method: "POST", body: toPayload(values) });
    setEditing(null);
    // A new default changes the others' flags too, so re-read when asked.
    if (resort) await reload();
    else settle([...data, row]);
  }

  async function update(id, values) {
    const row = await accountApi(`${path}${id}/`, { method: "PATCH", body: toPayload(values) });
    setEditing(null);
    if (resort) await reload();
    else settle(data.map((item) => (item.id === id ? row : item)));
  }

  async function remove(id) {
    setActionError("");
    try {
      await accountApi(`${path}${id}/`, { method: "DELETE" });
      setRemoving(null);
      if (resort) await reload();
      else settle(data.filter((item) => item.id !== id));
    } catch (err) {
      setActionError(err.message);
    }
  }

  if (loading && !data) return <Loading />;
  if (error) return <LoadError message={error} onRetry={reload} />;

  return (
    <div className="space-y-4">
      <FormAlert>{actionError}</FormAlert>
      {data.length === 0 && editing !== "new" && (
        <EmptyState icon={empty.icon} title={empty.title}>{empty.text}</EmptyState>
      )}
      <ul className="space-y-4">
        {data.map((item) =>
          editing === item.id ? (
            <li key={item.id}>
              <ItemForm fields={fields} initial={item} onSave={(values) => update(item.id, values)} onCancel={() => setEditing(null)} saveLabel="Save changes" />
            </li>
          ) : (
            <li key={item.id} className="flex flex-col gap-4 border border-throttle-line bg-white p-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">{renderItem(item)}</div>
              <div className="flex shrink-0 items-center gap-5 font-body text-sm font-semibold">
                {removing === item.id ? (
                  <>
                    <span className="font-normal text-throttle-ink">Remove?</span>
                    <button type="button" onClick={() => remove(item.id)} className="text-red-600 hover:underline">Yes, remove</button>
                    <button type="button" onClick={() => setRemoving(null)} className="text-throttle-ink hover:underline">Keep</button>
                  </>
                ) : (
                  <>
                    <button type="button" onClick={() => setEditing(item.id)} className="text-throttle-ink link-underline">Edit</button>
                    <button type="button" onClick={() => setRemoving(item.id)} className="text-throttle-grey hover:text-red-600">Remove</button>
                  </>
                )}
              </div>
            </li>
          ),
        )}
      </ul>
      {editing === "new" ? (
        <ItemForm fields={fields} initial={blank} onSave={create} onCancel={() => setEditing(null)} saveLabel={addLabel} />
      ) : data.length < max ? (
        <button type="button" onClick={() => setEditing("new")} className="btn-ghost-dark !px-6 !py-3 !text-xs">
          + {addLabel}
        </button>
      ) : (
        <p className="font-body text-sm text-throttle-grey">You&apos;ve reached the limit of {max}. Remove one to add another.</p>
      )}
    </div>
  );
}
