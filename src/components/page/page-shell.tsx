import Link from "next/link";
import type { ReactNode } from "react";
import { MadeBy } from "@/components/page/bars";
import { PageNav, type MenuLink } from "@/components/page/page-nav";
import { LOOKS, lookVars, typeVars } from "@/lib/looks";
import { canContact, hasAbout, type PageData } from "@/lib/page";
import { SECTIONS } from "@/lib/sections";

/** Links to the sections that have something in them, in page order. */
function menuLinks(data: PageData, prefix: string): MenuLink[] {
  const sections = SECTIONS.filter(
    (section) => data.sections[section.kind].length > 0,
  ).map((section) => ({ id: section.anchor, label: section.nav }));
  return [
    ...(hasAbout(data) ? [{ id: "about", label: "About" }] : []),
    ...sections,
  ].map((link) => ({ ...link, href: `${prefix}#${link.id}` }));
}

/** Colours, type, header and footer shared by a page and its project pages. */
export function PageShell({
  data,
  bar,
  nested = false,
  children,
}: {
  data: PageData;
  /** Notice above the page, for owners and the sample. */
  bar?: ReactNode;
  /** True on project pages, where menu links lead back to the main page. */
  nested?: boolean;
  children: ReactNode;
}) {
  const prefix = nested ? data.basePath : "";
  return (
    <>
      {/* Fills the space behind the page when it's scrolled past its ends. */}
      <style>{`html{background:${LOOKS[data.look].bg}}`}</style>
      <a href="#content" className="btn btn-brand skip-link">
        Skip to content
      </a>
      {bar}
      <div
        data-page
        data-look={data.look}
        data-type={data.typeface}
        style={{ ...lookVars(data.look, data.accent), ...typeVars(data.typeface) }}
        className="min-h-svh bg-bg text-ink"
      >
        <PageNav
          name={data.name}
          home={nested ? data.basePath : "#content"}
          links={menuLinks(data, prefix)}
          contact={canContact(data) ? `${prefix}#contact` : undefined}
        />
        <main id="content" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <footer className="band">
          <div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-8">
            <p>
              © {new Date().getFullYear()} {data.name}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link href="/signup" className="btn btn-accent min-h-11 px-4 text-[0.9375rem]">
                Create your page — free
              </Link>
              <MadeBy />
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
