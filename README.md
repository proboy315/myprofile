# PROBOY Portfolio

A portfolio builder by [Shahan Ali (PROBOY)](https://shahan.is-a.dev). People sign up, claim an address such as `/their-name`, fill in short forms, and publish a page. A finished example lives at `/example`; Shahan's own page is at `/proboy`.

**There is no database to set up.** All data — accounts, pages, items, messages, pictures and analytics — is stored as JSON files in a GitHub repository. The same repository can hold the code, so a push redeploys the app with the latest content.

## Set up (three variables)

| Variable | What it is |
| --- | --- |
| `GITHUB_REPO` | `owner/name` of the repository that stores your data. |
| `GITHUB_TOKEN` | A fine-grained token with **Contents: read and write** on that repository. |
| `DASHBOARD_SECRET` | A long random string your main website uses to read analytics. |

That's it. No Postgres, no migrations, no other services.

Optional: `SITE_URL` (public origin), `GITHUB_BRANCH` (default `main`), `GITHUB_DATA_DIR` (default `data`), `GITHUB_SITE_DIR` (default `site`), `DASHBOARD_ALLOWED_ORIGINS`, `ANALYTICS_SALT`. See `.env.example`.

Without `GITHUB_REPO` and `GITHUB_TOKEN` the app falls back to local files, which is handy for development but does not survive a redeploy. The dashboard says which one is in use.

## Deploy to Vercel

1. Import the repository into Vercel and choose **Next.js** (`vercel.json` is included).
2. Add the three variables above in **Settings → Environment Variables**.
3. Deploy. The server creates `data/db.json` on the first change; nothing else is needed.

Data files live at `data/db.json`, `data/uploads/<id>.json` (pictures) and `data/deploys/<id>.json` (temporary, while a page is being pushed).

## How the data is written

Reads are cached for a moment. Writes read the newest copy, apply the change, and put it back with the file's SHA, retrying if GitHub reports a conflict. Writes are also serialised inside a server instance. Pictures are re-encoded to WebP in the browser's request, stripped of metadata such as GPS, and stored as their own files so the main file stays small.

## Analytics and your main dashboard

- `/dashboard/analytics` — the owner's own numbers.
- `GET /api/dashboard/analytics?days=30` — aggregate analytics for your main site. Send `Authorization: Bearer <DASHBOARD_SECRET>` from your server. Add `&handle=someone` for one portfolio. Without the secret it returns 503; wrong credentials return 401. No CORS, so browser scripts can't read it.
- `POST /api/dashboard/token` — same header, JSON `{"origin":"https://shahan.is-a.dev","ttlSeconds":900}`. Returns a signed `/dashboard/embed?token=...` URL (and a `/dashboard?token=...` alias) that only the listed origin can frame. Tokens expire, default 15 minutes.

Tracked: page views, anonymous unique visitors, referrers (hostname only), device class, optional Vercel country, sign-ups, publishes, projects, messages and deploys. Bots and owner previews are excluded. No cookies are used for tracking; visitor counts use salted hashes. Deleting an account removes its analytics.

## Deploying a page to GitHub Pages

The dashboard can push a static copy of a page (HTML, pictures and fonts) into `GITHUB_SITE_DIR/<handle>/` in the same repository, in one commit, with a preview of exactly what will be sent. Point GitHub Pages at that folder and the page is live on its own address.

## SEO

`/sitemap.xml`, `/llms.txt`, `/llms-full.txt` and `/ai.txt` are generated from published pages on every request. They are marked `noindex` and are not linked in the UI. Drafts never appear in them. Public pages carry JSON-LD, canonical URLs, Open Graph and Twitter tags.

## Commands

```bash
npm run dev            # develop
npm run build          # production build
npx next typegen       # regenerate route types
npm exec tsc -- --noEmit --pretty false
npm exec eslint -- .
```

Health check: `/api/health` reports whether storage is connected.

This tool was developed by Shahan Ali (PROBOY). Every page it makes carries his credit and a link to https://shahan.is-a.dev.

---

## Update — 2026-12-28: Vercel deploy fixes + SEO/AEO/GEO/SXO (read `docs/AI_NOTES.md`)

**AI/developer instruction:** read the whole of `docs/AI_NOTES.md` before
editing this project, and append your own dated entry there instead of
rewriting history. The same instruction is embedded as a comment at the top
of every generated `index.html` (the GitHub Pages export), so it travels
with published pages too.

### Why deploys were failing (fixed)

1. Leftover Postgres code (`src/db`, `drizzle/`, `@/db` imports in the old
   llms/view routes) threw `DATABASE_URL is required` on a host that — by
   design — has no database. All of it is deleted; `pg`/`drizzle-*` are gone
   from dependencies. If `DATABASE_URL` still exists in your Vercel env, it
   is unused now: delete it.
2. `next/font/google` fetched fonts over the network during `next build`,
   so any build without Google access failed. Fonts are now self-hosted
   from the `@fontsource/*` npm packages (`next/font/local`); builds need
   no network. Never switch back.
3. `package-lock.json` had never been committed, so `npm ci` on Vercel
   could fail. It is committed now — always ship it with `package.json`.
4. Landing screenshots, the example portrait and PROBOY's covers pointed at
   files that never existed (`/landing/*.webp`, `/proboy/*.webp`). They now
   come from the bundled-media registry (`/api/media/...`).
5. `vercel.json`/`next.config` sent `X-Robots-Tag: noindex` on
   `/sitemap.xml` — Google ignores a "do not index" sitemap. Removed;
   headers live in `next.config.ts` only.

### How a profile gets published (the Gravatar pattern, end to end)

Sign up → claim `/your-name` → fill the short forms → **Publish**. The page
is stored in the GitHub repo (`data/db.json`), served by this app at
`/<handle>`, listed automatically in `/sitemap.xml`, `/llms.txt` and the
public directory `/explore`, and linked from the home page — no manual URL
submission anywhere. Optionally, dashboard → **Push it to GitHub** commits a
self-contained static copy (HTML, pictures, fonts, `sitemap.xml`,
`robots.txt`, `llms.txt`, JSON-LD) into the owner's own repository for
GitHub Pages, canonicalising back to the profile here.

### SEO / AEO / GEO / SXO playbook (what is automated, what is honest)

Researched against Google's generative-AI guidance and 2026 studies:
Google AI Overviews/AI Mode run on the normal index — no special schema is
required and `llms.txt` files neither help nor hurt there. So this app does
the things that measurably matter, and keeps the AI files as a cheap
supplement for non-Google crawlers/agents:

- **SEO:** server-rendered pages, self-canonicals, ≤158-char descriptions,
  OG/Twitter cards + generated share images, real `lastModified` dates in
  the sitemap, `/robots.txt` that allows search **and** AI crawlers
  (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended,
  Applebot-Extended, CCBot) on public pages only.
- **Entities:** ProfilePage + Person schema with `alternateName`,
  `identifier`, `dateCreated`/`dateModified`, parsed address and `sameAs`;
  CreativeWork + BreadcrumbList per project; WebSite + SoftwareApplication
  + author Person on the home page. Schema only ever states visible facts.
- **AEO/GEO:** direct-answer intros, visible FAQ Q&A (mirrored in FAQPage
  JSON-LD), `/llms.txt`, `/llms-full.txt`, `/ai.txt`,
  `/.well-known/brand-facts.json`, `/humans.txt` — all generated from the
  same live data, so answers stay factual and fresh.
- **SXO/discovery:** the `/explore` directory links every published
  profile; home nav + footer link to it. New profiles are crawlable within
  minutes of publishing. Keep it linked — it is the internal-link engine.
- **Optional:** `INDEXNOW_KEY` pings Bing/Yandex on publish (Google ignores
  IndexNow; submit `sitemap.xml` once in Search Console instead).

Ranking still has to be earned with real profiles: specific name + role +
place in the title/intro, real project pages, answered FAQs. The machinery
above makes sure Google and AI assistants can find, parse and quote those
pages the moment they exist — nothing more is promised, because nothing
more is true.

---

## Update — 2026-12-28 (2): simple by default

Users never see anything technical: no GitHub, no deploys, no storage, no
setup choices. Sign up with five fields (name, username, role, email,
password), follow the dashboard checklist, press **Publish my page**, and
the live page opens. Projects need only a title and a line or two — extra
fields live under "More options". The **Share** page (`/dashboard/share`)
gives every user a copy-ready link, a QR code and one-tap WhatsApp/X/
LinkedIn/Facebook/email sharing, Linktree-style. Public pages carry a Share
button and a "Create your page — free" footer. Assets are edge-cached
(`next.config.ts` headers) on top of Vercel's CDN. See the second dated
entry in `docs/AI_NOTES.md`.
