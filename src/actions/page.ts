"use server";

import { refresh } from "next/cache";
import { recordEvent } from "@/lib/analytics";
import { ownsImage, removeImageIfUnused } from "@/lib/images";
import { requireAccount } from "@/lib/queries";
import { pingIndexNow } from "@/lib/indexnow";
import { siteOrigin } from "@/lib/request";
import { FIXED_HEADINGS, SECTIONS } from "@/lib/sections";
import type { Headings } from "@/lib/kinds";
import { mutate, now } from "@/lib/store";
import {
  appearanceSchema,
  failed,
  headingSchema,
  invalid,
  KINDS,
  MAX_LINKS,
  MAX_STATS,
  profileSchema,
  readFields,
  readRows,
  saved,
  sectionsSchema,
  type FormState,
} from "@/lib/validation";

/** Stores a heading only when it differs from the default. */
function withHeading(
  headings: Headings,
  key: string,
  value: string,
  fallback: string,
): Headings {
  const next = { ...headings };
  if (value && value !== fallback) next[key] = value;
  else delete next[key];
  return next;
}

export async function saveProfile(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const { user, portfolio } = await requireAccount();
  const parsed = profileSchema.safeParse({
    ...readFields(form, [
      "name",
      "role",
      "intro",
      "aboutHeading",
      "statement",
      "about",
      "location",
      "available",
      "availabilityNote",
      "contactHeading",
      "contactEmail",
      "contactForm",
      "photoId",
    ]),
    links: readRows(form, "links", ["label", "url"], MAX_LINKS),
    stats: readRows(form, "stats", ["value", "label"], MAX_STATS),
  });
  if (!parsed.success) return invalid(parsed.error);

  const { aboutHeading, contactHeading, ...profile } = parsed.data;
  if (profile.photoId && !(await ownsImage(user.id, profile.photoId))) {
    return failed("Upload the photo again, then save.", {
      photoId: "This photo is no longer available.",
    });
  }

  let headings = withHeading(
    portfolio.headings,
    "about",
    aboutHeading,
    FIXED_HEADINGS.about,
  );
  headings = withHeading(
    headings,
    "contact",
    contactHeading,
    FIXED_HEADINGS.contact,
  );

  await mutate((db) => {
    const page = db.portfolios.find((row) => row.id === portfolio.id);
    if (!page) return;
    Object.assign(page, profile, { headings, updatedAt: now() });
  });
  if (portfolio.photoId !== profile.photoId) {
    await removeImageIfUnused(user.id, portfolio.photoId);
  }
  refresh();
  return saved("Profile saved");
}

export async function saveAppearance(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const { portfolio } = await requireAccount();
  const parsed = appearanceSchema.safeParse(
    readFields(form, ["look", "accent", "typeface"]),
  );
  if (!parsed.success) return invalid(parsed.error);
  await mutate((db) => {
    const page = db.portfolios.find((row) => row.id === portfolio.id);
    if (page) Object.assign(page, parsed.data, { updatedAt: now() });
  });
  refresh();
  return saved("Appearance saved");
}

export async function saveHeading(
  slug: string,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const { portfolio } = await requireAccount();
  const section = SECTIONS.find((candidate) => candidate.slug === slug);
  if (!section) return failed("That section doesn't exist.");
  const parsed = headingSchema.safeParse(readFields(form, ["heading"]));
  if (!parsed.success) return invalid(parsed.error);
  const headings = withHeading(
    portfolio.headings,
    section.kind,
    parsed.data.heading,
    section.heading,
  );
  await mutate((db) => {
    const page = db.portfolios.find((row) => row.id === portfolio.id);
    if (page) Object.assign(page, { headings, updatedAt: now() });
  });
  refresh();
  return saved("Heading saved");
}

export async function saveSections(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const { portfolio } = await requireAccount();
  const parsed = sectionsSchema.safeParse({
    sections: form.getAll("sections"),
  });
  if (!parsed.success) return invalid(parsed.error);
  // Kept in page order, so the stored list always reads the same way.
  const ordered = KINDS.filter((kind) => parsed.data.sections.includes(kind));
  await mutate((db) => {
    const page = db.portfolios.find((row) => row.id === portfolio.id);
    if (page) Object.assign(page, { sections: ordered, updatedAt: now() });
  });
  refresh();
  return saved("Sections saved");
}

export async function setPublished(published: boolean) {
  const { portfolio } = await requireAccount();
  await mutate((db) => {
    const page = db.portfolios.find((row) => row.id === portfolio.id);
    if (page) Object.assign(page, { published: published === true, updatedAt: now() });
  });
  if (published && !portfolio.published) {
    await recordEvent("published", portfolio.id, `/${portfolio.handle}`);
  }
  if (published) {
    // Tell IndexNow member engines (Bing/Yandex/…) right away; no-op
    // unless INDEXNOW_KEY is configured. Never blocks the save.
    const origin = await siteOrigin();
    void pingIndexNow(
      [origin, `${origin}/explore`, `${origin}/${portfolio.handle}`, `${origin}/sitemap.xml`],
      origin,
    );
  }
  refresh();
}
