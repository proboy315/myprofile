import type { Metadata } from "next";
import { getAnalytics, period } from "@/lib/analytics";
import { verifyEmbedToken } from "@/lib/dashboard-token";
import { AnalyticsDashboard } from "@/components/dashboard/analytics-dashboard";

export const metadata: Metadata = { title: "Analytics embed", robots: { index: false, follow: false } };

export default async function EmbedPage({ searchParams }: PageProps<"/dashboard/embed">) {
  const query = await searchParams;
  const token = typeof query.token === "string" ? query.token : null;
  const claim = await verifyEmbedToken(token);
  if (!claim) return <main className="mx-auto grid min-h-svh max-w-xl place-content-center px-6 py-12"><h1 className="heading text-3xl">This link is private</h1><p className="mt-3 text-muted">Ask the dashboard owner for a fresh, signed link. Analytics is never public.</p></main>;
  const data = await getAnalytics(period(typeof query.days === "string" ? query.days : null));
  return <main className="mx-auto max-w-[76rem] px-5 py-8"><AnalyticsDashboard data={data} basePath="/dashboard/embed" token={token!}/></main>;
}
