import type { Metadata } from "next";
import { AuthorBar } from "@/components/page/bars";
import { PortfolioPage } from "@/components/page/portfolio-page";
import { BRAND } from "@/lib/brand";
import { PROBOY } from "@/lib/proboy";
import { siteBase, siteOrigin } from "@/lib/request";
import { jsonLd, pageSchema, pageSummary } from "@/lib/schema-org";

export async function generateMetadata(): Promise<Metadata> {
  const title = `${BRAND.author} (${BRAND.authorAlias}) | ${BRAND.authorRole}`;
  return {
    metadataBase: siteBase(),
    title: { absolute: title },
    description: PROBOY.intro,
    alternates: { canonical: "/proboy" },
    keywords: [
      BRAND.author,
      BRAND.authorAlias,
      "shahan.is-a.dev",
      PROBOY.role,
      PROBOY.location,
      ...PROBOY.sections.project.map((item) => item.title),
      ...PROBOY.sections.service.map((item) => item.title),
    ],
    authors: [{ name: BRAND.author, url: BRAND.site }],
    openGraph: {
      type: "profile",
      title,
      description: PROBOY.intro,
      url: "/proboy",
      siteName: `${BRAND.product} ${BRAND.productWord}`,
    },
  };
}

/**
 * PROBOY's own page, made with this tool. It reads from `src/lib/proboy.ts`
 * rather than the database, so it is always there and always correct.
 */
export default async function ProBoyPage() {
  const origin = await siteOrigin();
  return (
    <>
      {pageSchema(PROBOY, origin).map((node, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={jsonLd(node)}
        />
      ))}
      <meta name="summary" content={pageSummary(PROBOY)} />
      <PortfolioPage data={PROBOY} bar={<AuthorBar />} />
    </>
  );
}
