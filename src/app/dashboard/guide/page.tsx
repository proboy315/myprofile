import type { Metadata } from "next";
import Link from "next/link";
import { CopyGuide } from "@/components/dashboard/copy-guide";
import { PageTitle } from "@/components/dashboard/parts";
import { BRAND } from "@/lib/brand";
import { guideText } from "@/lib/guide";
import { siteOrigin } from "@/lib/request";

export const metadata: Metadata = { title: "Help" };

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

/** Plain-language help. No technical setup anywhere on this page. */
export default async function GuidePage() {
  const origin = await siteOrigin();
  const text = guideText(origin);

  return (
    <div className="max-w-[56rem]">
      <PageTitle
        title="Help"
        about="Everything you need to publish and share your page — in plain words, nothing technical."
      >
        <CopyGuide text={text} />
      </PageTitle>

      <div className="mt-10 grid gap-10">
        <Section title="Your page in 3 steps">
          <ol className="list-decimal space-y-2 pl-5">
            <li>
              <b className="text-ink">Claim your address.</b> Type your name
              on the home page — your page lives at{" "}
              <code>{origin}/your-name</code>.
            </li>
            <li>
              <b className="text-ink">Fill in short forms.</b> Profile,
              projects, services, experience, skills, credentials and
              questions. A project only needs a title and a line or two;
              everything else is optional and can be added later.
            </li>
            <li>
              <b className="text-ink">Press “Publish my page”.</b> A moment
              later your live page opens. That is the whole setup.
            </li>
          </ol>
          <p>
            Every change you save shows on your page right away. There is
            nothing to install, upload or maintain at any point.
          </p>
        </Section>

        <Section title="Make it yours">
          <p>
            <b className="text-ink">Appearance</b> lets you pick a look, a
            colour and a typeface, and you see your page change as you
            choose. <b className="text-ink">Sections</b> switches whole
            parts on or off and renames their headings. Anything can be
            hidden temporarily instead of deleted.
          </p>
        </Section>

        <Section title="Share it">
          <p>
            The <Link href="/dashboard/share" className="link text-ink">Share page</Link>{" "}
            gives you your link ready to copy, a QR code for business cards
            and posters, and one-tap sharing to WhatsApp, X, LinkedIn,
            Facebook and email. Put the one link in your bio, your CV and
            your email signature.
          </p>
        </Section>

        <Section title="Messages and analytics">
          <p>
            Messages from your page&rsquo;s contact form arrive in your
            dashboard inbox, and your email stays private unless you choose
            to show it. Analytics shows views, visitors and where they came
            from — bots and your own previews are excluded.
          </p>
        </Section>

        <Section title="Being found on Google">
          <p>
            Published pages get their own address, a sitemap entry that
            updates itself, a place in the{" "}
            <Link href="/explore" className="link text-ink">public directory</Link>,
            and clean information for search engines and AI assistants.
            Publish, share the link where your audience already is, and keep
            your projects up to date — that is what gets a page discovered.
          </p>
        </Section>

        <Section title="Stuck?">
          <p>
            <b className="text-ink">Address taken?</b> Add a middle name, a
            city or a number — signup suggests the closest free address.
          </p>
          <p>
            <b className="text-ink">Link not opening for others?</b> Press
            Publish in your dashboard, then copy the link from the Share
            page.
          </p>
          <p>
            <b className="text-ink">Change not showing?</b> Press Save on
            that dashboard page, then open your page again — changes are
            instant.
          </p>
          <p className="border-t border-line pt-6 text-sm">
            This tool was developed by {BRAND.author} ({BRAND.authorAlias}) —{" "}
            <a href={BRAND.site} className="link text-ink" rel="author">
              {BRAND.site.replace(/^https?:\/\//, "")}
            </a>
            .
          </p>
        </Section>
      </div>
    </div>
  );
}
