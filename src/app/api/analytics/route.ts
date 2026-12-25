import { analyticsEnabled, getAnalytics, secretMatches } from "@/lib/analytics";
import { allow } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";

export const dynamic = "force-dynamic";

/**
 * The numbers behind the analytics dashboard, as JSON, for the owner's own
 * dashboard to fetch. Needs the secret in an Authorization header:
 *
 *   curl -H "Authorization: Bearer $ANALYTICS_SECRET" https://your-app/api/analytics
 *
 * Without a secret configured the endpoint doesn't exist, and wrong guesses
 * are rate limited.
 */
export async function GET(request: Request) {
  if (!analyticsEnabled()) {
    return new Response("Not found", { status: 404 });
  }

  const key = `analytics:${await clientIp()}`;
  if (!(await allow(key, 120, 60 * 60))) {
    return Response.json(
      { ok: false, message: "Too many requests. Try again in an hour." },
      { status: 429 },
    );
  }

  const header = request.headers.get("authorization") ?? "";
  const given = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!secretMatches(given)) {
    return Response.json(
      { ok: false, message: "A valid secret is required." },
      { status: 401 },
    );
  }

  const data = await getAnalytics();
  return Response.json(
    { ok: true, ...data },
    {
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
