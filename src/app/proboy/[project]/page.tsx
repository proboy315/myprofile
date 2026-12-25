import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AuthorBar } from "@/components/page/bars";
import { ProjectPage } from "@/components/page/project-page";
import { PROBOY } from "@/lib/proboy";

type Props = PageProps<"/proboy/[project]">;

const find = (slug: string) =>
  PROBOY.sections.project.find((project) => project.slug === slug);

export function generateStaticParams() {
  return PROBOY.sections.project.map((project) => ({
    project: project.slug as string,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = find((await params).project);
  return {
    title: project
      ? `${project.title} | Shahan Ali (PROBOY)`
      : "Shahan Ali (PROBOY)",
    description: project?.summary,
    robots: { index: false },
  };
}

export default async function ProBoyProjectPage({ params }: Props) {
  const project = find((await params).project);
  if (!project) notFound();
  return <ProjectPage data={PROBOY} project={project} bar={<AuthorBar />} />;
}
