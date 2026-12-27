import type { Metadata } from "next";
import { redirect } from "next/navigation";

/** Replaces the obsolete analytics page. Authentication stays on the destination. */
export const metadata: Metadata = { title: "Analytics", robots: { index: false, follow: false } };

export default async function LegacyAnalyticsPage({ searchParams }: PageProps<"/analytics">) {
  const query = await searchParams;
  const params = new URLSearchParams();
  if (typeof query.days === "string") params.set("days", query.days);
  if (typeof query.token === "string") {
    params.set("token", query.token);
    redirect(`/dashboard?${params}`);
  }
  redirect(`/dashboard/analytics${params.size ? `?${params}` : ""}`);
}
