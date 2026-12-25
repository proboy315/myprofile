"use client";

import { useEffect, useState } from "react";
import { List, X } from "@/components/icons";
import { cx } from "@/lib/cx";

export type MenuLink = { id: string; href: string; label: string };

/** The section crossing the middle of the window, if any. */
function useCurrentSection(ids: string) {
  const [current, setCurrent] = useState("");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          setCurrent((id) =>
            isIntersecting ? target.id : id === target.id ? "" : id,
          );
        }
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    for (const id of ids.split(" ")) {
      const section = id && document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [ids]);
  return current;
}

export function PageNav({
  name,
  home,
  links,
  contact,
}: {
  name: string;
  home: string;
  links: MenuLink[];
  contact?: string;
}) {
  const [open, setOpen] = useState(false);
  const current = useCurrentSection(links.map((link) => link.id).join(" "));

  return (
    <header
      className="sticky top-0 z-20 border-b border-line bg-bg"
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <div className="shell flex h-[4.5rem] items-center justify-between gap-6">
        <a href={home} className="heading min-w-0 truncate text-xl [text-wrap:nowrap]!" dir="auto">
          {name}
          <span className="text-accent">.</span>
        </a>

        <nav aria-label="Sections" className="hidden gap-7 lg:flex">
          {links.map((link) => (
            <a
              key={link.id}
              href={link.href}
              aria-current={current === link.id ? "location" : undefined}
              className={cx(
                "font-medium underline decoration-2 underline-offset-8 transition-colors",
                current === link.id
                  ? "decoration-accent"
                  : "decoration-transparent hover:decoration-line",
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {contact && (
            <a href={contact} className="btn btn-ink max-sm:hidden">
              Get in touch
            </a>
          )}
          {links.length > 0 && (
            <button
              type="button"
              aria-expanded={open}
              aria-controls="page-menu"
              onClick={() => setOpen(!open)}
              className="btn btn-line lg:hidden"
            >
              {open ? (
                <X aria-hidden weight="bold" />
              ) : (
                <List aria-hidden weight="bold" />
              )}
              Menu
            </button>
          )}
        </div>
      </div>

      <nav
        id="page-menu"
        aria-label="Sections"
        hidden={!open}
        className="absolute inset-x-0 top-full border-b border-line bg-bg pb-6 lg:hidden"
      >
        <ul className="shell">
          {[
            ...links,
            ...(contact
              ? [{ id: "contact", href: contact, label: "Get in touch" }]
              : []),
          ].map((link) => (
            <li key={link.id} className="border-t border-line first:border-0">
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className="heading block py-4 text-2xl"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
