import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@/components/icons";
import { LandingHero } from "@/components/landing/hero";
import { LookScope } from "@/components/landing/look-scope";
import { Picture } from "@/components/page/picture";
import { Strip } from "@/components/page/strip";
import { Wordmark } from "@/components/wordmark";
import { BRAND, SOCIALS } from "@/lib/brand";
import { getAccount } from "@/lib/queries";
import { siteBase, siteOrigin } from "@/lib/request";
import { homeSchema, jsonLd } from "@/lib/schema-org";
import { publishedPages } from "@/lib/queries";
// Screenshots come from the bundled-media registry (src/lib/media.ts),
// served by /api/media. The old "/landing/*.webp" string paths pointed at
// files that are not in this repo, so every landing screenshot was a 404.
// A missing screenshot must still never break the build: these are plain
// strings resolved at request time, with the real dimensions attached.
import { MEDIA } from "@/lib/media";
const editor = MEDIA["landing-editor"];
const publishShot = MEDIA["landing-phone"];
const samplePhone = MEDIA["landing-phone"];
const sampleWide = MEDIA["landing-wide"];

export async function generateMetadata(): Promise<Metadata> {
  return { metadataBase: siteBase() };
}

const PARTS = [
  {
    name: "Projects",
    text: "A card on your page, and a full write-up behind it with links to the live version and the code.",
  },
  {
    name: "Services",
    text: "What people can hire you for, what's included, and a price if you want to show one.",
  },
  {
    name: "Experience",
    text: "Jobs, freelance work and studies, in the order you choose.",
  },
  {
    name: "Toolkit",
    text: "Your skills in groups. They also slide along the strip under your name.",
  },
  {
    name: "Credentials",
    text: "Certificates and awards, each with a link people can check.",
  },
  {
    name: "Questions",
    text: "The things every client asks, answered once.",
  },
  {
    name: "Contact form",
    text: "Messages arrive in your dashboard, so your email address can stay private.",
  },
];


/**
 * Visible FAQ — the same questions feed the FAQPage JSON-LD below, so the
 * schema always describes text a visitor can actually read (AEO rule:
 * answer first, in plain words, then explain).
 */
const FAQS = [
  {
    q: "Is this portfolio builder free?",
    a: "Yes. Creating a page, adding projects and publishing it costs nothing — no hosting bill, no setup, nothing to maintain. Just your name and your work.",
  },
  {
    q: "Do I need any technical setup?",
    a: "No. You sign up with your name and email, fill in short forms for your projects, services and experience, and press publish. That is the whole setup — everything after that is automatic.",
  },
  {
    q: "How fast is publishing?",
    a: "Instant. Press publish and your page is live at your own address a second later, on fast servers around the world. Change anything and it updates right away — there is no waiting and nothing to re-upload.",
  },
  {
    q: "Will my page show up on Google?",
    a: "Published pages are crawlable by Google and by AI assistants: each one gets its own address, a sitemap entry, structured data (ProfilePage + Person), share images and an entry in the public directory at /explore.",
  },
  {
    q: "Can people contact me through my page without seeing my email?",
    a: "Yes. Turn on the contact form and messages land in your dashboard inbox. Your email address stays private unless you choose to show it.",
  },
];

const heading = "display text-[clamp(2.25rem,5.2vw,4.25rem)]";
const lead = "mt-5 text-lg leading-relaxed text-muted";

export default async function HomePage() {
  const [account, list, origin, published] = await Promise.all([
    getAccount(),
    headers(),
    siteOrigin(),
    publishedPages(),
  ]);
  const host = list.get("x-forwarded-host") ?? list.get("host") ?? "";
  const featured = published.slice(0, 6);

  return (
    <LookScope initial="aura">
      {homeSchema(origin, FAQS).map((node, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={jsonLd(node)} />
      ))}
      <header className="shell flex min-h-20 flex-wrap items-center justify-between gap-4 py-4">
        <Link href="/" aria-label={`${BRAND.product} ${BRAND.productWord}, home page`}>
          <Wordmark sub={BRAND.tagline} />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-2 sm:gap-5">
          <Link href="/explore" className="link font-medium max-sm:hidden">
            Explore pages
          </Link>
          <Link href="/example" className="link font-medium max-sm:hidden">
            See an example
          </Link>
          {account ? (
            <Link href="/dashboard" className="btn btn-accent">
              Your dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="link px-2 py-2 font-medium">
                Sign in
              </Link>
              <Link href="/signup" className="btn btn-accent">
                Create a page
              </Link>
            </>
          )}
        </nav>
      </header>

      <main>
        <LandingHero host={host} />
        <Strip words={PARTS.map((part) => part.name)} />

        <div className="border-y border-line">
          <section className="shell pt-20 lg:pt-32">
            <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
              <div className="max-w-[40rem]">
                <h2 className={heading}>A page people can hire you from</h2>
                <p className={`${lead} lg:text-xl`}>
                  Hania isn&rsquo;t real, but her page is. Click around it, then
                  picture your own name up there. It uses the same forms and
                  sections you&rsquo;ll get.
                </p>
              </div>
              <Link
                href="/example"
                className="btn min-h-13 border-edge px-6 hover:border-ink"
              >
                Open the example page
                <ArrowRight aria-hidden weight="bold" />
              </Link>
            </div>
            <div className="relative mt-12 pb-10 lg:mt-16 lg:pb-16">
              <Picture
                src={sampleWide.src}
                width={2200}
                height={1421}
                alt="Hania Yousaf's example portfolio, with a large portrait, selected work and a contact form"
                className="shot-glow h-auto w-[94%] rounded-2xl border border-line"
              />
              <Picture
                src={samplePhone.src}
                width={780}
                height={1688}
                alt="The same page on a phone"
                className="absolute right-0 bottom-0 h-auto w-[23%] rounded-[clamp(0.75rem,2vw,1.75rem)] border-[clamp(3px,0.6vw,8px)] border-ink"
              />
            </div>
          </section>

          <section className="shell grid items-center gap-x-16 gap-y-10 py-20 lg:grid-cols-12 lg:py-32">
            <div className="lg:col-span-5">
              <h2 className="display text-[clamp(2rem,4vw,3.25rem)]">
                Fill in a form. It reads like a site.
              </h2>
              <p className={lead}>
                Every project, service and role is a short form. Press save and
                your page has it. Later you can edit it, move it up, hide it for
                a while, or delete it for good.
              </p>
            </div>
            <Picture
              src={editor.src}
              width={1640}
              height={1247}
              alt="The form for editing a project, with a name, short description and cover picture"
              className="shot-glow h-auto rounded-2xl border border-line lg:col-span-7"
            />
          </section>

          <section className="border-y border-line bg-wash py-20 lg:py-32">
            <div className="shell grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <h2 className={heading}>Use the parts you need</h2>
                <p className={`${lead} max-w-[30em]`}>
                  You choose them while creating the page, and you can change
                  your mind any time. Anything you leave empty never shows.
                </p>
              </div>
              <dl className="border-b border-line lg:col-span-7">
                {PARTS.map((part) => (
                  <div
                    key={part.name}
                    className="grid gap-x-8 gap-y-1 border-t border-line py-6 sm:grid-cols-[11rem_1fr]"
                  >
                    <dt className="heading text-xl">{part.name}</dt>
                    <dd className="text-lg leading-relaxed text-[#d8d3ee]">{part.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section className="shell grid items-center gap-x-16 gap-y-10 py-20 lg:grid-cols-12 lg:py-32">
            <div className="lg:col-span-5 lg:order-2">
              <h2 className="display text-[clamp(2rem,4vw,3.25rem)]">
                Publish once. Share everywhere.
              </h2>
              <p className={lead}>
                One tap in your dashboard and your page is live at your own
                address — fast anywhere in the world. Edit anything and the
                change is there instantly. No uploading, no waiting, nothing
                technical to think about.
              </p>
              <p className={lead}>
                Then put that one link everywhere: your Instagram bio, your
                CV, your WhatsApp status, your email signature. Visitors get
                your work, your services and a way to contact you — all in
                one place.
              </p>
            </div>
            <Picture
              src={publishShot.src}
              width={780}
              height={1688}
              alt="A finished portfolio page on a phone, ready to share from a bio or a business card"
              className="shot-glow h-auto w-full max-w-[26rem] justify-self-center rounded-2xl border border-line lg:col-span-7 lg:order-1"
            />
          </section>
        </div>


        <section className="shell py-20 lg:py-32">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <h2 className={heading}>Questions, answered</h2>
              <p className={`${lead} max-w-[30em]`}>
                The short version, in the open. Anything else, the{" "}
                <Link href="/example" className="link text-ink">example page</Link>{" "}
                shows the result.
              </p>
              {featured.length > 0 && (
                <p className="mt-8">
                  <Link href="/explore" className="btn btn-line min-h-13 px-6">
                    Browse {featured.length}+ live {featured.length === 1 ? "page" : "pages"}
                    <ArrowRight aria-hidden weight="bold" />
                  </Link>
                </p>
              )}
            </div>
            <dl className="border-b border-line lg:col-span-7">
              {FAQS.map((faq) => (
                <div key={faq.q} className="border-t border-line py-6">
                  <dt className="heading text-xl">{faq.q}</dt>
                  <dd className="mt-2 text-lg leading-relaxed text-muted">{faq.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="shell py-24 lg:py-36">
          <h2 className="display max-w-[12ch] text-[clamp(3rem,9.5vw,8.5rem)]">
            Go and get your name.
          </h2>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href={account ? "/dashboard" : "/signup"}
              className="btn btn-accent min-h-14 px-7 text-lg"
            >
              {account ? "Open your dashboard" : "Claim your page"}
              <ArrowRight aria-hidden weight="bold" />
            </Link>
            <Link href="/example" className="btn btn-line min-h-14 px-7 text-lg">
              See an example page
            </Link>
          </div>
        </section>
      </main>

      <footer className="band">
        <div className="shell grid gap-8 py-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Wordmark sub={BRAND.tagline} />
            <p className="mt-4 max-w-[32em] text-muted">
              This tool was developed by {BRAND.author} ({BRAND.authorAlias}), a
              full-stack and frontend developer in Burewala, Punjab, Pakistan.
              Every page made with it carries his credit and a link to{" "}
              <a href={BRAND.site} className="link text-ink" rel="author">
                shahan.is-a.dev
              </a>
              .
            </p>
          </div>
          <nav aria-label="Pages" className="lg:col-span-3">
            <h2 className="font-semibold">This app</h2>
            <ul className="mt-3 grid gap-2">
              <li>
                <Link href="/explore" className="link">
                  Explore pages
                </Link>
              </li>
              <li>
                <Link href="/example" className="link">
                  Example page
                </Link>
              </li>
              <li>
                <Link href="/signup" className="link">
                  Create a page
                </Link>
              </li>
              <li>
                <Link href="/login" className="link">
                  Sign in
                </Link>
              </li>
            </ul>
          </nav>
          <nav aria-label={BRAND.author} className="lg:col-span-4">
            <h2 className="font-semibold">{BRAND.author}</h2>
            <ul className="mt-3 grid gap-2">
              {SOCIALS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.url}
                    className="link inline-flex items-center gap-1.5"
                    target="_blank"
                    rel="me noopener noreferrer"
                  >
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
