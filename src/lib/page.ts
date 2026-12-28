import type { ItemKind, ProfileLink, ProfileStat } from "@/lib/kinds";
import type { LookId, TypefaceId } from "@/lib/looks";

export type PageImage = {
  src: string;
  width: number;
  height: number;
  /** Set when the picture is an upload, so an export can copy its bytes. */
  id?: string | null;
};

export type PageItem = {
  id: string;
  slug: string | null;
  title: string;
  subtitle: string;
  period: string;
  summary: string;
  body: string;
  tags: string[];
  highlights: string[];
  image: PageImage | null;
  linkUrl: string | null;
  sourceUrl: string | null;
  featured: boolean;
};

/** Everything a public page needs, whether it comes from the database or the sample. */
export type PageData = {
  /**
   * Stable internal id (the portfolio row id, or a fixed label for the
   * bundled /proboy and /example pages). Used as the Person `identifier`
   * in schema.org — Google's recommended ProfilePage property.
   */
  id?: string;
  /** ISO timestamps, for ProfilePage dateCreated/dateModified and sitemap. */
  createdAt?: string;
  updatedAt?: string;
  /** Where the page lives, e.g. `/hania`. Project pages sit below it. */
  basePath: string;
  name: string;
  role: string;
  intro: string;
  statement: string;
  about: string;
  location: string;
  availability: string | null;
  contactEmail: string | null;
  contactForm: boolean;
  photo: PageImage | null;
  links: ProfileLink[];
  stats: ProfileStat[];
  headings: Record<ItemKind | "about" | "contact", string>;
  look: LookId;
  accent: string | null;
  typeface: TypefaceId;
  sections: Record<ItemKind, PageItem[]>;
};

export const paragraphs = (value: string) =>
  value
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);

/** Words for the strip under the hero: skills first, services as a fallback. */
export function stripWords({ sections }: PageData) {
  const skills = sections.skill.flatMap((group) => group.tags);
  const words = skills.length
    ? skills
    : sections.service.map((service) => service.title);
  return [...new Set(words)].slice(0, 18);
}

export const hasAbout = (data: PageData) =>
  Boolean(data.about || data.statement || data.stats.length || data.location);

export const canContact = (data: PageData) =>
  Boolean(data.contactForm || data.contactEmail);

/** For greetings and confirmations: "Hello, Hania". */
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;
