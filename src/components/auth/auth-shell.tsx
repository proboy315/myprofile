import Link from "next/link";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/wordmark";
import { BRAND } from "@/lib/brand";
import { fitName } from "@/lib/fit";
import { lookVars, type LookId } from "@/lib/looks";

/** Form on one side, a page being named on the other. */
export function AuthShell({
  title,
  intro,
  name,
  look,
  caption,
  children,
}: {
  title: string;
  intro: ReactNode;
  /** Set large on the coloured panel. */
  name: string;
  look: LookId;
  caption?: ReactNode;
  children: ReactNode;
}) {
  const { lines, style } = fitName(name, "grotesk");
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col px-[var(--gutter)] py-7">
        <header>
          <Link
            href="/"
            aria-label={`${BRAND.product} ${BRAND.productWord}, home page`}
          >
            <Wordmark sub={BRAND.tagline} />
          </Link>
        </header>
        <main className="mx-auto flex w-full max-w-[26rem] flex-1 flex-col justify-center py-12">
          <h1 className="heading text-[2rem]">{title}</h1>
          <p className="mt-2 text-muted">{intro}</p>
          <div className="mt-8">{children}</div>
        </main>
      </div>

      <div
        aria-hidden
        style={lookVars(look)}
        className="flex flex-col justify-end bg-bg p-12 text-ink max-lg:hidden xl:p-16"
      >
        <div className="name-box">
          <p className="name transition-[font-size,font-stretch] duration-200" style={style}>
            {lines.map((line, i) => (
              <span key={i}>
                {line}
                {i === lines.length - 1 && <i className="name-dot not-italic">.</i>}
              </span>
            ))}
          </p>
        </div>
        {caption && <p className="mt-6 text-lg break-words">{caption}</p>}
      </div>
    </div>
  );
}
