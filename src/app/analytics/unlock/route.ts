import { NextResponse } from "next/server";

/**
 * Retired endpoint. Do not put the master secret in a browser cookie.
 * Existing links lead to the authenticated integration guide instead.
 */
export function GET(request: Request) {
  const response = NextResponse.redirect(new URL("/dashboard/integration", request.url), 303);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const POST = GET;
