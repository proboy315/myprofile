import type { PageData } from "@/lib/page";
import { isoDay, parseLocation } from "@/lib/seo";
import { BRAND, credit } from "@/lib/brand";
import { SECTIONS } from "@/lib/sections";

type Node = Record<string, unknown>;

/** One JSON-LD block, escaped so no text can ever close the script tag. */
export const jsonLd = (node: Node | Node[]) => ({
  __html: JSON.stringify(node).replace(/</g, "\\u003c"),
});

/**
 * Everything a search engine, an answer engine and an AI crawler can use to
 * say who this page belongs to: the person, what they offer, the work behind
 * it, and the questions they answer.
 */
export function pageSchema(data: PageData, origin: string): Node[] {
  const url = origin + data.basePath;
  const image = data.photo ? origin + data.photo.src : undefined;
  const { project, service, skill, faq, credential } = data.sections;

  const place = parseLocation(data.location);
  const person: Node = {
    "@type": "Person",
    "@id": `${url}#person`,
    name: data.name,
    // Google's recommended ProfilePage fields: the public handle as
    // alternateName and the stable internal id as identifier.
    alternateName: data.basePath.slice(1),
    identifier: data.id,
    url,
    image,
    jobTitle: data.role || undefined,
    description: data.intro || data.statement || undefined,
    address: data.location
      ? {
          "@type": "PostalAddress",
          addressLocality: place.locality,
          addressCountry: place.country,
        }
      : undefined,
    email: data.contactEmail ? `mailto:${data.contactEmail}` : undefined,
    sameAs: data.links.length ? data.links.map((link) => link.url) : undefined,
    // What they can be hired for, and what they know.
    makesOffer: service.length
      ? service.map((item) => ({
          "@type": "Offer",
          name: item.title,
          description: item.summary || undefined,
          url,
        }))
      : undefined,
    knowsAbout: skill.flatMap((group) => group.tags).slice(0, 60),
    hasCredential: credential.length
      ? credential.map((item) => ({
          "@type": "EducationalOccupationalCredential",
          name: item.title,
          credentialCategory: item.subtitle || undefined,
          dateCreated: item.period || undefined,
          url: item.linkUrl ?? undefined,
        }))
      : undefined,
  };

  const page: Node = {
    "@type": "ProfilePage",
    "@id": url,
    url,
    name: data.role ? `${data.name}, ${data.role}` : data.name,
    description: data.intro || data.statement || undefined,
    image,
    // Recommended by Google for ProfilePage. Only emitted when the page
    // really has these timestamps (bundled demo pages omit them honestly).
    dateCreated: isoDay(data.createdAt),
    dateModified: isoDay(data.updatedAt),
    inLanguage: "en",
    mainEntity: { "@id": `${url}#person` },
    // Names the tool and the person who built it, on every page it makes.
    isBasedOn: {
      "@type": "SoftwareApplication",
      name: `${BRAND.product} ${BRAND.productWord}`,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      url: origin,
      author: {
        "@type": "Person",
        name: BRAND.author,
        alternateName: BRAND.authorAlias,
        url: BRAND.site,
      },
    },
  };

  const nodes: Node[] = [
    { "@context": "https://schema.org", "@graph": [page, person] },
  ];

  if (project.length) {
    nodes.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: data.headings.project,
      itemListElement: project.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "CreativeWork",
          name: item.title,
          description: item.summary || undefined,
          url: item.slug ? `${url}/${item.slug}/` : (item.linkUrl ?? url),
          image: item.image ? origin + item.image.src : undefined,
          keywords: item.tags.join(", ") || undefined,
          dateCreated: item.period || undefined,
          author: { "@id": `${url}#person` },
        },
      })),
    });
  }

  if (faq.length) {
    nodes.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map((item) => ({
        "@type": "Question",
        name: item.title,
        acceptedAnswer: { "@type": "Answer", text: item.body },
      })),
    });
  }

  nodes.push({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: `${BRAND.product} ${BRAND.productWord}`,
        item: origin,
      },
      { "@type": "ListItem", position: 2, name: data.name, item: url },
    ],
  });

  return nodes;
}

/** The same facts as one line of text, for crawlers that read prose. */
export const pageSummary = (data: PageData) =>
  [
    `${data.name}${data.role ? `, ${data.role}` : ""}.`,
    data.intro,
    data.location && `Based in ${data.location}.`,
    data.sections.project.length &&
      `Projects: ${data.sections.project.map((p) => p.title).join(", ")}.`,
    data.sections.service.length &&
      `Services: ${data.sections.service.map((s) => s.title).join(", ")}.`,
    data.contactEmail && `Contact: ${data.contactEmail}.`,
  ]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ");

/** The credit every generated page and file carries. */
export const creditLine = `${credit} · ${BRAND.site}`;

/** Section headings a page actually uses, in page order. */
export const usedSections = (data: PageData) =>
  SECTIONS.filter((section) => data.sections[section.kind].length > 0);

/**
 * Home-page graph: the tool itself as a SoftwareApplication, the site as a
 * WebSite, and its author as a Person with sameAs identity links. This is
 * entity hygiene for the product/grantee — it describes visible content and
 * claims nothing that the page does not show. Free tool: offers price 0.
 */
export function homeSchema(origin: string, faqs: { q: string; a: string }[]): Node[] {
  const person: Node = {
    "@type": "Person",
    "@id": `${origin}/proboy#person`,
    name: BRAND.author,
    alternateName: BRAND.authorAlias,
    jobTitle: BRAND.authorRole,
    url: BRAND.site,
    sameAs: [BRAND.github, BRAND.instagram, BRAND.site],
  };
  const app: Node = {
    "@type": "SoftwareApplication",
    "@id": `${origin}/#software`,
    name: `${BRAND.product} ${BRAND.productWord}`,
    url: origin,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    description: BRAND.description,
    author: { "@id": person["@id"] },
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    featureList: [
      "Portfolio page at your own address (/your-name)",
      "Projects, services, experience, skills, credentials and FAQ sections",
      "One-click static export to your own GitHub repository for GitHub Pages",
      "Contact form messages delivered to your dashboard inbox",
      "Automatic sitemap, ProfilePage schema and AI-readable llms.txt index",
    ],
  };
  const site: Node = {
    "@type": "WebSite",
    "@id": `${origin}/#website`,
    url: origin,
    name: `${BRAND.product} ${BRAND.productWord}`,
    description: BRAND.description,
    inLanguage: "en",
    publisher: { "@id": person["@id"] },
  };
  const nodes: Node[] = [{ "@context": "https://schema.org", "@graph": [site, app, person] }];
  if (faqs.length) {
    nodes.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: { "@type": "Answer", text: faq.a },
      })),
    });
  }
  return nodes;
}

/** One project: CreativeWork (the write-up) + BreadcrumbList to its profile. */
export function projectSchema(
  data: PageData,
  project: PageData["sections"]["project"][number],
  origin: string,
): Node[] {
  const profileUrl = origin + data.basePath;
  const projectUrl = `${profileUrl}/${project.slug}`;
  const work: Node = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${projectUrl}#work`,
    name: project.title,
    headline: project.title,
    description: project.summary || undefined,
    url: projectUrl,
    image: project.image ? origin + project.image.src : undefined,
    keywords: project.tags.join(", ") || undefined,
    genre: project.subtitle || undefined,
    dateCreated: project.period && /^\d{4}/.test(project.period) ? project.period : undefined,
    author: { "@id": `${profileUrl}#person` },
    isPartOf: { "@id": profileUrl },
  };
  const crumbs: Node = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: `${BRAND.product} ${BRAND.productWord}`, item: origin },
      { "@type": "ListItem", position: 2, name: data.name, item: profileUrl },
      { "@type": "ListItem", position: 3, name: project.title, item: projectUrl },
    ],
  };
  return [work, crumbs];
}
