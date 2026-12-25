# PROBOY Portfolio

A full-stack portfolio builder by [Shahan Ali (PROBOY)](https://shahan.is-a.dev). People can create, edit and publish their own pages, then push a static copy to GitHub. The fictional Hania Yousaf example lives at `/example`; Shahan's own page lives at `/proboy`.

## Run locally

1. Install dependencies with `npm ci`.
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL`.
3. Run `npm run dev` (or `npm run build && npm run start`).

The server applies Drizzle migrations at startup. PostgreSQL is required; uploaded pictures are stored in the database, not on local disk.

## Deploy to Vercel

1. Import this repository into Vercel and choose **Next.js** (the included `vercel.json` is already configured).
2. Add a managed PostgreSQL database, such as Neon or Supabase, from Vercel's Marketplace. Set `DATABASE_URL` (or `POSTGRES_URL`) in Vercel's environment variables. A pooled URL is fine for the app; `DATABASE_URL_UNPOOLED` is recommended for migrations if your provider supplies one.
3. Set `SITE_URL` to your production origin, e.g. `https://portfolio.yourdomain.com`.
4. Set `DASHBOARD_SECRET` to a random 32+ character secret if you want external analytics integration.
5. Deploy. The app uses Node.js, small pools, and self-hosted fonts; no filesystem writes are needed at runtime.

Vercel's free plan works. The app does not require Vercel Analytics or an external analytics service; it records its own privacy-friendly events in PostgreSQL.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` / `POSTGRES_URL` | Yes | PostgreSQL connection string. Use `?sslmode=require` for managed databases. |
| `DATABASE_URL_UNPOOLED` | Optional | Direct connection for startup migrations. |
| `SITE_URL` | Recommended | Public origin for canonical links, sitemap and exports. |
| `DASHBOARD_SECRET` | For external analytics | Secret for `/api/dashboard/analytics` and `/api/dashboard/token`. Never prefix with `NEXT_PUBLIC_`. |
| `DASHBOARD_ALLOWED_ORIGINS` | Optional | Comma-separated parent origins for iframe embedding. Default: `https://shahan.is-a.dev`. |
| `ANALYTICS_SALT` | Optional | Stable salt for anonymous visitor hashes. Defaults to `DASHBOARD_SECRET` or the database URL. |
| `GITHUB_TOKEN` | Optional | Enables GitHub deployment. Needs Contents: read/write on the chosen repository. |
| `GITHUB_REPO` | Optional | `owner/name`. Without it, each owner chooses their repository in the dashboard. |
| `GITHUB_BRANCH` | Optional | Default `main`. |
| `GITHUB_SITE_DIR` | Optional | Default `site`. Exports go into `site/<handle>/`. |

## Analytics and main-dashboard integration

- `/dashboard/analytics`: signed-in owners see only their own portfolio's analytics.
- `GET /api/dashboard/analytics?days=30`: aggregate analytics for your main dashboard. Add `&handle=someone` to scope it to one portfolio. Send `Authorization: Bearer <DASHBOARD_SECRET>` from your server. Without a secret it returns 503; wrong/missing credentials return 401. No CORS is enabled, so browser scripts cannot read it.
- `POST /api/dashboard/token`: send the same Authorization header and JSON `{"origin":"https://shahan.is-a.dev","ttlSeconds":900}`. It returns a signed, short-lived `/dashboard/embed?token=...` URL and a `/dashboard?token=...` alias. The parent origin must be allowed; the iframe is restricted by CSP and the token expires (default 15 minutes).
- The embed is global analytics, not a public dashboard. It does not expose account emails, raw IPs, user agents or the secret.

Example server-side fetch (run on shahan.is-a.dev, not in browser JS):

```ts
const response = await fetch(`${process.env.PORTFOLIO_ORIGIN}/api/dashboard/analytics?days=30`, {
  headers: { Authorization: `Bearer ${process.env.DASHBOARD_SECRET}` },
  cache: "no-store",
});
if (!response.ok) throw new Error(`Analytics: ${response.status}`);
const analytics = await response.json();
```

To embed, mint a token on your server and pass the returned URL to an iframe. Do not put `DASHBOARD_SECRET` in the iframe src or in any client bundle.

## What's tracked

Page views, anonymous unique visitors, referrers (hostname only), device class, optional Vercel country code, sign-ups, publishes, project creation, messages and successful deploys. Bots and owner previews are excluded. No cookies are used for tracking; visitor hashes are salted HMACs. Account deletion cascades its analytics events.

## SEO files

`/sitemap.xml`, `/llms.txt`, `/llms-full.txt` and `/ai.txt` remain machine-readable and update from published database records. They are not linked in the public UI and carry `X-Robots-Tag: noindex`. Drafts never enter them. Every public page carries JSON-LD and canonical metadata.

## Structure

- `src/app/dashboard`: owner dashboard and analytics.
- `src/app/dashboard/embed`: token-protected global analytics embed.
- `src/app/api/dashboard`: secret-protected API and token minting.
- `src/app/example`: Hania Yousaf's fictional example portfolio.
- `src/app/proboy`: Shahan Ali's real portfolio.
- `src/lib/analytics.ts`: Drizzle queries and privacy-safe tracking.
- `src/lib/dashboard-token.ts`: HMAC tokens and origin allowlist.
- `src/db/schema.ts`: tables; migrations live in `drizzle/`.

## Validation

Run `npx next typegen`, `npm exec tsc -- --noEmit --pretty false`, and `npm run build`. The health endpoint is `/api/health`.

This tool was developed by Shahan Ali (PROBOY). Credit and a link to https://shahan.is-a.dev are included on every generated page.
