import Link from "next/link";
import type { ReactNode } from "react";
import { setPublished } from "@/actions/page";
import { ActionButton } from "@/components/action-button";
import { BRAND, credit } from "@/lib/brand";
import { cx } from "@/lib/cx";

/** Sits above a page in the app's own colours, so it never looks like content. */
function Bar({ children }: { children: ReactNode }) {
  return (
    <aside
      aria-label="About this page"
      className="bg-[#07070a] text-[#f6f6fb] [--ink:#f6f6fb]"
    >
      <div className="shell flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-2.5 text-[0.9375rem]">
        {children}
      </div>
    </aside>
  );
}

const small = "btn min-h-10 px-4 py-1.5";

/** On the example page, so nobody mistakes it for a real person. */
export function SampleBar() {
  return (
    <Bar>
      <p>
        This is an example page. The person and the work are made up, and the
        tool that made it was developed by {BRAND.author} ({BRAND.authorAlias}).
      </p>
      <Link href="/signup" className={cx(small, "btn-brand")}>
        Make your own
      </Link>
    </Bar>
  );
}

/** Shown to the owner of a draft or live page, and to nobody else. */
export function OwnerBar({ published }: { published: boolean }) {
  return (
    <Bar>
      <p>
        {published
          ? "This is your live page. Only you see this bar."
          : "This is a draft. Only you can see it."}
      </p>
      <div className="flex items-center gap-4">
        <Link href="/dashboard" className="link font-medium">
          Edit
        </Link>
        {!published && (
          <ActionButton
            action={setPublished.bind(null, true)}
            pendingLabel="Publishing"
            className={cx(small, "btn-brand")}
          >
            Publish
          </ActionButton>
        )}
      </div>
    </Bar>
  );
}

/** The credit line at the foot of every page this app makes. */
export function MadeBy() {
  return (
    <p className="text-muted">
      {credit} ·{" "}
      <a
        href={BRAND.site}
        className="link text-ink"
        rel="author"
        target="_blank"
      >
        shahan.is-a.dev
      </a>
    </p>
  );
}
