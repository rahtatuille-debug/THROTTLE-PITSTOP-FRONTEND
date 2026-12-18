// Browser-side calls for account data, through the storefront's own
// /api/backend proxy (which adds the customer's tokens from their cookies).

export const SIGNED_OUT_EVENT = "throttle-signed-out";

export class AccountError extends Error {
  constructor(message, status, body) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

// Django's validation errors as one readable line per field.
export function errorMessages(body) {
  if (!body) return ["Something went wrong. Please try again."];
  if (typeof body === "string") return [body];
  if (Array.isArray(body)) return body.flatMap(errorMessages);
  if (body.detail) return [String(body.detail)];
  return Object.values(body).flatMap(errorMessages);
}

// Field errors keyed by field, plus `form` for the rest.
export function fieldErrors(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { form: errorMessages(body).join(" ") };
  const out = {};
  for (const [key, value] of Object.entries(body)) {
    const text = errorMessages(value).join(" ");
    if (key === "detail" || key === "non_field_errors") out.form = [out.form, text].filter(Boolean).join(" ");
    else out[key] = text;
  }
  return out;
}

async function request(url, { method = "GET", body } = {}) {
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      credentials: "same-origin",
    });
  } catch (err) {
    throw new AccountError("We couldn't reach the shop. Check your connection and try again.", 0, null);
  }
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && typeof window !== "undefined") window.dispatchEvent(new Event(SIGNED_OUT_EVENT));
    if (res.status === 429) {
      throw new AccountError("Too many tries for now. Wait a few minutes and try again, or call the shop.", 429, null);
    }
    throw new AccountError(errorMessages(data).join(" "), res.status, data);
  }
  return data;
}

// accountApi("account/bikes/") -> GET; accountApi("account/bikes/", {method:"POST", body})
export function accountApi(path, options) {
  return request(`/api/backend/${path.replace(/^\//, "")}`, options);
}

export function sessionApi(path, options) {
  return request(`/api/session${path}`, options);
}
