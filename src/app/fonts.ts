import localFont from "next/font/local";

/**
 * Self-hosted from installed npm packages: no Google requests and no manual
 * font uploads required. The width axes keep the original variable typography.
 * All three families are licensed under the SIL Open Font License.
 */
const mona = localFont({
  src: "../../node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-wdth-normal.woff2",
  variable: "--font-mona",
  weight: "200 900",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
});

/** Central European and Turkish letters. Loads only when used. */
const monaExt = localFont({
  src: "../../node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-ext-wdth-normal.woff2",
  variable: "--font-mona-ext",
  weight: "200 900",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "font-stretch", value: "75% 125%" },
    {
      prop: "unicode-range",
      value:
        "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

const monaViet = localFont({
  src: "../../node_modules/@fontsource-variable/mona-sans/files/mona-sans-vietnamese-wdth-normal.woff2",
  variable: "--font-mona-viet",
  weight: "200 900",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "font-stretch", value: "75% 125%" },
    {
      prop: "unicode-range",
      value:
        "U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB",
    },
  ],
});

const newsreader = localFont({
  src: "../../node_modules/@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2",
  variable: "--font-newsreader",
  weight: "200 800",
  preload: false,
  adjustFontFallback: false,
});

const martian = localFont({
  src: "../../node_modules/@fontsource-variable/martian-mono/files/martian-mono-latin-wdth-normal.woff2",
  variable: "--font-martian",
  weight: "100 800",
  preload: false,
  declarations: [{ prop: "font-stretch", value: "75% 112.5%" }],
});

export const fontVariables = [mona, monaExt, monaViet, newsreader, martian]
  .map((font) => font.variable)
  .join(" ");
