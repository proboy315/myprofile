import { storageMode } from "@/lib/store";

/** Says where the data actually lives, so there's never any doubt. */
export function StorageNote() {
  const mode = storageMode();
  const repo = process.env.GITHUB_REPO?.trim();
  const branch = process.env.GITHUB_BRANCH?.trim() || "main";
  const dir = process.env.GITHUB_DATA_DIR?.trim() || "data";

  if (mode === "github") {
    return (
      <div className="rounded-2xl border border-line bg-wash p-6">
        <h2 className="heading text-xl">Where your data lives</h2>
        <p className="mt-2 text-muted">
          In <b className="text-ink">{repo}</b> on GitHub, branch{" "}
          <b className="text-ink">{branch}</b>, inside{" "}
          <code className="rounded bg-white px-1.5 py-0.5">{dir}/</code>. Every
          change you make is written there, so a push to that repository
          redeploys it with your latest content.
        </p>
        <p className="mt-3 text-sm text-muted">
          No database is involved. If you ever need to move the data, copy that
          folder out of the repository.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border-2 border-dashed border-edge bg-wash p-6">
      <h2 className="heading text-xl">Storage isn&rsquo;t connected yet</h2>
      <p className="mt-2 text-muted">
        This server is keeping data in local files, which works while it runs
        but won&rsquo;t survive a redeploy. Set these two variables and restart:
      </p>
      <pre className="mt-4 overflow-x-auto rounded-xl bg-ink p-4 text-[0.9375rem] text-white/85">
        {`GITHUB_REPO=your-username/your-repo
GITHUB_TOKEN=github_pat_...   # Contents: read and write`}
      </pre>
      <p className="mt-3 text-sm text-muted">
        That&rsquo;s the whole setup. No database, no migrations, no other
        services.
      </p>
    </div>
  );
}
