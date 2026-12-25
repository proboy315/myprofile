import { getAnalytics, period } from "@/lib/analytics";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { portfolios } from "@/db/schema";
import { bearer, dashboardSecret, matchesSecret } from "@/lib/dashboard-token";

export const dynamic = "force-dynamic";

const headers = { "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow", Vary: "Authorization" };

/** Server-to-server analytics. No cookie, no CORS, and no public access. */
export async function GET(request: Request) {
  if (!dashboardSecret()) return Response.json({ error: "Set DASHBOARD_SECRET to enable the dashboard integration." }, { status: 503, headers });
  if (!matchesSecret(bearer(request))) return Response.json({ error: "Unauthorized" }, { status: 401, headers: { ...headers, "WWW-Authenticate": "Bearer" } });
  const query = new URL(request.url).searchParams;
  const days = period(query.get("days"));
  const handle = query.get("handle");
  if (handle) {
    const [page] = await db.select({ id: portfolios.id }).from(portfolios).where(eq(portfolios.handle, handle.toLowerCase())).limit(1);
    if (!page) return Response.json({ error: "Portfolio not found" }, { status: 404, headers });
    return Response.json(await getAnalytics(days, page.id), { headers });
  }
  return Response.json(await getAnalytics(days), { headers });
}
