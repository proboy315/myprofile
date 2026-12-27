"use client";

import { useState } from "react";
import { Check, Code, Copy, Info, PlugsConnected, Warning } from "@/components/icons";
import { cx } from "@/lib/cx";

type Props = {
  origin: string;
  repo: string;
  branch: string;
  dataDir: string;
  siteDir: string;
  secretReady: boolean;
  storage: "github" | "local";
  mainSite: string;
};

function CopyButton({ text, label = "Copy", className }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.cssText = "position:fixed;opacity:0";
      document.body.append(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button type="button" onClick={copy} className={cx("btn btn-line min-h-10 px-3 text-sm", className)}>
      {copied ? <Check aria-hidden weight="bold" /> : <Copy aria-hidden weight="bold" />}
      {copied ? "Copied" : label}
    </button>
  );
}

function CodeBlock({ title, code }: { title: string; code: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-ink text-white">
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
        <p className="flex items-center gap-2 text-sm font-semibold"><Code aria-hidden /> {title}</p>
        <CopyButton text={code} className="border-white/25 bg-transparent text-white hover:bg-white/10" />
      </div>
      <pre className="max-h-[30rem] overflow-auto p-4 text-[0.8125rem] leading-relaxed text-white/85">{code}</pre>
    </div>
  );
}

export function IntegrationGuide({ origin, repo, branch, dataDir, siteDir, secretReady, storage, mainSite }: Props) {
  const secret = "<DASHBOARD_SECRET>";
  const mainOrigin = mainSite;

  const apiCode = `// Server-only helper for your main website.
// Put DASHBOARD_SECRET in the main website's server environment.
// Never import this file into a Client Component.

type AnalyticsDays = 7 | 30 | 90;

const origin = process.env.PORTFOLIO_ORIGIN; // ${origin}
const secret = process.env.DASHBOARD_SECRET;

if (!origin) throw new Error("PORTFOLIO_ORIGIN is not set");
if (!secret) throw new Error("DASHBOARD_SECRET is not set");

export async function getPortfolioAnalytics(days: AnalyticsDays = 30, handle?: string) {
  const query = new URLSearchParams({ days: String(days) });
  if (handle) query.set("handle", handle);

  const response = await fetch(
    origin + "/api/dashboard/analytics?" + query.toString(),
    {
      headers: { Authorization: "Bearer " + secret },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error("Portfolio analytics failed: " + response.status);
  }

  return response.json();
}`;

  const tokenCode = `// Server Action / Route Handler on your main website.
// Run this only after your existing admin authentication succeeds.

export async function getPortfolioEmbedUrl() {
  const origin = process.env.PORTFOLIO_ORIGIN; // ${origin}
  const secret = process.env.DASHBOARD_SECRET;

  if (!origin || !secret) throw new Error("Portfolio integration is not configured");

  const response = await fetch(origin + "/api/dashboard/token", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + secret,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      origin: "${mainOrigin}",
      ttlSeconds: 900,
    }),
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("Could not create portfolio embed token: " + response.status);
  }

  const data = await response.json();
  return data.url as string; // Use this as the iframe src.
}`;

  const envCode = `# Main website (server-only environment variables)
PORTFOLIO_ORIGIN=${origin}
DASHBOARD_SECRET=${secret}

# Do NOT create NEXT_PUBLIC_DASHBOARD_SECRET.
# Do NOT put the secret in any browser bundle, GitHub README, URL or screenshot.`;

  const agentInstructions = `Integrate PROBOY Portfolio analytics into my main website admin panel.

MAIN WEBSITE: ${mainOrigin}
PORTFOLIO APP: ${origin}
PORTFOLIO REPOSITORY: ${repo}
PORTFOLIO BRANCH: ${branch}

GOAL
Add a private admin page, preferably /admin/portfolio, where I can see PROBOY Portfolio analytics without exposing the dashboard or secret publicly.

SYSTEM OVERVIEW
- The Portfolio app is a separate Next.js app.
- It does not use Postgres or another database.
- Portfolio data is stored through the GitHub Contents API in ${repo}.
- Main data file: ${dataDir}/db.json
- Uploaded images: ${dataDir}/uploads/<id>.json
- Temporary deploy payloads: ${dataDir}/deploys/<id>.json
- Optional exported static pages: ${siteDir}/<portfolio-handle>/
- The Portfolio app itself is the source of analytics data.
- My main website admin panel must connect to the Portfolio app through its protected API or signed embed. Do not read GitHub files directly from the admin panel unless I explicitly ask for that.

ENVIRONMENT VARIABLES

Portfolio app deployment:
- GITHUB_REPO=${repo}
- GITHUB_TOKEN=<fine-grained token with Contents read/write on ${repo}>
- DASHBOARD_SECRET=<long random secret>
- DASHBOARD_ALLOWED_ORIGINS=${mainOrigin}
- SITE_URL=${origin}
- GITHUB_BRANCH=${branch}

Main website server environment:
- PORTFOLIO_ORIGIN=${origin}
- DASHBOARD_SECRET=<exactly the same secret as the Portfolio app>

Deployment prerequisite:
- The Portfolio app's vercel.json uses installCommand "npm install --no-audit --no-fund", so deployment does not fail when package-lock.json is missing and npm ci cannot run.
- For reproducible builds, run npm install locally and commit package.json plus package-lock.json.
- If Vercel still runs npm ci, clear/disable any Install Command override in Vercel Project Settings -> Build and Deployment.
- If a build reports missing local .woff2/.webp files, replace the complete updated source: fonts now come from installed @fontsource packages and images from src/lib/bundled-media.ts plus src/lib/media.ts. Do not copy only individual old files.
- The old /analytics, /analytics/unlock, and /api/analytics routes have compatibility replacements. Replace all three if you see missing analyticsEnabled or secretMatches exports.
- After installation run node scripts/check-deployment.mjs; Vercel also runs this before next build.

Security rules:
- DASHBOARD_SECRET is server-only.
- Never prefix it with NEXT_PUBLIC_.
- Never place it in a Client Component, browser fetch, iframe URL, GitHub README, screenshot, or committed .env file.
- The signed embed token is temporary, but the master DASHBOARD_SECRET must never be sent to the browser.
- The main website must run its existing admin authentication before fetching analytics or minting an embed token.
- Do not make the analytics page public just because it is inside an iframe. The iframe URL itself is signed and expires.

RECOMMENDED INTEGRATION: SERVER-SIDE API

1. Add a private admin route named /admin/portfolio.
2. Protect it with the main website's existing admin session/auth middleware.
3. Add a server-only helper that calls:
   GET ${origin}/api/dashboard/analytics?days=30
   Header: Authorization: Bearer <DASHBOARD_SECRET>
   Cache: no-store
4. Supported query parameters:
   - days=7, days=30, or days=90. Invalid values default to 30.
   - handle=<portfolio-handle> to limit analytics to one portfolio. Omit it for all portfolios.
   - Unknown handle returns 404.
5. Render these fields in my existing admin design:
   - totals.views
   - totals.visitors
   - totals.portfolios
   - totals.published
   - totals.projects
   - totals.messages
   - totals.deploys
   - daily: chart data with date, views, visitors
   - pages: path, name, views
   - referrers: name, views
   - devices: name, views
   - countries: name, views
   - activity: kind, path, name, at
6. Activity kind values are: page_view, portfolio_created, published, project_created, message_received, deploy_succeeded.
7. Show 7/30/90 day controls by changing the days query value.
8. Show real loading and error states. Never replace failed API data with invented zeros.

API responses:
- 200: analytics JSON.
- 401: secret missing or incorrect. Check DASHBOARD_SECRET on both deployments.
- 404: requested handle does not exist.
- 503: DASHBOARD_SECRET is not configured on the Portfolio app.

ALTERNATIVE INTEGRATION: IFRAME EMBED

Use this only if embedding the finished dashboard is better than building native admin UI.

1. On the main website server, after admin authentication, POST:
   ${origin}/api/dashboard/token
   Header: Authorization: Bearer <DASHBOARD_SECRET>
   Header: Content-Type: application/json
   Body: {"origin":"${mainOrigin}","ttlSeconds":900}
2. The response contains token, url, dashboardUrl, and expiresAt.
3. Use the returned url as the iframe src. dashboardUrl is an alias using /dashboard?token=...
4. Mint a new token on every admin page load. Default expiry is 900 seconds (15 minutes); allowed range is clamped to 60-3600 seconds.
5. Add ${mainOrigin} to DASHBOARD_ALLOWED_ORIGINS on the Portfolio app if it is not already allowed.
6. If a different parent origin tries to frame it, the Portfolio app returns 403/CSP frame-ancestors protection.
7. Use referrerPolicy="no-referrer" on the iframe.
8. Do not reuse a copied iframe URL later; it will expire.

WHERE TO PLACE IT IN MY ADMIN PANEL
- Add a sidebar/navigation item: "Portfolio analytics".
- Link it to /admin/portfolio.
- Show it only to authenticated admins.
- Reuse my existing admin layout, colors, typography, cards, tables and chart style.
- Do not create a separate public dashboard.
- Add a refresh action that reloads server data or mints a new embed token.

ACCEPTANCE TESTS
- Opening /admin/portfolio while logged out redirects to my existing admin login.
- Opening it as admin displays real Portfolio analytics.
- Changing 7/30/90 days updates the numbers.
- Browser DevTools and page source contain no DASHBOARD_SECRET.
- Calling the analytics API without Authorization returns 401.
- Calling it with a wrong secret returns 401.
- Calling it with the correct secret returns 200.
- An unlisted parent origin cannot frame the embed.
- An expired embed token asks for a fresh signed link.
- No CORS workaround or public proxy is added.

Do not modify the Portfolio app's GitHub data format. Do not expose its GitHub token. Build the integration only on my main website side.`;

  return (
    <div className="mt-10 grid gap-8">
      <section className="rounded-2xl border border-line bg-wash p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-[42rem]">
            <h2 className="flex items-center gap-2 heading text-2xl"><PlugsConnected aria-hidden /> Integration guide</h2>
            <p className="mt-2 text-muted">
              Yeh complete instructions hain. Neeche wala button dabao, pura text copy ho jayega, phir apni main website ke admin-panel agent ko paste kar do. Usay bilkul wahi implementation milegi jo is dashboard ke API ke saath compatible hai.
            </p>
          </div>
          <CopyButton text={agentInstructions} label="Copy full instructions" className="btn btn-ink min-h-12 shrink-0" />
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Status label="Storage" value={storage === "github" ? "GitHub" : "Local fallback"} ok={storage === "github"} text={storage === "github" ? repo : "Set GITHUB_REPO + GITHUB_TOKEN"} />
          <Status label="Repository" value={repo || "Not set"} ok={Boolean(repo)} text={`Branch: ${branch}`} />
          <Status label="Dashboard secret" value={secretReady ? "Configured" : "Missing"} ok={secretReady} text="Only the status is shown" />
          <Status label="Portfolio origin" value={origin.replace(/^https?:\/\//, "")} ok text="Use as PORTFOLIO_ORIGIN" />
        </div>

        {!secretReady && (
          <p className="mt-5 flex gap-2 rounded-xl border border-brand/60 bg-brand/20 p-4 text-sm">
            <Warning aria-hidden className="mt-0.5 shrink-0" />
            <span><b>Secret abhi configured nahi hai.</b> Vercel me <code>DASHBOARD_SECRET</code> set karne ke baad external API <code>503</code> ke bajaye kaam karegi. Wahi secret main website ke server par bhi set karna hai.</span>
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-line bg-white p-6 sm:p-8">
        <h2 className="heading text-2xl">Deployment check: Vercel npm ci error</h2>
        <p className="mt-2 max-w-[52rem] text-muted">
          Agar build <code>npm ci</code> par rukti hai aur kehti hai ke <code>package-lock.json</code> maujood nahi, to latest code ka
          <code> vercel.json </code> install command <code>npm install --no-audit --no-fund</code> use karega aur build aage badhegi.
          Behtar reproducible deployment ke liye local <code>npm install</code> ke baad <code>package.json</code> aur
          <code> package-lock.json</code> dono commit karo. Agar Vercel phir bhi <code>npm ci</code> chala raha ho to Project Settings →
          Build and Deployment me Install Command override off/clear karo.
        </p>
      </section>

      <section className="rounded-2xl border border-line bg-white p-6 sm:p-8">
        <h2 className="heading text-2xl">Missing fonts, images ya old analytics errors?</h2>
        <p className="mt-2 max-w-[52rem] text-muted">
          Latest source me fonts npm se install hote hain aur example images source-text bundle se aati hain.
          <code> src/app/fonts/ </code> ya <code>public/landing/*.webp</code> manually upload karne ki zaroorat nahi.
          Pura updated source, <code>package.json</code>, <code>package-lock.json</code> aur <code>scripts/</code> saath push karo.
          Purani <code>/analytics</code>, <code>/analytics/unlock</code> aur <code>/api/analytics</code> files bhi replace honi chahiyein.
        </p>
        <p className="mt-3 text-sm text-muted">Check: <code>node scripts/check-deployment.mjs</code>. Vercel bhi build se pehle yahi check chalata hai.</p>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-6">
          <h2 className="heading text-xl">1. System kesay kaam karta hai?</h2>
          <ol className="mt-4 grid list-decimal gap-3 pl-5 text-muted">
            <li>Portfolio app ka sara data GitHub repository me JSON files ki form me store hota hai.</li>
            <li>Portfolio app analytics ko apne protected API se deta hai.</li>
            <li>Main website ka server <code>DASHBOARD_SECRET</code> bhej kar analytics leta hai.</li>
            <li>Agar native UI nahi banana, server short-lived signed token bana kar dashboard iframe me embed kar sakta hai.</li>
            <li>Secret browser ko kabhi nahi jata; is liye external website direct public access nahi kar sakti.</li>
          </ol>
        </div>

        <div className="rounded-2xl border border-line bg-white p-6">
          <h2 className="heading text-xl">2. Kahan integrate karna hai?</h2>
          <ul className="mt-4 grid gap-3 text-muted">
            <li><b className="text-ink">Recommended:</b> Main website me private route <code>/admin/portfolio</code> banao aur API data ko apne existing admin design me render karo.</li>
            <li><b className="text-ink">Fast option:</b> Server se token mint karke signed dashboard ko iframe me lagao.</li>
            <li>Sidebar me menu item ka naam <b className="text-ink">Portfolio analytics</b> rakho; route sirf logged-in admins ke liye ho.</li>
          </ul>
        </div>
      </section>

      <section className="grid gap-5">
        <h2 className="heading text-2xl">3. Environment variables</h2>
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-line bg-white p-6">
            <h3 className="font-semibold">Portfolio app (is project) me</h3>
            <pre className="mt-4 overflow-auto rounded-xl bg-ink p-4 text-sm text-white/85">{`GITHUB_REPO=${repo || "owner/name"}
GITHUB_TOKEN=<token>
DASHBOARD_SECRET=<same-long-secret>
DASHBOARD_ALLOWED_ORIGINS=${mainOrigin}
SITE_URL=${origin}
GITHUB_BRANCH=${branch}`}</pre>
          </div>
          <div>
            <CodeBlock title="Main website server environment" code={envCode} />
          </div>
        </div>
      </section>

      <section className="grid gap-5">
        <h2 className="heading text-2xl">4. Recommended: server-side analytics API</h2>
        <p className="max-w-[52rem] text-muted">Yeh sab se secure aur clean tareeqa hai. Main website ka server secret bhejta hai, data JSON me leta hai, aur apne existing admin panel ke design me dikhata hai. Browser code ko secret kabhi nahi milta.</p>
        <CodeBlock title="getPortfolioAnalytics.ts" code={apiCode} />
        <div className="grid gap-4 md:grid-cols-3">
          <InfoCard title="All portfolios" code={`GET /api/dashboard/analytics?days=30`} />
          <InfoCard title="One portfolio" code={`GET /api/dashboard/analytics?days=7&handle=name`} />
          <InfoCard title="Required header" code="Authorization: Bearer <DASHBOARD_SECRET>" />
        </div>
      </section>

      <section className="grid gap-5">
        <h2 className="heading text-2xl">5. Alternative: signed iframe embed</h2>
        <p className="max-w-[52rem] text-muted">Agar ready-made dashboard chahiye to main website ka server har admin page load par fresh token banaye. Token default 15 minute me expire hota hai aur sirf allowed origin iframe me khul sakta hai.</p>
        <CodeBlock title="Mint an embed token on the server" code={tokenCode} />
        <div className="rounded-2xl border border-line bg-wash p-5 text-sm text-muted">
          <p className="flex gap-2"><Info aria-hidden className="mt-0.5 shrink-0" /> Returned <code>url</code> ko iframe <code>src</code> me use karo. <code>dashboardUrl</code> bhi available hai jo <code>/dashboard?token=...</code> alias use karta hai. Dono same signed token use karte hain.</p>
        </div>
      </section>

      <section className="grid gap-5">
        <h2 className="heading text-2xl">6. Errors aur fixes</h2>
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[42rem] text-left text-sm">
            <thead className="bg-wash"><tr><th className="px-5 py-3">Status</th><th className="px-5 py-3">Matlab</th><th className="px-5 py-3">Fix</th></tr></thead>
            <tbody className="divide-y divide-line">
              <ErrorRow status="503" meaning="Portfolio app me secret set nahi" fix="Portfolio deployment me DASHBOARD_SECRET set karke redeploy karo." />
              <ErrorRow status="401" meaning="Secret missing ya ghalat" fix="Dono deployments me bilkul same secret check karo; spaces trim karo." />
              <ErrorRow status="403" meaning="Iframe origin allowed nahi" fix="DASHBOARD_ALLOWED_ORIGINS me exact origin add karo, path slash ke baghair." />
              <ErrorRow status="404" meaning="Handle wala portfolio nahi mila" fix="Handle spelling check karo ya handle query hata do." />
              <ErrorRow status="Token expired" meaning="Embed link purana hai" fix="Admin page reload karke server se fresh token mint karo." />
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-wash p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="heading text-2xl">7. Agent ke liye ready-made prompt</h2>
            <p className="mt-2 max-w-[44rem] text-muted">Neeche preview hai. Upar wala <b>Copy full instructions</b> button isi complete text ko copy karega, endpoints, security rules, code flow, route placement aur acceptance tests ke saath.</p>
          </div>
          <CopyButton text={agentInstructions} label="Copy again" />
        </div>
        <pre className="mt-5 max-h-[28rem] overflow-auto whitespace-pre-wrap rounded-xl bg-white p-5 text-[0.8125rem] leading-relaxed text-muted">{agentInstructions}</pre>
      </section>
    </div>
  );
}

function Status({ label, value, text, ok }: { label: string; value: string; text: string; ok?: boolean }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4">
      <p className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</p>
      <p className={cx("mt-2 truncate font-bold", ok === false && "text-danger")}>{value}</p>
      <p className="mt-1 truncate text-sm text-muted">{text}</p>
    </div>
  );
}

function InfoCard({ title, code }: { title: string; code: string }) {
  return <div className="rounded-xl border border-line bg-white p-4"><p className="font-semibold">{title}</p><code className="mt-2 block break-all text-sm text-muted">{code}</code></div>;
}

function ErrorRow({ status, meaning, fix }: { status: string; meaning: string; fix: string }) {
  return <tr><td className="px-5 py-4 font-bold">{status}</td><td className="px-5 py-4 text-muted">{meaning}</td><td className="px-5 py-4 text-muted">{fix}</td></tr>;
}
