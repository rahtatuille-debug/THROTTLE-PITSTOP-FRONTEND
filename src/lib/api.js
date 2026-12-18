const DEFAULT_API_BASE_URL = process.env.NODE_ENV === "production"
  ? "https://throttle-pitstop-backend.onrender.com/api"
  : "http://localhost:8000/api";
export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_BASE_URL).replace(/\/+$/, "");

// How long the server keeps a copy of public catalogue data (products,
// categories, launches) before asking the backend again. Pages then load from
// that copy instead of waiting on the backend (which can take 30 s or more to
// wake on Render's free plan); an admin edit shows within this many seconds.
// Stock is still checked live when an order is placed.
export const CATALOGUE_CACHE_SECONDS = 60;

/**
 * Thin fetch wrapper for the Django API. Throws on non-2xx so callers
 * can decide how to handle errors (show empty state, log, etc.)
 *
 * Pass `cacheFor` (seconds) only for public, read-only data. Everything else
 * (orders, anything sent with a sign-in token) always goes to the backend.
 */
async function apiFetch(path, { cacheFor, ...options } = {}) {
  const cacheable = cacheFor && !options.method && !options.headers?.Authorization;
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...(cacheable ? { next: { revalidate: cacheFor } } : { cache: "no-store" }),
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
  return apiFetch(`/products/${query ? `?${query}` : ""}`, { cacheFor: CATALOGUE_CACHE_SECONDS });
}

export function getProduct(slug) {
  return apiFetch(`/products/${slug}/`, { cacheFor: CATALOGUE_CACHE_SECONDS });
}

export function getCategories() {
  return apiFetch(`/categories/`, { cacheFor: CATALOGUE_CACHE_SECONDS });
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
  return apiFetch(`/launches/`, { cacheFor: CATALOGUE_CACHE_SECONDS });
}

export function getLaunch(slug) {
  return apiFetch(`/launches/${slug}/`, { cacheFor: CATALOGUE_CACHE_SECONDS });
}
