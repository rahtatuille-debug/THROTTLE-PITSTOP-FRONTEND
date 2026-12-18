import { callBackend, forbidden, isSameOrigin, readJson, respond } from "@/lib/server/backend";

// POST /api/session/password-reset {email} - emails a reset link.
export async function POST(request) {
  if (!isSameOrigin(request)) return forbidden();
  const { email } = await readJson(request);
  return respond(await callBackend(request, "/auth/password-reset/", { method: "POST", body: { email } }));
}
