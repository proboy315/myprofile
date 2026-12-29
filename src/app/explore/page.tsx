import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@/components/icons";
import { LookScope } from "@/components/landing/look-scope";
import { Wordmark } from "@/components/wordmark";
import { BRAND, SOCIALS } from "@/lib/brand";
import { publishedPages } from "@/lib/queries";
import { siteBase, siteOrigin } from "@/lib/request";
import { jsonLd } from "@/lib/schema-org";
import { INDEX_ROBOTS, metaDescription } from "@/lib/seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const pages = await publishedPages();
  const description = metaDescription(
    `Browse ${pages.length} published portfolio pages made with ${BRAND.product} ${BRAND.productWord} — designers, developers and freelancers with their projects, services and contact details.`,
  );
  return {
    metadataBase: siteBase(),
    title: { absolute: `Explore portfolio pages | ${BRAND.product} ${BRAND.productWord}` },
    description,
    alternates: { canonical: "/explore" },
    openGraph: {
      type: "website",
      title: `Explore portfolio pages | ${BRAND.product} ${BRAND.productWord}`,
      description,
      url: "/explore",
      siteName: `${BRAND.product} ${BRAND.productWord}`,
    },
    twitter: { card: "summary_large_image", description },
    robots: INDEX_ROBOTS,
  };
}

/**
 * The public directory — the Gravatar/Linktree pattern: one crawlable hub
 * that links every published profile. This is the internal-linking engine
 * of the site: a new profile is linked from the home page, the sitemap,
 * llms.txt and here within minutes of publishing, so Google and AI
 * crawlers find it without anyone submitting a URL by hand.
 */
export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const [origin, pages] = await Promise.all([siteOrigin(), publishedPages()]);
  // The Aura template's topbar search lands here (?q=…): filter the
  // directory by name, role, handle, place or intro words.
  const rawQ = ((await searchParams).q ?? "").trim();
  const q = rawQ.toLowerCase();
  const sorted = [...pages].sort((a, b) =>
    a.portfolio.name.localeCompare(b.portfolio.name),
  );
  const people = q
    ? sorted.filter(({ portfolio }) =>
        [portfolio.name, portfolio.role, portfolio.handle, portfolio.location, portfolio.intro]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(q),
      )
    : sorted;

  const directorySchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${BRAND.product} ${BRAND.productWord} — published profiles`,
    numberOfItems: people.length,
    itemListElement: people.map(({ portfolio }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${origin}/${portfolio.handle}`,
      name: portfolio.name,
    })),
  };

  return (
    <LookScope initial="aura">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(directorySchema)} />
      <header className="shell flex min-h-20 flex-wrap items-center justify-between gap-4 py-4">
        <Link href="/" aria-label={`${BRAND.product} ${BRAND.productWord}, home page`}>
          <Wordmark sub={BRAND.tagline} />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-2 sm:gap-5">
          <Link href="/example" className="link font-medium max-sm:hidden">
            See an example
          </Link>
          <Link href="/signup" className="btn btn-accent">
            Create your page
          </Link>
        </nav>
      </header>

      <main className="shell pb-24">
        <h1 className="display max-w-[16ch] text-[clamp(2.5rem,6vw,5rem)]">
          People on {BRAND.product}.
        </h1>
        <p className="mt-5 max-w-[38em] text-lg leading-relaxed text-muted">
          Every published portfolio page on this site, in one place.{" "}
          {sorted.length
            ? `${sorted.length} ${sorted.length === 1 ? "page is" : "pages are"} live right now — open one to see their work, services and how to hire them.`
            : "No pages yet — be the first name on this list."}
        </p>
        {q && (
          <p className="mt-4 text-lg">
            Results for &ldquo;{rawQ}&rdquo; —{" "}
            <Link href="/explore" className="link font-medium">
              clear search
            </Link>
          </p>
        )}

        {people.length ? (
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {people.map(({ portfolio, items }) => {
              const projects = items.filter((item) => item.kind === "project").length;
              return (
                <li key={portfolio.id}>
                  <Link
                    href={`/${portfolio.handle}`}
                    className="glass group flex h-full flex-col rounded-3xl p-6 transition hover:-translate-y-1"
                  >
                    <span className="display text-2xl leading-tight">
                      {portfolio.name}
                      <span className="accent">.</span>
                    </span>
                    {portfolio.role && (
                      <span className="mt-1 font-medium text-muted">{portfolio.role}</span>
                    )}
                    {portfolio.intro && (
                      <span className="mt-3 line-clamp-3 leading-relaxed">
                        {portfolio.intro}
                      </span>
                    )}
                    <span className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-5 text-sm text-muted">
                      {portfolio.location && <span>{portfolio.location}</span>}
                      {projects > 0 && (
                        <span>
                          {projects} {projects === 1 ? "project" : "projects"}
                        </span>
                      )}
                      <span className="ml-auto inline-flex items-center gap-1 font-semibold">
                        View page
                        <ArrowUpRight aria-hidden className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-12 rounded-2xl border border-dashed border-[#c9c5b6] p-10 text-center">
            {q ? (
              <>
                <p className="text-lg text-[#625e53]">
                  No pages match &ldquo;{rawQ}&rdquo; yet. Try a name, a role
                  or a place.
                </p>
                <Link href="/explore" className="btn btn-accent mt-6 min-h-13 px-6">
                  Clear search
                </Link>
              </>
            ) : (
              <>
                <p className="text-lg text-[#625e53]">This list fills itself as people publish.</p>
                <Link href="/signup" className="btn btn-accent mt-6 min-h-13 px-6">
                  Claim your page
                  <ArrowRight aria-hidden weight="bold" />
                </Link>
              </>
            )}
          </div>
        )}
      </main>

      <footer className="band">
        <div className="shell grid gap-8 py-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Wordmark sub={BRAND.tagline} />
            <p className="mt-4 max-w-[32em] text-muted">
              This tool was developed by {BRAND.author} ({BRAND.authorAlias}), a full-stack and
              frontend developer in Burewala, Punjab, Pakistan.
            </p>
          </div>
          <nav aria-label="Pages" className="lg:col-span-3">
            <h2 className="font-semibold">This app</h2>
            <ul className="mt-3 grid gap-2">
              <li><Link href="/" className="link">Home</Link></li>
              <li><Link href="/explore" className="link">Explore pages</Link></li>
              <li><Link href="/example" className="link">Example page</Link></li>
              <li><Link href="/signup" className="link">Create a page</Link></li>
            </ul>
          </nav>
          <nav aria-label={BRAND.author} className="lg:col-span-4">
            <h2 className="font-semibold">{BRAND.author}</h2>
            <ul className="mt-3 grid gap-2">
              {SOCIALS.map((social) => (
                <li key={social.url}>
                  <a href={social.url} className="link inline-flex items-center gap-1.5" target="_blank" rel="me noopener noreferrer">
                    {social.label}
                    <ArrowUpRight aria-hidden className="text-muted" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </footer>
    </LookScope>
  );
}
