"use server";

import { refresh } from "next/cache";
import { recordEvent } from "@/lib/analytics";
import { exportSite } from "@/lib/export";
import {
  branchHead,
  createBlob,
  createCommit,
  createTree,
  githubConnected,
  listRepos,
  pagesBase,
  parseRepo,
  updateBranch,
  type Repo,
} from "@/lib/github";
import { getPage, requireAccount } from "@/lib/queries";
import { siteOrigin } from "@/lib/request";
import {
  deleteDeploy,
  mutate,
  newId,
  now,
  putDeploy,
  readDb,
  readDeploy,
} from "@/lib/store";
import { failed, isId, saved, type FormState } from "@/lib/validation";

export type { Repo } from "@/lib/github";

/** Folder in the repository that holds the exported pages. */
const dir = () => process.env.GITHUB_SITE_DIR?.trim() || "site";
const branch = () => process.env.GITHUB_BRANCH?.trim() || "main";

export type DeployStart =
  | { ok: true; id: string; total: number; repo: string }
  | { ok: false; message: string; needsRepo?: boolean };
export type DeployStep =
  | { ok: true; pushed: number; total: number; done: boolean }
  | { ok: false; message: string };
export type DeployEnd = { ok: true; url: string } | { ok: false; message: string };

const message = (error: unknown) =>
  error instanceof Error ? error.message : "Something went wrong.";

export async function findRepos(): Promise<
  { ok: true; repos: Repo[] } | { ok: false; message: string }
> {
  await requireAccount();
  try {
    const repos = await listRepos();
    return repos.length
      ? { ok: true, repos }
      : {
          ok: false,
          message:
            "That token can't see any repositories. Give it access to the one you want, then try again.",
        };
  } catch (error) {
    return { ok: false, message: message(error) };
  }
}

export async function saveRepo(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const { portfolio } = await requireAccount();
  const value = String(form.get("githubRepo") ?? "").trim();
  if (!value) return failed("Choose a repository first.");
  try {
    parseRepo(value);
  } catch (error) {
    return failed(message(error), { githubRepo: message(error) });
  }
  await mutate((db) => {
    const page = db.portfolios.find((row) => row.id === portfolio.id);
    if (page) Object.assign(page, { githubRepo: value, updatedAt: now() });
  });
  refresh();
  return saved("Repository saved");
}

/** Loads a deploy run and checks it belongs to the signed-in person. */
async function own(id: string) {
  const { portfolio } = await requireAccount();
  if (!isId(id)) return null;
  const db = await readDb();
  const deploy = db.deploys.find(
    (row) => row.id === id && row.portfolioId === portfolio.id,
  );
  return deploy ? { portfolio, deploy } : null;
}

async function fail(id: string, error: unknown) {
  await mutate((db) => {
    const deploy = db.deploys.find((row) => row.id === id);
    if (deploy) {
      Object.assign(deploy, {
        stage: "failed",
        error: message(error),
        finishedAt: now(),
      });
    }
  });
  return { ok: false as const, message: message(error) };
}

/** Builds the files for this page and stores them, ready to push one by one. */
export async function startDeploy(): Promise<DeployStart> {
  const { portfolio } = await requireAccount();
  const repo = portfolio.githubRepo ?? process.env.GITHUB_REPO?.trim() ?? "";
  if (!repo) return { ok: false, message: "", needsRepo: true };

  const page = await getPage(portfolio.handle);
  if (!page) return { ok: false, message: "That page couldn't be read. Try again." };

  let files;
  try {
    const { owner, name } = parseRepo(repo);
    files = await exportSite(page.data, {
      origin: await siteOrigin(),
      dir: dir(),
      // Absolute GitHub Pages address of this profile's folder, so the
      // exported sitemap.xml/robots.txt/og:image point at the real host.
      liveBase: `${pagesBase(owner, name)}/${dir()}/${portfolio.handle}`,
    });
  } catch (error) {
    return { ok: false, message: message(error) };
  }

  const id = newId();
  await putDeploy(id, {
    files,
    blobs: files.map(() => null),
    baseCommit: null,
    baseTree: null,
    cursor: 0,
  });

  // Keep the store tidy: only the last few runs of each page.
  const old = (await readDb({ fresh: true }))
    .deploys.filter((row) => row.portfolioId === portfolio.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(4)
    .map((row) => row.id);

  await mutate((db) => {
    db.deploys = db.deploys.filter((row) => !old.includes(row.id));
    db.deploys.push({
      id,
      portfolioId: portfolio.id,
      repo,
      branch: branch(),
      stage: "generated",
      liveUrl: null,
      error: null,
      createdAt: now(),
      finishedAt: null,
    });
  });
  for (const stale of old) await deleteDeploy(stale);

  return { ok: true, id, total: files.length, repo };
}

/** Pushes the next file. Called repeatedly so the screen can show real progress. */
export async function deployPush(id: string): Promise<DeployStep> {
  const own_ = await own(id);
  if (!own_) return { ok: false, message: "That deployment is no longer running." };
  const { deploy } = own_;
  if (deploy.stage !== "generated") {
    return { ok: false, message: "That deployment already finished." };
  }

  const payload = await readDeploy(deploy.id);
  if (!payload) return { ok: false, message: "The files for that push are missing." };

  const index = payload.blobs.findIndex((sha) => sha === null);
  if (index === -1) {
    return { ok: true, pushed: payload.files.length, total: payload.files.length, done: true };
  }

  try {
    // The base commit is read once, so every file lands in one commit.
    if (payload.cursor === 0) {
      const head = await branchHead(deploy.repo, deploy.branch);
      payload.baseCommit = head?.commit ?? null;
      payload.baseTree = head?.tree ?? null;
    }
    const file = payload.files[index];
    const content = file.binary
      ? Buffer.from(file.content, "base64")
      : file.content;
    payload.blobs[index] = await createBlob(deploy.repo, content);
    payload.cursor = index + 1;
    await putDeploy(deploy.id, payload);
    return {
      ok: true,
      pushed: index + 1,
      total: payload.files.length,
      done: index + 1 === payload.files.length,
    };
  } catch (error) {
    return await fail(deploy.id, error);
  }
}

/** Makes the one commit and points the branch at it. */
export async function deployFinish(id: string): Promise<DeployEnd> {
  const own_ = await own(id);
  if (!own_) return { ok: false, message: "That deployment is no longer running." };
  const { deploy, portfolio } = own_;

  const payload = await readDeploy(deploy.id);
  if (!payload) return { ok: false, message: "The files for that push are missing." };
  if (payload.blobs.some((sha) => sha === null)) {
    return { ok: false, message: "Some files didn't upload. Start again." };
  }

  try {
    const { owner, name } = parseRepo(deploy.repo);
    const tree = await createTree(
      deploy.repo,
      payload.files.map((file, i) => ({
        path: file.path,
        mode: "100644" as const,
        type: "blob" as const,
        sha: payload.blobs[i] as string,
      })),
      payload.baseTree ?? undefined,
    );
    const commit = await createCommit(
      deploy.repo,
      `Update ${portfolio.handle} from ${await siteOrigin()}`,
      tree,
      payload.baseCommit ? [payload.baseCommit] : [],
    );
    await updateBranch(
      deploy.repo,
      deploy.branch,
      commit,
      payload.baseCommit === null,
    );
    const url = `${pagesBase(owner, name)}/${dir()}/${portfolio.handle}/`;
    await mutate((db) => {
      const row = db.deploys.find((entry) => entry.id === deploy.id);
      if (row) {
        Object.assign(row, {
          stage: "live",
          liveUrl: url,
          finishedAt: now(),
          error: null,
        });
      }
    });
    await deleteDeploy(deploy.id);
    await recordEvent("deploy_succeeded", portfolio.id, `/${portfolio.handle}`);
    return { ok: true, url };
  } catch (error) {
    return await fail(deploy.id, error);
  }
}

export { githubConnected };
