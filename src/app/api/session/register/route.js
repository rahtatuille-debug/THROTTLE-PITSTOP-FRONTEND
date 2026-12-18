import { callBackend, forbidden, isSameOrigin, readJson, respond } from "@/lib/server/backend";

// POST /api/session/register -> { user } and session cookies.
export async function POST(request) {
  if (!isSameOrigin(request)) return forbidden();
  const { email, password, first_name, last_name, phone_number } = await readJson(request);
  return respond(await callBackend(request, "/auth/register/", {
    method: "POST",
    body: { email, password, first_name, last_name, phone_number },
  }));
}
