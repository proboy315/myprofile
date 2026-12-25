"use client";

import { useState } from "react";
import { Check, Copy } from "@/components/icons";
import { toast } from "@/components/toaster";

/** Copies the whole guide as plain text, for pasting into an agent or a doc. */
export function CopyGuide({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-ink"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
        } catch {
          const area = document.createElement("textarea");
          area.value = text;
          area.style.cssText = "position:fixed;opacity:0";
          document.body.append(area);
          area.select();
          document.execCommand("copy");
          area.remove();
        }
        setDone(true);
        toast("Full guide copied");
        setTimeout(() => setDone(false), 2500);
      }}
    >
      {done ? (
        <Check aria-hidden weight="bold" />
      ) : (
        <Copy aria-hidden weight="bold" />
      )}
      {done ? "Copied" : "Copy all instructions"}
    </button>
  );
}
