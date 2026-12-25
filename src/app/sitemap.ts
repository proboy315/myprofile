import { and, eq } from "drizzle-orm";
import type { MetadataRoute } from "next";
import { db } from "@/db";
import { items, portfolios } from "@/db/schema";
import { siteOrigin } from "@/lib/request";

export const dynamic = "force-dynamic";

/** The home page, every published page, and the projects on them. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await siteOrigin();
  const [pages, projects] = await Promise.all([
    db
      .select({ handle: portfolios.handle, updatedAt: portfolios.updatedAt })
      .from(portfolios)
      .where(eq(portfolios.published, true))
      .limit(10_000),
    db
      .select({
        handle: portfolios.handle,
        slug: items.slug,
        updatedAt: items.updatedAt,
      })
      .from(items)
      .innerJoin(portfolios, eq(portfolios.id, items.portfolioId))
      .where(
        and(
          eq(portfolios.published, true),
          eq(items.published, true),
          eq(items.kind, "project"),
        ),
      )
      .limit(30_000),
  ]);
  return [
    { url: origin },
    { url: `${origin}/example` },
    ...pages.map((page) => ({
      url: `${origin}/${page.handle}`,
      lastModified: page.updatedAt,
    })),
    ...projects.map((project) => ({
      url: `${origin}/${project.handle}/${project.slug}`,
      lastModified: project.updatedAt,
    })),
  ];
}
