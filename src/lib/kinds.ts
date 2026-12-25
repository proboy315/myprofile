/** Shared shapes. No server-only imports, so client components can use them. */

export const KINDS = [
  "project",
  "service",
  "experience",
  "skill",
  "credential",
  "faq",
] as const;

export type Kind = (typeof KINDS)[number];
export type ItemKind = Kind;

export type ProfileLink = { label: string; url: string };
export type ProfileStat = { value: string; label: string };
/** Custom section headings. Missing keys use the default. */
export type Headings = Partial<Record<string, string>>;

/** A file in the static copy that gets pushed to GitHub. */
export type DeployFile = {
  path: string;
  /** Base64 when `binary`, plain text otherwise. */
  content: string;
  binary?: boolean;
};

export const isKind = (value: unknown): value is ItemKind =>
  typeof value === "string" && (KINDS as readonly string[]).includes(value);
