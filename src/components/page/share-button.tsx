"use client";

import { useState } from "react";
import { Check, ShareNetwork } from "@/components/icons";

/**
 * Visitor-facing share: native share sheet where available, otherwise
 * copy-the-link with confirmation. The Linktree pattern — a page people
 * can pass around in one tap, no account, no fuss.
 */
export function ShareButton({ name }: { name: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href.split("#")[0] ?? window.location.href;
    const shareData = { title: name, text: name, url };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // Cancelled or refused — fall through to copy.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const area = document.createElement("textarea");
      area.value = url;
      area.style.cssText = "position:fixed;opacity:0";
      document.body.append(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={share}
      className="btn btn-line min-h-11 px-4 text-[0.9375rem]"
      aria-live="polite"
    >
      {copied ? (
        <Check aria-hidden weight="bold" className="text-[light-dark(#1d9a54,#62e596)]" />
      ) : (
        <ShareNetwork aria-hidden />
      )}
      {copied ? "Link copied" : "Share"}
    </button>
  );
}
