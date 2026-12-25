"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CircleNotch, Eye, X } from "@/components/icons";

type Manifest = { handle: string; files: { path: string; bytes: number }[] };

const kb = (bytes: number) =>
  bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(bytes < 10240 ? 1 : 0)} KB`;

/**
 * Opens the copy that would be pushed, served straight from the database, so
 * it can be read before anything leaves this server.
 */
export function ExportPreview() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [open, setOpen] = useState(false);
  const [screen, setScreen] = useState<"computer" | "phone">("computer");

  // The file list is read each time the preview opens, so it always matches
  // what a push would send right now.
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const load = async () => {
      try {
        const response = await fetch("/api/preview/?manifest");
        const data = response.ok ? await response.json() : null;
        if (!cancelled && data) setManifest(data);
      } catch {
        // The list is a convenience; the preview itself still works.
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [open]);

  const close = () => {
    dialog.current?.close();
    setOpen(false);
    setManifest(null);
  };

  const width = screen === "phone" ? 390 : 1280;
  const scale = screen === "phone" ? 1 : 0.62;

  return (
    <>
      <button
        type="button"
        className="btn btn-line"
        onClick={() => {
          setManifest(null);
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        <Eye aria-hidden weight="bold" />
        Preview the copy
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="preview-title"
        onCancel={close}
        onClose={() => setOpen(false)}
        className="m-auto h-[min(92dvh,58rem)] w-[min(76rem,calc(100%-2rem))] rounded-2xl bg-white p-0 text-left"
      >
        <div className="flex h-full flex-col">
          <header className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line px-5 py-4">
            <h2 id="preview-title" className="heading text-xl">
              What would be pushed
            </h2>
            <p className="text-[0.9375rem] text-muted">
              Plain HTML, built from your page just now. Nothing has been sent
              anywhere yet.
            </p>
            <div className="ml-auto flex items-center gap-3">
              <div role="group" aria-label="Screen size" className="flex gap-1">
                {(["computer", "phone"] as const).map((size) => (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={screen === size}
                    onClick={() => setScreen(size)}
                    className="min-h-10 rounded-lg px-3 font-medium capitalize text-muted hover:text-ink aria-pressed:bg-ink aria-pressed:text-white"
                  >
                    {size}
                  </button>
                ))}
              </div>
              <a
                href="/api/preview/index.html"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-line min-h-10 px-3"
              >
                Open full size
                <ArrowUpRight aria-hidden weight="bold" />
              </a>
              <button
                type="button"
                aria-label="Close preview"
                onClick={close}
                className="btn btn-line min-h-10 px-3"
              >
                <X aria-hidden weight="bold" />
              </button>
            </div>
          </header>

          <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_17rem]">
            <div className="min-h-0 overflow-auto bg-wash p-4">
              <div
                className="mx-auto overflow-hidden rounded-xl border border-line bg-white"
                style={{ width: width * scale, height: 620 * scale }}
              >
                <iframe
                  src="/api/preview/index.html"
                  title="Preview of the copy that would be pushed"
                  className="origin-top-left border-0"
                  style={{
                    width,
                    height: 620,
                    transform: `scale(${scale})`,
                  }}
                />
              </div>
            </div>

            <aside className="min-h-0 overflow-y-auto border-t border-line px-5 py-4 lg:border-t-0 lg:border-l">
              <h3 className="font-semibold">Files</h3>
              {!manifest ? (
                <p className="mt-3 flex items-center gap-2 text-muted">
                  <CircleNotch aria-hidden weight="bold" className="spin" />
                  Building the copy…
                </p>
              ) : (
                <>
                  <p className="mt-1 text-[0.9375rem] text-muted">
                    {manifest.files.length} files,{" "}
                    {kb(manifest.files.reduce((sum, f) => sum + f.bytes, 0))} in
                    total, into{" "}
                    <code className="font-medium text-ink">
                      site/{manifest.handle}/
                    </code>
                  </p>
                  <ul className="mt-4 grid gap-1.5 text-[0.9375rem]">
                    {manifest.files.map((file) => (
                      <li
                        key={file.path}
                        className="flex items-baseline justify-between gap-3"
                      >
                        <span className="min-w-0 truncate font-medium" title={file.path}>
                          {file.path}
                        </span>
                        <span className="shrink-0 text-muted">{kb(file.bytes)}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </aside>
          </div>
        </div>
      </dialog>
    </>
  );
}
