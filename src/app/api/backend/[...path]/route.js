import { NextResponse } from "next/server";
import { callAsCustomer, forbidden, isSameOrigin, readJson, respond } from "@/lib/server/backend";

export const dynamic = "force-dynamic";

// The browser's way to reach the customer's own data in Django, as the
// signed-in customer. Only these paths are passed through.
const ALLOWED = [
  /^account\/(addresses|bikes|bookings|wishlist|orders)\/(\d+\/)?(cancel\/)?$/,
  /^auth\/(me|password|delete)\/$/,
  /^orders\/$/,
];

async function handle(request, { params }) {
  const path = `${params.path.join("/")}/`;
  if (!ALLOWED.some((pattern) => pattern.test(path))) {
    return NextResponse.json({ detail: "Not found." }, { status: 404 });
  }
  if (request.method !== "GET" && !isSameOrigin(request)) return forbidden();

  const query = request.nextUrl.search;
  const body = ["POST", "PATCH"].includes(request.method) ? await readJson(request) : undefined;
  const result = await callAsCustomer(request, `/${path}${query}`, { method: request.method, body });
  // Closing the account signs it out everywhere, this browser included.
  return respond(result, { signOut: path === "auth/delete/" && result.status === 204 });
}

export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const DELETE = handle;
