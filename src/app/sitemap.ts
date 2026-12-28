import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/request";
import { publishedPages } from "@/lib/queries";

export const dynamic = "force-dynamic";

/**
 * Home, the public directory, the marketing/auth entry pages, every
 * published profile and every project on it. lastModified is the REAL
 * updatedAt from the GitHub store — never "now", or Google learns to
 * ignore the dates. (/example is deliberately noindex and stays out.)
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await siteOrigin();
  const pages = await publishedPages();
  const latest = pages
    .map(({ portfolio }) => new Date(portfolio.updatedAt).getTime())
    .sort((a, b) => b - a)[0];

  return [
    {
      url: origin,
      ...(latest ? { lastModified: new Date(latest) } : {}),
      priority: 1,
      changeFrequency: "weekly",
    },
    { url: `${origin}/explore`, priority: 0.8, changeFrequency: "daily" },
    { url: `${origin}/signup`, priority: 0.7, changeFrequency: "monthly" },
    ...pages.map(({ portfolio }) => ({
      url: `${origin}/${portfolio.handle}`,
      lastModified: new Date(portfolio.updatedAt),
      priority: 0.8,
      changeFrequency: "weekly" as const,
    })),
    ...pages.flatMap(({ portfolio, items }) =>
      items
        .filter((item) => item.kind === "project" && item.slug)
        .map((item) => ({
          url: `${origin}/${portfolio.handle}/${item.slug}`,
          lastModified: new Date(item.updatedAt),
          priority: 0.6,
          changeFrequency: "monthly" as const,
        })),
    ),
  ];
}
