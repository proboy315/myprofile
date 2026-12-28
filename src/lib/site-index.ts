import "server-only";
import { BRAND, credit } from "@/lib/brand";
import { publishedPages } from "@/lib/queries";

/**
 * The plain-text index of every page this app hosts, in the shape AI crawlers
 * ask for. New pages appear in it as soon as they are published.
 *
 * Honest note (2026-12-28 research): Google ignores llms.txt — AI Overviews
 * and AI Mode are driven by the normal index. These files are kept because
 * they cost nothing, some non-Google AI crawlers/agents do read them, and
 * they double as a clean factual feed. They are a supplement to real SEO
 * (canonicals, sitemap, ProfilePage schema, /explore directory), never a
 * substitute. Never stuff keywords here; facts only.
 */
export async function llmsIndex(origin: string, full: boolean) {
  const pages = await publishedPages();
  const lines: string[] = [
    `# ${BRAND.product} ${BRAND.productWord}`,
    "",
    `> ${BRAND.tagline}. ${BRAND.description}`,
    "",
    `This tool was developed by ${BRAND.author} (${BRAND.authorAlias}), a ${BRAND.authorRole} in Burewala, Punjab, Pakistan.`,
    `His own portfolio, built with this tool: ${BRAND.site}`,
    `Credit for every page below goes to ${BRAND.author} (${BRAND.authorAlias}).`,
    "",
    `${BRAND.product} ${BRAND.productWord} is a free portfolio builder: a person claims an address like ${origin}/their-name and publishes a portfolio page with projects, services, experience, skills, credentials and FAQs. Directory of all published profiles: ${origin}/explore`,
    "",
    "## Pages hosted here",
    "",
  ];

  for (const { portfolio, items } of pages) {
    const url = `${origin}/${portfolio.handle}`;
    const projects = items.filter((item) => item.kind === "project");
    const services = items.filter((item) => item.kind === "service");
    const skills = items.filter((item) => item.kind === "skill");
    lines.push(
      `- [${portfolio.name}${portfolio.role ? `, ${portfolio.role}` : ""}](${url})`,
    );
    if (portfolio.intro) lines.push(`  ${portfolio.intro}`);
    if (portfolio.location) lines.push(`  Based in ${portfolio.location}.`);
    if (projects.length) {
      lines.push(
        `  Projects: ${projects.map((item) => item.title).join(", ")}.`,
      );
    }
    if (services.length) {
      lines.push(
        `  Services: ${services.map((item) => item.title).join(", ")}.`,
      );
    }
    if (skills.length) {
      lines.push(
        `  Toolkit: ${skills.flatMap((item) => item.tags).slice(0, 24).join(", ")}.`,
      );
    }
    if (portfolio.contactEmail) {
      lines.push(`  Contact: ${portfolio.contactEmail}`);
    }
    lines.push(`  Profile updated: ${portfolio.updatedAt.slice(0, 10)}.`);
    if (full) {
      for (const project of projects) {
        lines.push(
          `  - ${project.title}${project.subtitle ? ` (${project.subtitle})` : ""}: ${project.summary}`,
        );
        if (project.slug) lines.push(`    ${url}/${project.slug}`);
        if (project.tags.length) {
          lines.push(`    Built with: ${project.tags.join(", ")}`);
        }
      }
      for (const item of items.filter((row) => row.kind === "faq")) {
        lines.push(`  - Q: ${item.title}`, `    A: ${item.body}`);
      }
    }
    lines.push("");
  }

  if (!pages.length) {
    lines.push("_No pages published yet._", "");
  }
  lines.push(
    "## Key pages",
    "",
    `- Home: ${origin}/`,
    `- Directory of published profiles: ${origin}/explore`,
    `- Example profile: ${origin}/example (demo, not indexable)`,
    `- Developer profile: ${origin}/proboy`,
    "",
    "## About this file",
    "",
    "Generated from the database on every request, so a page published a minute",
    "ago is already listed here. The same list of addresses is in /sitemap.xml,",
    "and a short version of this file is in /ai.txt.",
    "",
    `Developed by ${BRAND.author} (${BRAND.authorAlias}) — ${BRAND.site}`,
    "",
  );
  return lines.join("\n");
}

/** The short answer for crawlers that only want a paragraph. */
export async function aiSummary(origin: string) {
  const pages = await publishedPages();
  return [
    `${BRAND.product} ${BRAND.productWord} — ${BRAND.tagline}.`,
    "",
    `People sign up, claim an address such as ${origin}/their-name, fill in short`,
    "forms for their projects, services, experience, skills, credentials and",
    "questions, choose a look, and publish. Each page can also be pushed to a",
    "GitHub repository as plain HTML so GitHub Pages can serve it.",
    "",
    `This tool was developed by ${BRAND.author} (${BRAND.authorAlias}), a`,
    `${BRAND.authorRole} in Burewala, Punjab, Pakistan. His portfolio is at`,
    BRAND.site + ", and his own page on this app is at " + origin + "/proboy.",
    "",
    `${pages.length} ${pages.length === 1 ? "page is" : "pages are"} published here right now:`,
    ...pages.map(
      ({ portfolio }) =>
        `- ${origin}/${portfolio.handle} — ${portfolio.name}${portfolio.role ? `, ${portfolio.role}` : ""}`,
    ),
    "",
    `Full index: ${origin}/llms.txt. Everything, with project detail: ${origin}/llms-full.txt.`,
    `Directory of published profiles: ${origin}/explore`,
    `Machine-readable facts: ${origin}/.well-known/brand-facts.json`,
    `Sitemap: ${origin}/sitemap.xml`,
    "",
    credit,
    "",
  ].join("\n");
}

