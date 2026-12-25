import { NextResponse, type NextRequest } from "next/server";

/**
 * Keeps forms working behind reverse proxies.
 *
 * Next.js rejects a Server Action when the browser's `Origin` differs from the
 * host the server sees, and proxies that rewrite `Host` trip that check. Here
 * the forwarded host is corrected, but only when the request provably came
 * from our own pages:
 *
 * - `Sec-Fetch-Site: same-origin` is set by the browser and can't be forged by
 *   another site's script.
 * - Failing that, `Next-Action` is a custom header, which another origin can
 *   only send after a CORS preflight that this app never approves.
 *
 * Everything else falls through to the built-in check.
 */
export function proxy(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (request.method !== "POST" || !origin?.startsWith("http")) {
    return NextResponse.next();
  }

  const site = request.headers.get("sec-fetch-site");
  const isOurs = site
    ? site === "same-origin"
    : request.headers.has("next-action");
  if (!isOurs) return NextResponse.next();

  const headers = new Headers(request.headers);
  headers.set("x-forwarded-host", new URL(origin).host);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!api/|_next/|sample/|landing/).*)"],
};
