import type { Metadata } from "next";
import { headers } from "next/headers";
import { viewFromRequest } from "@/lib/analytics";
import { notFound } from "next/navigation";
import { OwnerBar } from "@/components/page/bars";
import { ProjectPage } from "@/components/page/project-page";
import { getPage } from "@/lib/queries";
import { siteBase } from "@/lib/request";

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
  return {
    metadataBase: siteBase(),
    title: { absolute: title },
    description: project.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title,
      description: project.summary,
      url,
      images: [project.image?.src ?? `${data.basePath}/opengraph-image`],
    },
    robots: published ? undefined : { index: false },
  };
}

export default async function PublicProjectPage({ params }: Props) {
  const found = await find(params);
  if (!found) notFound();
  const { data, project, published, isOwner } = found;
  if (published && !isOwner) await viewFromRequest(found.portfolioId, `${data.basePath}/${project.slug}`, await headers());
  return (
    <ProjectPage
      data={data}
      project={project}
      bar={isOwner && <OwnerBar published={published} />}
    />
  );
}
