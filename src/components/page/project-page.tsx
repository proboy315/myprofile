import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "@/components/icons";
import { PageShell } from "@/components/page/page-shell";
import { Picture } from "@/components/page/picture";
import { paragraphs, type PageData, type PageItem } from "@/lib/page";

/** One project, on its own address below the owner's page. */
export function ProjectPage({
  data,
  project,
  bar,
}: {
  data: PageData;
  project: PageItem;
  bar?: ReactNode;
}) {
  const all = data.sections.project;
  const next = all[(all.indexOf(project) + 1) % all.length];
  const facts = [
    { label: "Type", value: project.subtitle },
    { label: "Year", value: project.period },
    { label: "Built with", value: project.tags.join(", ") },
  ].filter((fact) => fact.value);
  const story = paragraphs(project.body);

  return (
    <PageShell data={data} bar={bar} nested>
      <article>
        <header className="shell pt-10 pb-10 lg:pt-14 lg:pb-14">
          <Link
            href={`${data.basePath}#work`}
            className="link inline-flex items-center gap-1.5 font-medium"
          >
            <ArrowLeft aria-hidden />
            All work
          </Link>
          <h1
            className="display mt-8 text-[clamp(2.75rem,8.5vw,7rem)]"
            dir="auto"
          >
            {project.title}
          </h1>
          <div className="mt-7 grid items-end gap-x-12 gap-y-7 lg:grid-cols-12">
            <p
              className="text-xl leading-relaxed lg:col-span-7 lg:text-2xl"
              dir="auto"
            >
              {project.summary}
            </p>
            {(project.linkUrl || project.sourceUrl) && (
              <div className="flex flex-wrap gap-3 lg:col-span-5 lg:justify-end">
                {project.linkUrl && (
                  <a
                    href={project.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-accent min-h-13 px-6"
                  >
                    Open the live version
                    <ArrowUpRight aria-hidden weight="bold" />
                  </a>
                )}
                {project.sourceUrl && (
                  <a
                    href={project.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-line min-h-13 px-6"
                  >
                    Source code
                    <ArrowUpRight aria-hidden weight="bold" />
                  </a>
                )}
              </div>
            )}
          </div>
        </header>

        {project.image && (
          <div className="shell">
            <Picture
              image={project.image}
              alt={`${project.title}, cover picture`}
              loading="eager"
              className="w-full rounded-xl bg-line"
            />
          </div>
        )}

        <div className="shell grid gap-12 py-14 lg:grid-cols-12 lg:py-24">
          {facts.length > 0 && (
            <dl className="h-fit border-b border-line lg:col-span-4">
              {facts.map((fact) => (
                <div key={fact.label} className="border-t border-line py-4">
                  <dt className="text-muted">{fact.label}</dt>
                  <dd className="mt-0.5 font-medium" dir="auto">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <div className="grid h-fit gap-6 text-lg leading-relaxed lg:col-span-7 lg:col-start-6 lg:text-xl lg:leading-relaxed">
            {story.map((paragraph, i) => (
              <p key={i} className="whitespace-pre-line" dir="auto">
                {paragraph}
              </p>
            ))}
            {project.highlights.length > 0 && (
              <ul className="grid gap-3">
                {project.highlights.map((line) => (
                  <li key={line} className="flex gap-3 font-medium" dir="auto">
                    <Check
                      aria-hidden
                      weight="bold"
                      className="mt-1.5 shrink-0 text-accent"
                    />
                    {line}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </article>

      {next && next !== project && (
        <Link href={`${data.basePath}/${next.slug}`} className="tint group block">
          <div className="shell flex items-center justify-between gap-8 py-12 lg:py-16">
            <div>
              <p className="text-muted">Next project</p>
              <p
                className="display mt-3 text-[clamp(2rem,5vw,4rem)]"
                dir="auto"
              >
                {next.title}
              </p>
            </div>
            <ArrowRight
              aria-hidden
              className="size-10 shrink-0 text-accent transition-transform group-hover:translate-x-2 lg:size-16"
            />
          </div>
        </Link>
      )}
    </PageShell>
  );
}
