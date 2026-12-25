import { sql } from "drizzle-orm";
import {
  boolean,
  customType,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType: () => "bytea",
});

const createdAt = () =>
  timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

const textList = (name: string) =>
  text(name)
    .array()
    .notNull()
    .default(sql`'{}'::text[]`);

/* ---------------------------------------------------------------- accounts */

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: createdAt(),
});

/** Only a SHA-256 hash of the session token is stored, never the token itself. */
export const sessions = pgTable(
  "sessions",
  {
    tokenHash: text("token_hash").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: createdAt(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (table) => [index("sessions_user_idx").on(table.userId)],
);

/** Uploaded pictures, kept in Postgres so the app needs no file storage. */
export const images = pgTable(
  "images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    mime: text("mime").notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    data: bytea("data").notNull(),
    createdAt: createdAt(),
  },
  (table) => [index("images_user_idx").on(table.userId)],
);

/* --------------------------------------------------------------- portfolio */

export type ProfileLink = { label: string; url: string };
export type ProfileStat = { value: string; label: string };
/** Custom section headings, keyed by section. Missing keys use the default. */
export type Headings = Partial<Record<string, string>>;

const ALL_KINDS = [
  "project",
  "service",
  "experience",
  "skill",
  "credential",
  "faq",
] as const;

/** One page per account. Everything in the hero, about and theme lives here. */
export const portfolios = pgTable("portfolios", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  handle: text("handle").notNull().unique(),
  name: text("name").notNull(),
  role: text("role").notNull().default(""),
  intro: text("intro").notNull().default(""),
  statement: text("statement").notNull().default(""),
  about: text("about").notNull().default(""),
  location: text("location").notNull().default(""),
  available: boolean("available").notNull().default(true),
  availabilityNote: text("availability_note")
    .notNull()
    .default("Available for work"),
  contactEmail: text("contact_email").notNull().default(""),
  contactForm: boolean("contact_form").notNull().default(true),
  photoId: uuid("photo_id").references(() => images.id, {
    onDelete: "set null",
  }),
  links: jsonb("links").$type<ProfileLink[]>().notNull().default([]),
  stats: jsonb("stats").$type<ProfileStat[]>().notNull().default([]),
  headings: jsonb("headings").$type<Headings>().notNull().default({}),
  /** Which sections appear on the page. Off sections keep their items. */
  sections: jsonb("sections")
    .$type<(typeof ALL_KINDS)[number][]>()
    .notNull()
    .default(sql`'["project","service","experience","skill","credential","faq"]'::jsonb`),
  look: text("look").notNull().default("vip"),
  accent: text("accent"),
  typeface: text("typeface").notNull().default("grotesk"),
  published: boolean("published").notNull().default(false),
  /** Where the static copy is pushed. Falls back to GITHUB_REPO. */
  githubRepo: text("github_repo"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const itemKind = pgEnum("item_kind", [
  "project",
  "service",
  "experience",
  "skill",
  "credential",
  "faq",
]);

/**
 * Every repeatable entry on a page. The sections share one shape, and
 * `src/lib/sections.ts` decides which columns each kind uses.
 */
export const items = pgTable(
  "items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id")
      .notNull()
      .references(() => portfolios.id, { onDelete: "cascade" }),
    kind: itemKind("kind").notNull(),
    slug: text("slug"),
    title: text("title").notNull(),
    subtitle: text("subtitle").notNull().default(""),
    period: text("period").notNull().default(""),
    summary: text("summary").notNull().default(""),
    body: text("body").notNull().default(""),
    tags: textList("tags"),
    highlights: textList("highlights"),
    imageId: uuid("image_id").references(() => images.id, {
      onDelete: "set null",
    }),
    linkUrl: text("link_url"),
    sourceUrl: text("source_url"),
    featured: boolean("featured").notNull().default(false),
    published: boolean("published").notNull().default(true),
    position: integer("position").notNull().default(0),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [
    index("items_portfolio_kind_position_idx").on(
      table.portfolioId,
      table.kind,
      table.position,
    ),
    uniqueIndex("items_portfolio_slug_idx").on(table.portfolioId, table.slug),
  ],
);

/** Notes sent through the contact form on a public page. */
export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id")
      .notNull()
      .references(() => portfolios.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    topic: text("topic").notNull().default(""),
    body: text("body").notNull(),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (table) => [
    index("messages_portfolio_created_idx").on(
      table.portfolioId,
      table.createdAt,
    ),
  ],
);

/**
 * One run of "push my page to GitHub". The generated files are kept here so
 * the client can drive the upload a file at a time and show real progress.
 */
export type DeployFile = {
  path: string;
  /** Base64 when `binary`, plain text otherwise. */
  content: string;
  binary?: boolean;
};

export const deploys = pgTable(
  "deploys",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    portfolioId: uuid("portfolio_id")
      .notNull()
      .references(() => portfolios.id, { onDelete: "cascade" }),
    repo: text("repo").notNull(),
    branch: text("branch").notNull(),
    /** generated -> pushed -> live, or failed. */
    stage: text("stage").notNull().default("generated"),
    cursor: integer("cursor").notNull().default(0),
    files: jsonb("files").$type<DeployFile[]>().notNull().default([]),
    blobs: jsonb("blobs").$type<(string | null)[]>().notNull().default([]),
    baseCommit: text("base_commit"),
    baseTree: text("base_tree"),
    liveUrl: text("live_url"),
    error: text("error"),
    createdAt: createdAt(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
  },
  (table) => [
    index("deploys_portfolio_created_idx").on(
      table.portfolioId,
      table.createdAt,
    ),
  ],
);

/** Privacy-friendly analytics: no raw IP, email, cookies or user agent stored. */
export const analyticsEvents = pgTable("analytics_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  portfolioId: uuid("portfolio_id").references(() => portfolios.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(),
  path: text("path").notNull().default(""),
  visitorHash: text("visitor_hash"),
  referrer: text("referrer").notNull().default(""),
  device: text("device").notNull().default(""),
  country: text("country").notNull().default(""),
  createdAt: createdAt(),
}, (table) => [
  index("analytics_created_idx").on(table.createdAt),
  index("analytics_portfolio_created_idx").on(table.portfolioId, table.createdAt),
  index("analytics_kind_created_idx").on(table.kind, table.createdAt),
]);

/* ---------------------------------------------------------------- plumbing */

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});

export type Portfolio = typeof portfolios.$inferSelect;
export type Item = typeof items.$inferSelect;
export type ItemKind = (typeof itemKind.enumValues)[number];
export type Message = typeof messages.$inferSelect;
