import type { CSSProperties } from "react";
import { contrast, inkOn, isHex, legible, luminance, mix } from "@/lib/color";

type Palette = {
  name: string;
  /** Page background and text. */
  bg: string;
  ink: string;
  accent: string;
  /** The contrasting strip under the hero and behind services. */
  band: string;
  bandInk: string;
  /** A quieter alternate background. */
  tint: string;
};

export const LOOKS = {
  /**
   * Deep purple-black with violet neon — the "Aura" look: glowing accents,
   * glass cards (see the [data-look="aura"] rules in globals.css) and a
   * soft radial halo behind the page. The default for new pages.
   *
   * Pages with this look render the Aura profile template
   * (components/page/aura-page.tsx — dark sidebar, banner hero, stat
   * tiles, tabbed panels, ported from the owner's AuraTool reference)
   * instead of the classic portfolio sections. The palette here still
   * drives the html background and any Aura-scoped CSS.
   */
  aura: {
    name: "Aura",
    bg: "#0b0614",
    ink: "#f4efff",
    accent: "#a855f7",
    band: "#170826",
    bandInk: "#f4efff",
    tint: "#1b0f33",
  },
  /** Near-black maroon, platinum type and gold: the VIP treatment. */
  vip: {
    name: "VIP",
    bg: "#0a0408",
    ink: "#f7f2ea",
    accent: "#e4c16f",
    band: "#120409",
    bandInk: "#f7f2ea",
    tint: "#1a0711",
  },
  /** The same pairing turned up: royal maroon under the gold. */
  royal: {
    name: "Royal",
    bg: "#9d0f28",
    ink: "#fff6ec",
    accent: "#f3dd9b",
    band: "#5d0716",
    bandInk: "#fff6ec",
    tint: "#b8142f",
  },
  studio: {
    name: "Studio",
    bg: "#f8f6f1",
    ink: "#161512",
    accent: "#cb3a10",
    band: "#191815",
    bandInk: "#f6f3ec",
    tint: "#ece6da",
  },
  chalk: {
    name: "Chalk",
    bg: "#f6f7f9",
    ink: "#12151b",
    accent: "#2540ea",
    band: "#12151b",
    bandInk: "#f3f5f9",
    tint: "#e5e9f0",
  },
  marigold: {
    name: "Marigold",
    bg: "#ffc72c",
    ink: "#17140a",
    accent: "#2438d8",
    band: "#17140a",
    bandInk: "#fff4d4",
    tint: "#ffd666",
  },
  sky: {
    name: "Sky",
    bg: "#cfe4f5",
    ink: "#0d1b27",
    accent: "#ab3208",
    band: "#0d1b27",
    bandInk: "#e9f3fb",
    tint: "#badaf1",
  },
  rose: {
    name: "Rose",
    bg: "#fbe3e2",
    ink: "#2b0d15",
    accent: "#b8143e",
    band: "#2b0d15",
    bandInk: "#fdeeee",
    tint: "#f5cfd0",
  },
  pine: {
    name: "Pine",
    bg: "#12352a",
    ink: "#f0f5ec",
    accent: "#f4c562",
    band: "#0a211a",
    bandInk: "#f0f5ec",
    tint: "#194537",
  },
  cobalt: {
    name: "Cobalt",
    bg: "#2234dd",
    ink: "#ffffff",
    accent: "#ffd23f",
    band: "#0f1766",
    bandInk: "#f1f3ff",
    tint: "#1c2bbd",
  },
  ink: {
    name: "Ink",
    bg: "#131417",
    ink: "#f2f1ed",
    accent: "#ff7a45",
    band: "#212329",
    bandInk: "#f2f1ed",
    tint: "#1a1c20",
  },
} satisfies Record<string, Palette>;

export type LookId = keyof typeof LOOKS;
export const LOOK_IDS = Object.keys(LOOKS) as LookId[];
export const DEFAULT_LOOK: LookId = "aura";

export const isLook = (value: unknown): value is LookId =>
  typeof value === "string" && Object.hasOwn(LOOKS, value);

/**
 * Heading faces. `tracking` is shared with the name-fitting maths in
 * `fit.ts`, so change it here and both stay in step.
 */
export const TYPEFACES = {
  grotesk: {
    name: "Grotesk",
    note: "Wide for short names, narrow for long ones",
    weight: 800,
    tracking: -0.035,
    stretch: "106%",
  },
  serif: {
    name: "Serif",
    note: "Softer, good for writing-heavy pages",
    weight: 500,
    tracking: -0.03,
    stretch: "100%",
  },
  mono: {
    name: "Mono",
    note: "Technical, every letter the same width",
    weight: 700,
    tracking: -0.06,
    stretch: "88%",
  },
} as const;

export type TypefaceId = keyof typeof TYPEFACES;
export const TYPEFACE_IDS = Object.keys(TYPEFACES) as TypefaceId[];

export const isTypeface = (value: unknown): value is TypefaceId =>
  typeof value === "string" && Object.hasOwn(TYPEFACES, value);

type Vars = Record<`--${string}`, string>;

/**
 * An accent has two jobs: readable as text on the background, and readable as
 * a background with its own label on it. Nudging it away from the background
 * satisfies both at once, so a colour picked by eye can't fail either.
 */
function usableAccent(accent: string, bg: string) {
  const away = luminance(bg) > 0.4 ? "#000000" : "#ffffff";
  let candidate = legible(accent, bg);
  for (let step = 0; step < 40 && contrast(inkOn(candidate), candidate) < 4.5; step++) {
    candidate = mix(candidate, away, 0.05);
  }
  return candidate;
}

/** Everything one background needs: text, lines, fields and a safe accent. */
function scope(prefix: string, bg: string, ink: string, accent: string): Vars {
  const safeAccent = usableAccent(accent, bg);
  const raised =
    luminance(bg) > 0.4 ? mix(bg, "#ffffff", 0.65) : mix(bg, ink, 0.09);
  const field = contrast(ink, raised) >= 4.5 ? raised : bg;
  const muted = legible(mix(ink, bg, 0.36), bg, 4.8, ink);
  return {
    [`--${prefix}bg`]: bg,
    [`--${prefix}ink`]: ink,
    [`--${prefix}muted`]: legible(muted, field, 4.5, ink),
    [`--${prefix}line`]: mix(bg, ink, 0.17),
    [`--${prefix}edge`]: legible(mix(bg, ink, 0.4), bg, 3, ink),
    [`--${prefix}field`]: field,
    [`--${prefix}accent`]: safeAccent,
    [`--${prefix}on-accent`]: inkOn(safeAccent),
  };
}

/** CSS variables for a look, ready to spread onto a wrapper's `style`. */
export function lookVars(id: LookId, customAccent?: string | null) {
  const look = LOOKS[id];
  const accent = isHex(customAccent) ? customAccent : look.accent;
  // The loud panel is a background in its own right, so its text has to read
  // on it whatever accent was chosen.
  const loudInk = inkOn(look.bg);
  let loud = legible(accent, look.bg, 4.5, loudInk);
  for (
    let step = 0;
    step < 40 && contrast(loudInk, loud) < 4.5;
    loud = mix(loud, loudInk === "#ffffff" ? "#000000" : "#ffffff", 0.05), step++
  );
  return {
    ...scope("", look.bg, look.ink, accent),
    ...scope("base-", look.bg, look.ink, accent),
    ...scope("tint-", look.tint, look.ink, accent),
    ...scope("band-", look.band, look.bandInk, accent),
    ...scope("loud-", loud, loudInk, loudInk),
    colorScheme: luminance(look.bg) > 0.4 ? "light" : "dark",
  } as CSSProperties;
}

export function typeVars(id: TypefaceId) {
  const face = TYPEFACES[id];
  return {
    "--display-weight": String(face.weight),
    "--display-tracking": `${face.tracking}em`,
    "--display-stretch": face.stretch,
  } as CSSProperties;
}
