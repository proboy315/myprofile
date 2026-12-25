export const ANALYTICS_KINDS = ["page_view", "portfolio_created", "published", "project_created", "message_received", "deploy_succeeded"] as const;
export type AnalyticsKind = (typeof ANALYTICS_KINDS)[number];
export type AnalyticsPeriod = 7 | 30 | 90;

export type AnalyticsData = {
  days: AnalyticsPeriod;
  scope: "all" | "portfolio";
  generatedAt: string;
  totals: { views: number; visitors: number; portfolios: number; published: number; projects: number; messages: number; deploys: number };
  daily: { date: string; views: number; visitors: number }[];
  pages: { path: string; name: string; views: number }[];
  referrers: { name: string; views: number }[];
  devices: { name: string; views: number }[];
  countries: { name: string; views: number }[];
  activity: { kind: AnalyticsKind; path: string; name: string; at: string }[];
};

export const eventLabels: Record<AnalyticsKind, string> = {
  page_view: "Page viewed",
  portfolio_created: "Portfolio created",
  published: "Portfolio published",
  project_created: "Project added",
  message_received: "Message received",
  deploy_succeeded: "Pushed to GitHub",
};
