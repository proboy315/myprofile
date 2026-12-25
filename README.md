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
