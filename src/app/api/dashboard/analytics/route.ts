import { getAnalytics, period } from "@/lib/analytics";
import { readDb } from "@/lib/store";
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
    const db = await readDb();
    const page = db.portfolios.find((row) => row.handle === handle.toLowerCase());
    if (!page) return Response.json({ error: "Portfolio not found" }, { status: 404, headers });
    return Response.json(await getAnalytics(days, page.id), { headers });
  }
  return Response.json(await getAnalytics(days), { headers });
}
