import Link from "next/link";
import { ArrowUpRight, Check } from "@/components/icons";
import { AskLink } from "@/components/page/ask-link";
import { Cover, Picture } from "@/components/page/picture";
import { cx } from "@/lib/cx";
import {
  canContact,
  hasAbout,
  paragraphs,
  type PageData,
  type PageItem,
} from "@/lib/page";

type Props = { data: PageData };

const h2 = "display text-[clamp(2.25rem,5.2vw,4.25rem)]";

/** "Web app for a bakery, 2026" */
const metaLine = (item: PageItem) =>
  [item.subtitle, item.period].filter(Boolean).join(", ");

function Prose({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cx("grid gap-5 leading-relaxed", className)}>
      {paragraphs(text).map((paragraph, i) => (
        <p key={i} className="whitespace-pre-line" dir="auto">
          {paragraph}
        </p>
      ))}
    </div>
  );
}

function BuiltWith({ tags, className }: { tags: string[]; className?: string }) {
  if (!tags.length) return null;
  return (
    <p className={cx("text-muted", className)}>
      <span className="sr-only">Built with </span>
      {tags.join(", ")}
    </p>
  );
}

/* ------------------------------------------------------------------- about */

export function About({ data }: Props) {
  if (!hasAbout(data)) return null;
  return (
    <section id="about" className="section">
      <div className="shell grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 className={h2}>{data.headings.about}</h2>
          {data.statement && (
            <p
              className="mt-7 text-2xl leading-snug font-semibold tracking-[-0.015em] text-balance lg:mt-9 lg:text-[1.875rem]"
              dir="auto"
            >
              {data.statement}
            </p>
          )}
          {data.about && (
            <Prose text={data.about} className="mt-7 max-w-[62ch] text-lg" />
          )}
        </div>
        {(data.stats.length > 0 || data.location) && (
          <dl className="glass self-end border-b border-line p-6 lg:col-span-4 lg:col-start-9">
            {data.stats.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-row-reverse flex-wrap-reverse items-baseline justify-end gap-x-4 gap-y-1 border-t border-line py-4"
              >
                <dt className="text-lg">{stat.label}</dt>
                <dd className="display text-[clamp(2.25rem,10vw,3rem)] text-accent">
                  {stat.value}
                </dd>
              </div>
            ))}
            {data.location && (
              <div className="border-t border-line py-4 text-lg">
                <dt className="sr-only">Based in</dt>
                <dd>{data.location}</dd>
              </div>
            )}
          </dl>
        )}
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- projects */

/** The title link stretches over the whole card, so the picture opens it too. */
function ProjectTitle({
  data,
  project,
  className,
}: Props & { project: PageItem; className: string }) {
  return (
    <h3 className={cx("heading", className)} dir="auto">
      <Link
        href={`${data.basePath}/${project.slug}`}
        className="decoration-2 underline-offset-[0.18em] group-hover:underline after:absolute after:inset-0"
      >
        {project.title}
      </Link>
    </h3>
  );
}

function FeaturedProject({
  data,
  project,
  index,
}: Props & { project: PageItem; index: number }) {
  return (
    <article className="glass group relative p-5 sm:p-7">
      <Cover
        item={project}
        index={index}
        className="aspect-[4/3] sm:aspect-[16/9]"
      />
      <div className="mt-6 grid gap-x-12 gap-y-3 lg:mt-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <ProjectTitle
            data={data}
            project={project}
            className="text-[clamp(1.875rem,3.6vw,3rem)]"
          />
          <p className="mt-2 text-muted">{metaLine(project)}</p>
        </div>
        <div className="lg:col-span-6">
          <p className="text-lg leading-relaxed lg:text-xl" dir="auto">
            {project.summary}
          </p>
          <BuiltWith tags={project.tags} className="mt-3" />
        </div>
      </div>
    </article>
  );
}

function ProjectCard({
  data,
  project,
  index,
  wide,
}: Props & { project: PageItem; index: number; wide: boolean }) {
  return (
    <article
      className={cx(
        "glass group relative p-5 sm:p-6",
        wide && "md:col-span-2 md:grid md:grid-cols-12 md:items-center md:gap-12",
      )}
    >
      <Cover
        item={project}
        index={index}
        className={cx("aspect-[16/10]", wide && "md:col-span-7")}
      />
      <div className={cx("max-md:mt-5", wide ? "md:col-span-5" : "md:mt-5")}>
        <ProjectTitle data={data} project={project} className="text-[1.75rem]" />
        <p className="mt-1 text-muted">{metaLine(project)}</p>
        <p className="mt-3 text-lg leading-relaxed" dir="auto">
          {project.summary}
        </p>
        <BuiltWith tags={project.tags} className="mt-2" />
      </div>
    </article>
  );
}

export function Projects({ data }: Props) {
  const all = data.sections.project;
  if (!all.length) return null;
  const featured = all.filter((project) => project.featured);
  const rest = all.filter((project) => !project.featured);
  return (
    <section id="work" className="section">
      <div className="shell">
        <h2 className={h2}>{data.headings.project}</h2>
        <div className="mt-10 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:mt-14 lg:gap-y-20">
          {featured.map((project, i) => (
            <div key={project.id} className="md:col-span-2">
              <FeaturedProject data={data} project={project} index={i} />
            </div>
          ))}
          {rest.map((project, i) => (
            <ProjectCard
              key={project.id}
              data={data}
              project={project}
              index={featured.length + i}
              // An odd one out fills its row instead of leaving a gap.
              wide={rest.length % 2 === 1 && i === rest.length - 1}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- services */

export function Services({ data }: Props) {
  const services = data.sections.service;
  if (!services.length) return null;
  return (
    <section id="services" className="band section">
      <div className="shell">
        <h2 className={h2}>{data.headings.service}</h2>
        <div className="mt-10 grid gap-5 lg:mt-14">
          {services.map((service) => (
            <article
              key={service.id}
              className="glass grid gap-x-12 gap-y-5 p-6 sm:p-8 lg:grid-cols-12"
            >
              <div className="lg:col-span-5">
                <h3
                  className="heading text-[clamp(1.625rem,2.6vw,2.25rem)]"
                  dir="auto"
                >
                  {service.title}
                </h3>
                {service.subtitle && (
                  <p className="mt-2 text-accent">{service.subtitle}</p>
                )}
              </div>
              <div className="lg:col-span-7">
                <p className="text-lg leading-relaxed lg:text-xl" dir="auto">
                  {service.summary}
                </p>
                {service.highlights.length > 0 && (
                  <ul className="mt-5 grid gap-2.5">
                    {service.highlights.map((line) => (
                      <li key={line} className="flex gap-3" dir="auto">
                        <Check
                          aria-hidden
                          weight="bold"
                          className="mt-1 shrink-0 text-accent"
                        />
                        {line}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
                  <BuiltWith tags={service.tags} />
                  {canContact(data) && <AskLink topic={service.title} />}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- experience */

export function Experience({ data }: Props) {
  const roles = data.sections.experience;
  if (!roles.length) return null;
  return (
    <section id="experience" className="section">
      <div className="shell">
        <h2 className={h2}>{data.headings.experience}</h2>
        <ol className="mt-10 grid gap-5 lg:mt-14">
          {roles.map((role) => (
            <li
              key={role.id}
              className="glass grid gap-x-12 gap-y-2 p-6 sm:p-7 lg:grid-cols-12"
            >
              <p className="text-muted lg:col-span-2">{role.period}</p>
              <div className="lg:col-span-4">
                <h3 className="heading text-xl" dir="auto">
                  {role.title}
                </h3>
                <p className="mt-1" dir="auto">
                  {role.linkUrl ? (
                    <a
                      href={role.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link"
                    >
                      {role.subtitle}
                    </a>
                  ) : (
                    role.subtitle
                  )}
                </p>
              </div>
              {role.summary && (
                <Prose
                  text={role.summary}
                  className="text-lg max-lg:mt-2 lg:col-span-6"
                />
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- toolkit */

export function Toolkit({ data }: Props) {
  const groups = data.sections.skill;
  if (!groups.length) return null;
  return (
    <section id="toolkit" className="tint section">
      <div className="shell">
        <h2 className={h2}>{data.headings.skill}</h2>
        <div className="mt-10 grid grid-cols-[repeat(auto-fit,minmax(min(100%,17rem),1fr))] gap-x-12 gap-y-12 lg:mt-14">
          {groups.map((group) => (
            <div key={group.id} className="glass p-6">
              <h3 className="heading text-2xl" dir="auto">
                {group.title}
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {group.tags.map((skill) => (
                  <li
                    key={skill}
                    className="glass-pill px-4 py-2 text-[0.9375rem] font-medium"
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- credentials */

export function Credentials({ data }: Props) {
  const credentials = data.sections.credential;
  if (!credentials.length) return null;
  return (
    <section id="credentials" className="section">
      <div className="shell">
        <h2 className={h2}>{data.headings.credential}</h2>
        <div className="mt-10 grid gap-x-12 gap-y-12 md:grid-cols-2 lg:mt-14">
          {credentials.map((credential) => (
            <article key={credential.id} className="glass p-6 sm:p-7">
              {credential.image && (
                <div className="mb-6 overflow-hidden rounded-xl border border-line bg-field">
                  <Picture
                    image={credential.image}
                    alt={`${credential.title}, scan or badge`}
                    className="max-h-96 w-full object-contain"
                  />
                </div>
              )}
              <h3 className="heading text-2xl" dir="auto">
                {credential.title}
              </h3>
              <p className="mt-2 text-muted">{metaLine(credential)}</p>
              {credential.summary && (
                <p className="mt-3 text-lg leading-relaxed" dir="auto">
                  {credential.summary}
                </p>
              )}
              {credential.linkUrl && (
                <a
                  href={credential.linkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link mt-4 inline-flex items-center gap-1 font-semibold"
                >
                  Check this credential
                  <ArrowUpRight aria-hidden />
                </a>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- questions */

export function Questions({ data }: Props) {
  const questions = data.sections.faq;
  if (!questions.length) return null;
  return (
    <section id="questions" className="tint section">
      <div className="shell grid gap-10 lg:grid-cols-12 lg:gap-12">
        <h2 className={cx(h2, "lg:col-span-5")}>{data.headings.faq}</h2>
        <div className="grid gap-5 lg:col-span-7">
          {questions.map((question) => (
            <article key={question.id} className="glass p-6 sm:p-7">
              <h3 className="heading text-xl lg:text-[1.375rem]" dir="auto">
                {question.title}
              </h3>
              <Prose text={question.body} className="mt-3 max-w-[60ch] text-lg" />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
