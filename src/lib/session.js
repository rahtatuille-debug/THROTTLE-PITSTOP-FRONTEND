// Customer sessions. The Django API issues a short-lived access token and a
// 30-day refresh token; the storefront keeps both in httpOnly cookies on its
// own domain, so page scripts never see them and no cross-site cookies are
// needed. Browsers talk to Django through the route handlers in app/api.
// This file is shared by middleware (edge runtime) and route handlers.

import { API_BASE_URL } from "@/lib/api";

export const ACCESS_COOKIE = "tp_access";
export const REFRESH_COOKIE = "tp_refresh";

// A little under the token lifetimes (15 minutes / 30 days) set in Django.
const ACCESS_MAX_AGE = 14 * 60;
const REFRESH_MAX_AGE = 30 * 24 * 60 * 60 - 60 * 60;

function cookieOptions(maxAge) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  };
}

// `jar` is a ResponseCookies (NextResponse.cookies or next/headers cookies()).
export function setSessionCookies(jar, { access, refresh }) {
  if (access) jar.set(ACCESS_COOKIE, access, cookieOptions(ACCESS_MAX_AGE));
  if (refresh) jar.set(REFRESH_COOKIE, refresh, cookieOptions(REFRESH_MAX_AGE));
}

export function clearSessionCookies(jar) {
  jar.set(ACCESS_COOKIE, "", { ...cookieOptions(0), maxAge: 0 });
  jar.set(REFRESH_COOKIE, "", { ...cookieOptions(0), maxAge: 0 });
}

// Swap a refresh token for a new access token.
// Returns { access } on success, { revoked: true } if Django refused the
// refresh token (signed out, expired or revoked), or null if Django couldn't
// be reached (keep the cookies and try again later).
export async function refreshAccess(refresh) {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
      cache: "no-store",
    });
    if (res.ok) return { access: (await res.json()).access };
    if (res.status === 400 || res.status === 401) return { revoked: true };
    return null;
  } catch (err) {
    return null;
  }
}
