import "server-only";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  KINDS,
  type DeployFile,
  type Headings,
  type ItemKind,
  type ProfileLink,
  type ProfileStat,
} from "@/lib/kinds";

/* ------------------------------------------------------------------- types */

export type User = { id: string; email: string; passwordHash: string; createdAt: string };
export type Session = { tokenHash: string; userId: string; expiresAt: string };

export type Portfolio = {
  id: string;
  userId: string;
  handle: string;
  name: string;
  role: string;
  intro: string;
  statement: string;
  about: string;
  location: string;
  available: boolean;
  availabilityNote: string;
  contactEmail: string;
  contactForm: boolean;
  photoId: string | null;
  links: ProfileLink[];
  stats: ProfileStat[];
  headings: Headings;
  sections: ItemKind[];
  look: string;
  accent: string | null;
  typeface: string;
  published: boolean;
  githubRepo: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Item = {
  id: string;
  portfolioId: string;
  kind: ItemKind;
  slug: string | null;
  title: string;
  subtitle: string;
  period: string;
  summary: string;
  body: string;
  tags: string[];
  highlights: string[];
  imageId: string | null;
  linkUrl: string | null;
  sourceUrl: string | null;
  featured: boolean;
  published: boolean;
  position: number;
  createdAt: string;
  updatedAt: string;
};

export type Message = {
  id: string;
  portfolioId: string;
  name: string;
  email: string;
  topic: string;
  body: string;
  readAt: string | null;
  createdAt: string;
};

/** Metadata about a push. The generated files live in their own file. */
export type DeployMeta = {
  id: string;
  portfolioId: string;
  repo: string;
  branch: string;
  stage: string;
  liveUrl: string | null;
  error: string | null;
  createdAt: string;
  finishedAt: string | null;
};

export type DeployPayload = {
  files: DeployFile[];
  blobs: (string | null)[];
  baseCommit: string | null;
  baseTree: string | null;
  cursor: number;
};

/** Picture details. The bytes live in `data/uploads/<id>.json`. */
export type ImageMeta = {
  userId: string;
  mime: string;
  width: number;
  height: number;
  bytes: number;
  createdAt: string;
};

export type Bucket = { views: number; visitors: string[] };

export type PortfolioAnalytics = {
  daily: Record<string, Bucket>;
  pages: Record<string, number>;
  referrers: Record<string, number>;
  devices: Record<string, number>;
  countries: Record<string, number>;
};

export type Analytics = {
  daily: Record<string, Bucket>;
  byPortfolio: Record<string, PortfolioAnalytics>;
  events: { kind: string; portfolioId: string | null; path: string; at: string }[];
};

export type Db = {
  version: 1;
  users: User[];
  portfolios: Portfolio[];
  items: Item[];
  messages: Message[];
  sessions: Session[];
  deploys: DeployMeta[];
  images: Record<string, ImageMeta>;
  analytics: Analytics;
};

/* ---------------------------------------------------------------- defaults */

const emptyAnalytics = (): Analytics => ({ daily: {}, byPortfolio: {}, events: [] });

export const emptyDb = (): Db => ({
  version: 1,
  users: [],
  portfolios: [],
  items: [],
  messages: [],
  sessions: [],
  deploys: [],
  images: {},
  analytics: emptyAnalytics(),
});

/** Fills in anything a newer version added, so old files keep working. */
function normalize(raw: unknown): Db {
  const base = emptyDb();
  if (!raw || typeof raw !== "object") return base;
  const value = raw as Partial<Db>;
  return {
    version: 1,
    users: Array.isArray(value.users) ? value.users : base.users,
    portfolios: (Array.isArray(value.portfolios) ? value.portfolios : []).map(
      (portfolio) => ({
        ...portfolio,
        links: portfolio.links ?? [],
        stats: portfolio.stats ?? [],
        headings: portfolio.headings ?? {},
        sections: portfolio.sections ?? [...KINDS],
      }),
    ),
    items: (Array.isArray(value.items) ? value.items : []).map((item) => ({
      ...item,
      tags: item.tags ?? [],
      highlights: item.highlights ?? [],
    })),
    messages: Array.isArray(value.messages) ? value.messages : base.messages,
    sessions: Array.isArray(value.sessions) ? value.sessions : base.sessions,
    deploys: Array.isArray(value.deploys) ? value.deploys : base.deploys,
    images: value.images && typeof value.images === "object" ? value.images : {},
    analytics: {
      daily: value.analytics?.daily ?? {},
      byPortfolio: value.analytics?.byPortfolio ?? {},
      events: value.analytics?.events ?? [],
    },
  };
}

/* ------------------------------------------------------------------ driver */

/** GitHub's API. Overridable for GitHub Enterprise or a stand-in in testing. */
const API = () =>
  process.env.GITHUB_API_URL?.replace(/\/+$/, "") || "https://api.github.com";
const dataDir = () => process.env.GITHUB_DATA_DIR?.trim() || "data";
const localDir = () =>
  process.env.VERCEL ? "/tmp/.proboy-data" : path.join(process.cwd(), ".data");
const CACHE_MS = 1500;

export const newId = () => crypto.randomUUID();
export const now = () => new Date().toISOString();

/** GitHub when both variables are set, otherwise files on this machine. */
export function storageMode(): "github" | "local" {
  return process.env.GITHUB_TOKEN?.trim() && process.env.GITHUB_REPO?.trim()
    ? "github"
    : "local";
}

export class StoreError extends Error {}

const repo = () => {
  const value = process.env.GITHUB_REPO?.trim();
  if (!value) throw new StoreError("Set GITHUB_REPO to owner/name.");
  return value;
};

const branch = () => process.env.GITHUB_BRANCH?.trim() || "main";

/** Cached blob SHAs, so a write can overwrite the file it read. */
const shas = new Map<string, string | null>();

async function readRaw(file: string): Promise<{ text: string; sha: string | null }> {
  if (storageMode() === "local") {
    try {
      return { text: await readFile(path.join(localDir(), file), "utf8"), sha: null };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return { text: "", sha: null };
      throw error;
    }
  }

  const url = `${API()}/repos/${repo()}/contents/${dataDir()}/${file}?ref=${branch()}`;
  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "proboy-portfolio",
    },
    cache: "no-store",
  });
  if (response.status === 404) {
    // The file is gone, so any SHA we remember for it is stale. Forgetting it
    // lets the next write create the file instead of failing on a mismatch.
    shas.delete(file);
    return { text: "", sha: null };
  }
  if (!response.ok) {
    throw new StoreError(
      response.status === 401
        ? "GitHub rejected the token. Check GITHUB_TOKEN."
        : `GitHub replied ${response.status} while reading ${file}.`,
    );
  }
  const meta = (await response.json()) as {
    sha?: string;
    content?: string;
    encoding?: string;
  };
  const text = meta.content
    ? Buffer.from(meta.content, meta.encoding === "base64" ? "base64" : "utf8").toString("utf8")
    : "";
  const sha = meta.sha ?? null;
  if (sha) shas.set(file, sha);
  return { text, sha };
}

async function writeRaw(file: string, text: string, sha: string | null) {
  if (storageMode() === "local") {
    const target = path.join(localDir(), file);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, text, "utf8");
    return;
  }

  const response = await fetch(`${API()}/repos/${repo()}/contents/${dataDir()}/${file}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "User-Agent": "proboy-portfolio",
    },
    body: JSON.stringify({
      message: `Update ${file}`,
      branch: branch(),
      content: Buffer.from(text, "utf8").toString("base64"),
      ...(sha ? { sha } : {}),
    }),
  });
  if (response.status === 409) {
    shas.delete(file);
    throw new StoreError("conflict");
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { message?: string };
    throw new StoreError(
      response.status === 401
        ? "GitHub rejected the token. Check GITHUB_TOKEN."
        : body.message || `GitHub replied ${response.status} while writing ${file}.`,
    );
  }
  const saved = (await response.json().catch(() => null)) as {
    content?: { sha?: string };
  } | null;
  if (saved?.content?.sha) shas.set(file, saved.content.sha);
  else shas.delete(file);
}

async function removeRaw(file: string) {
  if (storageMode() === "local") {
    await rm(path.join(localDir(), file), { force: true });
    shas.delete(file);
    return;
  }
  const sha = shas.get(file) ?? (await readRaw(file)).sha;
  if (!sha) return;
  await fetch(`${API()}/repos/${repo()}/contents/${dataDir()}/${file}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "proboy-portfolio",
    },
    body: JSON.stringify({ message: `Remove ${file}`, branch: branch(), sha }),
  });
  shas.delete(file);
}

/* -------------------------------------------------------------------- reads */

let cache: { db: Db; at: number } | null = null;

export async function readDb(options: { fresh?: boolean } = {}): Promise<Db> {
  if (!options.fresh && cache && Date.now() - cache.at < CACHE_MS) return cache.db;
  const { text } = await readRaw("db.json");
  let db = emptyDb();
  if (text.trim()) {
    try {
      db = normalize(JSON.parse(text));
    } catch {
      throw new StoreError(`${dataDir()}/db.json isn't valid JSON.`);
    }
  }
  cache = { db, at: Date.now() };
  return db;
}

let queue: Promise<unknown> = Promise.resolve();

/**
 * Reads the newest copy, applies a change, and writes it back. Writes are
 * serialised here and retried when GitHub reports a conflict, so two requests
 * can't quietly overwrite each other.
 */
export function mutate<T>(change: (db: Db) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    for (let attempt = 1; ; attempt++) {
      const current = await readDb({ fresh: true });
      const draft = structuredClone(current);
      const result = await change(draft);
      try {
        await writeRaw("db.json", JSON.stringify(draft), shas.get("db.json") ?? null);
        cache = { db: draft, at: Date.now() };
        return result;
      } catch (error) {
        if (attempt < 5 && error instanceof StoreError && error.message === "conflict") continue;
        throw error;
      }
    }
  });
  queue = run.catch(() => {});
  return run;
}

export async function readJson<T>(file: string): Promise<T | null> {
  const { text } = await readRaw(file);
  if (!text.trim()) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new StoreError(`${dataDir()}/${file} isn't valid JSON.`);
  }
}

export async function writeJson(file: string, value: unknown) {
  await writeRaw(file, JSON.stringify(value), shas.get(file) ?? null);
}

export const removeJson = removeRaw;

/* ------------------------------------------------------------------ uploads */

export const uploadFile = (id: string) => `uploads/${id}.json`;
export const deployFile = (id: string) => `deploys/${id}.json`;

/** Stores the picture's bytes, then records its size in the main file. */
export async function putImage(id: string, meta: ImageMeta, base64: string) {
  await writeJson(uploadFile(id), { ...meta, data: base64 });
  await mutate((db) => {
    db.images[id] = meta;
  });
}

export const readImage = (id: string) =>
  readJson<ImageMeta & { data: string }>(uploadFile(id));

export async function deleteImage(id: string) {
  await removeJson(uploadFile(id));
  await mutate((db) => {
    delete db.images[id];
  });
}

export const imageMeta = (db: Db, id: string | null) =>
  id ? (db.images[id] ?? null) : null;

/* ------------------------------------------------------------------ deploys */

export const putDeploy = (id: string, payload: DeployPayload) =>
  writeJson(deployFile(id), payload);

export const readDeploy = (id: string) => readJson<DeployPayload>(deployFile(id));

export const deleteDeploy = (id: string) => removeJson(deployFile(id));
