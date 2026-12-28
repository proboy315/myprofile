import { Martian_Mono, Mona_Sans, Newsreader } from "next/font/google";

/**
 * Fonts come from Google Fonts, so the repository needs no font files and the
 * build never fails on a missing one. Mona Sans, Martian Mono and Newsreader
 * are all licensed under the SIL Open Font License.
 *
 * Mona Sans and Martian Mono are loaded with their width axis, because the
 * design stretches and condenses headings (see lib/fit.ts).
 */
const mona = Mona_Sans({
  variable: "--font-mona",
  weight: "variable",
  axes: ["wdth"],
  subsets: ["latin", "latin-ext", "vietnamese"],
  display: "swap",
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  weight: "variable",
  subsets: ["latin"],
  display: "swap",
});

const martian = Martian_Mono({
  variable: "--font-martian",
  weight: "variable",
  axes: ["wdth"],
  subsets: ["latin"],
  display: "swap",
});

export const fontVariables = [mona, newsreader, martian]
  .map((font) => font.variable)
  .join(" ");
