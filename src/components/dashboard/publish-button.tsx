"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setPublished } from "@/actions/page";
import { CircleNotch } from "@/components/icons";

/**
 * The one big Publish button. Tap → short loading state → the live page
 * opens. No technical steps, no choices, nothing else to understand —
 * the same pattern Linktree/Carrd use: press publish, see your page.
 *
 * AI-NOTE: users must never see how saving works underneath. Keep this
 * button dumb and friendly; the storage details live in src/lib/store.ts
 * and docs/AI_NOTES.md, not in the UI.
 */
export function PublishButton({
  handle,
  published,
}: {
  handle: string;
  published: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [, start] = useTransition();

  function toggle() {
    if (busy) return;
    setBusy(true);
    start(async () => {
      try {
        await setPublished(!published);
        if (!published) {
          // Opening the live page is the reward and the proof it worked.
          router.push(`/${handle}`);
          router.refresh();
          return;
        }
        router.refresh();
      } finally {
        setBusy(false);
      }
    });
  }

  if (published) {
    return (
      <button
        type="button"
        onClick={toggle}
        disabled={busy}
        className="btn btn-line min-h-13 px-6"
        aria-busy={busy}
      >
        {busy && <CircleNotch aria-hidden weight="bold" className="spin" />}
        {busy ? "Hiding…" : "Hide page"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      className="btn btn-accent min-h-13 px-7 text-base"
      aria-busy={busy}
      aria-live="polite"
    >
      {busy && <CircleNotch aria-hidden weight="bold" className="spin" />}
      {busy ? "Publishing…" : "Publish my page"}
    </button>
  );
}
