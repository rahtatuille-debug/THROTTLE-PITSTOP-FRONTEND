const DEFAULT_API_BASE_URL = process.env.NODE_ENV === "production"
  ? "https://throttle-pitstop-backend.onrender.com/api"
  : "http://localhost:8000/api";
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_BASE_URL).replace(/\/+$/, "");

/**
 * Thin fetch wrapper for the Django API. Throws on non-2xx so callers
 * can decide how to handle errors (show empty state, log, etc.)
 */
async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    // Product data changes when you edit it in admin - don't cache stale results
    cache: "no-store",
  });

  if (!res.ok) {
    // Attach the parsed body (when present) so callers that need
    // field-level detail - e.g. checkout stock-validation errors - can
    // read it, without changing behavior for callers that just want
    // err.message.
    let body = null;
    try {
      body = await res.json();
    } catch (err) {
      // Response wasn't JSON - fine, body stays null.
    }
    const error = new Error(`API request to ${path} failed with status ${res.status}`);
    error.status = res.status;
    error.body = body;
    throw error;
  }

  return res.json();
}

export function getProducts(params = {}) {
  const query = new URLSearchParams(params).toString();
  return apiFetch(`/products/${query ? `?${query}` : ""}`);
}

export function getProduct(slug) {
  return apiFetch(`/products/${slug}/`);
}

export function getCategories() {
  return apiFetch(`/categories/`);
}

export function createOrder(payload) {
  return apiFetch(`/orders/`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// Pass the signed-in customer's access token for orders placed from an
// account: those are private to that account.
export function getOrder(id, accessToken) {
  return apiFetch(`/orders/${id}/`, accessToken ? { headers: { Authorization: `Bearer ${accessToken}` } } : {});
}

export function getBookingOptions() {
  return apiFetch(`/bookings/options/`);
}

// Launch pages (managed in Django admin). Price and stock come from the
// linked product in the same response.
export function getLaunches() {
  return apiFetch(`/launches/`);
}

export function getLaunch(slug) {
  return apiFetch(`/launches/${slug}/`);
}
