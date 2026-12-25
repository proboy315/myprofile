"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { deployFinish, deployPush, startDeploy } from "@/actions/deploy";
import { DeployOverlay, type Phase } from "@/components/dashboard/deploy-overlay";

/**
 * The deploying screen lives here, in the dashboard layout, rather than next to
 * the button that started it. Publishing re-renders the overview and unmounts
 * the publish button, which would otherwise take the screen with it mid-push.
 */
type Store = { phase: Phase; repo: string };

let store: Store = { phase: { step: "idle" }, repo: "" };
const listeners = new Set<() => void>();

const set = (next: Partial<Store>) => {
  store = { ...store, ...next };
  listeners.forEach((listener) => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Pushes the signed-in person's page to their repository, one file at a time. */
export async function deployNow(): Promise<"live" | "failed" | "needsRepo"> {
  if (store.phase.step === "running") return "failed";
  set({ phase: { step: "running", stage: "read", pushed: 0, total: 0 } });

  const stop = (message: string) => {
    set({ phase: { step: "failed", message } });
    return "failed" as const;
  };

  try {
    const start = await startDeploy();
    if (!start.ok) {
      if (start.needsRepo) {
        set({ phase: { step: "idle" } });
        return "needsRepo";
      }
      return stop(start.message);
    }
    set({ repo: start.repo });
    set({ phase: { step: "running", stage: "pack", pushed: 0, total: start.total } });

    for (;;) {
      const step = await deployPush(start.id);
      if (!step.ok) return stop(step.message);
      set({
        phase: { step: "running", stage: "pack", pushed: step.pushed, total: step.total },
      });
      if (step.done) break;
    }

    set({ phase: { step: "running", stage: "commit", pushed: 0, total: 0 } });
    const end = await deployFinish(start.id);
    if (!end.ok) return stop(end.message);
    set({ phase: { step: "live", url: end.url } });
    return "live";
  } catch {
    return stop(
      "The connection dropped while deploying. Nothing was lost; try again.",
    );
  }
}

export function DeployHost() {
  const current = useSyncExternalStore(
    subscribe,
    () => store,
    () => store,
  );
  const router = useRouter();
  const wasLive = useRef(false);
  useEffect(() => {
    // The panel behind the screen reads the last push from the server, so it
    // needs a refresh once one lands.
    const live = current.phase.step === "live";
    if (live && !wasLive.current) router.refresh();
    wasLive.current = live;
  }, [current.phase.step, router]);

  useEffect(() => {
    // Keep the page behind it from scrolling while the screen is up.
    document.body.style.overflow =
      current.phase.step === "idle" ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [current.phase.step]);

  return (
    <DeployOverlay
      phase={current.phase}
      repo={current.repo}
      onClose={() => set({ phase: { step: "idle" } })}
    />
  );
}
