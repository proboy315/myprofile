import Link from "next/link";
import { Wordmark } from "@/components/wordmark";
import { BRAND, SOCIALS } from "@/lib/brand";
import { lookVars } from "@/lib/looks";

export default function NotFound() {
  return (
    <div
      style={lookVars("marigold")}
      className="flex min-h-svh flex-col bg-bg py-7 text-ink"
    >
      <header className="shell">
        <Link href="/" aria-label={`${BRAND.product} ${BRAND.productWord}, home page`}>
          <Wordmark />
        </Link>
      </header>
      <main className="shell flex flex-1 flex-col justify-center py-16">
        <h1 className="display max-w-[11ch] text-[clamp(3rem,10vw,8.5rem)]">
          There&rsquo;s no page here.
        </h1>
        <p className="mt-7 max-w-[34em] text-lg lg:text-xl">
          The address may have changed, or its owner hasn&rsquo;t published it
          yet. If it&rsquo;s your name, it might still be free.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/signup" className="btn btn-accent min-h-13 px-6">
            Create a page
          </Link>
          <Link href="/proboy" className="btn btn-line min-h-13 px-6">
            See {BRAND.authorAlias}&rsquo;s page
          </Link>
        </div>
        <ul className="mt-12 flex flex-wrap gap-x-6 gap-y-2 text-muted">
          {SOCIALS.map((social) => (
            <li key={social.label}>
              <a href={social.url} className="link text-ink" target="_blank">
                {social.label}
              </a>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
