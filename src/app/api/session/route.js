import { NextResponse } from "next/server";
import { callAsCustomer, respond } from "@/lib/server/backend";
import { REFRESH_COOKIE } from "@/lib/session";

export const dynamic = "force-dynamic";

// GET /api/session -> { user } for the signed-in customer, or { user: null }.
export async function GET(request) {
  if (!request.cookies.get(REFRESH_COOKIE)) return NextResponse.json({ user: null });
  const result = await callAsCustomer(request, "/auth/me/");
  if (result.status === 200) return respond({ ...result, body: { user: result.body } });
  if (result.status === 401) return respond({ ...result, status: 200, body: { user: null } }, { signOut: true });
  // Django unreachable: say so without signing the customer out.
  return NextResponse.json({ user: null, unavailable: true }, { status: 200 });
}
