import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { slugify } from "@/lib/handles";
import { imageMeta, readDb, type Db, type Item, type Portfolio } from "@/lib/store";
import type { ItemKind } from "@/lib/kinds";
import { DEFAULT_LOOK, isLook, isTypeface } from "@/lib/looks";
import type { PageData, PageImage, PageItem } from "@/lib/page";
import { FIXED_HEADINGS, SECTIONS } from "@/lib/sections";
import { getCurrentUser } from "@/lib/session";

/* ----------------------------------------------------------------- account */

export const getAccount = cache(async () => {
  const user = await getCurrentUser();
  if (!user) return null;
  const db = await readDb();
  const portfolio = db.portfolios.find((row) => row.userId === user.id);
  return portfolio ? { user, portfolio } : null;
});

/** For dashboard pages and actions. Sends signed-out visitors to sign in. */
export async function requireAccount() {
  const account = await getAccount();
  if (!account) redirect("/login");
  return account;
}

/* ------------------------------------------------------------------- items */

export const listItems = async (portfolioId: string, kind: ItemKind) => {
  const db = await readDb();
  return db.items
    .filter((item) => item.portfolioId === portfolioId && item.kind === kind)
    .sort((a, b) => a.position - b.position || a.createdAt.localeCompare(b.createdAt));
};

export async function getItem(portfolioId: string, kind: ItemKind, id: string) {
  const db = await readDb();
  return (
    db.items.find(
      (item) =>
        item.id === id && item.portfolioId === portfolioId && item.kind === kind,
    ) ?? null
  );
}

export async function countItems(portfolioId: string) {
  const db = await readDb();
  const totals = Object.fromEntries(
    SECTIONS.map((section) => [section.kind, 0]),
  ) as Record<ItemKind, number>;
  for (const item of db.items) {
    if (item.portfolioId === portfolioId) totals[item.kind] += 1;
  }
  return totals;
}

/* ---------------------------------------------------------------- messages */

export async function listMessages(portfolioId: string, limit = 200) {
  const db = await readDb();
  return db.messages
    .filter((message) => message.portfolioId === portfolioId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

export async function countUnread(portfolioId: string) {
  const db = await readDb();
  return db.messages.filter(
    (message) => message.portfolioId === portfolioId && !message.readAt,
  ).length;
}

/* ------------------------------------------------------------ public pages */

const toPageItem = (item: Item, db: Db): PageItem => {
  const meta = imageMeta(db, item.imageId);
  const image: PageImage | null = meta
    ? {
        src: `/api/images/${item.imageId}`,
        id: item.imageId,
        width: meta.width,
        height: meta.height,
      }
    : null;
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    subtitle: item.subtitle,
    period: item.period,
    summary: item.summary,
    body: item.body,
    tags: item.tags,
    highlights: item.highlights,
    image,
    linkUrl: item.linkUrl,
    sourceUrl: item.sourceUrl,
    featured: item.featured,
  };
};

function toPageData(portfolio: Portfolio, db: Db): PageData {
  const heading = (key: string, fallback: string) =>
    portfolio.headings[key] || fallback;
  const photo = imageMeta(db, portfolio.photoId);
  const enabled = new Set(portfolio.sections);
  const sections = Object.fromEntries(
    SECTIONS.map((section) => [
      section.kind,
      enabled.has(section.kind)
        ? db.items
            .filter(
              (item) =>
                item.portfolioId === portfolio.id &&
                item.kind === section.kind &&
                item.published,
            )
            .sort(
              (a, b) =>
                a.position - b.position || a.createdAt.localeCompare(b.createdAt),
            )
            .map((item) => toPageItem(item, db))
        : [],
    ]),
  ) as Record<ItemKind, PageItem[]>;

  return {
    id: portfolio.id,
    createdAt: portfolio.createdAt,
    updatedAt: portfolio.updatedAt,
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
    photo: photo
      ? {
          src: `/api/images/${portfolio.photoId}`,
          id: portfolio.photoId,
          width: photo.width,
          height: photo.height,
        }
      : null,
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
    sections,
  };
}

/** A public page by its address. Drafts are only returned to their owner. */
export const getPage = cache(async (handle: string) => {
  const db = await readDb();
  const portfolio = db.portfolios.find(
    (row) => row.handle === handle.toLowerCase(),
  );
  if (!portfolio) return null;
  const isOwner = (await getCurrentUser())?.id === portfolio.userId;
  if (!portfolio.published && !isOwner) return null;
  return {
    data: toPageData(portfolio, db),
    portfolioId: portfolio.id,
    published: portfolio.published,
    isOwner,
  };
});

/* --------------------------------------------------------------- addresses */

export async function isHandleTaken(handle: string) {
  const db = await readDb();
  return db.portfolios.some((row) => row.handle === handle);
}

/** A free project address on one page: `shop`, then `shop-2`, `shop-3`. */
export async function freeSlug(portfolioId: string, title: string) {
  const db = await readDb();
  const base = slugify(title, 60) || "project";
  const taken = new Set(
    db.items
      .filter((item) => item.portfolioId === portfolioId)
      .map((item) => item.slug),
  );
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  return slug;
}

/* ----------------------------------------------------------------- deploys */

/** The most recent deployment of a page, and whether anything changed since. */
export async function lastDeploy(portfolioId: string) {
  const db = await readDb();
  const runs = db.deploys
    .filter((deploy) => deploy.portfolioId === portfolioId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const deploy = runs[0];
  if (!deploy) return null;

  const portfolio = db.portfolios.find((row) => row.id === portfolioId);
  const itemLatest = db.items
    .filter((item) => item.portfolioId === portfolioId)
    .map((item) => item.updatedAt)
    .sort()
    .pop();
  const finished = deploy.finishedAt;
  const behind =
    finished !== null &&
    [portfolio?.updatedAt, itemLatest].some(
      (value) => value !== undefined && value !== null && value > finished,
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

/** Every published page with the items on it, newest edits first. */
export async function publishedPages() {
  const db = await readDb();
  return db.portfolios
    .filter((portfolio) => portfolio.published)
    .sort((a, b) => a.updatedAt.localeCompare(b.updatedAt))
    .map((portfolio) => ({
      portfolio,
      items: db.items
        .filter((item) => item.portfolioId === portfolio.id && item.published)
        .sort(
          (a, b) =>
            a.position - b.position || a.createdAt.localeCompare(b.createdAt),
        ),
    }));
}
