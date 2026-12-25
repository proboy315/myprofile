import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/request";
import { publishedPages } from "@/lib/queries";

export const dynamic = "force-dynamic";

/** The home page, every published page, and the projects on them. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await siteOrigin();
  const pages = await publishedPages();
  return [
    { url: origin },
    ...pages.map(({ portfolio }) => ({
      url: `${origin}/${portfolio.handle}`,
      lastModified: new Date(portfolio.updatedAt),
    })),
    ...pages.flatMap(({ portfolio, items }) =>
      items
        .filter((item) => item.kind === "project" && item.slug)
        .map((item) => ({
          url: `${origin}/${portfolio.handle}/${item.slug}`,
          lastModified: new Date(item.updatedAt),
        })),
    ),
  ];
}
