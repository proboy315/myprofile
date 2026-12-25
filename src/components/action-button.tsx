"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { CircleNotch } from "@/components/icons";

/** A one-press server action. It's a real form, so it works before scripts load. */
export function ActionButton({
  action,
  pendingLabel,
  className,
  children,
}: {
  action: () => Promise<void>;
  pendingLabel: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <form action={action} className="contents">
      <Inner pendingLabel={pendingLabel} className={className}>
        {children}
      </Inner>
    </form>
  );
}

function Inner({
  pendingLabel,
  className,
  children,
}: {
  pendingLabel: string;
  className: string;
  children: ReactNode;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" aria-disabled={pending} className={className}>
      {pending ? (
        <>
          <CircleNotch aria-hidden weight="bold" className="spin" />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </button>
  );
}
