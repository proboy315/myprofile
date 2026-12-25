import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { analyticsEnabled, secretMatches } from "@/lib/analytics";
import { allow } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";

export const dynamic = "force-dynamic";

const COOKIE = "analytics_key";

/**
 * Checks the secret from the unlock form and, if it's right, remembers it in a
 * cookie so the dashboard can be opened again without it in the address.
 */
export async function POST(request: Request) {
  if (!analyticsEnabled()) redirect("/analytics");

  const form = await request.formData().catch(() => null);
  const key = String(form?.get("key") ?? "");

  if (!(await allow(`analytics-unlock:${await clientIp()}`, 20, 60 * 60))) {
    redirect("/analytics?denied=1");
  }
  if (!secretMatches(key)) {
    redirect("/analytics?denied=1");
  }

  const jar = await cookies();
  jar.set(COOKIE, key, {
    httpOnly: true,
    path: "/analytics",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect("/analytics");
}
