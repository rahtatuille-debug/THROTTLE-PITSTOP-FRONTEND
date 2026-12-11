const currentSession = new Map();

export function rememberOrder(order) {
  const key = String(order.id);
  const entry = order.access_token ? { token: order.access_token } : { order };
  currentSession.set(key, entry);
  if (!entry.token) return;
  try {
    sessionStorage.setItem(`throttle-order-token:${key}`, entry.token);
  } catch {
    // The in-memory token still works for this navigation.
  }
}

export function orderAccess(id) {
  const key = String(id);
  if (currentSession.has(key)) return currentSession.get(key);
  try {
    return { token: sessionStorage.getItem(`throttle-order-token:${key}`) };
  } catch {
    return {};
  }
}
