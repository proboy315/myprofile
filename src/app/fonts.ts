import localFont from "next/font/local";

/**
 * Fonts are self-hosted from the installed @fontsource packages.
 *
 * AI-NOTE (2026-12-28): this used to be `next/font/google`, which downloads
 * from fonts.googleapis.com at BUILD time. That made `next build` fail
 * whenever the build machine could not reach Google (offline, proxy, or a
 * Google outage) — one of the reasons Vercel deploys kept erroring.
 * `next/font/local` reads the same OFL fonts from node_modules instead, so
 * the build never touches the network. Keep it that way: do not switch back
 * to next/font/google. The exported static pages reuse these exact files
 * through src/lib/font-assets.ts — there is only one copy of each font.
 *
 * Mona Sans and Martian Mono are loaded with their width axis, because the
 * design stretches and condenses headings (see lib/fit.ts).
 */
const mona = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-wdth-normal.woff2",
      weight: "200 900",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-ext-wdth-normal.woff2",
      weight: "200 900",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource-variable/mona-sans/files/mona-sans-vietnamese-wdth-normal.woff2",
      weight: "200 900",
      style: "normal",
    },
  ],
  variable: "--font-mona",
  display: "swap",
  preload: true,
});

const newsreader = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2",
      weight: "200 800",
      style: "normal",
    },
  ],
  variable: "--font-newsreader",
  display: "swap",
  preload: false,
});

const martian = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource-variable/martian-mono/files/martian-mono-latin-wdth-normal.woff2",
      weight: "100 800",
      style: "normal",
    },
  ],
  variable: "--font-martian",
  display: "swap",
  preload: false,
});


/**
 * Inter and Caveat Brush belong to the Aura profile template
 * (components/page/aura-page.tsx), which ports the owner's AuraTool
 * reference design: Inter for UI text, Caveat Brush for the handwritten
 * motto. Same self-hosted rule as above — never Google Fonts.
 */
const inter = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
      weight: "100 900",
      style: "normal",
    },
    {
      path: "../../node_modules/@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2",
      weight: "100 900",
      style: "normal",
    },
  ],
  variable: "--font-inter",
  display: "swap",
  preload: false,
});

const caveat = localFont({
  src: [
    {
      path: "../../node_modules/@fontsource/caveat-brush/files/caveat-brush-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
  ],
  variable: "--font-caveat",
  display: "swap",
  preload: false,
});

export const fontVariables = [mona, newsreader, martian, inter, caveat]
  .map((font) => font.variable)
  .join(" ");
