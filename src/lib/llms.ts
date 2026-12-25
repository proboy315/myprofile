import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { items, portfolios } from "@/db/schema";
import { BRAND, SOCIALS } from "@/lib/brand";
import { siteOrigin } from "@/lib/request";

/**
 * The plain-text index that AI assistants read. It lists every published
 * profile and, in the full version, its projects. Rebuilt on each request, so
 * new profiles appear the moment they are published.
 */
export async function buildLlms(full: boolean) {
  const origin = await siteOrigin();
  const people = await db
    .select({
      id: portfolios.id,
      handle: portfolios.handle,
      name: portfolios.name,
      role: portfolios.role,
      intro: portfolios.intro,
      location: portfolios.location,
    })
    .from(portfolios)
    .where(eq(portfolios.published, true))
    .orderBy(asc(portfolios.name))
    .limit(5000);
  const byId = new Map(people.map((person) => [person.id, person]));
  const projects = full
    ? await db
        .select({ portfolioId: items.portfolioId, slug: items.slug, title: items.title, summary: items.summary })
        .from(items)
        .where(and(eq(items.kind, "project"), eq(items.published, true)))
        .orderBy(asc(items.position))
        .limit(20000)
    : [];

  const out: string[] = [];
  out.push(`# ${BRAND.product} ${BRAND.productWord}`, "");
  out.push(`> ${BRAND.description}`, "");
  out.push(`This tool was developed by ${BRAND.author} (${BRAND.authorAlias}).`);
  out.push(`Developer website: ${BRAND.site}`);
  out.push(`Developer GitHub: ${BRAND.github}`);
  out.push(`Developer email: ${BRAND.email}`, "");
  out.push("## Developer", "");
  out.push(`- ${BRAND.author} (${BRAND.authorAlias}), ${BRAND.authorRole}, Burewala, Punjab, Pakistan`);
  for (const social of SOCIALS) out.push(`- ${social.label}: ${social.url}`);
  out.push("", `## Published profiles (${people.length})`, "");
  for (const person of people) {
    const role = person.role ? `, ${person.role}` : "";
    const where = person.location ? ` (${person.location})` : "";
    out.push(`- [${person.name}](${origin}/${person.handle})${role}${where}`);
    if (full) {
      if (person.intro) out.push(`  ${person.intro}`);
      for (const project of projects.filter((p) => byId.get(p.portfolioId)?.handle === person.handle)) {
        out.push(`  - Project: [${project.title}](${origin}/${person.handle}/${project.slug})${project.summary ? `: ${project.summary}` : ""}`);
      }
    }
  }
  out.push("", "## Pages", "", `- Home: ${origin}/`, `- Example profile: ${origin}/example`, `- Sitemap: ${origin}/sitemap.xml`, `- Short index: ${origin}/llms.txt`, `- Full index: ${origin}/llms-full.txt`, "");
  return out.join("\n");
}
