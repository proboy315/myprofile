import "server-only";
import { and, asc, count, desc, eq, isNull, max } from "drizzle-orm";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/db";
import {
  deploys,
  images,
  itemKind,
  items,
  messages,
  portfolios,
  type Item,
  type ItemKind,
  type Portfolio,
} from "@/db/schema";
import { slugify } from "@/lib/handles";
import { imageSrc } from "@/lib/images";
import { DEFAULT_LOOK, isLook, isTypeface } from "@/lib/looks";
import type { PageData, PageImage, PageItem } from "@/lib/page";
import { FIXED_HEADINGS, SECTIONS } from "@/lib/sections";
import { getCurrentUser } from "@/lib/session";

/* ----------------------------------------------------------------- account */

/** The signed-in person and their page, or null. */
export const getAccount = cache(async () => {
  const user = await getCurrentUser();
  if (!user) return null;
  const [portfolio] = await db
    .select()
    .from(portfolios)
    .where(eq(portfolios.userId, user.id))
    .limit(1);
  return portfolio ? { user, portfolio } : null;
});

/** For dashboard pages and actions. Sends signed-out visitors to sign in. */
export async function requireAccount() {
  const account = await getAccount();
  if (!account) redirect("/login");
  return account;
}

/* ------------------------------------------------------------------- items */

export function listItems(portfolioId: string, kind: ItemKind) {
  return db
    .select()
    .from(items)
    .where(and(eq(items.portfolioId, portfolioId), eq(items.kind, kind)))
    .orderBy(asc(items.position), asc(items.createdAt));
}

export async function getItem(portfolioId: string, kind: ItemKind, id: string) {
  const [item] = await db
    .select()
    .from(items)
    .where(
      and(
        eq(items.id, id),
        eq(items.portfolioId, portfolioId),
        eq(items.kind, kind),
      ),
    )
    .limit(1);
  return item ?? null;
}

export async function countItems(portfolioId: string) {
  const rows = await db
    .select({ kind: items.kind, total: count() })
    .from(items)
    .where(eq(items.portfolioId, portfolioId))
    .groupBy(items.kind);
  const totals = Object.fromEntries(
    itemKind.enumValues.map((kind) => [kind, 0]),
  ) as Record<ItemKind, number>;
  for (const row of rows) totals[row.kind] = row.total;
  return totals;
}

/* ---------------------------------------------------------------- messages */

export function listMessages(portfolioId: string, limit = 200) {
  return db
    .select()
    .from(messages)
    .where(eq(messages.portfolioId, portfolioId))
    .orderBy(desc(messages.createdAt))
    .limit(limit);
}

export async function countUnread(portfolioId: string) {
  const [row] = await db
    .select({ total: count() })
    .from(messages)
    .where(
      and(eq(messages.portfolioId, portfolioId), isNull(messages.readAt)),
    );
  return row.total;
}

/** The most recent deployment of a page, and whether anything changed since. */
export async function lastDeploy(portfolioId: string) {
  const [deploy] = await db
    .select()
    .from(deploys)
    .where(eq(deploys.portfolioId, portfolioId))
    .orderBy(desc(deploys.createdAt))
    .limit(1);
  if (!deploy) return null;

  const [[page], [itemChange]] = await Promise.all([
    db
      .select({ updatedAt: portfolios.updatedAt })
      .from(portfolios)
      .where(eq(portfolios.id, portfolioId))
      .limit(1),
    db
      .select({ latest: max(items.updatedAt) })
      .from(items)
      .where(eq(items.portfolioId, portfolioId)),
  ]);
  const finished = deploy.finishedAt;
  const behind =
    finished !== null &&
    [page?.updatedAt, itemChange.latest].some(
      (value) => value !== null && value !== undefined && value > finished,
    );

  return {
    url: deploy.liveUrl,
    repo: deploy.repo,
    finishedAt: finished,
    failed: deploy.stage === "failed",
    error: deploy.error,
    behind,
  };
}

/* ------------------------------------------------------------ public pages */

type FindImage = (id: string | null) => PageImage | null;

/** Sizes travel with each picture, so pages keep their shape while it loads. */
async function imageFinder(userId: string): Promise<FindImage> {
  const rows = await db
    .select({ id: images.id, width: images.width, height: images.height })
    .from(images)
    .where(eq(images.userId, userId));
  const sizes = new Map(rows.map(({ id, ...size }) => [id, size]));
  return (id) => {
    const size = id && sizes.get(id);
    return size ? { src: imageSrc(id), id, ...size } : null;
  };
}

const toPageItem = (item: Item, find: FindImage): PageItem => ({
  id: item.id,
  slug: item.slug,
  title: item.title,
  subtitle: item.subtitle,
  period: item.period,
  summary: item.summary,
  body: item.body,
  tags: item.tags,
  highlights: item.highlights,
  image: find(item.imageId),
  linkUrl: item.linkUrl,
  sourceUrl: item.sourceUrl,
  featured: item.featured,
});

function toPageData(
  portfolio: Portfolio,
  rows: Item[],
  find: FindImage,
): PageData {
  const heading = (key: string, fallback: string) =>
    portfolio.headings[key] || fallback;
  // Sections the owner switched off stay in the database but leave the page.
  const enabled = new Set(portfolio.sections);
  const shown = rows.filter((row) => enabled.has(row.kind));
  return {
    basePath: `/${portfolio.handle}`,
    name: portfolio.name,
    role: portfolio.role,
    intro: portfolio.intro,
    statement: portfolio.statement,
    about: portfolio.about,
    location: portfolio.location,
    availability: portfolio.available
      ? portfolio.availabilityNote || "Available for work"
      : null,
    contactEmail: portfolio.contactEmail || null,
    contactForm: portfolio.contactForm,
    photo: find(portfolio.photoId),
    links: portfolio.links,
    stats: portfolio.stats,
    headings: {
      about: heading("about", FIXED_HEADINGS.about),
      contact: heading("contact", FIXED_HEADINGS.contact),
      ...(Object.fromEntries(
        SECTIONS.map(({ kind, heading: fallback }) => [
          kind,
          heading(kind, fallback),
        ]),
      ) as Record<ItemKind, string>),
    },
    look: isLook(portfolio.look) ? portfolio.look : DEFAULT_LOOK,
    accent: portfolio.accent,
    typeface: isTypeface(portfolio.typeface) ? portfolio.typeface : "grotesk",
    sections: Object.fromEntries(
      itemKind.enumValues.map((kind) => [
        kind,
        // A section the owner switched off keeps its items but leaves the page.
        enabled.has(kind)
          ? rows
              .filter((row) => row.kind === kind)
              .map((row) => toPageItem(row, find))
          : [],
      ]),
    ) as Record<ItemKind, PageItem[]>,
  };
}

/** A public page by its address. Drafts are only returned to their owner. */
export const getPage = cache(async (handle: string) => {
  const [portfolio] = await db
    .select()
    .from(portfolios)
    .where(eq(portfolios.handle, handle.toLowerCase()))
    .limit(1);
  if (!portfolio) return null;

  const isOwner = (await getCurrentUser())?.id === portfolio.userId;
  if (!portfolio.published && !isOwner) return null;

  const [rows, find] = await Promise.all([
    db
      .select()
      .from(items)
      .where(
        and(eq(items.portfolioId, portfolio.id), eq(items.published, true)),
      )
      .orderBy(asc(items.position), asc(items.createdAt)),
    imageFinder(portfolio.userId),
  ]);
  return {
    data: toPageData(portfolio, rows, find),
    portfolioId: portfolio.id,
    published: portfolio.published,
    isOwner,
  };
});

/* --------------------------------------------------------------- addresses */

export async function isHandleTaken(handle: string) {
  const [row] = await db
    .select({ id: portfolios.id })
    .from(portfolios)
    .where(eq(portfolios.handle, handle))
    .limit(1);
  return Boolean(row);
}

/** A free project address on one page: `shop`, then `shop-2`, `shop-3`. */
export async function freeSlug(portfolioId: string, title: string) {
  const base = slugify(title, 60) || "project";
  const rows = await db
    .select({ slug: items.slug })
    .from(items)
    .where(eq(items.portfolioId, portfolioId));
  const taken = new Set(rows.map((row) => row.slug));
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}
