import { z } from "zod";
import { isHex } from "@/lib/color";
import { handleProblem } from "@/lib/handles";
import { isLook, isTypeface, type LookId, type TypefaceId } from "@/lib/looks";
import type { Section, TextField } from "@/lib/sections";

/** Every kind of item, in page order. */
export const KINDS = [
  "project",
  "service",
  "experience",
  "skill",
  "credential",
  "faq",
] as const;

/** What every form action returns to the form that called it. */
export type FormState = {
  status: "idle" | "error" | "saved";
  message?: string;
  /** Messages keyed by input name, e.g. `title` or `links.0.url`. */
  errors?: Record<string, string>;
};

export const IDLE: FormState = { status: "idle" };

export function invalid(error: z.ZodError): FormState {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    errors[issue.path.join(".")] ??= issue.message;
  }
  return { status: "error", errors };
}

export const failed = (
  message: string,
  errors?: Record<string, string>,
): FormState => ({ status: "error", message, errors });

export const saved = (message = "Saved"): FormState => ({
  status: "saved",
  message,
});

/* --------------------------------------------------------- building blocks */

export const isId = (value: unknown): value is string =>
  z.uuid().safeParse(value).success;

const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep this under ${max.toLocaleString("en")} characters.`);

const checkbox = z
  .string()
  .nullish()
  .transform((value) => value === "on");

const imageId = z
  .string()
  .transform((value) => (value === "" ? null : value))
  .pipe(z.uuid("Upload the picture again.").nullable());

const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "That email address is too long.")
  .pipe(z.email("Enter an email address like name@example.com."));

const password = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(200, "Keep it under 200 characters.");

function parseUrl(value: string) {
  const candidate = /^[a-z][a-z0-9+.-]*:\/\//i.test(value)
    ? value
    : `https://${value}`;
  try {
    const url = new URL(candidate);
    const isWeb = url.protocol === "https:" || url.protocol === "http:";
    return isWeb && url.hostname.includes(".") ? url.toString() : null;
  } catch {
    return null;
  }
}

/** Only http(s) addresses are stored, so a link can never run a script. */
const url = z
  .string()
  .trim()
  .max(500, "That link is too long.")
  .transform((value, ctx) => {
    if (!value) return null;
    const parsed = parseUrl(value);
    if (!parsed) {
      ctx.addIssue({
        code: "custom",
        message: "Enter a web address like https://example.com.",
      });
      return z.NEVER;
    }
    return parsed;
  });

function splitList(value: string, separator: RegExp) {
  const seen = new Set<string>();
  for (const part of value.split(separator)) {
    const clean = part.replace(/\s+/g, " ").trim();
    if (clean) seen.add(clean);
  }
  return [...seen];
}

const handle = z
  .string()
  .trim()
  .toLowerCase()
  .superRefine((value, ctx) => {
    const problem = handleProblem(value);
    if (problem) ctx.addIssue({ code: "custom", message: problem });
  });

const look = z.custom<LookId>(isLook, "Pick one of the looks.");

/* ----------------------------------------------------------------- account */

export const signUpSchema = z.object({
  name: text(80).min(1, "Add the name you want on the page."),
  handle,
  email,
  password,
  role: text(80),
  look: look.catch("studio"),
  typeface: z.custom<TypefaceId>(isTypeface, "Pick one of the typefaces.").catch("grotesk"),
  sections: z.array(z.enum(KINDS)).default(() => [...KINDS]),
  available: checkbox,
  availabilityNote: text(60),
  // A box that starts ticked sends nothing when it's unticked, and the form
  // always sends the field, so an absent value means it was left on.
  contactForm: z
    .string()
    .nullish()
    .transform((value) => value == null || value === "on"),
});

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

export const handleSchema = z.object({ handle });

/** The kinds a page shows. Anything not listed stays saved but hidden. */
export const sectionsSchema = z.object({
  sections: z.array(z.enum(KINDS)).max(KINDS.length),
});

export const credentialsSchema = z.object({
  email,
  newPassword: z.union([z.literal(""), password]),
  currentPassword: z.string().min(1, "Enter your current password."),
});

/* -------------------------------------------------------------------- page */

const linkRow = z
  .object({ label: text(30), url })
  .superRefine((row, ctx) => {
    if (row.url && !row.label) {
      ctx.addIssue({
        code: "custom",
        path: ["label"],
        message: "Name this link.",
      });
    }
    if (row.label && !row.url) {
      ctx.addIssue({
        code: "custom",
        path: ["url"],
        message: "Add the address.",
      });
    }
  });

const statRow = z
  .object({ value: text(12), label: text(40) })
  .superRefine((row, ctx) => {
    if (row.value && !row.label) {
      ctx.addIssue({
        code: "custom",
        path: ["label"],
        message: "Say what this number counts.",
      });
    }
    if (row.label && !row.value) {
      ctx.addIssue({
        code: "custom",
        path: ["value"],
        message: "Add the number.",
      });
    }
  });

export const MAX_LINKS = 8;
export const MAX_STATS = 4;

export const profileSchema = z.object({
  name: text(80).min(1, "Add the name you want on the page."),
  role: text(80),
  intro: text(300),
  aboutHeading: text(60),
  statement: text(200),
  about: text(5000),
  location: text(80),
  available: checkbox,
  availabilityNote: text(60),
  contactHeading: text(60),
  contactEmail: z.union([z.literal(""), email]),
  contactForm: checkbox,
  photoId: imageId,
  links: z
    .array(linkRow)
    .max(MAX_LINKS)
    .transform((rows) =>
      rows.flatMap((row) =>
        row.url ? [{ label: row.label, url: row.url }] : [],
      ),
    ),
  stats: z
    .array(statRow)
    .max(MAX_STATS)
    .transform((rows) => rows.filter((row) => row.value)),
});

export const appearanceSchema = z.object({
  look,
  accent: z
    .string()
    .nullish()
    .transform((value) => (isHex(value) ? value.toLowerCase() : null)),
  typeface: z.custom<TypefaceId>(isTypeface, "Pick one of the typefaces."),
});

export const headingSchema = z.object({ heading: text(60) });

export const contactSchema = z.object({
  name: text(80).min(1, "Add your name."),
  email,
  topic: text(100),
  body: text(4000).min(10, "Write a sentence or two about what you need."),
});

/* ------------------------------------------------------------------- items */

const optional = (field?: TextField) => {
  if (!field) return z.string().transform(() => "");
  return field.required ? text(field.max).min(1, field.required) : text(field.max);
};

const list = (separator: RegExp, limit: number, field?: TextField) =>
  optional(field)
    .transform((value) => splitList(value, separator))
    .refine((values) => values.length <= limit, `Keep it to ${limit} entries.`)
    .refine(
      (values) => values.every((value) => value.length <= 200),
      "Keep each entry under 200 characters.",
    );

/** Builds the rules for one section from its field definitions. */
export function itemSchema({ fields, image, featured }: Section) {
  const no = z.unknown().transform(() => false);
  return z.object({
    title: optional(fields.title),
    subtitle: optional(fields.subtitle),
    period: optional(fields.period),
    summary: optional(fields.summary),
    body: optional(fields.body),
    highlights: list(/\n/, 12, fields.highlights),
    tags: list(/[,\n]/, 24, fields.tags),
    imageId: image ? imageId : z.unknown().transform(() => null),
    linkUrl: fields.linkUrl ? url : z.unknown().transform(() => null),
    sourceUrl: fields.sourceUrl ? url : z.unknown().transform(() => null),
    featured: featured ? checkbox : no,
    published: checkbox,
  });
}

/** Plain text inputs from a form, with missing ones as empty strings. */
export function readFields<Name extends string>(
  form: FormData,
  names: readonly Name[],
) {
  return Object.fromEntries(
    names.map((name) => {
      const value = form.get(name);
      return [name, typeof value === "string" ? value : ""];
    }),
  ) as Record<Name, string>;
}

/** Reads repeated rows named `links.0.url`, `links.1.url` and so on. */
export function readRows<Name extends string>(
  form: FormData,
  group: string,
  names: readonly Name[],
  limit: number,
) {
  const rows: Record<Name, string>[] = [];
  for (let index = 0; index < limit; index++) {
    if (!names.some((name) => form.has(`${group}.${index}.${name}`))) break;
    const row = readFields(
      form,
      names.map((name) => `${group}.${index}.${name}`),
    );
    rows.push(
      Object.fromEntries(
        names.map((name) => [name, row[`${group}.${index}.${name}`]]),
      ) as Record<Name, string>,
    );
  }
  return rows;
}
