import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/request";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = await siteOrigin();
  return {
    rules: {
      userAgent: "*",
      // Everything public is open, including the AI indexes and the pictures.
      allow: ["/", "/api/images/", "/llms.txt", "/llms-full.txt", "/ai.txt"],
      disallow: ["/api/", "/dashboard"],
    },
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
