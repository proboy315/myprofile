import type { ItemKind } from "@/db/schema";

export type TextField = {
  label: string;
  max: number;
  help?: string;
  placeholder?: string;
  /** Present when the field is required. This is the message if it's empty. */
  required?: string;
  /** Renders a textarea of this height. */
  rows?: number;
};

export type TextFieldName =
  | "title"
  | "subtitle"
  | "period"
  | "summary"
  | "body"
  | "highlights"
  | "tags"
  | "linkUrl"
  | "sourceUrl";

export type Section = {
  kind: ItemKind;
  /** Dashboard URL segment. */
  slug: string;
  /** Anchor and menu label on the public page. */
  anchor: string;
  nav: string;
  label: string;
  singular: string;
  /** Default heading on the public page. */
  heading: string;
  about: string;
  empty: string;
  fields: Partial<Record<TextFieldName, TextField>>;
  image?: { label: string; help: string };
  featured?: { label: string; help: string };
};

export const SECTIONS: Section[] = [
  {
    kind: "project",
    slug: "projects",
    anchor: "work",
    nav: "Work",
    label: "Projects",
    singular: "project",
    heading: "Selected work",
    about:
      "The work you want to be hired for. Each project gets a card on your page and a page of its own.",
    empty:
      "No projects yet. Start with the one you’d bring up first in an interview.",
    fields: {
      title: {
        label: "Project name",
        max: 80,
        required: "Give the project a name.",
      },
      subtitle: {
        label: "Type of work",
        max: 60,
        placeholder: "Web app, client work, open source",
      },
      summary: {
        label: "Short description",
        help: "One or two sentences. This is what people read on the card.",
        max: 280,
        rows: 3,
        required: "Add a sentence about what this project is.",
      },
      body: {
        label: "The full story",
        help: "Shown on the project’s own page. Leave a blank line between paragraphs.",
        max: 8000,
        rows: 10,
      },
      highlights: {
        label: "Key points",
        help: "One per line. Results, features or decisions worth pointing out.",
        max: 2000,
        rows: 4,
      },
      period: { label: "Year", max: 30, placeholder: "2026" },
      tags: {
        label: "Built with",
        help: "Separate with commas.",
        max: 400,
        placeholder: "React, Node.js, PostgreSQL",
      },
      linkUrl: {
        label: "Live link",
        max: 500,
        placeholder: "https://",
      },
      sourceUrl: {
        label: "Source code",
        max: 500,
        placeholder: "https://github.com/",
      },
    },
    image: {
      label: "Cover picture",
      help: "Landscape works best. Without one, the project name is set large instead.",
    },
    featured: {
      label: "Feature this project",
      help: "Featured projects come first, at full width.",
    },
  },
  {
    kind: "service",
    slug: "services",
    anchor: "services",
    nav: "Services",
    label: "Services",
    singular: "service",
    heading: "What I can do for you",
    about: "What people can hire you for, and what they get.",
    empty:
      "No services yet. Describe one thing a client could ask you for tomorrow.",
    fields: {
      title: {
        label: "Service name",
        max: 80,
        required: "Give the service a name.",
      },
      summary: {
        label: "What the client gets",
        max: 320,
        rows: 3,
        required: "Say what someone gets when they hire you for this.",
      },
      highlights: {
        label: "What’s included",
        help: "One per line.",
        max: 2000,
        rows: 4,
      },
      subtitle: {
        label: "Price or timing",
        help: "Leave empty if you’d rather discuss it.",
        max: 60,
        placeholder: "From $400, about two weeks",
      },
      tags: {
        label: "Tools you use for it",
        help: "Separate with commas.",
        max: 400,
        placeholder: "Shopify, Liquid",
      },
    },
  },
  {
    kind: "experience",
    slug: "experience",
    anchor: "experience",
    nav: "Experience",
    label: "Experience",
    singular: "role",
    heading: "Experience",
    about: "Jobs, freelance work and studies. Put the newest at the top.",
    empty: "Nothing here yet. Add your current role, or what you’re studying.",
    fields: {
      title: {
        label: "Role or course",
        max: 80,
        required: "Add your role, or the course you took.",
      },
      subtitle: {
        label: "Company or school",
        max: 80,
        required: "Add where this was.",
      },
      period: {
        label: "When",
        max: 40,
        placeholder: "2023 – now",
      },
      summary: {
        label: "What you did",
        max: 600,
        rows: 4,
      },
      linkUrl: {
        label: "Website",
        max: 500,
        placeholder: "https://",
      },
    },
  },
  {
    kind: "skill",
    slug: "toolkit",
    anchor: "toolkit",
    nav: "Toolkit",
    label: "Toolkit",
    singular: "skill group",
    heading: "Toolkit",
    about:
      "Skills, grouped the way you think about them. They also run along the strip under your name.",
    empty:
      "No skills yet. A group can be as simple as “Front end: React, TypeScript, CSS”.",
    fields: {
      title: {
        label: "Group name",
        max: 60,
        placeholder: "Front end",
        required: "Name this group of skills.",
      },
      tags: {
        label: "Skills",
        help: "Separate with commas. They appear in this order.",
        max: 1000,
        rows: 4,
        placeholder: "React, TypeScript, Tailwind CSS",
        required: "Add at least one skill.",
      },
    },
  },
  {
    kind: "credential",
    slug: "credentials",
    anchor: "credentials",
    nav: "Credentials",
    label: "Credentials",
    singular: "credential",
    heading: "Credentials",
    about: "Certificates, awards and courses, with a link people can check.",
    empty:
      "No credentials yet. Skip this one if you don’t need it. Empty sections never show on your page.",
    fields: {
      title: {
        label: "Certificate or award",
        max: 100,
        required: "Add the name of the certificate or award.",
      },
      subtitle: { label: "Issued by", max: 80 },
      period: { label: "Date", max: 40, placeholder: "July 2026" },
      summary: { label: "What it was for", max: 400, rows: 3 },
      linkUrl: {
        label: "Verification link",
        max: 500,
        placeholder: "https://",
      },
    },
    image: {
      label: "Scan or badge",
      help: "A picture of the certificate, if you have one.",
    },
  },
  {
    kind: "faq",
    slug: "questions",
    anchor: "questions",
    nav: "Questions",
    label: "Questions",
    singular: "question",
    heading: "Common questions",
    about: "Answers to what clients always ask: price, timing, how you work.",
    empty:
      "No questions yet. Think of the last thing a client asked you by email.",
    fields: {
      title: {
        label: "Question",
        max: 160,
        required: "Write the question.",
      },
      body: {
        label: "Answer",
        help: "Leave a blank line between paragraphs.",
        max: 2000,
        rows: 6,
        required: "Write the answer.",
      },
    },
  },
];

export const sectionBySlug = (slug: string) =>
  SECTIONS.find((section) => section.slug === slug);

export const sectionByKind = (kind: ItemKind) =>
  SECTIONS.find((section) => section.kind === kind)!;

/** Headings for the two sections that aren't lists. */
export const FIXED_HEADINGS = { about: "About", contact: "Let’s talk" };
