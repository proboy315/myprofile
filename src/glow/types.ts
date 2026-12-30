/**
 * MyProfile preview app — shared types.
 *
 * The generated MyProfile page is a plain object so it can be exported as JSON,
 * rendered as a public page and described with schema.org markup without any
 * server. Nothing here is invented at render time: every number a profile
 * shows is derived from the owner's own answers.
 */

export type AccentId = "violet" | "aurora" | "ember" | "rose" | "emerald" | "gold";

export type IconName =
  | "crown"
  | "home"
  | "user"
  | "users"
  | "sparkles"
  | "image"
  | "trophy"
  | "bolt"
  | "star"
  | "flame"
  | "link"
  | "mail"
  | "pin"
  | "globe"
  | "pen"
  | "share"
  | "copy"
  | "check"
  | "chevronLeft"
  | "chevronRight"
  | "arrowRight"
  | "arrowLeft"
  | "arrowUpRight"
  | "plus"
  | "trash"
  | "search"
  | "menu"
  | "close"
  | "rocket"
  | "gem"
  | "code"
  | "quote"
  | "palette"
  | "upload"
  | "shield"
  | "download"
  | "external"
  | "info"
  | "alert"
  | "lock"
  | "wand"
  | "layers"
  | "target"
  | "eye"
  | "refresh"
  | "heart"
  | "expand";

export type SocialPlatform =
  | "Website"
  | "GitHub"
  | "LinkedIn"
  | "X"
  | "Instagram"
  | "YouTube"
  | "Discord"
  | "Telegram"
  | "WhatsApp"
  | "Behance"
  | "Dribbble"
  | "Email"
  | "Custom";

export type SocialLink = { id: string; platform: SocialPlatform; url: string };

/** A featured project, case study or piece of work. */
export type Work = { id: string; title: string; note: string; url: string };

/** `src` is either a preset key ("preset:moon") or a data URL from an upload. */
export type GalleryItem = { id: string; src: string; title: string };

export type ActivityEvent = {
  id: string;
  icon: IconName;
  title: string;
  at: string;
  chip?: string;
};

export type Profile = {
  version: 1;
  name: string;
  handle: string;
  role: string;
  secondaryRole: string;
  headline: string;
  motto: string;
  bio: string;
  location: string;
  email: string;
  website: string;
  availability: string;
  skills: string[];
  socials: SocialLink[];
  works: Work[];
  gallery: GalleryItem[];
  /** preset key or uploaded data URL; empty string renders a monogram. */
  avatar: string;
  banner: string;
  accent: AccentId;
  createdAt: string;
  updatedAt: string;
  activity: ActivityEvent[];
};

export type ProfileTab = "about" | "gallery" | "achievements" | "activity";
