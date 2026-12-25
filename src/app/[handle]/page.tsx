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
import { jsonLd, pageSchema, pageSummary } from "@/lib/schema-org";

type Props = PageProps<"/[handle]">;

/** Keywords that help a name, a role and a place turn up in a search. */
function keywords(data: PageData) {
  return [
    data.name,
    `${data.name} portfolio`,
    data.role,
    data.location,
    ...data.sections.project.map((item) => item.title),
    ...data.sections.service.map((item) => item.title),
    ...data.sections.skill.flatMap((item) => item.tags).slice(0, 20),
    BRAND.product,
    BRAND.author,
  ]
    .filter(Boolean)
    .slice(0, 40);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPage((await params).handle);
  if (!page) return { title: "No page here", robots: { index: false } };
  const { data, published } = page;
  const origin = await siteOrigin();
  const title = data.role ? `${data.name}, ${data.role}` : data.name;
  const description = data.intro || data.statement || `${data.name}'s portfolio`;
  return {
    metadataBase: siteBase(),
    title: { absolute: title },
    description,
    // One paragraph that answers "who is this?" without opening the page.
    keywords: keywords(data),
    authors: [{ name: data.name, url: origin + data.basePath }],
    creator: data.name,
    publisher: `${BRAND.author} (${BRAND.authorAlias})`,
    alternates: { canonical: data.basePath },
    openGraph: {
      type: "profile",
      title,
      description,
      url: data.basePath,
      siteName: `${BRAND.product} ${BRAND.productWord}`,
      images: data.photo ? [data.photo.src] : undefined,
    },
    twitter: { card: "summary_large_image", title, description },
    // Drafts stay out of every index until the owner publishes.
    robots: published
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        }
      : { index: false, follow: false },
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
          {/* The same facts as prose, for crawlers that read text. */}
          <meta name="summary" content={pageSummary(data)} />
          <link rel="alternate" type="text/plain" href="/llms.txt" />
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
