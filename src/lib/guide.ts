import { BRAND } from "@/lib/brand";

/**
 * The full instructions for the owner, written once as plain text so the guide
 * page and the "copy everything" button can never disagree.
 */
export function guideText(origin: string) {
  return `# ${BRAND.product} ${BRAND.productWord} — how it works and how to integrate it

This tool was developed by ${BRAND.author} (${BRAND.authorAlias}).
Developer website: ${BRAND.site}
This app: ${origin}

====================================================================
1. HOW IT WORKS
====================================================================

- People sign up, claim an address like /their-name, fill in short forms
  (profile, projects, services, experience, skills, credentials, questions),
  choose which sections to show, pick a look, and publish.
- There is NO database. All data is stored as JSON files in a GitHub
  repository: accounts, pages, items, messages, pictures and analytics.
- A page can also be pushed to GitHub as a static HTML copy (dashboard ->
  "Push it to GitHub"), which GitHub Pages can serve on its own address.
- The owner's main website can read this app's analytics through a secret
  API, or embed the analytics dashboard in an iframe.

====================================================================
2. SETUP — ONLY 3 VARIABLES
====================================================================

GITHUB_REPO=your-username/your-repo
  The repository that stores the data. Use the same repo the code lives in.

GITHUB_TOKEN=github_pat_...
  A fine-grained personal access token with "Contents: read and write"
  on that repository only. Create it at github.com/settings/tokens.

DASHBOARD_SECRET=any-long-random-string
  The secret your main website's admin panel uses to read analytics.
  Keep it on your server. Never put it in browser JavaScript.

Optional:
  SITE_URL=https://your-app.vercel.app   (canonical links, sitemap)
  GITHUB_BRANCH=main                   (default: main)
  GITHUB_DATA_DIR=data                 (default: data)
  GITHUB_SITE_DIR=site                 (default: site)
  DASHBOARD_ALLOWED_ORIGINS=https://shahan.is-a.dev
  ANALYTICS_SALT=                      (defaults to DASHBOARD_SECRET)

Without GITHUB_REPO + GITHUB_TOKEN the app falls back to local files
(.data/) for development. That does NOT survive a redeploy.

====================================================================
3. DEPLOY TO VERCEL
====================================================================

1. Push this repository to GitHub, INCLUDING package-lock.json.
   (Vercel runs "npm ci" and fails without it.)
2. Vercel -> Add New -> Project -> import the repo. Framework: Next.js.
3. Add the 3 variables above in Settings -> Environment Variables.
4. Deploy. The server creates data/db.json on the first change.

====================================================================
4. INTEGRATE INTO YOUR MAIN WEBSITE ADMIN PANEL
====================================================================

Two ways. Both need DASHBOARD_SECRET on your server only.

--- A. JSON API (recommended for your own dashboard UI) ---

  GET ${origin}/api/dashboard/analytics?days=30
  Header: Authorization: Bearer <DASHBOARD_SECRET>

  Optional: &handle=someone  -> only that portfolio's numbers.

  Node.js example (server side only):

    const res = await fetch("${origin}/api/dashboard/analytics?days=30", {
      headers: { Authorization: "Bearer " + process.env.DASHBOARD_SECRET },
    });
    const data = await res.json();
    // data.totals, data.daily, data.pages, data.referrers,
    // data.devices, data.countries, data.activity

  curl example:

    curl -H "Authorization: Bearer $DASHBOARD_SECRET" \\
      "${origin}/api/dashboard/analytics?days=30"

  Without the secret: 503. Wrong secret: 401. No CORS, so browser
  scripts cannot read it.

--- B. EMBED THE DASHBOARD IN AN IFRAME ---

  Step 1 (on your server): ask for a signed URL.

    POST ${origin}/api/dashboard/token
    Header: Authorization: Bearer <DASHBOARD_SECRET>
    Body:   { "origin": "https://shahan.is-a.dev", "ttlSeconds": 900 }

    -> { "url": "${origin}/dashboard/embed?token=...", "expiresAt": "..." }

  Step 2 (in your admin panel page): use it as the iframe src.

    <iframe src="<the url from step 1>" style="width:100%;height:80vh;border:0"></iframe>

  The token expires (default 15 minutes). Only the origin you passed can
  frame it. Add your main site's origin to DASHBOARD_ALLOWED_ORIGINS.

====================================================================
5. WHAT IS TRACKED
====================================================================

Page views, anonymous unique visitors, referrers (hostname only), device
class, optional country (from Vercel headers), sign-ups, publishes,
projects, messages and deploys. Bots and owner previews are excluded.
No tracking cookies. Visitor counts use salted hashes.

====================================================================
6. SEO FILES (NOT LINKED IN THE UI)
====================================================================

${origin}/sitemap.xml   - every published profile + project, automatic
${origin}/llms.txt      - short index for AI assistants
${origin}/llms-full.txt - full index with projects
${origin}/ai.txt        - summary for AI assistants

====================================================================
7. TROUBLESHOOTING
====================================================================

- "npm ci" fails on Vercel -> package-lock.json is missing from the repo.
  Run "npm install" locally and commit the lock file.
- Dashboard says storage isn't connected -> GITHUB_REPO or GITHUB_TOKEN
  is missing or empty.
- GitHub rejects the token -> the token needs "Contents: read and write"
  on that one repository.
- Analytics API returns 503 -> DASHBOARD_SECRET is not set.
- Analytics API returns 401 -> the Bearer token is wrong.
- Embed shows a blank page -> the origin in the token request must match
  your main site's origin exactly (https://shahan.is-a.dev).

====================================================================
8. CREDITS
====================================================================

This tool was developed by ${BRAND.author} (${BRAND.authorAlias}).
${BRAND.site}
Every page it makes carries his credit.
`;
}
