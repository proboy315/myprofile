import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { fontVariables } from "@/app/fonts";
import { BRAND, SOCIALS } from "@/lib/brand";
import "./globals.css";

export const metadata: Metadata = {
  // Pages with share images replace this with the address they're served from.
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: {
    default: `${BRAND.product} ${BRAND.productWord}: ${BRAND.tagline}`,
    template: `%s | ${BRAND.product} ${BRAND.productWord}`,
  },
  description: BRAND.description,
  authors: [{ name: BRAND.author, url: BRAND.site }],
  creator: BRAND.author,
  keywords: [
    "portfolio",
    "portfolio website",
    "PROBOY",
    BRAND.author,
    "shahan.is-a.dev",
    "React portfolio builder",
    "GitHub Pages portfolio",
  ],
  openGraph: {
    type: "website",
    siteName: `${BRAND.product} ${BRAND.productWord}`,
    title: `${BRAND.product} ${BRAND.productWord}`,
    description: BRAND.description,
  },
  other: {
    "contact:email": BRAND.email,
    "author:website": BRAND.site,
    "author:github": BRAND.github,
    "author:social": SOCIALS.map((social) => social.url).join(" "),
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: BRAND.ink,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontVariables} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
