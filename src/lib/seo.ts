/**
 * Shared SEO/AEO/GEO helpers. One place, so the home page, profile pages,
 * project pages, the static GitHub-Pages export and the llms.txt indexes can
 * never disagree about a title, a description or a canonical URL.
 *
 * Ranked honestly (researched 2026-12-28, see docs/AI_NOTES.md):
 *  - Google says AI Overviews/AI Mode need no special markup and llms.txt
 *    neither helps nor hurts. Real ranking still comes from crawlable,
 *    server-rendered, useful content + canonicals + sitemap + internal links.
 *  - ProfilePage/Person, FAQPage, BreadcrumbList, CreativeWork and
 *    SoftwareApplication schema are kept as entity/identity hygiene — they
 *    describe visible content, nothing more. Never add schema for content
 *    that is not visible on the page.
 *  - Direct-answer first sentences, visible FAQ Q&A and a public directory
 *    of profiles (internal linking) are the SXO/AEO levers that do exist.
 */

/** Collapse whitespace and cut to a SERP-friendly length at a word boundary. */
export function metaDescription(text: string | null | undefined, max = 158): string {
  const clean = (text ?? "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

/** "Name, Role" titles without doubling up when one is empty. */
export function personTitle(name: string, role?: string | null): string {
  return role?.trim() ? `${name}, ${role.trim()}` : name;
}

/** De-duplicated, non-empty keyword list, capped so the tag stays sane. */
export function cleanKeywords(values: (string | null | undefined)[], cap = 24): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    const clean = (value ?? "").replace(/\s+/g, " ").trim();
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= cap) break;
  }
  return out;
}

/**
 * Free-text locations ("Burewala, Punjab, Pakistan") split into a locality
 * and a country for PostalAddress. Schema that claims the whole string is
 * the city is wrong data; wrong data does not rank anything.
 */
export function parseLocation(location: string): { locality?: string; country?: string } {
  const parts = location.split(",").map((part) => part.trim()).filter(Boolean);
  if (!parts.length) return {};
  if (parts.length === 1) return { locality: parts[0] };
  return { locality: parts[0], country: parts[parts.length - 1] };
}

/** ISO date (YYYY-MM-DD) for ProfilePage dateCreated/dateModified. */
export function isoDay(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

/** The standard robots directive for a public, indexable page. */
export const INDEX_ROBOTS = {
  index: true,
  follow: true,
  googleBot: {
    index: true,
    follow: true,
    "max-image-preview": "large" as const,
    "max-snippet": -1,
    "max-video-preview": -1,
  },
};

/** Drafts and private areas: never indexed, never followed into. */
export const NOINDEX_ROBOTS = { index: false, follow: false };
