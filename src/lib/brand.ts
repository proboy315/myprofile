/**
 * One place for the product's identity, so the name, the links and the credit
 * line can't drift apart between the app, the sample page and exported files.
 */
export const BRAND = {
  /** The product. */
  product: "PROBOY",
  productWord: "Portfolio",
  tagline: "Portfolio pages, the PROBOY way",
  description:
    "Make a portfolio page with your name on it. Add projects, services and experience through short forms, choose the look and the sections, then publish it with one tap.",

  /** The person behind it. */
  author: "Shahan Ali",
  authorAlias: "PROBOY",
  authorRole: "Full-Stack & Frontend Developer",
  site: "https://shahan.is-a.dev",
  email: "shahanali.dev@gmail.com",
  whatsapp: "https://wa.me/923261684315",
  github: "https://github.com/ProBoy315",
  instagram: "https://instagram.com/itx___proboy",

  /** Brand colours, taken from shahan.is-a.dev. */
  ink: "#07070a",
  crimson: "#e5132b",
  gold: "#e4c16f",
  platinum: "#f6f6fb",
} as const;

// NOTE: the developer's GitHub profile is deliberately NOT listed here.
// Users must never see any mention of where/how pages are stored or
// published — see the 2026-12-28 (2) entry in docs/AI_NOTES.md. Social
// links shown to visitors are only ever profile/contact links.
export const SOCIALS = [
  { label: "shahan.is-a.dev", url: BRAND.site },
  { label: "WhatsApp", url: BRAND.whatsapp },
  { label: "Instagram", url: BRAND.instagram },
  { label: "Email", url: `mailto:${BRAND.email}` },
] as const;

/** The credit line shown at the foot of every page this app makes. */
export const credit = `Made by ${BRAND.author} (${BRAND.authorAlias})`;
