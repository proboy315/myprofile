import type { Metadata } from "next";
import { getAnalytics, period } from "@/lib/analytics";
import { AnalyticsDashboard } from "@/components/dashboard/analytics-dashboard";
import { requireAccount } from "@/lib/queries";
import { IntegrationHelp } from "@/components/dashboard/integration-help";

export const metadata: Metadata = { title: "Analytics", robots: { index: false } };

export default async function AnalyticsPage({ searchParams }: PageProps<"/dashboard/analytics">) {
  const { portfolio } = await requireAccount();
  const query = await searchParams;
  const data = await getAnalytics(period(typeof query.days === "string" ? query.days : null), portfolio.id);
  return <div className="max-w-[76rem]"><AnalyticsDashboard data={data}/><IntegrationHelp/></div>;
}
