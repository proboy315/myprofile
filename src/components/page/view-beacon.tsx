"use client";

import { useEffect } from "react";

/** Tells the app a page was read. Sends nothing about the reader. */
export function ViewBeacon({ handle }: { handle: string }) {
  useEffect(() => {
    const body = JSON.stringify({ handle });
    if (navigator.sendBeacon) {
      navigator.sendBeacon(
        "/api/view",
        new Blob([body], { type: "text/plain" }),
      );
    } else {
      fetch("/api/view", {
        method: "POST",
        body,
        keepalive: true,
        headers: { "Content-Type": "text/plain" },
      }).catch(() => {});
    }
  }, [handle]);
  return null;
}
