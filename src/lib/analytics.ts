import "server-only";
import { createHmac } from "node:crypto";
import { and, asc, count, countDistinct, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { analyticsEvents, deploys, items, messages, portfolios } from "@/db/schema";
import type { AnalyticsData, AnalyticsKind, AnalyticsPeriod } from "@/lib/analytics-types";

export const period = (value: string | null | undefined): AnalyticsPeriod => value === "7" ? 7 : value === "90" ? 90 : 30;

/** Best-effort: analytics must never block sign-up, publishing or a message. */
export async function recordEvent(kind: AnalyticsKind, portfolioId: string | null, path = "", extra: { visitorHash?: string; referrer?: string; device?: string; country?: string } = {}) {
  try {
    await db.insert(analyticsEvents).values({ kind, portfolioId, path: path.slice(0, 300), ...extra });
  } catch (error) {
    console.error("Analytics event not stored", error);
  }
}

export function visitorHash(ip: string, userAgent: string) {
  const salt = process.env.ANALYTICS_SALT || process.env.DASHBOARD_SECRET || process.env.DATABASE_URL || process.env.POSTGRES_URL || "portfolio-analytics";
  return createHmac("sha256", salt).update(`${ip}|${userAgent}`).digest("hex");
}

export function viewFromRequest(portfolioId: string, path: string, headers: Headers) {
  const ua = headers.get("user-agent") || "";
  if (/bot|crawler|spider|headless|lighthouse|preview|facebookexternalhit/i.test(ua)) return Promise.resolve();
  if (headers.get("purpose") === "prefetch" || headers.get("next-router-prefetch") === "1") return Promise.resolve();
  const ip = headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "unknown";
  const ref = headers.get("referer");
  let referrer = "Direct";
  try { if (ref) { const host = new URL(ref).host; const self = headers.get("x-forwarded-host") || headers.get("host"); if (host !== self) referrer = host; } } catch { /* invalid referrer */ }
  const device = /tablet|ipad/i.test(ua) ? "Tablet" : /mobi|android|iphone/i.test(ua) ? "Mobile" : "Desktop";
  const country = headers.get("x-vercel-ip-country")?.slice(0, 2).toUpperCase() || "";
  return recordEvent("page_view", portfolioId, path, { visitorHash: visitorHash(ip, ua), referrer, device, country });
}

/** Reads real data. `portfolioId` limits an owner's view to their own page. */
export async function getAnalytics(days: AnalyticsPeriod = 30, portfolioId?: string): Promise<AnalyticsData> {
  const from = new Date();
  from.setUTCHours(0, 0, 0, 0);
  from.setUTCDate(from.getUTCDate() - days + 1);
  const where = and(gte(analyticsEvents.createdAt, from), portfolioId ? eq(analyticsEvents.portfolioId, portfolioId) : undefined);
  const viewWhere = and(where, eq(analyticsEvents.kind, "page_view"));
  const portfolioWhere = portfolioId ? eq(portfolios.id, portfolioId) : undefined;
  const day = sql<string>`to_char(${analyticsEvents.createdAt} at time zone 'UTC', 'YYYY-MM-DD')`;

  const [totals, published, projectCount, messageCount, deployCount, daily, pages, referrers, devices, countries, activity] = await Promise.all([
    db.select({ count: count() }).from(portfolios).where(portfolioWhere),
    db.select({ count: count() }).from(portfolios).where(and(portfolioWhere, eq(portfolios.published, true))),
    db.select({ count: count() }).from(items).where(and(eq(items.kind, "project"), portfolioId ? eq(items.portfolioId, portfolioId) : undefined)),
    db.select({ count: count() }).from(messages).where(and(gte(messages.createdAt, from), portfolioId ? eq(messages.portfolioId, portfolioId) : undefined)),
    db.select({ count: count() }).from(deploys).where(and(eq(deploys.stage, "live"), gte(deploys.createdAt, from), portfolioId ? eq(deploys.portfolioId, portfolioId) : undefined)),
    db.select({ date: day, views: count(), visitors: countDistinct(analyticsEvents.visitorHash) }).from(analyticsEvents).where(viewWhere).groupBy(day).orderBy(asc(day)),
    db.select({ path: analyticsEvents.path, name: portfolios.name, views: count() }).from(analyticsEvents).leftJoin(portfolios, eq(portfolios.id, analyticsEvents.portfolioId)).where(viewWhere).groupBy(analyticsEvents.path, portfolios.name).orderBy(desc(count())).limit(8),
    db.select({ name: analyticsEvents.referrer, views: count() }).from(analyticsEvents).where(viewWhere).groupBy(analyticsEvents.referrer).orderBy(desc(count())).limit(6),
    db.select({ name: analyticsEvents.device, views: count() }).from(analyticsEvents).where(viewWhere).groupBy(analyticsEvents.device).orderBy(desc(count())).limit(3),
    db.select({ name: analyticsEvents.country, views: count() }).from(analyticsEvents).where(and(viewWhere, sql`${analyticsEvents.country} <> ''`)).groupBy(analyticsEvents.country).orderBy(desc(count())).limit(6),
    db.select({ kind: analyticsEvents.kind, path: analyticsEvents.path, name: portfolios.name, at: analyticsEvents.createdAt }).from(analyticsEvents).leftJoin(portfolios, eq(portfolios.id, analyticsEvents.portfolioId)).where(where).orderBy(desc(analyticsEvents.createdAt)).limit(12),
  ]);

  const dates = Array.from({ length: days }, (_, index) => {
    const date = new Date(from); date.setUTCDate(date.getUTCDate() + index);
    const key = date.toISOString().slice(0, 10);
    const found = daily.find((row) => row.date === key);
    return { date: key, views: found?.views ?? 0, visitors: found?.visitors ?? 0 };
  });
  const [unique] = await db.select({ count: countDistinct(analyticsEvents.visitorHash) }).from(analyticsEvents).where(viewWhere);

  return {
    days, scope: portfolioId ? "portfolio" : "all", generatedAt: new Date().toISOString(),
    totals: { views: dates.reduce((sum, row) => sum + row.views, 0), visitors: unique.count, portfolios: totals[0].count, published: published[0].count, projects: projectCount[0].count, messages: messageCount[0].count, deploys: deployCount[0].count },
    daily: dates,
    pages: pages.map((row) => ({ path: row.path, name: row.name || "Portfolio", views: row.views })),
    referrers: referrers.map((row) => ({ name: row.name || "Direct", views: row.views })),
    devices: devices.map((row) => ({ name: row.name || "Unknown", views: row.views })),
    countries: countries.map((row) => ({ name: row.name, views: row.views })),
    activity: activity.map((row) => ({ kind: row.kind as AnalyticsKind, path: row.path, name: row.name || "Portfolio", at: row.at.toISOString() })),
  };
}
