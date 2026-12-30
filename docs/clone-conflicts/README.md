# Toolchain files kept out of the workspace root

The repository was cloned at the workspace root with its full Git history
(`.git`, branches, remotes and tags are intact). `main` is checked out at
`8aa1c78` and no commits were made.

This workspace's preview harness **must** build with Vite and serve a single
`dist/index.html`. The repository is a Next.js app, so three of its tracked
files cannot sit at the root unchanged. They are preserved here byte-for-byte:

| File | Why it is not in the root | Where the original lives |
| --- | --- | --- |
| `package.json` | The preview harness reads `npm run build` → `vite build` and needs the Vite/Tailwind-Vite dev dependencies. The Next app's `build` script is `next build` and its dependencies are not installed here. | this folder + `git show HEAD:package.json` |
| `package-lock.json` | Must match the root `package.json` that `npm install` uses. | this folder |
| `tsconfig.json` | Root `tsconfig.json` is the harness's (includes `src`, `vite.config.ts`, no Next plugin). | this folder |
| `postcss.config.mjs` | Vite auto-loads PostCSS config from the root; this file requires `@tailwindcss/postcss`, which is a Next-only dependency here, and it breaks the Vite CSS pipeline. | this folder |

Everything else in the repository is at the root, unmodified. The Vite app
lives in `src/App.tsx`, `src/main.tsx`, `src/index.css` and `src/glow/**`,
plus `src/assets/glow/**`, `index.html` and `tsconfig.app.json`.

To run the original Next.js app instead: restore the four files from this
folder, run `npm ci && npm run build` and deploy with `vercel.json` as
documented in `README.md`. `src/app`, `src/actions`, `src/components`,
`src/lib`, `data/`, `scripts/`, `public/` and `next.config.ts` are untouched.

`SHA256SUMS` records the hashes of the archived originals.

## Baseline (before any change)

- Repository `https://github.com/proboy315/myprofile.git`, cloned into this
  workspace root with `.git` preserved: `main` at `8aa1c78` ("Update db.json"),
  `origin/arena/4cfa28bb-myprofile` at `3823a5c`, no local commits added, no
  push performed.
- Original Next.js baseline, verified in a clean clone on 2026-12-30:
  `npm ci` OK, `npm run check` OK, `npx next typegen && npm run typecheck` OK,
  `npm run lint` OK, `npm run build` OK (34 pages compiled).
- The workspace was not a Git repository before the clone. Its original
  scaffold was archived here for the first build; the preview host later
  reset its temporary storage, which removed that archive and `.git` (the
  project files were untouched). `.git` was restored from the original remote
  at the same commit, with full history, branches and remotes.
- Next.js source is untouched: `src/app`, `src/actions`, `src/components`,
  `src/lib`, `src/proxy.ts`, `scripts/`, `public/sample/`, `data/`,
  `next.config.ts`, `vercel.json`, `eslint.config.mjs`, `README.md` and
  `AGENTS.md` still match `HEAD`.
