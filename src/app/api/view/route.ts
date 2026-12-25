import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { pageViews, portfolios } from "@/db/schema";
import { allow } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";

export const dynamic = "force-dynamic";

/**
 * Counts a page view. Only a number per page per day is kept, never who
 * visited, so this can't be used to follow anyone. The example page and
 * drafts don't count.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    handle?: unknown;
  } | null;
  const handle =
    typeof body?.handle === "string" ? body.handle.toLowerCase().slice(0, 40) : "";
  if (!handle) return new Response(null, { status: 400 });

  const [portfolio] = await db
    .select({ id: portfolios.id, published: portfolios.published })
    .from(portfolios)
    .where(eq(portfolios.handle, handle))
    .limit(1);
  if (!portfolio?.published) return new Response(null, { status: 204 });

  if (!(await allow(`view:${await clientIp()}:${portfolio.id}`, 30, 60))) {
    return new Response(null, { status: 204 });
  }

  await db
    .insert(pageViews)
    .values({ portfolioId: portfolio.id, day: sql`current_date`, views: 1 })
    .onConflictDoUpdate({
      target: [pageViews.portfolioId, pageViews.day],
      set: { views: sql`${pageViews.views} + 1` },
    });
  return new Response(null, { status: 204 });
}
