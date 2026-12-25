import type { Metadata } from "next";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@/components/icons";
import { LandingHero } from "@/components/landing/hero";
import { LookScope } from "@/components/landing/look-scope";
import { Strip } from "@/components/page/strip";
import { Wordmark } from "@/components/wordmark";
import { BRAND, SOCIALS } from "@/lib/brand";
import { getAccount } from "@/lib/queries";
import { siteOrigin } from "@/lib/request";
import editor from "../../../public/landing/editor.webp";
import deployShot from "../../../public/landing/deploying.webp";
import samplePhone from "../../../public/landing/sample-phone.webp";
import sampleWide from "../../../public/landing/sample-wide.webp";

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: new URL(await siteOrigin()),
    title: { absolute: `${BRAND.product} ${BRAND.productWord}: make a portfolio page with your name on it` },
    description: BRAND.description,
    keywords: [
      "portfolio builder",
      "make a portfolio",
      "portfolio page",
      "developer portfolio",
      "personal website",
      "GitHub Pages portfolio",
      "PROBOY",
      BRAND.author,
    ],
    alternates: { canonical: "/" },
    openGraph: { url: "/", title: `${BRAND.product} ${BRAND.productWord}`, description: BRAND.description },
  };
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

const heading = "display text-[clamp(2.25rem,5.2vw,4.25rem)]";
const lead = "mt-5 text-lg leading-relaxed text-[#625e53]";

export default async function HomePage() {
  const [account, list] = await Promise.all([getAccount(), headers()]);
  const host = list.get("x-forwarded-host") ?? list.get("host") ?? "";
  const origin = await siteOrigin();
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: `${BRAND.product} ${BRAND.productWord}`,
        url: origin,
        applicationCategory: "DesignApplication",
        operatingSystem: "Any (web browser)",
        description: BRAND.description,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        author: { "@type": "Person", name: BRAND.author, alternateName: BRAND.authorAlias, url: BRAND.site },
        creator: { "@type": "Person", name: BRAND.author, url: BRAND.site, sameAs: [BRAND.github, BRAND.instagram, BRAND.whatsapp] },
      },
      { "@type": "Organization", name: BRAND.authorAlias, url: BRAND.site, founder: { "@type": "Person", name: BRAND.author } },
    ],
  };

  return (
    <LookScope initial="studio">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <header className="shell flex min-h-20 flex-wrap items-center justify-between gap-4 py-4">
        <Link href="/" aria-label={`${BRAND.product} ${BRAND.productWord}, home page`}>
          <Wordmark sub={BRAND.tagline} />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-2 sm:gap-5">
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

        <div className="bg-white text-[#17140a]">
          <section className="shell pt-20 lg:pt-32">
            <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
              <div className="max-w-[40rem]">
                <h2 className={heading}>A page people can hire you from</h2>
                <p className={`${lead} lg:text-xl`}>
                  Hania isn&rsquo;t real, but her page is. Click around it, then
                  picture your own name up there.
                </p>
              </div>
              <Link
                href="/example"
                className="btn min-h-13 border-[#8b877a] px-6 hover:border-[#17140a]"
              >
                Open the example page
                <ArrowRight aria-hidden weight="bold" />
              </Link>
            </div>
            <div className="relative mt-12 pb-10 lg:mt-16 lg:pb-16">
              <Image
                src={sampleWide}
                alt="A finished portfolio page for Hania Yousaf, a product designer, with a large portrait on an orange background"
                sizes="(min-width: 80rem) 76rem, 95vw"
                className="w-[94%] rounded-2xl border border-[#e4e2da]"
              />
              <Image
                src={samplePhone}
                alt="The same page on a phone"
                sizes="(min-width: 80rem) 17rem, 24vw"
                className="absolute right-0 bottom-0 w-[23%] rounded-[clamp(0.75rem,2vw,1.75rem)] border-[clamp(3px,0.6vw,8px)] border-[#17140a]"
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
            <Image
              src={editor}
              alt="The form for editing a project, with a name, short description and cover picture"
              sizes="(min-width: 64rem) 44rem, 95vw"
              className="rounded-2xl border border-[#e4e2da] lg:col-span-7"
            />
          </section>

          <section className="bg-[#f6f4ef] py-20 lg:py-32">
            <div className="shell grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-5">
                <h2 className={heading}>Use the parts you need</h2>
                <p className={`${lead} max-w-[30em]`}>
                  You choose them while creating the page, and you can change
                  your mind any time. Anything you leave empty never shows.
                </p>
              </div>
              <dl className="border-b border-[#d5d2c6] lg:col-span-7">
                {PARTS.map((part) => (
                  <div
                    key={part.name}
                    className="grid gap-x-8 gap-y-1 border-t border-[#d5d2c6] py-6 sm:grid-cols-[11rem_1fr]"
                  >
                    <dt className="heading text-xl">{part.name}</dt>
                    <dd className="text-lg leading-relaxed">{part.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          <section className="shell grid items-center gap-x-16 gap-y-10 py-20 lg:grid-cols-12 lg:py-32">
            <div className="lg:col-span-5 lg:order-2">
              <h2 className="display text-[clamp(2rem,4vw,3.25rem)]">
                One button to your own repository
              </h2>
              <p className={lead}>
                Put a GitHub token in the environment variables and the
                dashboard grows a Deploy button. It sends a plain HTML copy of
                your page, with its pictures and fonts, into your repository, so
                GitHub Pages can serve it on its own address.
              </p>
              <p className={lead}>
                While it works you get a screen that says what it&rsquo;s doing:
                reading, packing, committing, going live. Nothing is uploaded
                anywhere else, and your page here keeps working either way.
              </p>
            </div>
            <Image
              src={deployShot}
              alt="The deploying screen, listing reading your page, packing the files, committing to GitHub and going live"
              sizes="(min-width: 64rem) 44rem, 95vw"
              className="rounded-2xl border border-[#e4e2da] lg:col-span-7 lg:order-1"
            />
          </section>
        </div>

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
            <p className="mt-4 max-w-[30em] text-muted">
              Built by {BRAND.author} ({BRAND.authorAlias}), a full-stack and
              frontend developer in Burewala, Punjab, Pakistan.
            </p>
          </div>
          <nav aria-label="Pages" className="lg:col-span-3">
            <h2 className="font-semibold">This app</h2>
            <ul className="mt-3 grid gap-2">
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
