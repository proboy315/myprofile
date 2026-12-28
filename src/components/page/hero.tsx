import { ArrowDown, ArrowUpRight } from "@/components/icons";
import { Picture } from "@/components/page/picture";
import { cx } from "@/lib/cx";
import { fitName } from "@/lib/fit";
import { canContact, type PageData } from "@/lib/page";
import { ShareButton } from "@/components/page/share-button";

function Name({ data, wide }: { data: PageData; wide: boolean }) {
  const { lines, style } = fitName(data.name, data.typeface);
  return (
    <div className="name-box">
      <h1
        data-name
        className={cx("name name-enter", wide && "name-wide")}
        style={style}
        dir="auto"
      >
        {lines.map((line, i) => (
          <span key={i}>
            {line}
            {i === lines.length - 1 ? (
              <i aria-hidden className="name-dot not-italic">
                .
              </i>
            ) : (
              " "
            )}
          </span>
        ))}
      </h1>
    </div>
  );
}

function Status({ children }: { children: string }) {
  return (
    <p className="mb-6 flex items-center gap-2.5 font-medium">
      <span aria-hidden className="size-2.5 rounded-full bg-[light-dark(#1d9a54,#62e596)]" />
      {children}
    </p>
  );
}

function Actions({ data }: { data: PageData }) {
  const { project, service } = data.sections;
  const main = project.length
    ? { href: "#work", label: "See my work" }
    : service.length
      ? { href: "#services", label: "What I offer" }
      : null;
  return (
    <div className="mt-8 flex flex-wrap items-center gap-3">
      {main && (
        <a href={main.href} className="btn btn-accent min-h-13 px-6">
          {main.label}
          <ArrowDown aria-hidden weight="bold" />
        </a>
      )}
      {canContact(data) && (
        <a
          href="#contact"
          className={cx(
            "btn min-h-13 px-6",
            main ? "btn-line" : "btn-accent",
          )}
        >
          Get in touch
        </a>
      )}
      <ShareButton name={data.name} />
    </div>
  );
}

function Links({ data }: { data: PageData }) {
  if (!data.links.length) return null;
  return (
    <ul className="mt-9 flex flex-wrap gap-2.5">
      {data.links.map((link) => (
        <li key={link.url}>
          <a
            href={link.url}
            target="_blank"
            rel="me noopener noreferrer"
            className="glass-pill link inline-flex items-center gap-1 font-medium"
          >
            {link.label}
            <ArrowUpRight aria-hidden className="text-muted" />
          </a>
        </li>
      ))}
    </ul>
  );
}

const roleClass = "heading text-[clamp(1.375rem,2.4vw,2rem)]";
const introClass = "text-lg leading-relaxed text-muted lg:text-xl";

/** With a photo, the page opens in two columns. Without one, the name takes the full width. */
export function Hero({ data }: { data: PageData }) {
  if (!data.photo) {
    return (
      <section className="shell pt-14 pb-16 lg:pt-20 lg:pb-24">
        {data.availability && <Status>{data.availability}</Status>}
        <Name data={data} wide />
        <div className="mt-8 grid gap-x-12 gap-y-5 lg:mt-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            {data.role && (
              <p className={roleClass} dir="auto">
                {data.role}
              </p>
            )}
            <div className="max-lg:hidden">
              <Actions data={data} />
            </div>
          </div>
          <div className="lg:col-span-6">
            {data.intro && (
              <p className={cx(introClass, "max-w-[34em]")} dir="auto">
                {data.intro}
              </p>
            )}
            <div className="lg:hidden">
              <Actions data={data} />
            </div>
            <Links data={data} />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="hero-split">
      <div className="shell flex flex-col justify-center py-12 lg:py-10">
        {data.availability && <Status>{data.availability}</Status>}
        <Name data={data} wide={false} />
        {data.role && (
          <p className={cx(roleClass, "mt-6")} dir="auto">
            {data.role}
          </p>
        )}
        {data.intro && (
          <p className={cx(introClass, "mt-4 max-w-[30em]")} dir="auto">
            {data.intro}
          </p>
        )}
        <Actions data={data} />
        <Links data={data} />
      </div>
      <div className="relative aspect-[4/5] max-h-[120vw] w-full overflow-hidden bg-line lg:aspect-auto lg:max-h-none">
        <Picture
          image={data.photo}
          alt={`Portrait of ${data.name}`}
          loading="eager"
          fetchPriority="high"
          className="aura-photo absolute inset-0 size-full object-cover object-[50%_20%]"
        />
      </div>
    </section>
  );
}
