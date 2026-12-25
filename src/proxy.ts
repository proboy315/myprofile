import { NextResponse, type NextRequest } from "next/server";
import { allowedOrigin, originOf, verifyEmbedToken } from "@/lib/dashboard-token";

const privatePage = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Private analytics</title><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#f5f4f0;color:#17140a;font:18px system-ui;padding:24px"><main><h1>This link is private</h1><p>Ask the dashboard owner for a fresh, signed link.</p></main></body></html>`;

/** Keeps forms working behind proxies and restricts the analytics embed. */
export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/dashboard/embed" || (request.nextUrl.pathname === "/dashboard" && request.nextUrl.searchParams.has("token"))) {
    const claim = await verifyEmbedToken(request.nextUrl.searchParams.get("token"));
    if (!claim) {
      return new NextResponse(privatePage, {
        status: 401,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "private, no-store",
          "X-Robots-Tag": "noindex, nofollow",
          "Content-Security-Policy": "frame-ancestors 'none'",
        },
      });
    }
    const headers = new Headers(request.headers);
    headers.set("x-portfolio-embed", "1");
    const response = NextResponse.next({ request: { headers } });
    const forwarded = request.headers.get("x-forwarded-host") || request.headers.get("host");
    const protocol = request.headers.get("x-forwarded-proto") || request.nextUrl.protocol.slice(0, -1);
    const self = forwarded ? `${protocol}://${forwarded}` : request.nextUrl.origin;
    const parent = allowedOrigin(claim.origin, self) ? claim.origin : null;
    const referrer = originOf(request.headers.get("referer") || request.headers.get("origin"));
    if (request.headers.get("sec-fetch-dest") === "iframe" && referrer && referrer !== claim.origin && referrer !== originOf(self)) {
      return new NextResponse("Forbidden parent origin", { status: 403, headers: { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" } });
    }
    response.headers.set("Content-Security-Policy", `frame-ancestors ${parent ? `'self' ${parent}` : "'none'"}`);
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("Referrer-Policy", "no-referrer");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    return response;
  }

  const origin = request.headers.get("origin");
  if (request.method !== "POST" || !origin?.startsWith("http")) {
    const headers = new Headers(request.headers);
    headers.delete("x-portfolio-embed");
    return NextResponse.next({ request: { headers } });
  }

  const site = request.headers.get("sec-fetch-site");
  const isOurs = site ? site === "same-origin" : request.headers.has("next-action");
  if (!isOurs) return NextResponse.next();

  const headers = new Headers(request.headers);
  headers.delete("x-portfolio-embed");
  headers.set("x-forwarded-host", new URL(origin).host);
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ["/((?!api/|_next/|sample/|landing/).*)"] };
