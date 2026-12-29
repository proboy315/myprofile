"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { useRef, type ReactNode } from "react";
import { signOut } from "@/actions/auth";
import { ActionButton } from "@/components/action-button";
import { CircleNotch, Eye, List, SignOut, X } from "@/components/icons";
import { Wordmark } from "@/components/wordmark";
import { BRAND } from "@/lib/brand";
import { cx } from "@/lib/cx";

export type NavItem = {
  href: string;
  label: string;
  icon: ReactNode;
  count?: number;
  /** Shows the count as something new to look at. */
  alert?: boolean;
};

type Props = { groups: NavItem[][]; pageHref: string; published: boolean };

function Trailing({ count, alert }: Pick<NavItem, "count" | "alert">) {
  const { pending } = useLinkStatus();
  if (pending) return <CircleNotch aria-hidden weight="bold" className="spin ml-auto" />;
  if (!count) return null;
  return (
    <span
      className={cx(
        "ml-auto text-[0.9375rem]",
        alert ? "rounded-full bg-ink px-2 font-semibold text-white" : "text-muted",
      )}
    >
      {count}
      <span className="sr-only">{alert ? " unread" : " added"}</span>
    </span>
  );
}

function Menu({ groups, pageHref, published }: Props) {
  const pathname = usePathname();
  const isCurrent = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  return (
    <>
      <nav aria-label="Dashboard" className="grid gap-6">
        {groups.map((items, i) => (
          <ul key={i} className="grid gap-0.5">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isCurrent(item.href) ? "page" : undefined}
                  className="flex min-h-11 items-center gap-3 rounded-lg px-3 font-medium transition-colors hover:bg-white/10 aria-[current=page]:bg-[#7c3aed] aria-[current=page]:text-white aria-[current=page]:font-bold [&_svg]:size-5 [&_svg]:shrink-0"
                >
                  {item.icon}
                  {item.label}
                  <Trailing count={item.count} alert={item.alert} />
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </nav>

      <div className="mt-auto grid gap-0.5 border-t border-line pt-4">
        <Link
          href={pageHref}
          className="flex min-h-11 items-center gap-3 rounded-lg px-3 font-medium hover:bg-ink/6"
        >
          <Eye aria-hidden className="size-5" />
          {published ? "View live page" : "Preview draft"}
        </Link>
        <ActionButton
          action={signOut}
          pendingLabel="Signing out"
          className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left font-medium hover:bg-ink/6"
        >
          <SignOut aria-hidden className="size-5" />
          Sign out
        </ActionButton>
      </div>
    </>
  );
}

export function DashboardNav(props: Props) {
  const drawer = useRef<HTMLDialogElement>(null);
  const close = () => drawer.current?.close();
  const home = (
    <Link
      href="/dashboard"
      aria-label={`${BRAND.product} ${BRAND.productWord}, dashboard`}
      className="[--dot:#a78bfa]"
    >
      <Wordmark />
    </Link>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-svh flex-col gap-8 overflow-y-auto border-r border-white/10 bg-[#0d0719] px-4 py-7 text-[#f4efff] [--accent:#a78bfa] [--dot:#a78bfa] [--edge:rgb(255_255_255/0.28)] [--ink:#f4efff] [--line:rgb(255_255_255/0.14)] [--muted:#bda9de] lg:flex">
        <div className="px-3">{home}</div>
        <Menu {...props} />
      </aside>

      <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-white/10 bg-[#0d0719] px-5 text-[#f4efff] [--accent:#a78bfa] [--dot:#a78bfa] [--edge:rgb(255_255_255/0.28)] [--ink:#f4efff] [--line:rgb(255_255_255/0.14)] [--muted:#bda9de] lg:hidden">
        {home}
        <button
          type="button"
          className="btn btn-line min-h-11"
          onClick={() => drawer.current?.showModal()}
        >
          <List aria-hidden weight="bold" />
          Menu
        </button>
      </header>

      <dialog
        ref={drawer}
        aria-label="Menu"
        className="m-0 ml-auto h-dvh max-h-none w-[min(20rem,86vw)] max-w-none bg-[#0d0719] text-[#f4efff] [--accent:#a78bfa] [--dot:#a78bfa] [--edge:rgb(255_255_255/0.28)] [--ink:#f4efff] [--line:rgb(255_255_255/0.14)] [--muted:#bda9de] lg:hidden"
        onClick={(event) => {
          // A press on the backdrop, or on any link, closes the drawer.
          const target = event.target as Element;
          if (target === drawer.current || target.closest("a")) close();
        }}
      >
        <div className="flex min-h-full flex-col gap-5 p-4">
          <button
            type="button"
            aria-label="Close menu"
            onClick={close}
            className="btn btn-line min-h-11 self-end px-3"
          >
            <X aria-hidden weight="bold" />
          </button>
          <Menu {...props} />
        </div>
      </dialog>
    </>
  );
}
