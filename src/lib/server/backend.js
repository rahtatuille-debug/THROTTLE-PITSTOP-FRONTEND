import "server-only";

import { NextResponse } from "next/server";
import { API_BASE_URL } from "@/lib/api";
import { ACCESS_COOKIE, REFRESH_COOKIE, clearSessionCookies, refreshAccess, setSessionCookies } from "@/lib/session";

// Helpers for the route handlers in app/api: call Django for the browser,
// with the customer's tokens from their cookies.

function forwardedHeaders(request) {
  const headers = { "Content-Type": "application/json", Accept: "application/json" };
  // Rate limits in Django are per shopper, so pass their IP along.
  const ip = request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip");
  if (ip) headers["X-Forwarded-For"] = ip.split(",")[0].trim();
  return headers;
}

// Same-origin check for anything that changes data. The session cookies are
// SameSite=Lax already; this is a second lock on the door.
export function isSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return request.method === "GET" || request.method === "HEAD";
  try {
    return new URL(origin).host === request.headers.get("host");
  } catch (err) {
    return false;
  }
}

export function forbidden() {
  return NextResponse.json({ detail: "Cross-site request refused." }, { status: 403 });
}

async function readBody(res) {
  if (res.status === 204) return null;
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch (err) {
    return { detail: "The shop's server sent an unexpected reply. Please try again." };
  }
}

// One call to Django. Returns { status, body }.
export async function callBackend(request, path, { method = "GET", body, access } = {}) {
  const headers = forwardedHeaders(request);
  if (access) headers.Authorization = `Bearer ${access}`;
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
    return { status: res.status, body: await readBody(res) };
  } catch (err) {
    return { status: 502, body: { detail: "We couldn't reach the shop's server. Please try again in a moment." } };
  }
}

// A call made as the signed-in customer. If the access token has lapsed, it's
// renewed with the refresh token and the call is retried once. Returns
// { status, body, access?, signedOut? } - pass the result to respond().
export async function callAsCustomer(request, path, options = {}) {
  let access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  let renewed = null;

  if (!access && refresh) {
    const result = await refreshAccess(refresh);
    if (result?.revoked) return { status: 401, body: { detail: "Please sign in again." }, signedOut: true };
    access = renewed = result?.access;
  }
  if (!access) return { status: 401, body: { detail: "Please sign in." }, signedOut: !refresh };

  let result = await callBackend(request, path, { ...options, access });
  if (result.status === 401 && refresh && !renewed) {
    const again = await refreshAccess(refresh);
    if (again?.revoked) return { status: 401, body: { detail: "Please sign in again." }, signedOut: true };
    if (again?.access) {
      renewed = again.access;
      result = await callBackend(request, path, { ...options, access: renewed });
    }
  }
  return { ...result, access: renewed || undefined };
}

// Turn a backend result into the browser's response. Tokens in the body are
// moved into cookies and never reach page scripts.
export function respond(result, { signOut = false } = {}) {
  let body = result.body;
  let tokens = null;
  if (body && typeof body === "object" && "access" in body) {
    const { access, refresh, ...rest } = body;
    tokens = { access, refresh };
    body = rest;
  }
  const response = result.status === 204 || body === null
    ? new NextResponse(null, { status: result.status })
    : NextResponse.json(body, { status: result.status });
  if (signOut || result.signedOut) clearSessionCookies(response.cookies);
  else {
    if (result.access) setSessionCookies(response.cookies, { access: result.access });
    if (tokens) setSessionCookies(response.cookies, tokens);
  }
  return response;
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch (err) {
    return {};
  }
}
