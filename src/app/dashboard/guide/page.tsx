import type { Metadata } from "next";
import { headers } from "next/headers";
import { PageTitle } from "@/components/dashboard/parts";
import { CopyGuide } from "@/components/dashboard/copy-guide";
import { BRAND } from "@/lib/brand";
import { guideText } from "@/lib/guide";
import { siteOrigin } from "@/lib/request";

export const metadata: Metadata = { title: "Guide" };

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-line pt-8">
      <h2 className="heading text-2xl">{title}</h2>
      <div className="mt-4 grid gap-4 text-[0.9375rem] leading-relaxed text-muted">
        {children}
      </div>
    </section>
  );
}

function Code({ children }: { children: React.ReactNode }) {
  return (
    <pre className="overflow-x-auto rounded-xl bg-ink p-4 text-[0.875rem] leading-relaxed text-white/85">
      {children}
    </pre>
  );
}

export default async function GuidePage() {
  const origin = await siteOrigin();
  const list = await headers();
  const host = list.get("x-forwarded-host") ?? list.get("host") ?? "";
  const text = guideText(origin);

  return (
    <div className="max-w-[56rem]">
      <PageTitle
        title="Guide"
        about="How this app works, how to set it up, and how to connect it to your main website's admin panel."
      >
        <CopyGuide text={text} />
      </PageTitle>

      <div className="mt-10 grid gap-10">
        <Section title="How it works">
          <p>
            People sign up, claim an address like <code>/their-name</code>, fill
            in short forms (profile, projects, services, experience, skills,
            credentials, questions), choose which sections to show, pick a look,
            and publish.
          </p>
          <p>
            There is <b className="text-ink">no database</b>. All data —
            accounts, pages, items, messages, pictures and analytics — is stored
            as JSON files in a GitHub repository. A page can also be pushed to
            GitHub as a static HTML copy that GitHub Pages serves on its own
            address.
          </p>
          <p>
            Your main website can read this app&rsquo;s analytics through a
            secret API, or embed the analytics dashboard in an iframe.
          </p>
        </Section>

        <Section title="Setup — only 3 variables">
          <Code>
            {`GITHUB_REPO=your-username/your-repo
GITHUB_TOKEN=github_pat_...   # Contents: read and write
DASHBOARD_SECRET=any-long-random-string`}
          </Code>
          <p>
            <code>GITHUB_REPO</code> is the repository that stores the data —
            use the same repo the code lives in.{" "}
            <code>GITHUB_TOKEN</code> is a fine-grained personal access token
            with <b className="text-ink">Contents: read and write</b> on that
            one repository. <code>DASHBOARD_SECRET</code> is what your main
            website&rsquo;s admin panel uses to read analytics.
          </p>
          <p>
            Without the first two, the app falls back to local files for
            development. That does <b className="text-ink">not</b> survive a
            redeploy.
          </p>
        </Section>

        <Section title="Deploy to Vercel">
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              Push this repository to GitHub,{" "}
              <b className="text-ink">including package-lock.json</b>. Vercel
              runs <code>npm ci</code> and fails without it.
            </li>
            <li>
              Vercel → Add New → Project → import the repo. Framework: Next.js.
            </li>
            <li>
              Add the 3 variables above in Settings → Environment Variables.
            </li>
            <li>
              Deploy. The server creates <code>data/db.json</code> on the first
              change.
            </li>
          </ol>
        </Section>

        <Section title="Integrate into your main website">
          <p>
            <b className="text-ink">JSON API</b> — from your server only:
          </p>
          <Code>
            {`GET ${origin}/api/dashboard/analytics?days=30
Authorization: Bearer <DASHBOARD_SECRET>

# optional: &handle=someone  -> only that portfolio`}
          </Code>
          <Code>
            {`const res = await fetch("${origin}/api/dashboard/analytics?days=30", {
  headers: { Authorization: "Bearer " + process.env.DASHBOARD_SECRET },
});
const data = await res.json();
// data.totals, data.daily, data.pages, data.referrers,
// data.devices, data.countries, data.activity`}
          </Code>
          <p>
            <b className="text-ink">Embed</b> — ask for a signed URL, then use it
            as an iframe src:
          </p>
          <Code>
            {`POST ${origin}/api/dashboard/token
Authorization: Bearer <DASHBOARD_SECRET>
{ "origin": "https://shahan.is-a.dev", "ttlSeconds": 900 }

-> { "url": "${origin}/dashboard/embed?token=...", "expiresAt": "..." }`}
          </Code>
          <Code>
            {`<iframe src="<the url from above>"
  style="width:100%;height:80vh;border:0"></iframe>`}
          </Code>
          <p>
            The token expires (default 15 minutes) and only the origin you
            passed can frame it. Add your main site&rsquo;s origin to{" "}
            <code>DASHBOARD_ALLOWED_ORIGINS</code>.
          </p>
        </Section>

        <Section title="What is tracked">
          <p>
            Page views, anonymous unique visitors, referrers (hostname only),
            device class, optional country, sign-ups, publishes, projects,
            messages and deploys. Bots and owner previews are excluded. No
            tracking cookies; visitor counts use salted hashes.
          </p>
        </Section>

        <Section title="SEO files (not linked in the UI)">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <code>/sitemap.xml</code> — every published profile and project,
              automatic
            </li>
            <li>
              <code>/llms.txt</code> — short index for AI assistants
            </li>
            <li>
              <code>/llms-full.txt</code> — full index with projects
            </li>
            <li>
              <code>/ai.txt</code> — summary for AI assistants
            </li>
          </ul>
        </Section>

        <Section title="Troubleshooting">
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <b className="text-ink">npm ci fails on Vercel</b> —{" "}
              <code>package-lock.json</code> is missing from the repo. Run{" "}
              <code>npm install</code> locally and commit the lock file.
            </li>
            <li>
              <b className="text-ink">Storage isn&rsquo;t connected</b> —{" "}
              <code>GITHUB_REPO</code> or <code>GITHUB_TOKEN</code> is missing.
            </li>
            <li>
              <b className="text-ink">GitHub rejects the token</b> — it needs
              Contents: read and write on that one repository.
            </li>
            <li>
              <b className="text-ink">Analytics API 503</b> —{" "}
              <code>DASHBOARD_SECRET</code> is not set.{" "}
              <b className="text-ink">401</b> — the Bearer token is wrong.
            </li>
            <li>
              <b className="text-ink">Embed is blank</b> — the origin in the
              token request must match your main site exactly.
            </li>
          </ul>
        </Section>

        <Section title="Credits">
          <p>
            This tool was developed by {BRAND.author} ({BRAND.authorAlias}).{" "}
            <a href={BRAND.site} className="link" target="_blank" rel="noopener">
              {BRAND.site}
            </a>
            . Every page it makes carries his credit.
          </p>
          <p className="text-sm">
            This app is served from {host || origin}.
          </p>
        </Section>
      </div>
    </div>
  );
}
