import type { PageData } from "@/lib/page";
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

  const person: Node = {
    "@type": "Person",
    "@id": `${url}#person`,
    name: data.name,
    url,
    image,
    jobTitle: data.role || undefined,
    description: data.intro || data.statement || undefined,
    address: data.location
      ? { "@type": "PostalAddress", addressLocality: data.location }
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
