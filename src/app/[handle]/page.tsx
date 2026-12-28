import type { Metadata } from "next";
import { headers } from "next/headers";
import { viewFromRequest } from "@/lib/analytics";
import { notFound } from "next/navigation";
import { sendMessage } from "@/actions/messages";
import { OwnerBar } from "@/components/page/bars";
import { PortfolioPage } from "@/components/page/portfolio-page";
import { BRAND } from "@/lib/brand";
import type { PageData } from "@/lib/page";
import { getPage } from "@/lib/queries";
import { siteBase, siteOrigin } from "@/lib/request";
import { cleanKeywords, INDEX_ROBOTS, metaDescription, NOINDEX_ROBOTS, personTitle } from "@/lib/seo";
import { jsonLd, pageSchema, pageSummary } from "@/lib/schema-org";

type Props = PageProps<"/[handle]">;

/** Keywords that help a name, a role and a place turn up in a search. */
function keywords(data: PageData) {
  return cleanKeywords([
    data.name,
    `${data.name} portfolio`,
    data.role,
    data.location,
    ...data.sections.project.map((item) => item.title),
    ...data.sections.service.map((item) => item.title),
    ...data.sections.skill.flatMap((item) => item.tags).slice(0, 20),
    BRAND.product,
    BRAND.author,
  ]);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPage((await params).handle);
  if (!page) return { title: "No page here", robots: { index: false } };
  const { data, published } = page;
  const origin = await siteOrigin();
  const title = personTitle(data.name, data.role);
  // Direct-answer description: who + what + where, cut to SERP length.
  const description = metaDescription(
    data.intro || data.statement || `${data.name}'s portfolio — ${data.role || "portfolio"}${data.location ? ` in ${data.location}` : ""}.`,
  );
  const ogImage = data.photo ? data.photo.src : `${data.basePath}/opengraph-image`;
  return {
    metadataBase: siteBase(),
    title: { absolute: title },
    description,
    // One paragraph that answers "who is this?" without opening the page.
    keywords: keywords(data),
    authors: [{ name: data.name, url: origin + data.basePath }],
    creator: data.name,
    publisher: `${BRAND.author} (${BRAND.authorAlias})`,
    alternates: {
      canonical: data.basePath,
      // AI-readable index for this whole site (see src/lib/site-index.ts).
      types: { "text/plain": [{ url: "/llms.txt", title: `${BRAND.product} ${BRAND.productWord} profiles index` }] },
    },
    openGraph: {
      type: "profile",
      title,
      description,
      url: data.basePath,
      siteName: `${BRAND.product} ${BRAND.productWord}`,
      images: [{ url: ogImage, alt: `${data.name} — portfolio` }],
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: ogImage, alt: `${data.name} — portfolio` }],
    },
    // Dates for ProfilePage schema are in the JSON-LD (lib/schema-org.ts).
    // Drafts stay out of every index until the owner publishes.
    robots: published ? INDEX_ROBOTS : NOINDEX_ROBOTS,
    other: {
      "profile:first_name": data.name.split(" ")[0] ?? data.name,
      "profile:username": data.basePath.slice(1),
      "made-with": `${BRAND.product} ${BRAND.productWord} by ${BRAND.author}`,
    },
  };
}

export default async function PublicPage({ params, searchParams }: Props) {
  const [{ handle }, query] = await Promise.all([params, searchParams]);
  const page = await getPage(handle);
  if (!page) notFound();
  const { data, published, isOwner } = page;
  // The appearance editor frames this page and doesn't need the owner's bar.
  const framed = "framed" in query;
  const origin = await siteOrigin();
  if (published && !isOwner && !framed) await viewFromRequest(page.portfolioId, data.basePath, await headers());

  return (
    <>
      {published && (
        <>
          {/* Who the page is about, what they offer, and who built the tool. */}
          {pageSchema(data, origin).map((node, i) => (
            <script key={i} type="application/ld+json" dangerouslySetInnerHTML={jsonLd(node)} />
          ))}
          {/* The same facts as prose, for crawlers that read prose.
              The llms.txt <link rel="alternate"> lives in metadata
              alternates.types above — a raw <link> in <body> is invalid. */}
          <meta name="summary" content={pageSummary(data)} />
        </>
      )}
      <PortfolioPage
        data={data}
        bar={isOwner && !framed && <OwnerBar published={published} />}
        send={sendMessage.bind(null, data.basePath.slice(1))}
      />
    </>
  );
}
