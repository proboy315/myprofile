import { GET as currentAnalytics } from "@/app/api/dashboard/analytics/route";

export const dynamic = "force-dynamic";

/** Compatibility URL; uses the same bearer-secret checks as the current API. */
export async function GET(request: Request) {
  const response = await currentAnalytics(request);
  response.headers.set("Deprecation", "true");
  response.headers.set("Link", '</api/dashboard/analytics>; rel="successor-version"');
  return response;
}
