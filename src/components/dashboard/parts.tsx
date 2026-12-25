import Link from "next/link";
import type { ReactNode } from "react";
import { FormMessage, SubmitButton } from "@/components/form";

/** Heading at the top of a dashboard page, with room for its main action. */
export function PageTitle({
  title,
  about,
  children,
}: {
  title: string;
  about?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-start justify-between gap-x-10 gap-y-5">
      <div className="max-w-[40rem]">
        <h1 className="heading text-[2rem] lg:text-[2.5rem]">{title}</h1>
        {about && <p className="mt-2 text-lg text-muted">{about}</p>}
      </div>
      {children}
    </header>
  );
}

/** Group of related fields with its own heading. */
export function FieldGroup({
  id,
  title,
  about,
  children,
}: {
  id?: string;
  title: string;
  about?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="grid scroll-mt-24 gap-x-12 gap-y-6 border-t border-line pt-9 md:grid-cols-[13rem_minmax(0,1fr)]"
    >
      <div>
        <h2 className="heading text-xl">{title}</h2>
        {about && <p className="mt-1.5 text-[0.9375rem] text-muted">{about}</p>}
      </div>
      <div className="grid grid-cols-1 gap-6">{children}</div>
    </section>
  );
}

/** Stays in reach at the bottom of long forms. */
export function SaveBar({
  label,
  cancelHref,
  children,
}: {
  label: string;
  cancelHref?: string;
  children?: ReactNode;
}) {
  return (
    <div className="save-bar -mx-5 mt-10 px-5 py-4 lg:-mx-12 lg:px-12">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <SubmitButton pendingLabel="Saving">{label}</SubmitButton>
        {cancelHref && (
          <Link href={cancelHref} data-leave className="btn btn-line">
            Cancel
          </Link>
        )}
        <FormMessage />
        {children && <div className="ml-auto">{children}</div>}
      </div>
    </div>
  );
}
