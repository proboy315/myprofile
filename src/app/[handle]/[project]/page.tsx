import type { Metadata } from "next";
import { headers } from "next/headers";
import { viewFromRequest } from "@/lib/analytics";
import { notFound } from "next/navigation";
import { OwnerBar } from "@/components/page/bars";
import { ProjectPage } from "@/components/page/project-page";
import { BRAND } from "@/lib/brand";
import { getPage } from "@/lib/queries";
import { siteBase, siteOrigin } from "@/lib/request";
import { jsonLd, projectSchema } from "@/lib/schema-org";
import { cleanKeywords, INDEX_ROBOTS, metaDescription, NOINDEX_ROBOTS, personTitle } from "@/lib/seo";

type Props = PageProps<"/[handle]/[project]">;

async function find(params: Props["params"]) {
  const { handle, project: slug } = await params;
  const page = await getPage(handle);
  const project = page?.data.sections.project.find(
    (candidate) => candidate.slug === slug,
  );
  return page && project ? { ...page, project } : null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await find(params);
  if (!found) return { title: "No page here", robots: { index: false } };
  const { data, project, published } = found;
  const title = `${project.title} by ${data.name}`;
  const url = `${data.basePath}/${project.slug}`;
  const description = metaDescription(
    project.summary ||
      `${project.title} — a project by ${personTitle(data.name, data.role)}. ${project.body.slice(0, 160)}`,
  );
  const ogImage = project.image?.src ?? `${data.basePath}/opengraph-image`;
  return {
    metadataBase: siteBase(),
    title: { absolute: title },
    description,
    keywords: cleanKeywords([
      project.title,
      data.name,
      `${data.name} portfolio`,
      ...project.tags,
      project.subtitle,
    ]),
    authors: [{ name: data.name, url: data.basePath }],
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description,
      url,
      siteName: `${BRAND.product} ${BRAND.productWord}`,
      images: [{ url: ogImage, alt: `${project.title} by ${data.name}` }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: ogImage, alt: `${project.title} by ${data.name}` }],
    },
    robots: published ? INDEX_ROBOTS : NOINDEX_ROBOTS,
  };
}

export default async function PublicProjectPage({ params }: Props) {
  const found = await find(params);
  if (!found) notFound();
  const { data, project, published, isOwner } = found;
  if (published && !isOwner) await viewFromRequest(found.portfolioId, `${data.basePath}/${project.slug}`, await headers());
  const origin = await siteOrigin();
  return (
    <>
      {published &&
        projectSchema(data, project, origin).map((node, i) => (
          <script key={i} type="application/ld+json" dangerouslySetInnerHTML={jsonLd(node)} />
        ))}
      <ProjectPage
        data={data}
        project={project}
        bar={isOwner && <OwnerBar published={published} />}
      />
    </>
  );
}
