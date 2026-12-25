"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import { Check } from "@/components/icons";

type Toast = { id: number; text: string } | null;

let toastNow: Toast = null;
let timer: ReturnType<typeof setTimeout>;
const listeners = new Set<() => void>();

function show(next: Toast) {
  toastNow = next;
  listeners.forEach((listener) => listener());
}

/** Says what just happened, briefly, at the bottom of the window. */
export function toast(text: string) {
  clearTimeout(timer);
  show({ id: Date.now(), text });
  timer = setTimeout(() => show(null), 4000);
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Messages an action can ask for by redirecting to `?notice=added`. */
const NOTICES: Record<string, string> = {
  added: "Added to your page",
  saved: "Changes saved",
  deleted: "Deleted",
};

export function Toaster() {
  const current = useSyncExternalStore(
    subscribe,
    () => toastNow,
    () => null,
  );
  const notice = useSearchParams().get("notice");

  useEffect(() => {
    if (!notice) return;
    if (Object.hasOwn(NOTICES, notice)) toast(NOTICES[notice]);
    // Drop the parameter so a reload doesn't repeat the message.
    window.history.replaceState(null, "", window.location.pathname);
  }, [notice]);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-40 grid justify-items-center px-5"
    >
      {current && (
        <p
          key={current.id}
          className="toast flex items-center gap-2 rounded-xl bg-ink px-5 py-3 font-medium text-white shadow-xl"
        >
          <Check aria-hidden weight="bold" className="text-brand" />
          {current.text}
        </p>
      )}
    </div>
  );
}
