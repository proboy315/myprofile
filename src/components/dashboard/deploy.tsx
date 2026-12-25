"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { findRepos, saveRepo } from "@/actions/deploy";
import { setPublished } from "@/actions/page";
import { ActionButton } from "@/components/action-button";
import { deployNow } from "@/components/dashboard/deploy-host";
import { Form, FormMessage, SubmitButton } from "@/components/form";
import { ArrowUpRight, CircleNotch, Warning } from "@/components/icons";
import { LocalTime } from "@/components/local-time";

/** The shape `findRepos` returns. Declared here because the client can't
 * import the server-only module it comes from. */
type Repo = { fullName: string; branch: string };

type Found = { repos: Repo[] } | { error: string } | null;

/** Where the page is pushed, when it last went, and the button that sends it. */
export function DeployPanel({
  connected,
  envRepo,
  repo,
  last,
  pageUrl,
}: {
  /** GITHUB_TOKEN is set on the server. */
  connected: boolean;
  /** GITHUB_REPO is set, so there's nothing to choose. */
  envRepo: string | null;
  repo: string | null;
  last: {
    url: string | null;
    finishedAt: Date | string | null;
    behind: boolean;
    failed: boolean;
    error: string | null;
  } | null;
  pageUrl: string;
}) {
  // Only an explicit choice keeps the picker open. Once a repository is
  // saved, the panel re-renders with it and shows the button instead.
  const [editing, setEditing] = useState(false);
  const [found, setFound] = useState<Found>(null);
  const [searching, startSearch] = useTransition();
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const target = envRepo ?? repo;
  const showPicker = editing || !target;

  // Saving closes the picker, so the confirmation is shown by the button row
  // that takes its place.
  const chosen = useRef(target);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    if (target && target !== chosen.current) {
      setNotice(`Repository saved: ${target}`);
      chosen.current = target;
    }
  }, [target]);

  async function deploy() {
    if (!target || busy) return;
    setBusy(true);
    try {
      if ((await deployNow()) === "needsRepo") {
        setEditing(true);
        setFound(null);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      aria-labelledby="deploy-title"
      className="mt-8 rounded-2xl border border-line bg-wash p-6 sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
        <div className="max-w-[36rem]">
          <h2 id="deploy-title" className="heading text-2xl">
            Push it to GitHub
          </h2>
          <p className="mt-2 text-muted">
            {connected
              ? "Sends a plain HTML copy of your page, with its pictures and fonts, into your repository, so GitHub Pages can serve it on its own address."
              : "This server has no GitHub token yet, so there's nowhere to push. Add GITHUB_TOKEN to the environment variables and restart."}
          </p>
        </div>
        <div className="max-sm:text-left sm:text-right">
          <p className="text-[0.9375rem] text-muted">
            {last?.finishedAt ? (
              <>
                Last pushed{" "}
                <LocalTime
                  iso={new Date(last.finishedAt).toISOString()}
                  className="font-medium text-ink"
                />
              </>
            ) : (
              "Never pushed"
            )}
          </p>
          {last?.url && (
            <a
              href={last.url}
              target="_blank"
              rel="noopener noreferrer"
              className="link mt-1 inline-flex items-center gap-1 text-[0.9375rem] font-semibold break-all"
            >
              {last.url.replace(/^https?:\/\//, "")}
              <ArrowUpRight aria-hidden />
            </a>
          )}
        </div>
      </div>

      {last?.failed && last.error && (
        <p className="mt-5 flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/6 p-4 text-danger">
          <Warning aria-hidden weight="bold" className="mt-0.5 shrink-0" />
          The last push stopped: {last.error}
        </p>
      )}

      {!connected ? (
        <pre className="mt-6 overflow-x-auto rounded-xl bg-ink p-4 text-[0.9375rem] text-white/85">
          {`GITHUB_TOKEN=github_pat_...   # required
GITHUB_REPO=owner/name        # optional, skips the picker
GITHUB_BRANCH=main            # optional
GITHUB_SITE_DIR=site          # optional folder in the repo`}
        </pre>
      ) : showPicker && !envRepo ? (
        <div className="mt-6 rounded-xl border border-line bg-white p-5">
          <h3 className="font-semibold">Which repository?</h3>
          <p className="mt-1 text-[0.9375rem] text-muted">
            The one whose GitHub Pages site should carry your page. It goes into
            a folder of its own, so nothing else in the repository is touched.
          </p>
          {found === null && (
            <button
              type="button"
              className="btn btn-line mt-4"
              onClick={() =>
                startSearch(async () => {
                  const result = await findRepos();
                  setFound(
                    result.ok
                      ? { repos: result.repos }
                      : { error: result.message },
                  );
                })
              }
            >
              {searching && (
                <CircleNotch aria-hidden weight="bold" className="spin" />
              )}
              Find my repositories
            </button>
          )}
          {found && "error" in found && (
            <p className="mt-4 text-danger">{found.error}</p>
          )}
          {found && "repos" in found && (
            <Form action={saveRepo} className="mt-4 grid gap-4">
              <label className="block">
                <span className="sr-only">Repository</span>
                <select
                  name="githubRepo"
                  className="input"
                  defaultValue={repo ?? ""}
                >
                  <option value="">Choose one…</option>
                  {found.repos.map((item) => (
                    <option key={item.fullName} value={item.fullName}>
                      {item.fullName} ({item.branch})
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <SubmitButton pendingLabel="Saving">
                  Save repository
                </SubmitButton>
                <FormMessage />
              </div>
            </Form>
          )}
        </div>
      ) : (
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
          <button
            type="button"
            onClick={deploy}
            disabled={busy}
            className="btn btn-ink min-h-13 px-7"
          >
            {busy && <CircleNotch aria-hidden weight="bold" className="spin" />}
            {last?.url ? "Push the latest version" : "Deploy to GitHub"}
          </button>
          <button
            type="button"
            className="btn btn-line min-h-13 px-6"
            onClick={() => setPreview(true)}
          >
            Preview first
          </button>
          {!envRepo && target && (
            <button
              type="button"
              className="link font-medium"
              onClick={() => {
                setEditing(true);
                setFound(null);
              }}
            >
              Change repository ({target})
            </button>
          )}
          {notice && (
            <p role="status" className="font-medium text-good">
              {notice}
            </p>
          )}
          {last?.behind && (
            <p className="font-medium text-danger">
              You&rsquo;ve edited the page since the last push.
            </p>
          )}
        </div>
      )}

      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Preview before pushing"
          className="fixed inset-0 z-50 grid place-items-center bg-ink/80 p-4"
          onKeyDown={(event) => event.key === "Escape" && setPreview(false)}
        >
          <div className="flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-white">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
              <div>
                <p className="font-semibold">Preview before you push</p>
                <p className="text-[0.9375rem] text-muted">This is how the page looks. Nothing has been sent to GitHub yet.</p>
              </div>
              <div className="flex gap-2">
                <a href={pageUrl} target="_blank" rel="noopener noreferrer" className="btn btn-line">Open in a tab</a>
                <button type="button" className="btn btn-ink" onClick={() => setPreview(false)}>Close preview</button>
              </div>
            </div>
            <iframe src={`${pageUrl}?framed`} title="Preview of your page" className="w-full flex-1 border-0" />
          </div>
        </div>
      )}

      {connected && (
        <p className="mt-4 text-[0.9375rem] text-muted">
          Your page on this app stays at{" "}
          <a href={pageUrl} className="link font-medium text-ink">
            {pageUrl}
          </a>
          . Pushing makes a second copy that lives in your repository.
        </p>
      )}
    </section>
  );
}

/** Publishes the page here, then pushes it when GitHub is set up. */
export function PublishButton() {
  return (
    <ActionButton
      action={async () => {
        await setPublished(true);
        await deployNow();
      }}
      pendingLabel="Publishing"
      className="btn btn-accent min-h-13 px-6"
    >
      Publish page
    </ActionButton>
  );
}
