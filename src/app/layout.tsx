import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { fontVariables } from "@/app/fonts";
import { BRAND, SOCIALS } from "@/lib/brand";
import { siteBase } from "@/lib/request";
import { INDEX_ROBOTS, metaDescription } from "@/lib/seo";
import "./globals.css";

/**
 * AI-NOTE: metadataBase falls back to localhost when SITE_URL is unset.
 * On Vercel that silently poisons every canonical/OG URL, so SITE_URL is
 * effectively required in production (see README + .env.example). The
 * health endpoint reports storage but not this — check SITE_URL first
 * when share links look wrong.
 */
const description = metaDescription(BRAND.description);
const title = `${BRAND.product} ${BRAND.productWord}: ${BRAND.tagline}`;

export const metadata: Metadata = {
  metadataBase: siteBase(),
  title: {
    default: title,
    template: `%s | ${BRAND.product} ${BRAND.productWord}`,
  },
  description,
  applicationName: `${BRAND.product} ${BRAND.productWord}`,
  generator: `${BRAND.product} ${BRAND.productWord} by ${BRAND.author}`,
  keywords: [
    "portfolio builder",
    "free portfolio website",
    "portfolio page",
    "personal portfolio",
    "link in bio portfolio",
    "GitHub Pages portfolio",
    "PROBOY",
    BRAND.author,
    "shahan.is-a.dev",
  ],
  authors: [{ name: BRAND.author, url: BRAND.site }],
  creator: BRAND.author,
  publisher: BRAND.author,
  category: "technology",
  alternates: {
    canonical: "/",
    types: {
      "text/plain": [{ url: "/llms.txt", title: "AI-readable index (llms.txt)" }],
    },
  },
  robots: INDEX_ROBOTS,
  openGraph: {
    type: "website",
    siteName: `${BRAND.product} ${BRAND.productWord}`,
    title,
    description,
    url: "/",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  // Set these in Vercel env to verify ownership in each console. Blank
  // values are ignored by Next.js, so the site works without them.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    yandex: process.env.YANDEX_SITE_VERIFICATION || undefined,
    other: process.env.BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
      : undefined,
  },
  formatDetection: { telephone: false, address: false, email: false },
  other: {
    "contact:email": BRAND.email,
    "author:website": BRAND.site,
    "author:github": BRAND.github,
    "author:social": SOCIALS.map((social) => social.url).join(" "),
    // Local entity signals for the tool's author (Burewala, Punjab, PK).
    "geo.region": "PK-PB",
    "geo.placename": "Burewala, Punjab, Pakistan",
    "geo.country": "PK",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: BRAND.ink,
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontVariables} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
