import "server-only";

/**
 * GitHub's API. Overridable so a GitHub Enterprise server, or a stand-in used
 * in testing, can be pointed at instead.
 */
const API = process.env.GITHUB_API_URL?.replace(/\/+$/, "") || "https://api.github.com";

/** Safe to show to the person deploying. Never includes the token. */
export class GithubError extends Error {}

export type Repo = {
  fullName: string;
  owner: string;
  name: string;
  branch: string;
  /** Where GitHub Pages would serve this repository from, if it's turned on. */
  pagesBase: string;
};

function token() {
  const value = process.env.GITHUB_TOKEN?.trim();
  if (!value) {
    throw new GithubError(
      "GitHub isn't connected on this server yet. Add GITHUB_TOKEN to the environment variables, then restart.",
    );
  }
  return value;
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API}${path}`, {
      ...init,
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token()}`,
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "proboy-portfolio",
        ...init?.headers,
      },
      cache: "no-store",
    });
  } catch {
    throw new GithubError("Couldn't reach GitHub. Check the connection and try again.");
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as {
      message?: string;
    };
    if (response.status === 401) {
      throw new GithubError(
        "GitHub rejected the token. Check that GITHUB_TOKEN is a valid personal access token.",
      );
    }
    if (response.status === 403 || response.status === 429) {
      throw new GithubError(
        "GitHub is refusing requests right now, usually a rate limit. Wait a few minutes and try again.",
      );
    }
    if (response.status === 404) {
      throw new GithubError(
        "GitHub can't find that repository with this token. Check the name, and that the token can see it.",
      );
    }
    throw new GithubError(body.message || `GitHub replied ${response.status}.`);
  }
  return (await response.json()) as T;
}

/** Whether the server can push to GitHub at all. */
export const githubConnected = () => Boolean(process.env.GITHUB_TOKEN?.trim());

/** `owner/name`, checked before it goes anywhere near the API. */
export function parseRepo(value: string): { owner: string; name: string } {
  const parts = value.trim().replace(/^https?:\/\/github\.com\//i, "").replace(/\.git$/i, "").split("/");
  if (parts.length !== 2 || parts.some((part) => !/^[\w.-]+$/.test(part))) {
    throw new GithubError("A repository looks like owner/name.");
  }
  return { owner: parts[0], name: parts[1] };
}

/** The base a repository's GitHub Pages site would use. */
export function pagesBase(owner: string, name: string) {
  return name.toLowerCase() === `${owner.toLowerCase()}.github.io`
    ? `https://${owner}.github.io`
    : `https://${owner}.github.io/${name}`;
}

export async function listRepos(): Promise<Repo[]> {
  const repos = await call<
    {
      full_name: string;
      name: string;
      owner: { login: string };
      default_branch: string;
    }[]
  >("/user/repos?per_page=100&sort=pushed&affiliation=owner,collaborator,organization_member");
  return repos.map((repo) => ({
    fullName: repo.full_name,
    owner: repo.owner.login,
    name: repo.name,
    branch: repo.default_branch,
    pagesBase: pagesBase(repo.owner.login, repo.name),
  }));
}

export async function createBlob(repo: string, content: string | Buffer) {
  const { owner, name } = parseRepo(repo);
  const body =
    typeof content === "string"
      ? { content, encoding: "utf-8" as const }
      : { content: content.toString("base64"), encoding: "base64" as const };
  const result = await call<{ sha: string }>(
    `/repos/${owner}/${name}/git/blobs`,
    { method: "POST", body: JSON.stringify(body) },
  );
  return result.sha;
}

export type BranchHead = { commit: string; tree: string } | null;

export async function branchHead(
  repo: string,
  branch: string,
): Promise<BranchHead> {
  const { owner, name } = parseRepo(repo);
  try {
    const ref = await call<{ object: { sha: string } }>(
      `/repos/${owner}/${name}/git/ref/heads/${branch}`,
    );
    const commit = await call<{ sha: string; tree: { sha: string } }>(
      `/repos/${owner}/${name}/git/commits/${ref.object.sha}`,
    );
    return { commit: commit.sha, tree: commit.tree.sha };
  } catch (error) {
    // No commits yet: the first push creates the branch.
    if (error instanceof GithubError && /can't find/i.test(error.message)) {
      return null;
    }
    throw error;
  }
}

export type TreeEntry = { path: string; mode: "100644"; type: "blob"; sha: string };

export async function createTree(
  repo: string,
  entries: TreeEntry[],
  baseTree?: string,
) {
  const { owner, name } = parseRepo(repo);
  const result = await call<{ sha: string }>(
    `/repos/${owner}/${name}/git/trees`,
    {
      method: "POST",
      body: JSON.stringify(baseTree ? { base_tree: baseTree, tree: entries } : { tree: entries }),
    },
  );
  return result.sha;
}

export async function createCommit(
  repo: string,
  message: string,
  tree: string,
  parents: string[],
) {
  const { owner, name } = parseRepo(repo);
  const result = await call<{ sha: string }>(
    `/repos/${owner}/${name}/git/commits`,
    { method: "POST", body: JSON.stringify({ message, tree, parents }) },
  );
  return result.sha;
}

/** Points the branch at the new commit, creating it when the repo is empty. */
export async function updateBranch(
  repo: string,
  branch: string,
  sha: string,
  isNewBranch: boolean,
) {
  const { owner, name } = parseRepo(repo);
  await call(
    isNewBranch
      ? `/repos/${owner}/${name}/git/refs`
      : `/repos/${owner}/${name}/git/refs/heads/${branch}`,
    {
      method: isNewBranch ? "POST" : "PATCH",
      body: JSON.stringify(
        isNewBranch ? { ref: `refs/heads/${branch}`, sha } : { sha, force: false },
      ),
    },
  );
}
