import { NextResponse } from "next/server";
import { ACCESS_COOKIE, REFRESH_COOKIE, clearSessionCookies, refreshAccess, setSessionCookies } from "@/lib/session";

// Account pages that need a signed-in customer. The sign-in pages themselves
// (login, register, forgot/reset password) stay open.
const PUBLIC_ACCOUNT_PAGES = ["/account/login", "/account/register", "/account/forgot-password", "/account/reset-password"];

function needsSignIn(pathname) {
  return pathname.startsWith("/account") && !PUBLIC_ACCOUNT_PAGES.some((page) => pathname.startsWith(page));
}

// Keeps the session fresh on page loads: if the 15-minute access token has
// lapsed but the refresh token is still good, get a new access token before
// the page renders, so server components always see a valid one. Then sends
// signed-out visitors on /account pages to sign in.
export async function middleware(request) {
  const { pathname, search } = request.nextUrl;
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;

  let fresh = null;
  let revoked = false;
  if (!access && refresh) {
    const result = await refreshAccess(refresh);
    if (result?.access) fresh = result.access;
    else if (result?.revoked) revoked = true;
  }

  const signedIn = Boolean(access || fresh || (refresh && !revoked));
  if (needsSignIn(pathname) && !signedIn) {
    const login = new URL("/account/login", request.url);
    login.searchParams.set("next", `${pathname}${search}`);
    const response = NextResponse.redirect(login);
    if (revoked) clearSessionCookies(response.cookies);
    return response;
  }

  let response;
  if (fresh) {
    // Hand the new token to this request's server components too.
    request.cookies.set(ACCESS_COOKIE, fresh);
    const headers = new Headers(request.headers);
    headers.set("cookie", request.cookies.toString());
    response = NextResponse.next({ request: { headers } });
    setSessionCookies(response.cookies, { access: fresh });
  } else {
    response = NextResponse.next();
    if (revoked) clearSessionCookies(response.cookies);
  }
  return response;
}

export const config = {
  // Pages only: not API routes, build assets, images or footage.
  matcher: ["/((?!api|_next/static|_next/image|media|images|sounds|demo-local|favicon|icon|apple-icon|logo).*)"],
};
