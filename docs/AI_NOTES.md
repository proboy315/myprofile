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

## 2026-12-28 (6) — Prototype/report fidelity pass + duplicate-sections bug fix

**Owner instruction:** design/CSS issues remain; the homepage must show
an example-page type; solve the bugs. He pasted (a) a standalone HTML
prototype of the AuraTool profile and (b) a phased redesign report
(Phase 1 visual, Phase 2 gamification engine, Phase 3 Generator/Pro).

### Bug verified and fixed

`/example` rendered Gallery/Credentials/Experience content twice in the
DOM (About-tab previews plus full tab panels, all SSR'd with `hidden`).
Tab panels now render only when active — initial HTML has each heading
once. Trade-off recorded: non-active tab content is client-rendered
(project detail pages remain crawlable), which is the correct behaviour
for a tabbed profile app and matches the report's acceptance criteria.

### Prototype details ported (Phase 1 of the report)

- Sidebar 170px → **240px**, filled gradient crown logo, roomier nav
  items, CTA card pinned to the sidebar bottom.
- Cover banner is now the prototype's inline **SVG scene** (violet moon
  with craters, blurred clouds, cloaked silhouette) instead of CSS
  shapes; handwritten tagline stays Caveat Brush.
- Avatar: gradient-ring padding style with **gold filled crown** and
  the prototype online dot; verified seal (SealCheck) beside the name;
  gradient master pill (owner availability text, "Aura Master" fallback).
- Hero actions match the prototype: outlined Let's Talk + square icon
  share button (topbar keeps the labelled Share pill).
- Stat tiles gained tinted icon boxes (purple/gold/pink); tabs became
  the prototype's single pill container; activity rows use thumb boxes
  with pill chips; gallery tiles are square; cards radius 18px.
- **Sticky mobile CTA** on Aura profiles: WhatsApp chat button when the
  owner linked WhatsApp (wa.me), otherwise Get in Touch → contact panel.
- Homepage no longer shows stale light-template screenshots: the wide
  shot, phone shot and editor shot are **live mocks built from the
  sample page data** (AuraMockPreview/FormMock), so the homepage always
  shows the current example-page design.

### Deliberately still not built (report Phase 2–3, needs its own pass)

XP engine, levels, follow system, real notifications, leaderboard with
real rankings, AI Generator, Go-Pro gating. These need data-model and
store work (follow edges, XP events) — inventing static numbers was
already rejected. Do them as a separate deliberate step when the owner
asks; the visual slots (stats row, badges, bell, activity) are ready.

### Instructions to the next AI (from this entry)

- Tab panels: keep conditional rendering (no SSR duplicates). If SEO
  for tab content is revisited, prefer rendering panels server-side
  only for the default tab plus real project pages.
- Homepage visuals must stay live mocks from SAMPLE data — do not
  reintroduce screenshot files that drift from the design.
- Append your dated entry below; do not rewrite history.
