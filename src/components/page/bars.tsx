import Link from "next/link";
import type { ReactNode } from "react";
import { setPublished } from "@/actions/page";
import { ActionButton } from "@/components/action-button";
import { BRAND } from "@/lib/brand";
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

/** On PROBOY's own page, so it says who made it instead of claiming a draft. */
export function AuthorBar() {
  return (
    <Bar>
      <p>
        This is {BRAND.author}&rsquo;s own page, built with {BRAND.product}{" "}
        {BRAND.productWord}.
      </p>
      <Link href="/signup" className={cx(small, "btn-brand")}>
        Make your own
      </Link>
    </Bar>
  );
}

/** Clearly fictional sample, not a user account. */
export function SampleBar() {
  return <Bar><p>This is a sample. The person and the work are made up.</p><Link href="/signup" className={cx(small, "btn-brand")}>Make your own</Link></Bar>;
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
      <div className="-mx-1 flex items-center gap-4 overflow-x-auto px-1">
        <Link href="/dashboard/profile" className="link shrink-0 font-medium">
          Edit profile
        </Link>
        <Link href="/dashboard/projects/new" className="link shrink-0 font-medium">
          Add project
        </Link>
        <Link href="/dashboard/messages" className="link shrink-0 font-medium">
          Messages
        </Link>
        <Link href="/dashboard/appearance" className="link shrink-0 font-medium">
          Appearance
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
    <p className="max-w-[36em] text-muted">
      This page was made with {BRAND.product} {BRAND.productWord}. This tool was
      developed by{" "}
      <a href={BRAND.site} className="link text-ink" rel="author" target="_blank">
        {BRAND.author} ({BRAND.authorAlias})
      </a>{" "}
      · <Link href="/proboy" className="link text-ink">his portfolio</Link>
    </p>
  );
}
