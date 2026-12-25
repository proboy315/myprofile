import { headers } from "next/headers";
import { getAnalytics, period } from "@/lib/analytics";
import { verifyEmbedToken } from "@/lib/dashboard-token";
import { AnalyticsDashboard } from "@/components/dashboard/analytics-dashboard";
import Link from "next/link";
import { githubConnected } from "@/lib/github";
import { setPublished } from "@/actions/page";
import { ActionButton } from "@/components/action-button";
import { CopyLink } from "@/components/dashboard/copy-link";
import { DeployPanel, PublishButton } from "@/components/dashboard/deploy";
import { PageTitle } from "@/components/dashboard/parts";
import { ArrowRight, ChartLine, Check } from "@/components/icons";
import { LocalTime } from "@/components/local-time";
import type { ItemKind } from "@/lib/kinds";
import type { Portfolio } from "@/lib/store";
import { cx } from "@/lib/cx";
import { fitName } from "@/lib/fit";
import {
  DEFAULT_LOOK,
  isLook,
  isTypeface,
  lookVars,
  typeVars,
} from "@/lib/looks";
import { firstName } from "@/lib/page";
import {
  countItems,
  lastDeploy,
  listMessages,
  requireAccount,
} from "@/lib/queries";

/** The page's own hero in miniature, with its status and address. */
function PageCard({
  portfolio,
  host,
  connected,
}: {
  portfolio: Portfolio;
  host: string;
  connected: boolean;
}) {
  const { published, handle, name } = portfolio;
  const look = isLook(portfolio.look) ? portfolio.look : DEFAULT_LOOK;
  const typeface = isTypeface(portfolio.typeface)
    ? portfolio.typeface
    : "grotesk";
  const { lines, style } = fitName(name, typeface);

  return (
    <section
      aria-label="Your page"
      data-type={typeface}
      style={{ ...lookVars(look, portfolio.accent), ...typeVars(typeface) }}
      className="mt-8 rounded-2xl border border-line bg-bg p-6 text-ink sm:p-10"
    >
      <p className="flex items-center gap-2.5 font-medium">
        <span
          aria-hidden
          className={cx(
            "size-2.5 rounded-full",
            published ? "bg-[light-dark(#1d9a54,#62e596)]" : "border-2 border-ink",
          )}
        />
        {published ? "Live. Anyone can see it." : "Draft. Only you can see it."}
      </p>
      <div className="name-box mt-6">
        <p className="name name-wide" style={style} dir="auto">
          {lines.map((line, i) => (
            <span key={i}>
              {line}
              {i === lines.length - 1 ? (
                <i aria-hidden className="name-dot not-italic">
                  .
                </i>
              ) : (
                " "
              )}
            </span>
          ))}
        </p>
      </div>
      <div className="mt-6 lg:mt-8">
        <CopyLink handle={handle} host={host} />
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        {!published &&
          (connected ? (
            <PublishButton />
          ) : (
            <ActionButton
              action={setPublished.bind(null, true)}
              pendingLabel="Publishing"
              className="btn btn-accent min-h-13 px-6"
            >
              Publish page
            </ActionButton>
          ))}
        <Link
          href={`/${handle}`}
          className={cx(
            "btn min-h-13 px-6",
            published ? "btn-accent" : "btn-line",
          )}
        >
          {published ? "View page" : "Preview"}
          <ArrowRight aria-hidden weight="bold" />
        </Link>
        {published && (
          <ActionButton
            action={setPublished.bind(null, false)}
            pendingLabel="Unpublishing"
            className="btn btn-line min-h-13 px-6"
          >
            Unpublish
          </ActionButton>
        )}
      </div>
    </section>
  );
}

function steps(portfolio: Portfolio, totals: Record<ItemKind, number>) {
  return [
    {
      done: Boolean(portfolio.role && portfolio.intro),
      label: "Say what you do",
      href: "/dashboard/profile",
    },
    {
      done: Boolean(portfolio.photoId),
      label: "Add a photo",
      href: "/dashboard/profile",
    },
    {
      done: totals.project > 0,
      label: "Add your first project",
      href: "/dashboard/projects/new",
    },
    {
      done: totals.skill > 0,
      label: "List your skills",
      href: "/dashboard/toolkit/new",
    },
    {
      done: Boolean(portfolio.about),
      label: "Write a little about yourself",
      href: "/dashboard/profile#about",
    },
    {
      done: portfolio.links.length > 0,
      label: "Link to where else you are",
      href: "/dashboard/profile#links",
    },
  ];
}

export default async function OverviewPage({ searchParams }: PageProps<"/dashboard">) {
  const query = await searchParams;
  if (typeof query.token === "string") {
    const claim = await verifyEmbedToken(query.token);
    if (!claim) return <main className="mx-auto max-w-xl px-6 py-12"><h1 className="heading text-3xl">This link is private</h1></main>;
    const data = await getAnalytics(period(typeof query.days === "string" ? query.days : null));
    return <main className="mx-auto max-w-[76rem] px-5 py-8"><AnalyticsDashboard data={data} basePath="/dashboard" token={query.token}/></main>;
  }
  const { portfolio } = await requireAccount();
  const [totals, inbox, deploy, analytics, list] = await Promise.all([
    countItems(portfolio.id),
    listMessages(portfolio.id, 3),
    lastDeploy(portfolio.id),
    getAnalytics(7, portfolio.id),
    headers(),
  ]);
  const connected = githubConnected();
  const checklist = steps(portfolio, totals);
  const done = checklist.filter((step) => step.done).length;

  return (
    <div className="max-w-[64rem]">
      <PageTitle title={`Hello, ${firstName(portfolio.name)}`} />
      <PageCard
        portfolio={portfolio}
        host={list.get("x-forwarded-host") ?? list.get("host") ?? ""}
        connected={connected}
      />
      <Link href="/dashboard/analytics" className="mt-6 flex items-center gap-4 rounded-2xl border border-line bg-wash p-5 transition-colors hover:border-ink"><span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand"><ChartLine aria-hidden className="size-6"/></span><span className="min-w-0 flex-1"><span className="block font-semibold">Analytics</span><span className="block text-sm text-muted">{analytics.totals.views} views · {analytics.totals.visitors} visitors · last 7 days</span></span><ArrowRight aria-hidden className="shrink-0"/></Link>
      <DeployPanel
        connected={connected}
        envRepo={process.env.GITHUB_REPO?.trim() || null}
        repo={portfolio.githubRepo}
        pageUrl={`/${portfolio.handle}`}
        last={
          deploy && {
            url: deploy.url,
            finishedAt: deploy.finishedAt,
            behind: deploy.behind,
            failed: deploy.failed,
            error: deploy.error,
          }
        }
      />

      <div className="mt-14 grid gap-x-14 gap-y-12 md:grid-cols-2">
        <section aria-labelledby="steps-title">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="steps-title" className="heading text-2xl">
              {done === checklist.length ? "Your page is complete" : "Finish your page"}
            </h2>
            <p className="text-muted">
              {done} of {checklist.length}
            </p>
          </div>
          <ul className="mt-4 border-b border-line">
            {checklist.map((step) => (
              <li key={step.label} className="border-t border-line">
                <Link
                  href={step.href}
                  className="group flex min-h-13 items-center gap-3 py-2"
                >
                  <span
                    aria-hidden
                    className={cx(
                      "grid size-6 shrink-0 place-items-center rounded-full",
                      step.done ? "bg-ink text-white" : "border-2 border-edge",
                    )}
                  >
                    {step.done && <Check weight="bold" className="size-3.5" />}
                  </span>
                  <span className={step.done ? "text-muted" : "font-semibold"}>
                    {step.label}
                    {step.done && <span className="sr-only"> (done)</span>}
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="ml-auto text-muted transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="inbox-title">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="inbox-title" className="heading text-2xl">
              Latest messages
            </h2>
            {inbox.length > 0 && (
              <Link href="/dashboard/messages" className="link">
                See all
              </Link>
            )}
          </div>
          {inbox.length === 0 ? (
            <p className="mt-4 border-t border-line pt-4 text-muted">
              {portfolio.published
                ? "Nothing yet. When someone uses the contact form on your page, it shows up here."
                : "The contact form starts working once your page is published. Messages will show up here."}
            </p>
          ) : (
            <ul className="mt-4 border-b border-line">
              {inbox.map((message) => (
                <li
                  key={message.id}
                  className="border-t border-line py-4 [overflow-wrap:anywhere]"
                >
                  <p className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <b className={message.readAt ? "font-medium" : "font-bold"}>
                      {message.name}
                      {!message.readAt && (
                        <span className="ml-2 rounded bg-brand px-1.5 py-0.5 text-sm font-semibold">
                          New
                        </span>
                      )}
                    </b>
                    <LocalTime
                      iso={message.createdAt}
                      className="text-[0.9375rem] text-muted"
                    />
                  </p>
                  <p className="mt-1 line-clamp-2 text-muted" dir="auto">
                    {message.body}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
