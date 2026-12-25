import { allowedOrigin, bearer, dashboardSecret, matchesSecret, originOf, signEmbedToken } from "@/lib/dashboard-token";
import { siteOrigin } from "@/lib/request";

export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" };

/** Mint a short-lived embed token from your main site's server, never browser JS. */
export async function POST(request: Request) {
  if (!dashboardSecret()) return Response.json({ error: "Set DASHBOARD_SECRET to enable embedding." }, { status: 503, headers });
  if (!matchesSecret(bearer(request))) return Response.json({ error: "Unauthorized" }, { status: 401, headers });
  const body = await request.json().catch(() => null) as { origin?: string; ttlSeconds?: number } | null;
  const origin = originOf(body?.origin);
  const self = await siteOrigin();
  if (!origin || !allowedOrigin(origin, self)) return Response.json({ error: "Origin is not allowed. Add it to DASHBOARD_ALLOWED_ORIGINS." }, { status: 403, headers });
  const { token, expiresAt } = await signEmbedToken(origin, typeof body?.ttlSeconds === "number" ? body.ttlSeconds : 900);
  return Response.json({ token, url: `${self}/dashboard/embed?token=${token}`, dashboardUrl: `${self}/dashboard?token=${token}`, expiresAt }, { headers });
}
