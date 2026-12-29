import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import QRCode from "qrcode";
import { ArrowRight } from "@/components/icons";
import { CopyLink } from "@/components/dashboard/copy-link";
import { PageTitle } from "@/components/dashboard/parts";
import { PublishButton } from "@/components/dashboard/publish-button";
import { requireAccount } from "@/lib/queries";
import { siteOrigin } from "@/lib/request";

export const metadata: Metadata = { title: "Share", robots: { index: false } };

/**
 * Share your page — the Linktree pattern: one link, a QR code for the
 * real world, and one-tap share buttons. Deliberately free of any
 * technical vocabulary: users share pages, they do not "deploy" them.
 */
export default async function SharePage() {
  const { portfolio } = await requireAccount();
  const origin = await siteOrigin();
  const list = await headers();
  const host = list.get("x-forwarded-host") ?? list.get("host") ?? new URL(origin).host;
  const url = `${origin}/${portfolio.handle}`;
  const qr = await QRCode.toDataURL(url, { width: 360, margin: 2 }).catch(() => null);
  const text = encodeURIComponent(`${portfolio.name} — ${portfolio.role || "my portfolio"}`);
  const encodedUrl = encodeURIComponent(url);

  const shareLinks = [
    { label: "WhatsApp", href: `https://wa.me/?text=${text}%20${encodedUrl}` },
    { label: "X (Twitter)", href: `https://twitter.com/intent/tweet?text=${text}&url=${encodedUrl}` },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}` },
    { label: "Email", href: `mailto:?subject=${text}&body=${encodedUrl}` },
  ];

  return (
    <div className="max-w-[56rem]">
      <PageTitle
        title="Share your page"
        about="One link for everything: your bio, your CV, your WhatsApp status, your business card."
      />

      <section
        aria-label="Your link"
        className="mt-10 rounded-2xl border border-line bg-wash p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-6">
          <div className="min-w-0">
            <p className="font-semibold">
              {portfolio.published ? "Your page is live" : "Publish to make this link work"}
            </p>
            <div className="mt-3">
              <CopyLink handle={portfolio.handle} host={host} />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <PublishButton handle={portfolio.handle} published={portfolio.published} />
              <Link href={`/${portfolio.handle}`} className="btn btn-line min-h-13 px-6">
                View page
                <ArrowRight aria-hidden weight="bold" />
              </Link>
            </div>
            {!portfolio.published && (
              <p className="mt-4 text-[0.9375rem] text-muted">
                Publishing takes a second. Your link starts working for everyone right away,
                and it shows up on Google by itself.
              </p>
            )}
          </div>
          {qr && (
            <figure className="text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qr}
                alt={`QR code linking to ${url}`}
                width={180}
                height={180}
                className="size-45 rounded-2xl border border-line bg-white p-2"
              />
              <figcaption className="mt-2 text-sm text-muted">
                Scan to open your page
              </figcaption>
            </figure>
          )}
        </div>

        <div className="mt-8 border-t border-line pt-6">
          <h2 className="font-semibold">Share it in one tap</h2>
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {shareLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-line min-h-11 px-4 text-[0.9375rem]"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[0.9375rem] leading-relaxed text-muted">
            Tip: paste your link into your Instagram or TikTok bio, your email
            signature, and the “website” field of your profiles. One link,
            everywhere you already are.
          </p>
        </div>
      </section>

      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          {
            href: "/dashboard/profile",
            title: "Make it yours",
            text: "Your name, photo and one-line introduction — the first impression.",
          },
          {
            href: "/dashboard/projects/new",
            title: "Add your work",
            text: "A project needs only a title and a line or two. Everything else is optional.",
          },
          {
            href: "/dashboard/analytics",
            title: "See who's visiting",
            text: "Views and visitors, updated as people open your page.",
          },
        ].map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="group rounded-2xl border border-line bg-[#100c28] p-6 transition hover:border-ink"
          >
            <span className="heading text-xl">{card.title}</span>
            <span className="mt-2 block leading-relaxed text-muted">{card.text}</span>
            <span className="mt-4 inline-flex items-center gap-1.5 font-semibold">
              Open
              <ArrowRight aria-hidden weight="bold" className="transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
