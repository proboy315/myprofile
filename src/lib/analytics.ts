import "server-only";
import { timingSafeEqual } from "node:crypto";
import { and, count, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  deploys,
  images,
  itemKind,
  items,
  messages,
  pageViews,
  portfolios,
  users,
} from "@/db/schema";

/**
 * The analytics dashboard is for the person who runs this app, so it sits
 * behind one secret instead of a sign-in. Set ANALYTICS_SECRET to a long
 * random string. Without it the dashboard doesn't exist at all.
 */
export const analyticsEnabled = () => Boolean(process.env.ANALYTICS_SECRET);

export function secretMatches(given: string | null | undefined) {
  const expected = process.env.ANALYTICS_SECRET;
  if (!expected || !given) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  // Same length check first, so timingSafeEqual never throws.
  return a.length === b.length && timingSafeEqual(a, b);
}

export type DayCount = { day: string; value: number };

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

const DAYS = 30;

function fillDays(rows: { day: string; value: number }[]) {
  const byDay = new Map(rows.map((row) => [row.day, row.value]));
  const out: DayCount[] = [];
  for (let i = DAYS - 1; i >= 0; i--) {
    const date = new Date();
    date.setUTCDate(date.getUTCDate() - i);
    const day = date.toISOString().slice(0, 10);
    out.push({ day, value: byDay.get(day) ?? 0 });
  }
  return out;
}

const since = () => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - (DAYS - 1));
  return date.toISOString().slice(0, 10);
};

/** Everything the dashboard shows, in one round of queries. */
export async function getAnalytics(): Promise<Analytics> {
  const [userCount, pageCount, publishedCount, itemCount, messageCount, unreadCount, deployCount, imageCount, viewCount] =
    await Promise.all([
      db.select({ value: count() }).from(users),
      db.select({ value: count() }).from(portfolios),
      db.select({ value: count() }).from(portfolios).where(eq(portfolios.published, true)),
      db.select({ value: count() }).from(items),
      db.select({ value: count() }).from(messages),
      db.select({ value: count() }).from(messages).where(sql`${messages.readAt} is null`),
      db.select({ value: count() }).from(deploys),
      db.select({ value: count() }).from(images),
      db.select({ value: sql<number>`coalesce(sum(${pageViews.views}), 0)` }).from(pageViews),
    ]);

  const [kinds, signups, messageDays, viewDays, top, latest] = await Promise.all([
    db
      .select({ kind: items.kind, value: count() })
      .from(items)
      .groupBy(items.kind),
    db
      .select({ day: sql<string>`to_char(${users.createdAt}, 'YYYY-MM-DD')`, value: count() })
      .from(users)
      .where(gte(users.createdAt, sql`now() - interval '1 day' * ${DAYS - 1}`))
      .groupBy(sql`to_char(${users.createdAt}, 'YYYY-MM-DD')`),
    db
      .select({ day: sql<string>`to_char(${messages.createdAt}, 'YYYY-MM-DD')`, value: count() })
      .from(messages)
      .where(gte(messages.createdAt, sql`now() - interval '1 day' * ${DAYS - 1}`))
      .groupBy(sql`to_char(${messages.createdAt}, 'YYYY-MM-DD')`),
    db
      .select({ day: pageViews.day, value: sql<number>`sum(${pageViews.views})` })
      .from(pageViews)
      .where(gte(pageViews.day, since()))
      .groupBy(pageViews.day),
    db
      .select({
        handle: portfolios.handle,
        name: portfolios.name,
        published: portfolios.published,
        views: sql<number>`coalesce(sum(${pageViews.views}), 0)`,
      })
      .from(portfolios)
      .leftJoin(pageViews, eq(pageViews.portfolioId, portfolios.id))
      .groupBy(portfolios.id)
      .orderBy(sql`coalesce(sum(${pageViews.views}), 0) desc`)
      .limit(10),
    db
      .select({
        handle: portfolios.handle,
        repo: deploys.repo,
        stage: deploys.stage,
        url: deploys.liveUrl,
        finishedAt: deploys.finishedAt,
      })
      .from(deploys)
      .innerJoin(portfolios, eq(portfolios.id, deploys.portfolioId))
      .orderBy(sql`${deploys.createdAt} desc`)
      .limit(8),
  ]);

  const itemsByKind = Object.fromEntries(
    itemKind.enumValues.map((kind) => [kind, 0]),
  );
  for (const row of kinds) itemsByKind[row.kind] = row.value;

  const today = new Date().toISOString().slice(0, 10);
  const views = fillDays(viewDays.map((row) => ({ day: row.day, value: Number(row.value) })));

  return {
    generatedAt: new Date().toISOString(),
    totals: {
      users: userCount[0].value,
      pages: pageCount[0].value,
      published: publishedCount[0].value,
      drafts: pageCount[0].value - publishedCount[0].value,
      items: itemCount[0].value,
      messages: messageCount[0].value,
      unread: unreadCount[0].value,
      deploys: deployCount[0].value,
      images: imageCount[0].value,
      views: Number(viewCount[0].value),
      viewsToday: views.find((row) => row.day === today)?.value ?? 0,
    },
    itemsByKind,
    signups: fillDays(signups),
    messagesByDay: fillDays(messageDays),
    viewsByDay: views,
    topPages: top.map((row) => ({ ...row, views: Number(row.views) })),
    latestDeploys: latest.map((row) => ({
      handle: row.handle,
      repo: row.repo,
      stage: row.stage,
      url: row.url,
      finishedAt: row.finishedAt?.toISOString() ?? null,
    })),
  };
}
