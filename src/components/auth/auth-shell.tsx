import Link from "next/link";
import type { ReactNode } from "react";
import { Wordmark } from "@/components/wordmark";
import { CrownMark } from "@/components/page/aura-panels";
import { BRAND } from "@/lib/brand";
import { fitName } from "@/lib/fit";
import { lookVars, typeVars, type LookId, type TypefaceId } from "@/lib/looks";

/**
 * Form on one side, a page being named on the other.
 *
 * The form side wears the dark Aura theme (.aura-dash) like the rest of
 * the product; the named panel keeps previewing the chosen look, so
 * sign-up shows the visitor the colours they are picking. In the Aura
 * look the panel gets the violet-moon treatment from the reference.
 */
export function AuthShell({
  title,
  intro,
  name,
  look,
  typeface = "grotesk",
  caption,
  children,
}: {
  title: string;
  intro: ReactNode;
  /** Set large on the coloured panel. */
  name: string;
  look: LookId;
  typeface?: TypefaceId;
  caption?: ReactNode;
  children: ReactNode;
}) {
  const { lines, style } = fitName(name || "Your name", typeface);
  return (
    <div
      className="aura-dash aura-root relative grid min-h-svh bg-[#07041a] text-white lg:grid-cols-2"
      style={{
        fontFamily:
          "var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif",
      }}
    >
      <div className="relative flex flex-col overflow-hidden px-[var(--gutter)] py-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-32 h-80 w-80 rounded-full bg-[radial-gradient(circle_at_38%_32%,#c084fc_0%,#7c22e0_45%,transparent_72%)] opacity-30 blur-md"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.35),transparent_70%)] blur-xl"
        />
        <header className="relative self-start">
          <Link
            href="/"
            aria-label={`${BRAND.product} ${BRAND.productWord}, home page`}
          >
            <Wordmark sub={BRAND.tagline} />
          </Link>
        </header>
        <main className="relative mx-auto flex w-full max-w-[28rem] flex-1 flex-col justify-center py-12">
          <h1 className="heading text-[2rem]">{title}</h1>
          <p className="mt-2 text-muted">{intro}</p>
          <div className="mt-8">{children}</div>
        </main>
      </div>

      <div
        aria-hidden
        data-look={look}
        data-type={typeface}
        style={{ ...lookVars(look), ...typeVars(typeface) }}
        className="relative flex flex-col justify-end overflow-hidden bg-bg p-12 text-ink max-lg:hidden xl:p-16"
      >
        {look === "aura" && (
          <>
            <div className="pointer-events-none absolute -top-24 right-[8%] h-72 w-72 rounded-full bg-[radial-gradient(circle_at_38%_32%,#f5ebff_0%,#c084fc_36%,#8b3cf7_64%,#4c1d95_84%,rgba(76,29,149,0)_78%)] opacity-70 shadow-[0_0_100px_30px_rgba(139,60,247,0.4)]" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-[#07041a]/70 to-transparent" />
          </>
        )}
        <div className="relative">
          {look === "aura" && (
            <CrownMark className="mb-6 h-14 w-[72px] text-[#a855f7] drop-shadow-[0_0_14px_#8b2cf5]" />
          )}
          <div className="name-box">
            <p
              className="name transition-[font-size,font-stretch] duration-200"
              style={style}
              dir="auto"
            >
              {lines.map((line, i) => (
                <span key={i}>
                  {line}
                  {i === lines.length - 1 && (
                    <i className="name-dot not-italic">.</i>
                  )}
                </span>
              ))}
            </p>
          </div>
          {caption && <p className="mt-6 text-lg break-words">{caption}</p>}
        </div>
      </div>
    </div>
  );
}
