"use client";

import { useHost } from "@/components/address";
import { Copy } from "@/components/icons";
import { toast } from "@/components/toaster";

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Pages shown inside another site can be refused the clipboard. The older
    // command still works there.
    const area = document.createElement("textarea");
    area.value = text;
    area.style.cssText = "position:fixed;opacity:0";
    document.body.append(area);
    area.select();
    const done = document.execCommand("copy");
    area.remove();
    return done;
  }
}

/** The page's public address, with a button to copy it. */
export function CopyLink({ handle, host }: { handle: string; host: string }) {
  const shownHost = useHost(host);
  return (
    <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-lg">
      <span className="min-w-0 break-all">
        {shownHost}/<b>{handle}</b>
      </span>
      <button
        type="button"
        className="link inline-flex items-center gap-1.5 text-base font-semibold"
        onClick={async () => {
          const copied = await copy(`${window.location.origin}/${handle}`);
          toast(copied ? "Link copied" : "Select the address and copy it");
        }}
      >
        <Copy aria-hidden />
        Copy link
      </button>
    </p>
  );
}
