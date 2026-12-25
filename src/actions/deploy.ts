"use server";

import { and, desc, eq, inArray } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { recordEvent } from "@/lib/analytics";
import { deploys, items, portfolios, type DeployFile } from "@/db/schema";
import { exportSite } from "@/lib/export";
import {
  GithubError,
  branchHead,
  createBlob,
  createCommit,
  createTree,
  listRepos,
  pagesBase,
  parseRepo,
  updateBranch,
  type Repo,
} from "@/lib/github";
import { requireAccount } from "@/lib/queries";
import { siteOrigin } from "@/lib/request";
import { getPage, requireAccount as _require } from "@/lib/queries";
import { failed, isId, saved, type FormState } from "@/lib/validation";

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
  await db
    .update(portfolios)
    .set({ githubRepo: value })
    .where(eq(portfolios.id, portfolio.id));
  refresh();
  return saved("Repository saved");
}

const message = (error: unknown) =>
  error instanceof GithubError || error instanceof Error
    ? error.message
    : "Something went wrong.";

/** Loads a deploy run and checks it belongs to the signed-in person. */
async function own(id: string) {
  const { user, portfolio } = await requireAccount();
  if (!isId(id)) return null;
  const [row] = await db
    .select()
    .from(deploys)
    .where(
      and(eq(deploys.id, id), eq(deploys.portfolioId, portfolio.id)),
    )
    .limit(1);
  return row ? { user, portfolio, deploy: row } : null;
}

async function fail(id: string, error: unknown) {
  await db
    .update(deploys)
    .set({ stage: "failed", error: message(error), finishedAt: new Date() })
    .where(eq(deploys.id, id));
  return { ok: false as const, message: message(error) };
}

/** Builds the files for this page and stores them, ready to push one by one. */
export async function startDeploy(): Promise<DeployStart> {
  const { portfolio } = await requireAccount();
  const repo = portfolio.githubRepo ?? process.env.GITHUB_REPO?.trim() ?? "";
  if (!repo) return { ok: false, message: "", needsRepo: true };

  const page = await getPage(portfolio.handle);
  if (!page) {
    return { ok: false, message: "That page couldn't be read. Try again." };
  }

  let files: DeployFile[];
  try {
    files = await exportSite(page.data, {
      origin: await siteOrigin(),
      dir: dir(),
    });
  } catch (error) {
    return { ok: false, message: message(error) };
  }

  // Keep the table small: only the last few runs of each page.
  const old = await db
    .select({ id: deploys.id })
    .from(deploys)
    .where(eq(deploys.portfolioId, portfolio.id))
    .orderBy(desc(deploys.createdAt))
    .limit(20);
  if (old.length > 4) {
    await db
      .delete(deploys)
      .where(inArray(deploys.id, old.slice(4).map((row) => row.id)));
  }

  const [row] = await db
    .insert(deploys)
    .values({
      portfolioId: portfolio.id,
      repo,
      branch: branch(),
      files,
      blobs: files.map(() => null),
    })
    .returning({ id: deploys.id });
  return { ok: true, id: row.id, total: files.length, repo };
}

/** Pushes the next file. Called repeatedly so the screen can show real progress. */
export async function deployPush(id: string): Promise<DeployStep> {
  const own_ = await own(id);
  if (!own_) return { ok: false, message: "That deployment is no longer running." };
  const { deploy } = own_;
  if (deploy.stage !== "generated") {
    return { ok: false, message: "That deployment already finished." };
  }

  const index = deploy.blobs.findIndex((sha) => sha === null);
  if (index === -1) {
    return { ok: true, pushed: deploy.files.length, total: deploy.files.length, done: true };
  }

  try {
    // The base commit is read once, so every file lands in one commit.
    if (deploy.cursor === 0) {
      const head = await branchHead(deploy.repo, deploy.branch);
      await db
        .update(deploys)
        .set({ baseCommit: head?.commit ?? null, baseTree: head?.tree ?? null })
        .where(eq(deploys.id, deploy.id));
      deploy.baseCommit = head?.commit ?? null;
      deploy.baseTree = head?.tree ?? null;
    }
    const file = deploy.files[index];
    const content = file.binary
      ? Buffer.from(file.content, "base64")
      : file.content;
    const sha = await createBlob(deploy.repo, content);
    const blobs = [...deploy.blobs];
    blobs[index] = sha;
    await db
      .update(deploys)
      .set({ blobs, cursor: index + 1 })
      .where(eq(deploys.id, deploy.id));
    return {
      ok: true,
      pushed: index + 1,
      total: deploy.files.length,
      done: index + 1 === deploy.files.length,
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

  const missing = deploy.blobs.findIndex((sha) => sha === null);
  if (missing !== -1) {
    return { ok: false, message: "Some files didn't upload. Start again." };
  }

  try {
    const { owner, name } = parseRepo(deploy.repo);
    const tree = await createTree(
      deploy.repo,
      deploy.files.map((file, i) => ({
        path: file.path,
        mode: "100644" as const,
        type: "blob" as const,
        sha: deploy.blobs[i] as string,
      })),
      deploy.baseTree ?? undefined,
    );
    const commit = await createCommit(
      deploy.repo,
      `Update ${portfolio.handle} from ${await siteOrigin()}`,
      tree,
      deploy.baseCommit ? [deploy.baseCommit] : [],
    );
    await updateBranch(
      deploy.repo,
      deploy.branch,
      commit,
      deploy.baseCommit === null,
    );
    const url = `${pagesBase(owner, name)}/${dir()}/${portfolio.handle}/`;
    await db
      .update(deploys)
      .set({ stage: "live", liveUrl: url, finishedAt: new Date(), error: null })
      .where(eq(deploys.id, deploy.id));
    await recordEvent("deploy_succeeded", portfolio.id, `/${portfolio.handle}`);
    return { ok: true, url };
  } catch (error) {
    return await fail(deploy.id, error);
  }
}
