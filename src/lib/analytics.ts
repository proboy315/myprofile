import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { AnalyticsData, AnalyticsKind, AnalyticsPeriod } from "@/lib/analytics-types";
import { mutate, now, readDb, type Bucket, type PortfolioAnalytics } from "@/lib/store";

export const period = (value: string | null | undefined): AnalyticsPeriod =>
  value === "7" ? 7 : value === "90" ? 90 : 30;

/**
 * One day of a chart series: the date, then the number for that day. Used by
 * the small bar chart, and kept exported so older pages that import it still
 * type-check.
 */
export type DayCount = { day: string; value: number };

/**
 * The summary shape from the first version of the analytics dashboard. Kept
 * exported so any older page importing it still compiles.
 */
export type Analytics = {
  generatedAt: string;
  totals: {
    users: number;
    pages: number;
    published: number;
    drafts: number;
    items: number;
    messages: number;
    unread: number;
    deploys: number;
    images: number;
    views: number;
    viewsToday: number;
  };
  itemsByKind: Record<string, number>;
  signups: DayCount[];
  messagesByDay: DayCount[];
  viewsByDay: DayCount[];
  topPages: { handle: string; name: string; views: number; published: boolean }[];
  latestDeploys: {
    handle: string;
    repo: string;
    stage: string;
    url: string | null;
    finishedAt: string | null;
  }[];
};

/** Sums a list of daily counts. */
export const totalOf = (rows: DayCount[]) =>
  rows.reduce((sum, row) => sum + row.value, 0);

/**
 * Whether the secret-based analytics dashboard is switched on. Kept for older
 * pages that still import it; the current dashboard lives behind sign-in.
 */
export const analyticsEnabled = () => Boolean(process.env.DASHBOARD_SECRET);

/** Timing-safe check of the secret. */
export function secretMatches(given: string | null | undefined) {
  const expected = process.env.DASHBOARD_SECRET;
  if (!expected || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

const emptyBucket = (): PortfolioAnalytics => ({
  daily: {},
  pages: {},
  referrers: {},
  devices: {},
  countries: {},
});

const bump = (counts: Record<string, number>, key: string) => {
  const clean = key.slice(0, 120);
  if (clean) counts[clean] = (counts[clean] ?? 0) + 1;
};

const addVisitor = (bucket: Bucket, visitor: string) => {
  if (visitor && !bucket.visitors.includes(visitor)) {
    // A day can only hold so many; beyond that the count stays approximate.
    if (bucket.visitors.length < 3000) bucket.visitors.push(visitor);
  }
};

/** Best-effort: analytics must never block sign-up, publishing or a message. */
export async function recordEvent(
  kind: AnalyticsKind,
  portfolioId: string | null,
  path = "",
  extra: { visitorHash?: string; referrer?: string; device?: string; country?: string } = {},
) {
  try {
    await mutate((db) => {
      if (kind !== "page_view") {
        db.analytics.events.unshift({
          kind,
          portfolioId,
          path: path.slice(0, 300),
          at: now(),
        });
        db.analytics.events = db.analytics.events.slice(0, 80);
        return;
      }
      const day = new Date().toISOString().slice(0, 10);
      const global = (db.analytics.daily[day] ??= { views: 0, visitors: [] });
      global.views += 1;
      addVisitor(global, extra.visitorHash ?? "");
      if (!portfolioId) return;
      const own = (db.analytics.byPortfolio[portfolioId] ??= emptyBucket());
      const bucket = (own.daily[day] ??= { views: 0, visitors: [] });
      bucket.views += 1;
      addVisitor(bucket, extra.visitorHash ?? "");
      bump(own.pages, path);
      bump(own.referrers, extra.referrer || "Direct");
      bump(own.devices, extra.device || "Unknown");
      if (extra.country) bump(own.countries, extra.country);
    });
  } catch (error) {
    console.error("Analytics event not stored", error);
  }
}

export function visitorHash(ip: string, userAgent: string) {
  const salt =
    process.env.ANALYTICS_SALT ||
    process.env.DASHBOARD_SECRET ||
    process.env.GITHUB_REPO ||
    "portfolio-analytics";
  return createHmac("sha256", salt).update(`${ip}|${userAgent}`).digest("hex");
}

/** Records a visit, skipping bots, previews and the owner's own page. */
export function viewFromRequest(
  portfolioId: string,
  path: string,
  headers: Headers,
) {
  const ua = headers.get("user-agent") || "";
  if (/bot|crawler|spider|headless|lighthouse|preview|facebookexternalhit/i.test(ua)) {
    return Promise.resolve();
  }
  if (headers.get("purpose") === "prefetch" || headers.get("next-router-prefetch") === "1") {
    return Promise.resolve();
  }
  const ip =
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    "unknown";
  const ref = headers.get("referer");
  let referrer = "Direct";
  try {
    if (ref) {
      const host = new URL(ref).host;
      const self = headers.get("x-forwarded-host") || headers.get("host");
      if (host !== self) referrer = host;
    }
  } catch {
    // An invalid referrer counts as a direct visit.
  }
  const device = /tablet|ipad/i.test(ua)
    ? "Tablet"
    : /mobi|android|iphone/i.test(ua)
      ? "Mobile"
      : "Desktop";
  const country = headers.get("x-vercel-ip-country")?.slice(0, 2).toUpperCase() || "";
  return recordEvent("page_view", portfolioId, path, {
    visitorHash: visitorHash(ip, ua),
    referrer,
    device,
    country,
  });
}

const top = (counts: Record<string, number>, limit: number) =>
  Object.entries(counts)
    .map(([name, views]) => ({ name, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, limit);

/** Reads the stored numbers. `portfolioId` limits an owner to their own page. */
export async function getAnalytics(
  days: AnalyticsPeriod = 30,
  portfolioId?: string,
): Promise<AnalyticsData> {
  const db = await readDb();
  const from = new Date();
  from.setUTCHours(0, 0, 0, 0);
  from.setUTCDate(from.getUTCDate() - days + 1);
  const fromKey = from.toISOString().slice(0, 10);

  const own = portfolioId ? db.analytics.byPortfolio[portfolioId] : undefined;
  const daily = portfolioId ? (own?.daily ?? {}) : db.analytics.daily;

  const dates = Array.from({ length: days }, (_, index) => {
    const date = new Date(from);
    date.setUTCDate(date.getUTCDate() + index);
    const key = date.toISOString().slice(0, 10);
    const found = daily[key];
    return { date: key, views: found?.views ?? 0, visitors: found?.visitors.length ?? 0 };
  });

  // Without a portfolio, add up every page's numbers.
  const pages: Record<string, number> = {};
  const referrers: Record<string, number> = {};
  const devices: Record<string, number> = {};
  const countries: Record<string, number> = {};
  if (portfolioId) {
    Object.assign(pages, own?.pages ?? {});
    Object.assign(referrers, own?.referrers ?? {});
    Object.assign(devices, own?.devices ?? {});
    Object.assign(countries, own?.countries ?? {});
  } else {
    for (const bucket of Object.values(db.analytics.byPortfolio)) {
      for (const [key, value] of Object.entries(bucket.pages)) pages[key] = (pages[key] ?? 0) + value;
      for (const [key, value] of Object.entries(bucket.referrers)) referrers[key] = (referrers[key] ?? 0) + value;
      for (const [key, value] of Object.entries(bucket.devices)) devices[key] = (devices[key] ?? 0) + value;
      for (const [key, value] of Object.entries(bucket.countries)) countries[key] = (countries[key] ?? 0) + value;
    }
  }

  const inRange = (value: string) => value.slice(0, 10) >= fromKey;
  const views = dates.reduce((total, row) => total + row.views, 0);
  const visitors = new Set<string>();
  for (const [key, bucket] of Object.entries(daily)) {
    if (!inRange(key)) continue;
    for (const visitor of bucket.visitors) visitors.add(visitor);
  }

  const pageNames = new Map(db.portfolios.map((row) => [row.id, row.name]));
  const pageList = Object.entries(pages)
    .map(([path, count]) => ({
      path,
      name: db.portfolios.find((row) => `/${row.handle}` === path)?.name ?? "Portfolio",
      views: count,
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 8);

  const events = db.analytics.events
    .filter((event) => !portfolioId || event.portfolioId === portfolioId)
    .slice(0, 12)
    .map((event) => ({
      kind: event.kind as AnalyticsKind,
      path: event.path,
      name: (event.portfolioId && pageNames.get(event.portfolioId)) || "Portfolio",
      at: event.at,
    }));

  const messages = db.messages.filter(
    (message) =>
      (!portfolioId || message.portfolioId === portfolioId) &&
      message.createdAt.slice(0, 10) >= fromKey,
  ).length;
  const projects = db.items.filter(
    (item) =>
      item.kind === "project" &&
      (!portfolioId || item.portfolioId === portfolioId) &&
      item.createdAt.slice(0, 10) >= fromKey,
  ).length;
  const deploys = db.deploys.filter(
    (deploy) =>
      deploy.stage === "live" &&
      (!portfolioId || deploy.portfolioId === portfolioId) &&
      deploy.createdAt.slice(0, 10) >= fromKey,
  ).length;

  return {
    days,
    scope: portfolioId ? "portfolio" : "all",
    generatedAt: now(),
    totals: {
      views,
      visitors: visitors.size,
      portfolios: portfolioId
        ? 1
        : db.portfolios.length,
      published: portfolioId
        ? db.portfolios.filter((row) => row.id === portfolioId && row.published).length
        : db.portfolios.filter((row) => row.published).length,
      projects,
      messages,
      deploys,
    },
    daily: dates,
    pages: pageList,
    referrers: top(referrers, 6),
    devices: top(devices, 3),
    countries: top(countries, 6),
    activity: events,
  };
}
