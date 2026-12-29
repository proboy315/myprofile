"use client";

import { useState } from "react";
import { Check } from "@/components/icons";
import type { ItemKind } from "@/lib/kinds";
import { cx } from "@/lib/cx";
import { SECTIONS } from "@/lib/sections";

/**
 * Which parts of the page show up. Switching one off hides it and its nav
 * entry, but keeps whatever is already in it, so nothing is lost by trying.
 */
export function SectionPicker({ initial }: { initial: ItemKind[] }) {
  const [on, setOn] = useState<ItemKind[]>(initial);
  const toggle = (kind: ItemKind) =>
    setOn(on.includes(kind) ? on.filter((k) => k !== kind) : [...on, kind]);

  return (
    <fieldset>
      <legend className="font-semibold">
        What goes on your page{" "}
        <span className="font-normal text-muted">
          ({on.length} of {SECTIONS.length} on)
        </span>
      </legend>
      <p className="mt-1 text-[0.9375rem] text-muted">
        Turn off anything you don&rsquo;t need. Empty sections never show, and
        you can switch these back on later.
      </p>
      {/* The checked kinds are what the form submits. */}
      {on.map((kind) => (
        <input key={kind} type="hidden" name="sections" value={kind} />
      ))}
      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {SECTIONS.map((section) => {
          const checked = on.includes(section.kind);
          return (
            <label
              key={section.kind}
              className={cx(
                "flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition-colors",
                checked
                  ? "border-ink bg-wash"
                  : "border-line hover:border-edge",
              )}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggle(section.kind)}
                className="sr-only"
              />
              <span
                aria-hidden
                className={cx(
                  "mt-0.5 grid size-5 shrink-0 place-items-center rounded-[0.3rem] border-2",
                  checked
                    ? "border-ink bg-ink text-white"
                    : "border-edge bg-[#100c28]",
                )}
              >
                {checked && <Check weight="bold" className="size-3" />}
              </span>
              <span>
                <span className="block font-semibold">{section.label}</span>
                <span className="mt-0.5 block text-[0.9375rem] leading-snug text-muted">
                  {section.about}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
