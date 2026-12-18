import { callBackend, forbidden, isSameOrigin, respond } from "@/lib/server/backend";
import { REFRESH_COOKIE } from "@/lib/session";

// POST /api/session/logout - revokes the refresh token and clears the cookies.
export async function POST(request) {
  if (!isSameOrigin(request)) return forbidden();
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  if (refresh) await callBackend(request, "/auth/logout/", { method: "POST", body: { refresh } });
  return respond({ status: 204, body: null }, { signOut: true });
}
