import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/request";

/**
 * Public profiles are for being found: every search crawler AND every AI
 * crawler/retriever is explicitly allowed on public pages, and only the
 * private machinery (/api except public images, /dashboard) is closed.
 *
 * Why per-bot rules instead of one "*" rule (researched 2026-12-28):
 * several AI bots only fetch public pages when robots allows their exact
 * user-agent, and a single "*" block with a stray Disallow can silently
 * exclude them. GPTBot = OpenAI training, OAI-SearchBot = ChatGPT search,
 * ClaudeBot/Claude-User = Anthropic, PerplexityBot = Perplexity search,
 * Google-Extended = Gemini grounding/training (does NOT affect Google
 * Search ranking). Allowing them is an opt-in: to opt a profile out of
 * AI training, disallow that one agent here or set the page noindex.
 *
 * AI-NOTE: never put `Disallow: /` or a blanket AI-bot block here without
 * the owner's say-so — that undoes the whole SEO/AEO/GEO setup.
 */
const PRIVATE = ["/api/", "/dashboard"];

const allowPublic = {
  allow: ["/", "/api/images/", "/api/media/", "/llms.txt", "/llms-full.txt", "/ai.txt", "/sitemap.xml"],
  disallow: PRIVATE,
};

export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = await siteOrigin();
  return {
    rules: [
      { userAgent: "*", ...allowPublic },
      { userAgent: "Googlebot", ...allowPublic },
      { userAgent: "Google-Extended", ...allowPublic },
      { userAgent: "Bingbot", ...allowPublic },
      { userAgent: "GPTBot", ...allowPublic },
      { userAgent: "OAI-SearchBot", ...allowPublic },
      { userAgent: "ChatGPT-User", ...allowPublic },
      { userAgent: "ClaudeBot", ...allowPublic },
      { userAgent: "Claude-User", ...allowPublic },
      { userAgent: "PerplexityBot", ...allowPublic },
      { userAgent: "Applebot", ...allowPublic },
      { userAgent: "Applebot-Extended", ...allowPublic },
      { userAgent: "CCBot", ...allowPublic },
    ],
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
