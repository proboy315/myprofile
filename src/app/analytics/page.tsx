import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Bars } from "@/components/analytics/charts";
import { Wordmark } from "@/components/wordmark";
import { BRAND } from "@/lib/brand";
import {
  analyticsEnabled,
  getAnalytics,
  secretMatches,
  type Analytics,
} from "@/lib/analytics";
import { lookVars } from "@/lib/looks";
import { SECTIONS } from "@/lib/sections";

export const metadata: Metadata = {
  title: "Analytics",
  robots: { index: false, follow: false },
};

const COOKIE = "analytics_key";
const DAY = 60 * 60 * 24;

/** The secret, from the address, the cookie, or nothing. */
async function givenKey(searchParams: Promise<{ key?: string }>) {
  const { key } = await searchParams;
  if (key) return key;
  return (await cookies()).get(COOKIE)?.value ?? null;
}

export default async function AnalyticsPage({
  searchParams,
}: PageProps<"/analytics">) {
  if (!analyticsEnabled()) {
    // No secret configured, so there is nothing to find here.
    return (
      <Shell>
        <h1 className="heading text-3xl">Analytics isn&rsquo;t switched on</h1>
        <p className="mt-3 max-w-[36em] text-muted">
          Set <code className="rounded bg-wash px-1.5 py-0.5">ANALYTICS_SECRET</code>{" "}
          in the environment variables to a long random string, then restart.
          Until then this page doesn&rsquo;t exist.
        </p>
      </Shell>
    );
  }

  const params = await searchParams;
  const key = await givenKey(searchParams);
  if (!secretMatches(key)) {
    const denied = params.denied === "1";
    return (
      <Shell>
        <h1 className="heading text-3xl">Analytics</h1>
        {denied && (
          <p role="alert" className="mt-4 max-w-[36em] font-medium text-danger">
            That secret didn&rsquo;t match. Try again.
          </p>
        )}
        <p className="mt-3 max-w-[36em] text-muted">
          This page is for the person who runs the app. Enter the secret to see
          it, or fetch the same numbers as JSON from{" "}
          <code className="rounded bg-wash px-1.5 py-0.5">/api/analytics</code>{" "}
          with an <code className="rounded bg-wash px-1.5 py-0.5">Authorization: Bearer</code>{" "}
          header.
        </p>
        <form
          action="/analytics/unlock"
          method="post"
          className="mt-8 grid max-w-[26rem] gap-4"
        >
          <label className="block">
            <span className="font-semibold">Secret</span>
            <input
              type="password"
              name="key"
              required
              autoComplete="off"
              className="input mt-2"
            />
          </label>
          <button type="submit" className="btn btn-ink">
            Show analytics
          </button>
        </form>
      </Shell>
    );
  }

  // Arrived with ?key=..., so remember it and drop it from the address.
  if (params.key) {
    const jar = await cookies();
    jar.set(COOKIE, key!, {
      httpOnly: true,
      path: "/analytics",
      sameSite: "lax",
      maxAge: DAY * 30,
    });
    redirect("/analytics");
  }

  const data = await getAnalytics();
  return (
    <Shell>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="heading text-[2rem] lg:text-[2.5rem]">Analytics</h1>
          <p className="mt-1 text-muted">
            Everything on this app, updated{" "}
            <time dateTime={data.generatedAt}>
              {new Date(data.generatedAt).toLocaleString("en-GB", {
                day: "numeric",
                month: "short",
                hour: "numeric",
                minute: "2-digit",
              })}
            </time>
            .
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/api/analytics" className="link font-medium">
          Same numbers as JSON
        </a>
      </header>

      <section aria-label="Totals" className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          ["Accounts", data.totals.users],
          ["Pages", data.totals.pages],
          ["Published", data.totals.published],
          ["Drafts", data.totals.drafts],
          ["Items", data.totals.items],
          ["Pictures", data.totals.images],
          ["Messages", data.totals.messages],
          ["Unread", data.totals.unread],
          ["Deploys", data.totals.deploys],
          ["Views", data.totals.views],
          ["Views today", data.totals.viewsToday],
          ["Views in 30 days", data.viewsByDay.reduce((s, r) => s + r.value, 0)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-line bg-wash p-5">
            <p className="display text-[2.25rem]">{value}</p>
            <p className="mt-1 text-[0.9375rem] text-muted">{label}</p>
          </div>
        ))}
      </section>

      <section aria-label="Last 30 days" className="mt-12 grid gap-x-12 gap-y-10 lg:grid-cols-3">
        <Chart title="New accounts" data={data.signups} />
        <Chart title="Page views" data={data.viewsByDay} />
        <Chart title="Messages received" data={data.messagesByDay} />
      </section>

      <div className="mt-12 grid gap-x-12 gap-y-10 lg:grid-cols-2">
        <section aria-labelledby="kinds-title">
          <h2 id="kinds-title" className="heading text-2xl">
            Items by section
          </h2>
          <dl className="mt-4 border-b border-line">
            {SECTIONS.map((section) => (
              <div
                key={section.kind}
                className="flex items-baseline justify-between gap-4 border-t border-line py-3"
              >
                <dt>{section.label}</dt>
                <dd className="display text-2xl">
                  {data.itemsByKind[section.kind] ?? 0}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="top-title">
          <h2 id="top-title" className="heading text-2xl">
            Most viewed pages
          </h2>
          {data.topPages.some((page) => page.views > 0) ? (
            <ol className="mt-4 border-b border-line">
              {data.topPages.map((page) => (
                <li
                  key={page.handle}
                  className="flex items-baseline justify-between gap-4 border-t border-line py-3"
                >
                  <span className="min-w-0">
                    <a href={`/${page.handle}`} className="link font-semibold">
                      {page.name}
                    </a>
                    <span className="block text-[0.9375rem] text-muted">
                      /{page.handle}
                      {page.published ? "" : " · draft"}
                    </span>
                  </span>
                  <span className="display shrink-0 text-2xl">{page.views}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 border-t border-line pt-4 text-muted">
              No views yet. Views are counted only on published pages, and only
              as a number per day.
            </p>
          )}
        </section>
      </div>

      <section aria-labelledby="deploys-title" className="mt-12">
        <h2 id="deploys-title" className="heading text-2xl">
          Latest deploys
        </h2>
        {data.latestDeploys.length ? (
          <ol className="mt-4 border-b border-line">
            {data.latestDeploys.map((deploy, i) => (
              <li
                key={i}
                className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-line py-3"
              >
                <span className="min-w-0">
                  <b>{deploy.handle}</b>{" "}
                  <span className="text-muted">{deploy.repo}</span>
                </span>
                <span className="text-[0.9375rem] text-muted">
                  {deploy.stage}
                  {deploy.finishedAt &&
                    ` · ${new Date(deploy.finishedAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}`}
                  {deploy.url && (
                    <>
                      {" · "}
                      <a href={deploy.url} className="link" target="_blank" rel="noopener noreferrer">
                        live page
                      </a>
                    </>
                  )}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="mt-4 border-t border-line pt-4 text-muted">
            Nothing has been pushed to GitHub yet.
          </p>
        )}
      </section>

      <footer className="mt-14 border-t border-line pt-6 text-[0.9375rem] text-muted">
        {BRAND.product} {BRAND.productWord} · This tool was developed by{" "}
        {BRAND.author} ({BRAND.authorAlias}) ·{" "}
        <a href={BRAND.site} className="link">
          shahan.is-a.dev
        </a>
      </footer>
    </Shell>
  );
}

function Chart({ title, data }: { title: string; data: Analytics["signups"] }) {
  return (
    <section aria-label={title}>
      <h2 className="heading text-xl">{title}</h2>
      <div className="mt-4">
        <Bars data={data} label={title} />
      </div>
    </section>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div style={lookVars("studio")} className="min-h-svh bg-bg text-ink">
      <header className="shell flex min-h-20 items-center justify-between gap-4 py-4">
        <Wordmark sub={BRAND.tagline} />
        <p className="text-[0.9375rem] text-muted">
          Private. Needs the secret.
        </p>
      </header>
      <main className="shell pb-16">{children}</main>
    </div>
  );
}
