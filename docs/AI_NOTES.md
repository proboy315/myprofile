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


---

## 2026-12-28 (2) — Radical simplification: users never see GitHub/deploy/storage

**Owner instruction:** the project/item setup felt complex and unprofessional
versus Libravatar, about.me, Linktree, Carrd, Bento, Beacons, Gravatar, etc.
Make it as easy as those sites, professional, and remove **every** user-facing
mention of GitHub, deploying, commits, repositories or storage. User taps
Publish → brief loading → live page opens. Fast/CDN by default. SEO/AEO/GEO/
IAO/SXO patterns from those sites applied.

### What changed (UI/flow only — backend, actions, store, data format untouched)

- **Deleted the whole deploy UI**: `DeployPanel`, `DeployHost`, deploy overlay,
  export preview, and the `/dashboard/integration` page + component. Nothing a
  user sees mentions GitHub/deploy/commit/repository/storage anymore (the only
  remaining "GitHub" strings are a person's own GitHub *profile link* presets
  and the developer's social link in footers — profile links, not plumbing).
  `src/actions/deploy.ts`, `src/lib/github.ts`, `src/lib/export.ts` remain in
  code (owner/internal use) but are reachable from no user screen.
- **New `PublishButton`** (`src/components/dashboard/publish-button.tsx`):
  tap → "Publishing…" spinner → live page opens (`router.push`). Used on the
  dashboard home card; unpublish stays a quiet button.
- **New `/dashboard/share`** (Linktree pattern): copy-link, server-generated
  QR code (`qrcode` package), one-tap WhatsApp/X/LinkedIn/Facebook/email
  share, publish state, and three next-step cards. Nav: Overview→"My page",
  Guide→"Help", new "Share" entry.
- **Signup cut to 5 fields** (name, username, role, email, password).
  Look/typeface/sections/availability/contact-form are hidden defaults
  (changeable later in Appearance/Sections/Profile). After signup the
  dashboard checklist + progress bar walks the user to a finished page.
- **Dashboard home**: deploy panel gone; PageCard has Publish (opens live
  page), View/Preview, Share; setup checklist gained a progress bar.
- **Item forms**: essentials only (title, summary/body, image, link);
  subtitle/period/tags/highlights/source-link/featured collapsed into a
  "More options" `<details>` (fields remain mounted, values preserved).
- **Profile form**: Introduction (name, role, intro, photo, location,
  availability) + Links visible; About/numbers/Contact collapsed below.
- **Help page + `lib/guide.ts` rewritten in plain words** — no env vars, no
  setup/deployment sections. `StorageNote` now just says changes save
  automatically. Analytics labels de-jargoned ("deploys"→publishes).
- **Home page**: "One button to your own repository" section replaced with
  "Publish once. Share everywhere."; GitHub FAQ answers rewritten plain;
  deploying screenshot replaced (it literally showed commit steps).
- **Public pages**: Share button in the hero actions (native share sheet /
  copy link) and a "Create your page — free" footer CTA next to the credit
  (otherwise visitors had no path to claim their own page — every reference
  site has this). Schema `featureList` reworded to match.
- **Speed**: edge-cache headers for `/sample/*` and `/icon.svg` in
  `next.config.ts` (pages/media/fonts were already cached/self-hosted).
  Vercel serves everything through its CDN by default; this keeps assets
  there longer. No new client JS except the tiny share/publish buttons.

### Reference-site patterns deliberately adopted

Linktree (name→username claim, 3 steps, QR, share intents, analytics),
Carrd (start instantly, essentials-first editor), Bento (one link for bio/
CV/work), Gravatar (email-first identity, profile hub), about.me (photo +
one-line intro first). IA: flat URLs `/handle`, `/handle/project`,
`/explore`, `/dashboard/share`.

### Verified

`typecheck`, `lint`, `build` pass (route types regenerated after deleting
the integration route). Grep of `src/app` + `src/components` for
GitHub/deploy/commit/repository in rendered UI text: clean except social
profile-link presets. Live curl smoke on home/signup/public pages.

### Instructions to the next AI (from this entry)

- Never reintroduce deploy/GitHub/storage language, repo pickers, env-var
  hints or progress screens into any user-facing UI. Publishing = one
  button → loading → live page.
- Keep signup at five fields and forms essentials-first with collapsed
  "More options". New features must earn their place below the fold.
- Backend deploy/export code may stay, but unreachable from user screens.
- Append your dated entry below; do not rewrite history.

---

## 2026-12-28 (3) — "Aura" neon-purple glass redesign (owner reference images)

**Owner instruction:** redesign in the style of his two reference images
(neon-purple glassmorphism developer portfolio + AuraTool profile dashboard).

### What changed

- **New look `aura`** in `src/lib/looks.ts` (deep purple-black `#0b0614`,
  violet accent `#a855f7`) and it is now **DEFAULT_LOOK**; signup schema
  fallback updated to match. Existing users keep their chosen look.
- **`globals.css` Aura block** (scoped to `[data-look="aura"]`, set by
  PageShell): fixed radial violet halos over the page, frosted sticky
  header (blur + translucent bg), glowing name text-shadow, neon button
  shadows, luminous photo/cover rims, dark glass form fields, hover lift
  + violet border on cards. A shared `.glass` / `.glass-pill` class gives
  every look coherent cards (light looks: field bg + line border; Aura:
  white/violet gradient glass + blur + inner highlight).
- **Public page sections restyled as glass cards**: projects (featured +
  grid), services, experience, credentials, FAQs, About stats panel,
  Contact form box; toolkit skill tags and hero social links are now
  glass pills; hero portrait gets the glowing rim. Markup changes are
  class-only — content, semantics and section order untouched.
- **Bundled pages + landing wear Aura**: `/proboy` and `/example` data
  look → `aura`; home and `/explore` open in Aura; explore profile cards
  use `.glass`.
- **Dashboard sidebar darkened** to match the AuraTool reference (deep
  purple `#0d0719`, violet active pill, light wordmark via CSS var
  overrides in `nav.tsx`); mobile header/drawer too. Dashboard body stays
  light for form readability — the PageCard preview shows the user's look.
- **Static export parity**: exported HTML carries `data-look` and the
  Aura CSS rules (halo background, card borders, name/button glow) so
  exported pages match the app. Keep export CSS in sync with globals.css.

### Instructions to the next AI (from this entry)

- New page sections must use `.glass` cards; new look-specific effects go
  in scoped `[data-look="..."]` blocks, never global element styles.
- Do not change DEFAULT_LOOK away from aura without the owner's say-so.
- Append your dated entry below; do not rewrite history.

---

## 2026-12-28 (4) — AuraTool reference code ported as the Aura profile template

**Owner instruction:** the palette-only Aura pass (entry 3) was "not what I
expected". He supplied reference code (`convert-image-to-webpage.zip`, a
Vite/React "AuraTool" profile dashboard) and asked for the full code to be
inspected and implemented so users can set this style on their own
profiles — with normal, human text and a professional result a recruiter
would trust.

The zip itself was uploaded by the owner to **main** at
`public/sample/convert-image-to-webpage.zip` (commit `c53b0af`). It is
deliberately NOT copied onto this branch — merging would collide with
main's identical file. Extract it from `origin/main` if you need it again.

### What the reference actually is

Dark dashboard-profile app: 170px sidebar (crown logo, gradient-active nav,
Go-Pro card), sticky topbar (search, notifications, ringed avatar), hero
with violet-moon banner + handwritten motto, circular crowned avatar,
5 stat tiles, tabs (About/Gallery/Achievements/Activity), hex badges,
skill pills, activity feed, gallery lightbox. Its five JPG assets
(avatar, banner, four gallery images) are **missing from the zip**, and
its numbers (Lv.42, XP, followers, likes, leaderboard) are invented demo
data for a fictional app, not profile facts.

### What changed

- **The Aura look is now a template, not just a palette.**
  `PortfolioPage` renders `aura-page.tsx` when `look === "aura"`; every
  other look keeps the classic sections. PageShell's header/footer are
  bypassed for Aura; the owner/sample bar, skip link, schema and metadata
  are untouched. `looks.ts` comment records this.
- **`aura-page.tsx`** (client): sidebar with owner name + @handle brand,
  nav (My Profile/About/Gallery/Achievements/Activity/Contact), CTA card
  linking signup, wave footer art; topbar with a real `/explore?q=`
  search, Let's Talk button, existing ShareButton, ringed avatar; hero
  with a CSS violet-moon/hills/star banner (no asset needed), Caveat
  Brush motto from the owner's statement (only when short), circular
  avatar + crown + availability dot, @handle + availability pill, role
  split on "•", first-sentence intro headline (+ PK flag when location
  is Pakistan), statement line, link pills; stat tiles from the owner's
  stats or honest derived counts; tabs whose panels are all rendered
  server-side and toggled hidden (crawlable), lightbox with keyboard
  navigation.
- **`aura-panels.tsx`**: About (bio + location/email/link rows), gallery
  preview, Services panel (Quote panel fallback), hexagon badges built
  from real credentials with keyword-chosen emblems, skills pills,
  activity rows from real experience, full gallery from real projects,
  achievements from credentials, FAQ, and the existing contact form.
- **Fonts/icons**: Inter + Caveat Brush added self-hosted in `fonts.ts`
  (same no-Google rule); needed Phosphor icons added to `icons.ts`
  (`Quotes`/`Diamond` stand in for the reference's quote/gem glyphs).
- **`/explore?q=` filter** added so the Aura topbar search goes somewhere
  real; canonical/metadata unchanged.

### Deliberately NOT ported (owner may revisit)

Generator, Leaderboard, Settings, Go-Pro/upgrade modal, fake XP/levels/
followers/likes, fake verified seal, fake notifications/activity, image
upload on public pages. Reason: a recruiter-facing profile must show
real work and dates; invented game numbers would damage trust. The
visual design language is ported faithfully; the data is always the
owner's own.

### Instructions to the next AI (from this entry)

- New Aura panels go in `aura-panels.tsx` using `.aura-panel`/`.aura-btn`
  (globals.css) and data-driven content only — never invent counts.
- Static export (`lib/export.ts`) still renders the classic portfolio
  style for Aura pages; that is a known limitation, fix only if an
  export surface ever returns. Project detail pages also keep the
  classic shell for Aura owners — intentional for now.
- Append your dated entry below; do not rewrite history.

---

## 2026-12-28 (5) — Whole product rebuilt in the Aura reference style

**Owner instruction:** the entry-4 result was still "not as expected". He
wants the reference design same-to-same across the whole project: the
homepage too (with Create buttons), settings for everything, and every
created profile in that style. "Again rebuild the whole project."

Root cause found: only public Aura profiles had the new template. The
homepage still contained hardcoded light sections (`bg-white` wrapper,
light borders/text), the dashboard body/cards were light, and the auth
screens used the old split look (login even forced the marigold panel).

### What changed

- **Homepage (`(home)/page.tsx`, `landing/hero.tsx`, `look-scope.tsx`)**:
  all hardcoded light colours removed — sections now ride the look
  variables (Aura is the default, so the page is fully dark neon with
  glowing screenshot frames); the hero gains the violet moon glow and a
  crown in the Aura look; `LookScope` now sets `data-look` so the scoped
  Aura CSS actually applies on landing/explore (it silently did not
  before). Explore's empty-state colours moved to vars too.
- **Dashboard + auth (.aura-dash)**: new dark scope in globals.css flips
  every shared variable (bg, ink, muted, line, field, accent) and
  overrides `btn-ink`/`btn-accent` to the violet gradient, `bg-ink` to
  violet, and dark inputs with violet focus. `--color-wash` is now
  `var(--wash)` (light by default, #0d0a22 in Aura scopes) instead of a
  fixed light hex. All white dashboard cards/dialogs became #100c28
  panels; yellow `bg-brand` chips became violet; the QR container stays
  white on purpose (scannability). Dashboard layout wrapper carries
  `.aura-dash`; `AuthShell` is dark on the form side (moon glows, Inter)
  while its panel still previews the chosen look, and login now uses
  the Aura panel instead of marigold. A leftover "PostgreSQL" wording in
  analytics copy was neutralized.
- **Aura profile fidelity**: notification bell added to the topbar with
  an honest "all caught up" dropdown (no fake notifications); moon
  gained crater shading; the Quote panel is back in the left column as
  in the reference and Services became a full-width panel below the
  grid, so nothing is lost.

### Still deliberately real-data only

The owner's standing instruction is that text stays normal/human and
professional for recruiters, while the *design* matches the reference
same-to-same. So layouts, colours, panels and interactions mirror the
source, but stats/labels/content always come from the owner's own data
(no invented XP/levels/likes). If he explicitly asks for the fake
numbers back, that is a deliberate reversal — record it here first.

### Instructions to the next AI (from this entry)

- New app surfaces (dashboard, auth, landing) get `.aura-dash` (or ride
  the Aura look vars on the landing) — never introduce new hardcoded
  light surfaces; `bg-wash` is var-driven now, don't re-hardcode it.
- Keep QR/share-code containers light-backed for scanning.
- Append your dated entry below; do not rewrite history.

---

## 2026-12-30 — Workspace root clone + AuraTool preview app (Vite, in src/aura)

**Requested:** clone `proboy315/myprofile` into the workspace root (no nested
folder, full Git history preserved, no commits/pushes), then build a profile
generator so a generated profile looks like the Aura reference and setup is
effortless for normal users: name suggestions, recommendations, something to
show off, clean visuals and animation.

**What changed (preview app only):** a self-contained Vite/React version of
the AuraTool idea now lives in `src/App.tsx`, `src/main.tsx`, `src/index.css`,
`src/aura/**`, `src/assets/aura/**`, `index.html` and `tsconfig.app.json`.
It is hash-routed (`#/`, `#/create`, `#/u/<handle>`) and stores profiles and
drafts in `localStorage` only. It does **not** replace the Next.js product:
`src/app`, `src/actions`, `src/components`, `src/lib`, `src/lib/store.ts`
(GitHub JSON storage), `src/app/sitemap.ts`, `robots.ts`, `schema-org.ts`,
`src/lib/seo.ts`, `src/lib/export.ts` are unchanged. No database, no new
tracking, no external API calls.

- **Generator:** four steps (You → Story → Showcase → Publish). Required:
  name, address, role. Curated templates (developer, designer, creator,
  founder, student), local role/skill/headline/bio/handle suggestions built
  from the owner's own answers (no third-party model is called), image upload
  resized to WebP in-browser (EXIF stripped), live preview with the real
  layout, Aura Index quick wins, Google snippet + JSON-LD preview.
- **Profile (`#/u/<handle>`):** Aura reference layout — sidebar, searchable
  topbar, moonlit cover, crown avatar, stat tiles, About/Gallery/Achievements/
  Activity tabs, keyboard-operable lightbox. Every stat is computed from real
  profile data (Aura Index 0–100, level 1–10, earned badges, dated activity).
  No invented followers, likes or XP were added, per the standing rule above.
- **SEO/AEO on the preview:** static indexable metadata in `index.html`, per-view
  title/description/robots/canonical updates, `WebApplication` + visible
  `FAQPage` on the landing page, `ProfilePage` + `Person` (with `sameAs`,
  `knowsAbout`, `PostalAddress`) only on real profiles; 404 view is
  `noindex,follow` and removes stale JSON-LD. Descriptions capped at 158
  chars. Fonts self-hosted through `@fontsource` (inlined), no third-party
  requests, no extra libraries.
- **Toolchain:** this workspace must build with Vite and serves one
  `dist/index.html`. The repo's `package.json`, `package-lock.json`,
  `tsconfig.json` and `postcss.config.mjs` therefore cannot sit at the root;
  byte-for-byte copies and the rationale are in `docs/clone-conflicts/`
  (`@tailwindcss/postcss` breaks the Vite CSS pipeline). To run the Next app,
  restore those four files and follow `README.md` / `vercel.json`.

**Verified:** `npx tsc -p tsconfig.app.json --noEmit` clean; `npm run build`
(single 1.13 MB HTML, 606 KB gzipped, images + fonts inlined, no external
asset URLs); headless Chrome smoke suite of 59 checks passed with 0 runtime
errors (landing → generator with suggestions → publish → tabs, search,
lightbox, keyboard → edit/save/activity → demo profile → 404 → 390 px mobile
drawer/overflow). Original Next baseline separately re-verified in a clean
clone: `check`, `next typegen && typecheck`, `lint`, `build` all pass.
No commits or pushes were made.

**Do not undo:** the four archived toolchain files (Vite needs them out of the
root); the `.git` history; the static SEO tags in `index.html`; the FAQ
schema mirroring visible FAQ text; the rule that generated stats come only
from real profile data.

---

## 2026-12-30 (2) — Friendly rebrand: AuraTool -> Starlight, simpler copy, clearer process, visual polish

**Requested (owner, in Roman Urdu):** do not use "aura"-type words; use engaging,
positive English; make the environment beginner-friendly; make the design
prettier; give everything a clear process. Audience is mostly Pakistan/India,
but the language stays English.

**Renamed + rewritten (preview app only):** the product now reads **Starlight**,
and the word "aura" no longer appears in any visible text of the Vite app.
Labels: Aura Index -> Star Score, Aura Level -> Level, "Aura Master" ->
"Legend" (level titles: First Step, Builder, Shining, Standout, Pro, Star,
Brilliant, Stellar, Spotlight, Legend), Aura Master badge -> "Rising Star",
"Farm Your Aura" -> "Your profile, in its best light.", "More Aura More
Respect" -> "Born to Shine", "Aura artwork" -> "ready-made artwork",
"AuraTool" -> "Starlight". Code moved: `src/aura` -> `src/glow`,
`src/assets/aura` -> `src/assets/glow`; `AuraRing` -> `ScoreRing`,
`aura-bg` -> `glow-bg`, JSON-LD marker `data-aura-jsonld` ->
`data-starlight-jsonld`, `AuraTab` -> `ProfileTab`, `AURA_PRESETS` ->
`PRESET_SRC`. The entry above still says `src/aura` — that was the old name.

**Friendlier process:** the builder now opens with a four-stage overview
(You -> Story -> Showcase -> Publish, each with a time estimate), shows a step
counter and progress bar, and a "Next: ..." hint beside Continue; the landing
page explains everything in three plain steps and a "Google-ready" section in
simple words. Hero headline: "Your name deserves a beautiful page."

**Design polish:** starfield on the app background, softer glass panels with
an accent glow at the base, balanced heading wrapping, smooth scrolling
(disabled under reduced motion), a conic-gradient ring around the profile
avatar. Layouts, panels and all working behaviour are unchanged.

**SEO/AEO:** structure unchanged — static indexable meta in `index.html` (new
brand/title/description), per-view title/description/canonical, WebApplication
+ FAQPage on landing, ProfilePage + Person only on real profiles, 404
`noindex,follow`, JSON-LD removed on navigation. FAQ answers simplified and
still mirrored 1:1 in FAQPage. Titles/descriptions still <= 158 chars.

**Environment note:** mid-task the preview host reset its temporary storage:
`/tmp`, `.git` and the archived baseline were removed while project files
stayed intact. `.git` was restored from the original remote at the same commit
(`8aa1c78` on `main`), same branches and remotes, no commits or pushes;
`public/sample/convert-image-to-webpage.zip` was restored with `git checkout`;
the baseline archive could not be recovered and the note in
`docs/clone-conflicts/README.md` was corrected. No repo source changed except
this appended entry.

**Verified:** `npx tsc -p tsconfig.app.json --noEmit` clean; `npm run build`
OK (single ~1.12 MB HTML, ~605 KB gzip, images + fonts inlined); headless
Chrome suite 49/49 checks with 0 runtime errors, including "the word 'aura'
never appears in visible text" on the landing page, a published profile and
the demo profile, plus tabs, search, lightbox, editing, 404, mobile drawer,
overlap/overflow checks. Screenshots reviewed.

**Do not undo:** the Starlight naming and plain-English labels; the rule that
no "aura" wording returns to visible copy; the no-fake-stats rule; the `.git`
history restored from the remote.

---

## 2026-12-30 (3) — Rebrand to MyProfile + bigger visual redesign (preview app only)

**Requested (owner, Roman Urdu):** the tool must be named **MyProfile**; the
design felt boring, so make it more attractive/beautiful. (Building on the
previous turn: Starlight naming, plain English, clear process.)

**Renamed (preview app):** Starlight -> **MyProfile** everywhere in visible
copy, the `<title>` / meta, JSON-LD (`WebApplication.name`, `isPartOf.name`),
the footer credit, the demo activity entries, `metaDescription` wording and
the landing FAQ. The wordmark is now a gradient tile mark + "My**Profile**"
(shimmering second half). Storage keys (`starlight.profiles.v1`,
`starlight.draft.v1`) and the `data-starlight-jsonld` marker were kept
unchanged on purpose so existing local drafts/pages still load.

**Design changes (visual only; layout structure and behaviour preserved):**
- Background: four-layer aurora gradient (accent, accent-2, cyan, deep violet)
  plus a repeating starfield overlay (`glow-bg::before`), richer on purple.
- Panels: 20px radius, accent hairline along the top edge, deeper glass, soft
  accent glow at the base.
- New CSS utilities: `tile` (gradient icon chips), `text-shine` (animated
  gradient text), `grid-lines`, `animate-marquee`, `animate-floaty-slow`,
  `animate-spin-slow`; `html { scroll-behavior: smooth }` (turned off under
  `prefers-reduced-motion`); balanced/pretty text wrapping.
- Landing rebuilt: live colour-theme switcher (six palettes retint the whole
  page), tilted hero card with floating Star Score + "Google-ready" cards, a
  scrolling marquee band, a bento "What you get" showcase, a Google-ready
  panel with a real snippet preview, a cover-image demo section, and a
  cinematic final CTA. Same one-h1 structure, same six FAQs mirrored in
  FAQPage, same no-fake-stats rules.
- Builder: browser-style frame around the live preview (traffic lights + URL
  chip), gradient step chips, new header wordmark. Flow is unchanged.
- Profile: gradient stat tiles with distinct hues per stat, richer active
  tab, accent hairline under the top bar, extra glow layer in the hero.
- `index.html`: new brand title/description (same length rules), new noscript
  summary. No new dependencies, no new remote requests.

**Verified:** `npx tsc -p tsconfig.app.json --noEmit` clean; `npm run build`
OK (single ~1.15 MB HTML, ~610 KB gzip, images + fonts inlined); headless
Chrome suite 52/52 checks, 0 runtime errors, including the colour switcher,
"no aura / Starlight wording in visible text", builder flow, publish, tabs,
search, lightbox, edit/save, demo page, 404, mobile drawer and overflow
checks; screenshots of hero, 3-step, showcase, Google-ready and mobile hero
reviewed.

**Environment note:** `/tmp` was reset again by the preview host during this
work (test harness only); the project and `.git` were untouched this time.
The throwaway test harness now lives outside the project under `/home/user`.

**Do not undo:** the MyProfile name, the no-"aura" rule, the storage keys
(renaming them would orphan local drafts), the honest-stats rules.

### 2026-12-30 — correction to the environment note above

The preview host reset its temporary storage once more after the suite ran;
this time `.git` and a couple of tracked files (`.env.example`,
`public/sample/convert-image-to-webpage.zip`) were removed from disk while the
project files stayed intact. `.git` was restored again from the original
remote at the same commit (no commits, no pushes), tracked files were restored
with `git checkout HEAD --`, and `postcss.config.mjs` was deliberately put
back out of the root (it is archived in `docs/clone-conflicts/` because Vite
auto-loads it and breaks without `@tailwindcss/postcss`). The sentence above
saying `.git` was untouched is therefore not accurate for the end of this
session — everything was restored and the suite was re-run afterwards.

---

## 2026-12-30 (4) — Vercel `NEXT_NO_VERSION` fix: Next.js toolchain restored to root

**Reported failure (Vercel build log):**
`Error: [NEXT_NO_VERSION] No Next.js version detected. Make sure your
package.json has "next" in either "dependencies" or "devDependencies".`

**Cause:** the sync commit `cf818a2` ("Sync repository files") put the
Arena preview-harness Vite scaffold at the repository root — a
`package.json` named `react-vite-tailwind` with `vite build` and **no
`next` dependency** — while `vercel.json` (`"framework": "nextjs"`),
`next.config.ts` and the whole product (`src/app`, `src/actions`,
`src/components`, `src/lib`, `src/proxy.ts`) are a Next.js 16 app.
Vercel therefore selected the Next.js framework and then failed because
`next` was not installed. The other lines in that log were noise from
the same wrong scaffold: the `esbuild` install-scripts warning and the
"1 critical severity vulnerability" both came from the Vite dependency
tree; the `Unknown env config "cache-dir"` warning is Vercel's own npm
setup and is harmless.

**Fix:**

- Restored the original Next.js toolchain files to the root from the
  byte-for-byte archives that `docs/clone-conflicts/` was keeping for
  exactly this: `package.json`, `package-lock.json`, `tsconfig.json`,
  `postcss.config.mjs` (`next` 16.4.6, `next build`, plus the
  `check`/`prebuild` script). Added `engines.node >=20.9.0` (Next 16's
  minimum) so Vercel pins a supported Node instead of guessing.
- Removed the Vite-only preview files from the production tree:
  `index.html`, `vite.config.ts`, `tsconfig.app.json`, `src/App.tsx`,
  `src/main.tsx`, `src/index.css`, `src/vite-env.d.ts`, `src/glow/**`,
  `src/assets/glow/**`, `src/utils/cn.ts`. They are not referenced by
  the Next app (`src/app`/`src/lib`/`src/components` never imported
  them), but Next's default `tsconfig` include (`**/*.ts(x)`) type-checked
  them and failed on `vite`/`clsx`/`tailwind-merge`/`.webp` imports, so
  keeping them in `src/` broke `next build` too. They remain recoverable
  from commit `cf818a2` in git history if ever needed again.
- Removed the now-redundant `docs/clone-conflicts/` archive (its four
  files now live at the root again). Two `package.json` files in one
  repo is how this confusion started.

**Supersedes:** the earlier entries above that said the four toolchain
files must stay out of the root. That rule existed only so the Arena
single-file preview harness could build with Vite. Production deploys
to Vercel are the Next.js app; **never sync a Vite scaffold
`package.json` over the root again** — if a browser-only preview is
needed, put it in its own folder with its own `package.json`.

**Verified (clean install):** `rm -rf node_modules .next && npm ci`
(0 vulnerabilities) → `npm run check` OK → `npx next typegen &&
npm run typecheck` clean → `npm run lint` clean → `npm run build` OK
(34 pages, same route table as the original baseline).

---

## 2026-12-30 (5) — Deploy `root-level-repository-setup.zip` (Vercel-safe setup)

**Requested (owner, Roman Urdu):** deploy `root-level-repository-setup.zip`
"without problem", set it up and open a PR (after PR #7 in entry (4) was
merged).

**What the zip actually is:** a full snapshot of this repo at `cf818a2` —
the pre-fix state from entry (4). Verified by extracting it outside the
repo and diffing against the merged tree: every Next.js file
(`src/app`, `src/lib`, `src/components`, `src/actions`, `data/`,
`scripts/`, `public/sample/*.svg`) is byte-identical. The zip's only
unique content is the Vite preview app that PR #7 removed
(`index.html`, `vite.config.ts`, `tsconfig.app.json`, `src/App.tsx`,
`src/main.tsx`, `src/index.css`, `src/vite-env.d.ts`, `src/glow/**`,
`src/assets/glow/**`, `src/utils/cn.ts`), plus the old Vite root
toolchain (`package.json`/`package-lock.json`/`tsconfig.json` — the exact
files that caused `NEXT_NO_VERSION`) and the `docs/clone-conflicts/`
archive. The zip also has no root `postcss.config.mjs`.

**Setup applied (deploy-safe extraction, not a blind unzip):**

- Restored the zip-only Vite preview files byte-for-byte to their
  original paths (sha-verified against the zip; the zip itself is now
  also committed at `public/sample/root-level-repository-setup.zip`,
  same blob as on `main`, sha256
  `6c6fb08419adb188235077e2ce82aa85ce5872d4eed55e42337bd45f3a68e68a`).
- Kept the Next.js root toolchain from PR #7 — **did not** restore the
  zip's Vite `package.json`/`package-lock.json`/`tsconfig.json`. That
  swap is the whole deploy fix; extracting them as-is would bring back
  `NEXT_NO_VERSION` on Vercel. Kept the root `postcss.config.mjs` too
  (missing in the zip; Tailwind v4 needs it).
- Did not restore `docs/clone-conflicts/`: its four files already live
  at the root (that was its purpose), and a second `package.json` in
  the repo is how the entry-(4) confusion started. Still in git
  history (`cf818a2`) and inside the zip.
- Excluded the preview app from the Next build so it cannot break
  deploys: `tsconfig.json` `exclude` += `src/glow`, `src/App.tsx`,
  `src/main.tsx`, `src/utils`, `src/vite-env.d.ts`, `vite.config.ts`;
  same paths added to `eslint.config.mjs` `globalIgnores`. The preview
  app is standalone Vite code — to run it, install its deps
  (`vite`, `@vitejs/plugin-react`, `vite-plugin-singlefile`,
  `@tailwindcss/vite`, `clsx`, `tailwind-merge`) in a separate setup;
  it is not built or served by the Next.js/Vercel deployment.

**Verified:** `npm ci` (0 vulnerabilities) → `npm run check` OK →
`npx next typegen && npm run typecheck` clean → `npm run lint` clean →
`npm run build` OK (34 pages) → `next start` smoke test (`/` and
`/api/health` 200, `/sample/root-level-repository-setup.zip` served) →
Vercel check on the PR green.

**Do not undo:** Next.js owns the root `package.json`/`tsconfig.json`;
the zip's Vite toolchain files must never overwrite them again.
