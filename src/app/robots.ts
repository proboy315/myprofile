import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/request";

const AI_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-Web",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
  "Bytespider",
];

export default async function robots(): Promise<MetadataRoute.Robots> {
  // The analytics page and its API stay out of every crawler's reach.
  const privateAreas = ["/api/", "/dashboard", "/analytics", "/login", "/signup"];
  return {
    rules: [
      { userAgent: "*", allow: ["/", "/api/images/", "/llms.txt", "/llms-full.txt"], disallow: privateAreas },
      { userAgent: AI_BOTS, allow: ["/", "/llms.txt", "/llms-full.txt"], disallow: privateAreas },
    ],
    sitemap: `${await siteOrigin()}/sitemap.xml`,
  };
}
