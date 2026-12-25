"use client";

import { useEffect, useRef } from "react";
import {
  ArrowUpRight,
  Check,
  CircleNotch,
  Warning,
} from "@/components/icons";
import { cx } from "@/lib/cx";

export type Stage = "read" | "pack" | "commit" | "live";

export type Phase =
  | { step: "idle" }
  | { step: "running"; stage: Stage; pushed: number; total: number }
  | { step: "live"; url: string }
  | { step: "failed"; message: string };

const STAGES: { key: Stage; label: string; note: string }[] = [
  {
    key: "read",
    label: "Reading your page",
    note: "Everything that's on it right now",
  },
  {
    key: "pack",
    label: "Packing the files",
    note: "Page, projects, pictures and fonts",
  },
  {
    key: "commit",
    label: "Committing to GitHub",
    note: "One commit holding all of it",
  },
  { key: "live", label: "Going live", note: "Pointing the branch at it" },
];

/** How far the bar has got. Only real steps count; no time is shown. */
function fraction(phase: Phase) {
  if (phase.step === "live") return 1;
  if (phase.step !== "running") return 0;
  if (phase.stage === "read") return 0.06;
  if (phase.stage === "pack") {
    return 0.1 + 0.8 * (phase.total ? phase.pushed / phase.total : 0);
  }
  return phase.stage === "commit" ? 0.92 : 0.98;
}

function Marker({ state }: { state: "done" | "active" | "failed" | "todo" }) {
  return (
    <span
      aria-hidden
      className={cx(
        "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2",
        state === "done" && "border-[#e4c16f] bg-[#e4c16f] text-[#12111a]",
        state === "active" && "border-[#e4c16f] text-[#e4c16f]",
        state === "failed" && "border-[#e5132b] bg-[#e5132b] text-white",
        state === "todo" && "border-white/25 text-transparent",
      )}
    >
      {state === "done" ? (
        <Check weight="bold" className="size-3.5" />
      ) : state === "failed" ? (
        <Warning weight="bold" className="size-3.5" />
      ) : state === "active" ? (
        <CircleNotch weight="bold" className="spin size-3.5" />
      ) : (
        <span className="size-1.5 rounded-full bg-current" />
      )}
    </span>
  );
}

/**
 * The full-screen deploying screen. It names the step that has really
 * happened, and never counts seconds, so it can't claim progress it doesn't
 * have.
 */
export function DeployOverlay({
  phase,
  repo,
  onClose,
}: {
  phase: Phase;
  repo: string;
  onClose: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const running = phase.step === "running";
  const done = phase.step === "live";
  const failed = phase.step === "failed";
  const reached = STAGES.findIndex(
    (stage) => phase.step === "running" && stage.key === phase.stage,
  );

  useEffect(() => {
    if (phase.step === "idle") return;
    panel.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !running) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase.step, running, onClose]);

  if (phase.step === "idle") return null;

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#07070a]/94 px-5 py-10 text-[#f6f6fb]"
      aria-busy={running}
    >
      <div
        ref={panel}
        tabIndex={-1}
        role={running ? "status" : "dialog"}
        aria-label={running ? "Deploying your page" : undefined}
        className="w-full max-w-[34rem] rounded-2xl border border-white/12 bg-[#12111a] p-7 outline-none sm:p-10"
      >
        <p className="text-[0.8125rem] font-semibold tracking-[0.18em] text-[#e4c16f] uppercase break-all">
          {repo}
        </p>
        <h2 className="display mt-3 text-[clamp(2.5rem,9vw,4.5rem)]">
          {running ? "Deploying" : done ? "Live" : "Stopped"}
        </h2>

        <div
          className="mt-7 h-1.5 overflow-hidden rounded-full bg-white/12"
          role="progressbar"
          aria-valuenow={Math.round(fraction(phase) * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Deployment progress"
        >
          <div
            className={cx(
              "h-full rounded-full transition-[width] duration-500 ease-out",
              failed ? "bg-[#e5132b]" : "bg-[#e4c16f]",
            )}
            style={{ width: `${fraction(phase) * 100}%` }}
          />
        </div>

        <ol className="mt-8 grid gap-4">
          {STAGES.map((stage, i) => {
            const state = failed
              ? i < reached
                ? "done"
                : i === reached
                  ? "failed"
                  : "todo"
              : done || i < reached
                ? "done"
                : i === reached
                  ? "active"
                  : "todo";
            return (
              <li key={stage.key} className="flex items-start gap-3.5">
                <Marker state={state} />
                <span>
                  <span
                    className={cx(
                      "block font-semibold",
                      state === "todo" && "text-white/45",
                    )}
                  >
                    {stage.label}
                  </span>
                  <span className="block text-[0.9375rem] text-white/55">
                    {stage.note}
                  </span>
                </span>
              </li>
            );
          })}
        </ol>

        {done && (
          <div className="mt-9 rounded-xl border border-white/12 bg-white/5 p-5">
            <p className="text-white/60">Your page is now in your repository at</p>
            <p className="mt-1 text-lg font-semibold break-all">{phase.url}</p>
            <p className="mt-3 text-[0.9375rem] text-white/55">
              GitHub Pages has to be switched on for that repository once, under
              Settings → Pages. Its first build takes a minute or two.
            </p>
          </div>
        )}
        {failed && (
          <p className="mt-8 rounded-xl border border-[#e5132b]/40 bg-[#e5132b]/10 p-4 text-[#ffd9dd]">
            {phase.message}
          </p>
        )}

        {!running && (
          <div className="mt-8 flex flex-wrap gap-3">
            {done && (
              <a
                href={phase.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-accent min-h-12 px-6"
              >
                Open the live page
                <ArrowUpRight aria-hidden weight="bold" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className={cx(
                "btn min-h-12 px-6",
                done ? "btn-line" : "btn-accent",
              )}
            >
              {done ? "Close" : "Back to the dashboard"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
