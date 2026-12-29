"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { CircleNotch } from "@/components/icons";

/** A button that asks once before deleting something. */
export function DeleteDialog({
  what,
  title,
  detail,
  onConfirm,
  className,
  children,
}: {
  /** The kind of thing, used on the buttons: "project". */
  what: string;
  /** The question: "Delete “Roti Route”?" */
  title: string;
  detail: string;
  onConfirm: () => Promise<void> | void;
  className: string;
  children: ReactNode;
}) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => dialog.current?.showModal()}
      >
        {children}
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-detail`}
        className="m-auto w-[min(28rem,calc(100%-2.5rem))] rounded-2xl bg-[#100c28] p-6 text-left text-base font-normal whitespace-normal"
      >
        <h2 id={`${id}-title`} className="heading text-xl break-words">
          {title}
        </h2>
        <p id={`${id}-detail`} className="mt-2 text-muted">
          {detail}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            aria-disabled={busy}
            className="btn btn-danger"
            onClick={async () => {
              if (busy) return;
              setBusy(true);
              try {
                await onConfirm();
                dialog.current?.close();
              } finally {
                setBusy(false);
              }
            }}
          >
            {busy && <CircleNotch aria-hidden weight="bold" className="spin" />}
            Delete {what}
          </button>
          <button
            type="button"
            className="btn btn-line"
            onClick={() => dialog.current?.close()}
          >
            Keep it
          </button>
        </div>
      </dialog>
    </>
  );
}
