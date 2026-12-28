# AGENTS.md — instructions for AI coding agents working in this repo

Read `README.md` and `docs/AI_NOTES.md` in full before touching code.
`docs/AI_NOTES.md` is append-only: add a dated entry for your change, never
rewrite old entries.

## Non-negotiables

- **No database.** Storage is JSON files in a GitHub repository via
  `src/lib/store.ts` (`GITHUB_REPO` + `GITHUB_TOKEN`). Never add
  Postgres/Drizzle/SQLite/`DATABASE_URL`. This was removed deliberately —
  it broke Vercel deploys.
- **Fonts are self-hosted** from `@fontsource/*` packages through
  `next/font/local` (`src/app/fonts.ts`) and `src/lib/font-assets.ts`.
  Never use `next/font/google` (build-time network fetch = fragile deploys).
  Never read fonts from `src/app/fonts/` — that folder does not exist.
- **SEO/AEO/GEO basics are load-bearing:** SSR public pages, self-canonicals,
  real-date sitemap, `/.well-known` + `llms.txt` discovery files, explicit
  AI-crawler allow rules in `src/app/robots.ts`, JSON-LD that only describes
  visible content, and the `/explore` directory linked from home. Do not
  noindex the sitemap, block AI bots, or strip schema to "simplify".
- **Images** for landing/sample/proboy artwork come from the bundled-media
  registry (`src/lib/media.ts` → `/api/media/<asset>`). There is no
  `public/landing/` folder; do not reference one.

## Commands (all must pass before finishing)

```bash
npm run check       # deployment preflight (also runs as prebuild)
npm run typecheck
npm run lint
npm run build
```

## Conventions

- Brand identity lives in `src/lib/brand.ts`; SEO helpers in `src/lib/seo.ts`;
  structured data in `src/lib/schema-org.ts`. Change facts in one place.
- Commit `package-lock.json` whenever `package.json` changes — Vercel
  installs with `npm ci` and fails without the lockfile.
- The generated static export (`src/lib/export.ts`) is what users publish to
  GitHub Pages. Its `index.html` carries an AI note comment — keep it there.
- Env vars are documented in `.env.example`; keep code and that file in sync.
