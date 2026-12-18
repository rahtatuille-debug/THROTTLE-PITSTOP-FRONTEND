import { callBackend, forbidden, isSameOrigin, readJson, respond } from "@/lib/server/backend";

// POST /api/session/login {email, password} -> { user } and session cookies.
export async function POST(request) {
  if (!isSameOrigin(request)) return forbidden();
  const { email, password } = await readJson(request);
  return respond(await callBackend(request, "/auth/login/", { method: "POST", body: { email, password } }));
}
