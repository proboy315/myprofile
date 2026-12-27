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

1. Import the repository into Vercel and choose **Next.js** (`vercel.json` is included). Its install command is `npm install --no-audit --no-fund`, so a missing or not-yet-committed `package-lock.json` will not fail the build with the `npm ci` lockfile error. For reproducible deployments, still run `npm install` locally and commit both `package.json` and `package-lock.json`. If Vercel still runs `npm ci`, open Project Settings → Build and Deployment and clear/disable any Install Command override.
2. Add the three variables above in **Settings → Environment Variables**.
3. Deploy. The server creates `data/db.json` on the first change; nothing else is needed.

Data files live at `data/db.json`, `data/uploads/<id>.json` (pictures) and `data/deploys/<id>.json` (temporary, while a page is being pushed).

## How the data is written

Reads are cached for a moment. Writes read the newest copy, apply the change, and put it back with the file's SHA, retrying if GitHub reports a conflict. Writes are also serialised inside a server instance. Pictures are re-encoded to WebP in the browser's request, stripped of metadata such as GPS, and stored as their own files so the main file stays small.

## Analytics and your main dashboard

**Start in the dashboard:** after signing in, open `/dashboard/integration`. It contains the complete copy-ready guide for the developer or agent who maintains your main website: architecture, environment variables, endpoint contracts, server-side code, iframe embedding, placement in the admin panel, error fixes and acceptance tests.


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


## Fix for missing fonts/images or old analytics routes on Vercel

These builds used to rely on manually uploaded binary files. They no longer do:

- Fonts are installed by npm (`@fontsource-variable/mona-sans`, `@fontsource-variable/newsreader`, `@fontsource-variable/martian-mono`, and `@fontsource/mona-sans`). `src/app/fonts.ts`, the static exporter, and share images all use those installed files. No Google-font download is needed during build.
- Public screenshots and portraits are bundled as source text in `src/lib/bundled-media.ts`. `src/lib/media.ts` contains the lightweight image URLs/dimensions; `/api/media/[asset]` serves the bytes. The original `public/landing/*.webp` and `src/app/fonts/` folder are no longer build inputs.
- `/analytics` redirects to the authenticated dashboard, `/analytics/unlock` is retired, and `/api/analytics` delegates to the same bearer-secret protected API as `/api/dashboard/analytics`. Replace old copies of those three route files; they must not import the removed `analyticsEnabled`, `secretMatches`, or `Analytics` exports.

**Upload the whole updated source, not only `fonts.ts` or `vercel.json`.** In particular commit `package.json`, `package-lock.json`, `scripts/`, `src/lib/media.ts`, `src/lib/bundled-media.ts`, the new media/font helpers and routes, and the three compatibility routes. `npm install` supplies all font files from the dependencies.

Run `node scripts/check-deployment.mjs` after installing. Vercel runs it automatically before `next build`. It reports incomplete source updates early.

After replacing the source, clear any custom Install/Build Command overrides in Vercel so `vercel.json` takes effect, then redeploy the latest commit. Do not commit `.env*` secrets or the local `.data/` development store.

To deliberately replace the bundled example artwork, edit the original public images and run `node scripts/bundle-media.mjs`; commit both generated TypeScript files. This command is **not** needed for normal installation or deployment.
