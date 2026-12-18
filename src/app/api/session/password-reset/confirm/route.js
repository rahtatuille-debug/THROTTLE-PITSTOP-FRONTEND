import { callBackend, forbidden, isSameOrigin, readJson, respond } from "@/lib/server/backend";

// POST /api/session/password-reset/confirm {uid, token, new_password}
// -> { user } and session cookies (the customer is signed straight in).
export async function POST(request) {
  if (!isSameOrigin(request)) return forbidden();
  const { uid, token, new_password } = await readJson(request);
  return respond(await callBackend(request, "/auth/password-reset/confirm/", {
    method: "POST",
    body: { uid, token, new_password },
  }));
}
