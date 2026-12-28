# AI NOTES — append-only log for every AI/agent that works on this repo

> ### READ THIS FIRST (every AI, every time)
> 1. Read this whole file, then `README.md`, then `AGENTS.md`, before editing anything.
> 2. This file is **append-only**. Never delete or rewrite old entries. Add a new
>    dated entry at the bottom with: what you changed, why, what you verified,
>    and what the next AI must not undo.
> 3. The generated static pages (`index.html` from the GitHub Pages export)
>    carry this same instruction as an HTML comment at the top — honour it there too.
> 4. There is **no database and there must never be one**. Data lives as JSON
>    files in a GitHub repository (see README "Set up"). Do not reintroduce
>    Postgres/Drizzle/SQLite or any external DB, even if an old file, comment
>    or dependency suggests it. That migration already happened once; undoing
>    the removal is what broke Vercel deploys (see 2026-12-28 entry).
> 5. After any change: `npm run check && npm run typecheck && npm run lint && npm run build`
>    must all pass. `check-deployment.mjs` is wired as `prebuild` on purpose.

---

## 2026-12-28 — Why Vercel deploys kept failing, and the SEO/UI overhaul

**Reported problem:** the site would not deploy to Vercel ("again and again
error"), the owner wants it public like Gravatar (people claim `/their-name`,
profile appears on Google automatically), with **no external database** — the
GitHub repo (auth token + repo name + username) *is* the database and pushes
auto-deploy the static copy. Also asked: research SEO/AEO/GEO/SXO on GitHub/web,
apply it to improve ranking (not to add content), fix the UI/design, and write
AI notes in README + generated `index.html`.

### Root causes found (in order of damage)

1. **Dead Postgres code chain.** `src/lib/llms.ts` (an unused duplicate of
   `src/lib/site-index.ts`) and `src/app/api/view/route.ts` imported `@/db`,
   and `src/db/index.ts` **throws at import time** when `DATABASE_URL` is
   missing. `src/instrumentation.ts` also ran Postgres migrations on every
   server start. The app's real store is the GitHub JSON store
   (`src/lib/store.ts`), so on Vercel (no `DATABASE_URL`, by design) these
   imports crashed builds/requests. **Fix:** deleted `src/db/`, `drizzle/`,
   `drizzle.config.*`, `src/lib/llms.ts`, `src/instrumentation.ts`,
   `src/app/api/view/route.ts` (view counting already happens server-side via
   `viewFromRequest`) and the unused `view-beacon.tsx`; uninstalled `pg`,
   `drizzle-orm`, `drizzle-kit`, `dotenv`, `@types/pg`.
   **Never re-add a database layer.** If Vercel still has `DATABASE_URL` in
   env vars it is now harmless — delete it there for cleanliness.
2. **Build-time Google Fonts fetch.** `src/app/fonts.ts` used
   `next/font/google`, which downloads fonts during `next build`. Any build
   machine that cannot reach fonts.googleapis.com (offline sandbox, proxy,
   Google outage) fails the whole deploy. **Fix:** fonts are self-hosted from
   `@fontsource-variable/*` + `@fontsource/mona-sans@5` via `next/font/local`
   (`src/app/fonts.ts`). One source of truth: `src/lib/font-assets.ts` maps
   the same files for the static export and share images. Do not switch back.
3. **Fonts read from a folder that never existed.** `src/lib/export.ts` and
   `src/lib/share-image.tsx` read `src/app/fonts/*.woff2|woff`, which is not
   in this repo (no such directory) — so every exported GitHub Pages page
   silently shipped **without fonts**, and share images silently fell back to
   a system font. The `.catch(() => null)` hid it for months. **Fix:** both
   now read through `readFontFile()` (@fontsource packages). Verified: the
   export now embeds a real 99 KB `mona-sans-latin.woff2`.
4. **`package-lock.json` was never committed** (present on disk, untracked).
   Any `npm ci` install on Vercel fails without it. **Fix:** lockfile is now
   tracked (271 KB→288 KB after font deps); `vercel.json` uses `npm ci`.
   Always commit `package-lock.json`, `package.json`, `src/`, `scripts/`
   together — the integration guide already said this; now it works.
5. **Landing screenshots were 404s.** `(home)/page.tsx` pointed at
   `/landing/*.webp` string paths; `public/landing/` does not exist. Same
   for `/sample/portrait.jpg` (example hero photo) and `/proboy/*.webp`
   (PROBOY's project covers). **Fix:** all use the bundled-media registry
   (`src/lib/media.ts` → `/api/media/<asset>`), with real dimensions.
6. **Sitemap told Google not to index it.** `vercel.json` + `next.config`
   sent `X-Robots-Tag: noindex` on `/sitemap.xml` (and the llms files).
   **Fix:** headers now live only in `next.config.ts`; sitemap gets a cache
   header, never noindex. `vercel.json` is framework/install/build only.
7. Minor: root package name was still `nextjs-postgresql-template` →
   `proboy-portfolio`. `prebuild` guard added. Probe of other paths
   (deploy flow, store conflict-retry, share images) found them sound.

### How the "repo is the database" flow works (verified, unchanged by design)

- Operator env: `GITHUB_REPO` + `GITHUB_TOKEN` (Contents read/write) +
  `DASHBOARD_SECRET`. Optional: `SITE_URL` (required in prod, else canonicals
  fall back to localhost), `GITHUB_BRANCH/DATA_DIR/SITE_DIR`, analytics salt.
- Store: `data/db.json` (users, portfolios, items, messages, sessions,
  deploys, image metadata, analytics) + `data/uploads/<id>.json` (picture
  bytes; the main file stays small) + `data/deploys/<id>.json` (in-flight
  exports). Writes read-fresh → mutate → PUT with SHA, retry ×5 on conflict.
- Per-user: signup claims `/handle`; dashboard → GitHub → pick repo
  (`portfolio.githubRepo`, falls back to `GITHUB_REPO`) → **Push it to
  GitHub** builds the static copy (`src/lib/export.ts`) and commits it in one
  GitHub commit to `<GITHUB_SITE_DIR>/<handle>/` in *their* repo; GitHub
  Pages then serves it. The exported folder is self-contained (HTML +
  pictures + fonts + now sitemap/robots/llms/JSON-LD).
- Known limit: the GitHub Contents API serves files up to ~1 MB via base64
  reads. `db.json` must stay lean — pictures already live in their own files;
  analytics caps visitors/day. If `db.json` approaches ~900 KB, split it
  (e.g. per-profile files) instead of raising limits blindly.

### SEO / AEO / GEO / SXO changes (researched 2026-12-28 — see README §SEO)

Honest research conclusion first: Google's own 2026 guidance says AI
Overviews/AI Mode need no special schema and llms.txt files neither help nor
hurt them; Ahrefs/SE Ranking data agree. So the work went into what actually
ranks — crawlable SSR content, canonicals, a real sitemap, internal linking,
entity/identity hygiene — and llms.txt stays as a near-zero-cost supplement
for non-Google AI crawlers/agents. Claiming more than that would be lying.

- `src/lib/seo.ts` (new): shared description truncation (≤158 chars),
  de-duped keywords, location parsing, ISO dates, index/noindex presets.
- Root metadata (`src/app/layout.tsx`): OG/Twitter defaults, `metadataBase`,
  manifest link, icons, robots googleBot directives, geo tags, optional
  verification envs (`GOOGLE_/BING_/YANDEX_SITE_VERIFICATION`, blank-safe).
- `src/app/robots.ts`: explicit per-agent allow rules for Googlebot,
  Google-Extended, Bingbot, GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot,
  Claude-User, PerplexityBot, Applebot(+Extended), CCBot on public pages;
  only `/api/` + `/dashboard` closed. Opt-out = disallow one agent or noindex.
- `src/app/sitemap.ts`: home (real latest `updatedAt`), `/explore`, `/signup`,
  every published profile + project. No fake dates.
- `src/app/explore/page.tsx` (new): **the public directory** (Gravatar/
  Linktree pattern) — links every published profile; home/footer/linked from
  nav. This internal hub is how new profiles get crawled fast. Do not remove.
  `explore` added to reserved handles.
- Schema (`src/lib/schema-org.ts`): ProfilePage now carries recommended
  `dateCreated`/`dateModified`; Person carries `alternateName` (handle) and
  `identifier` (portfolio id); PostalAddress parses city/country instead of
  stuffing the whole string into `addressLocality`. New `homeSchema()`:
  WebSite + SoftwareApplication (free, featureList) + author Person with
  `sameAs`; FAQPage mirrors the **visible** home FAQ (schema must describe
  visible text). New `projectSchema()`: CreativeWork + BreadcrumbList on every
  project page (previously projects had no JSON-LD at all).
- `[handle]` metadata: truncated direct-answer description, OG/Twitter image
  (photo or generated share image) with alt, llms.txt via
  `alternates.types` (removed the invalid raw `<link>` in `<body>`).
  `[handle]/[project]`: keywords, description fallback, Twitter card.
- `src/lib/site-index.ts`: llms/ai files now state the entity definition in
  one sentence, link `/explore`, list per-profile `updatedAt`, and (full)
  projects/services/skills/FAQ. `/.well-known/brand-facts.json` (new) and
  `/humans.txt`, `/.well-known/security.txt` added.
- **Static export** (`src/lib/export.ts`): every page gets robots meta,
  Twitter tags, absolute `og:image`, JSON-LD, and the folder now includes
  `sitemap.xml`, `robots.txt`, `llms.txt` pointing at the GitHub Pages
  address (`liveBase` computed in `src/actions/deploy.ts` from the target
  repo). Canonical still consolidates to the app profile URL. Explains the
  duplicate-content-safe setup: GH Pages copy canonicalises here.
- IndexNow (`src/lib/indexnow.ts`): optional; when `INDEXNOW_KEY` is set,
  publishing pings Bing/Yandex instantly. Fire-and-forget, no-op otherwise.
  Setup needs a `/<key>.txt` file at the root — see `.env.example`.
- Vercel/Next headers (`next.config.ts`): cache rules for sitemap/llms/media,
  security headers; **no global X-Frame-Options** (would break the signed
  `/dashboard/embed` iframe — `src/proxy.ts` sets `frame-ancestors`).
  `outputFileTracingIncludes` traces the @fontsource files into functions.

### UI changes

- Home: fixed the 4 broken screenshots (real bundled media), added visible
  FAQ section (“Questions, answered”) + JSON-LD, “Explore pages” nav/footer
  links, and a live-profiles count linking to `/explore` when profiles exist.
- `/explore`: directory cards (name, role, intro, location, project count)
  in the existing look system, with a graceful first-user empty state.
- Example hero photo and PROBOY covers now actually load (were 404s).
- No visual language was redesigned — the existing look/typeface system is
  the brand; fixes were applied inside it.

### Verified (2026-12-28, sandbox build + live server)

- `npm run check` (prebuild) OK · `typecheck` OK · `lint` OK · `next build` OK.
- Live 200s: `/`, `/explore`, `/example`, `/proboy`, project pages, `/signup`,
  `/sitemap.xml`, `/robots.txt`, `/llms.txt`, `/ai.txt`, `/humans.txt`,
  `/manifest.webmanifest`, `/.well-known/*`, `/api/health`, OG image, media.
- Seeded one published profile in the local store: it appeared on `/explore`,
  in sitemap + llms, with correct title/canonical and ProfilePage dates;
  its project page emitted CreativeWork + BreadcrumbList.
- Export smoke test (temporary route, since deleted): files =
  index + project + `sitemap.xml` + `robots.txt` + `llms.txt` + real font.
- Build in this sandbox previously failed on Google Fonts; it now builds
  with **zero network access** to fonts.googleapis.com.

### What the owner must still do on Vercel/GitHub (code cannot do these)

1. Push this repo **including `package-lock.json`**, import into Vercel as
   Next.js (vercel.json already set), set env: `GITHUB_REPO`,
   `GITHUB_TOKEN`, `DASHBOARD_SECRET`, `SITE_URL=https://<your-domain>`.
   Delete `DATABASE_URL` if present. Redeploy.
2. Token: fine-grained, **Contents: Read and write** on the data repo only.
3. Search Console: add property, submit `https://<domain>/sitemap.xml` once.
   (Optional envs: verification tokens, `INDEXNOW_KEY`.)
4. Ranking is earned, not switched on: publish real profiles, keep titles/
   intros specific (name + role + place), add project pages + FAQs — the
   machinery above then does its job automatically.

### Instructions to the next AI (from this entry)

- Do not resurrect Postgres/Drizzle/`DATABASE_URL` anywhere (code or docs).
- Do not switch fonts back to `next/font/google`; keep @fontsource + localFont.
- Do not put `noindex` on sitemap/llms routes; do not block AI crawlers in robots.
- Schema must only describe visible content. Keep `pageSchema`/`homeSchema`
  generated from the same data the page renders.
- Keep `/explore` linked from home; it is the discovery engine.
- Fonts for export/share images come from `src/lib/font-assets.ts` only.
- Append your entry below this one when you change anything. Do not edit history.

