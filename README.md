# PROBOY Portfolio

A web app for making a portfolio page with your name on it, by
[Shahan Ali (PROBOY)](https://shahan.is-a.dev).

People sign up, claim an address such as `/their-name`, fill in short forms, and
publish. Each page can also be pushed to a GitHub repository as plain HTML, so
GitHub Pages can serve it on its own address.

Built with Next.js (App Router), PostgreSQL, Drizzle ORM and Tailwind CSS.
PROBOY's own page, made with this tool, is served at `/proboy`.

## Run it

```bash
npm install
npm run dev        # or: npm run build && npm run start
```

## Deploy to Vercel

The app is ready for Vercel. It keeps no state on disk, so it works with
serverless functions.

1. Push this repository to GitHub.
2. In Vercel, **Add New → Project** and import it. The framework is detected
   from `vercel.json`; no settings need changing.
3. Add a hosted PostgreSQL database (Neon, Supabase, Railway, …) and put its
   connection string in `DATABASE_URL`. The app creates its tables when it
   starts.
4. Set these environment variables in Vercel, then deploy:

   | Name               | Value                                             |
   | ------------------ | ------------------------------------------------- |
   | `DATABASE_URL`     | Your PostgreSQL connection string                 |
   | `SITE_URL`         | `https://your-app.vercel.app` (or your domain)    |
   | `GITHUB_TOKEN`     | Personal access token, Contents read/write        |
   | `GITHUB_REPO`      | `owner/name` (optional)                           |
   | `ANALYTICS_SECRET` | A long random string, e.g. `openssl rand -hex 32` |

5. Open `/analytics` and enter the secret once. It is remembered in a cookie.

`SITE_URL` matters: it is used for the address in share links, the sitemap and
the canonical URLs. Without it the app falls back to `http://localhost:3000`.

## Analytics

`/analytics` is a private dashboard for the person who runs the app, built so
it can be shown inside another dashboard. It is protected by
`ANALYTICS_SECRET`; without the secret, or with the wrong one, there is
nothing to see.

- **In a browser or an iframe:** open `/analytics?key=YOUR_SECRET` once. The
  secret is stored in a cookie and removed from the address.
- **From another app:** fetch the same numbers as JSON:

  ```bash
  curl -H "Authorization: Bearer $ANALYTICS_SECRET" https://your-app/api/analytics
  ```

  Wrong guesses are rate limited, and the comparison is timing-safe.

It shows accounts, pages, items by section, messages, deploys, and 30 days of
signups, page views and messages. Page views are counted as one number per
page per day, with nothing about who visited.

The server creates and updates its own tables when it starts, from the SQL files
in `drizzle/`.

## Environment variables

| Name              | Needed   | What it does                                                          |
| ----------------- | -------- | --------------------------------------------------------------------- |
| `DATABASE_URL`    | Yes      | PostgreSQL connection string                                          |
| `SITE_URL`        | Optional | Public address, e.g. `https://shahan.is-a.dev`, used in share links    |
| `GITHUB_TOKEN`    | Optional | Personal access token that enables pushing pages to GitHub            |
| `GITHUB_REPO`     | Optional | `owner/name` to push to. Without it, each person picks their own       |
| `GITHUB_BRANCH`   | Optional | Branch to push to. Default `main`                                      |
| `GITHUB_SITE_DIR` | Optional | Folder in the repository. Default `site`                               |
| `GITHUB_API_URL`  | Optional | For GitHub Enterprise, or a stand-in while testing                     |
| `ANALYTICS_SECRET`| Optional | Unlocks `/analytics` and `/api/analytics`. Without it they don't exist   |

Without `GITHUB_TOKEN` the dashboard explains what to add and hides the Deploy
button; everything else keeps working.

### The token

A fine-grained personal access token needs **Contents: read and write** on the
one repository you want to publish to. GitHub Pages has to be switched on for
that repository once, under Settings → Pages.

Pushing writes only inside `GITHUB_SITE_DIR/<handle>/`, and it makes a single
commit, so nothing else in the repository is touched and the page changes all at
once rather than half way through.

## What people get

- **Sign in** — create an account, sign in and out, change email or password,
  delete the account. Passwords are hashed with scrypt; sessions hold only a
  hash of their token.
- **Items** — projects, services, experience, skills, credentials and questions
  each have pages to create, edit, reorder, hide and delete.
- **Sections** — choose which parts the page has, while signing up or later.
  Turning one off keeps its items saved.
- **Appearance** — nine looks, a custom accent colour and three heading
  typefaces, with a live preview. Colours that would be unreadable are adjusted
  automatically.
- **Pictures** — uploads are re-encoded to WebP, resized, and stripped of
  metadata such as the GPS position phones embed.
- **Messages** — the contact form on a page, and on its exported copy, delivers
  to the dashboard inbox.
- **Deploy** — pushes a self-contained HTML copy, with its pictures and fonts,
  to the repository.

Pages stay private until published. The name at the top of every page is sized
from the font's own measurements, so it fills its line whether it is short or
long, in any script.

## Change the database

1. Edit `src/db/schema.ts`.
2. Run `npx drizzle-kit generate` and commit the new file in `drizzle/`.
3. Restart the server. It applies anything new on start.

Migrations are written to be safe to run twice, and to add columns to databases
that already have the tables.

## Where things are

| Path                          | What's there                                            |
| ----------------------------- | ------------------------------------------------------- |
| `src/app/(home)`              | Landing page                                            |
| `src/app/[handle]`            | Public pages, project pages and their share images       |
| `src/app/proboy`              | PROBOY's own page, from `src/lib/proboy.ts`             |
| `src/app/dashboard`           | Everything behind sign-in                                |
| `src/actions`                 | Server actions; each checks the session and ownership    |
| `src/lib/sections.ts`         | The sections of a page, their fields and their wording   |
| `src/lib/looks.ts`            | Colour looks, typefaces and contrast guarantees          |
| `src/lib/fit.ts`              | Sizes any name to fill its line                          |
| `src/lib/export.ts`           | Builds the static site a deploy pushes                   |
| `src/lib/github.ts`           | GitHub Git API: blobs, tree, commit, branch              |
| `src/components/dashboard/deploy-host.tsx` | Drives the deploying screen                |

To add a kind of section, add it to `itemKind` in the schema, describe its fields
in `sections.ts`, and give it a component in `src/components/page/sections.tsx`.
The list, create, edit and delete pages all come from that description.

## Not included

- **Password reset by email.** It needs an email provider. Signed-in people can
  change their password in Settings.
- **Email alerts for new messages.** Messages appear in the dashboard inbox.

Fonts are Mona Sans, Newsreader and Martian Mono, under the SIL Open Font
License, and are served from this app rather than a third party.
