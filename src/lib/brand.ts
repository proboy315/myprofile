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
    "Make a portfolio page with your name on it. Add projects, services and experience through short forms, pick a look, and publish it to GitHub with one button. This tool was developed by Shahan Ali (PROBOY).",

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

export const SOCIALS = [
  { label: "shahan.is-a.dev", url: BRAND.site },
  { label: "GitHub", url: BRAND.github },
  { label: "WhatsApp", url: BRAND.whatsapp },
  { label: "Instagram", url: BRAND.instagram },
  { label: "Email", url: `mailto:${BRAND.email}` },
] as const;

/** The credit line shown at the foot of every page this app makes. */
export const credit = `This tool was developed by ${BRAND.author} (${BRAND.authorAlias})`;
