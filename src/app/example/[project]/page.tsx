import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SampleBar } from "@/components/page/bars";
import { ProjectPage } from "@/components/page/project-page";
import { SAMPLE } from "@/lib/sample";

const find = (slug: string) => SAMPLE.sections.project.find((project) => project.slug === slug);
export const generateStaticParams = () => SAMPLE.sections.project.map((project) => ({ project: project.slug! }));
export async function generateMetadata({ params }: PageProps<"/example/[project]">): Promise<Metadata> { const project = find((await params).project); return { title: project ? `${project.title} — example project` : "Example page", robots: { index: false } }; }
export default async function ExampleProject({ params }: PageProps<"/example/[project]">) { const project = find((await params).project); if (!project) notFound(); return <ProjectPage data={SAMPLE} project={project} bar={<SampleBar/>}/>; }
