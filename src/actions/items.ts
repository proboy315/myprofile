"use server";

import { refresh } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { recordEvent } from "@/lib/analytics";
import { ownsImage, removeImageIfUnused } from "@/lib/images";
import { freeSlug, getItem, requireAccount } from "@/lib/queries";
import { sectionByKind, sectionBySlug } from "@/lib/sections";
import { mutate, newId, now, readDb } from "@/lib/store";
import {
  failed,
  invalid,
  isId,
  itemSchema,
  readFields,
  type FormState,
} from "@/lib/validation";

const ITEM_FIELDS = [
  "title",
  "subtitle",
  "period",
  "summary",
  "body",
  "highlights",
  "tags",
  "imageId",
  "linkUrl",
  "sourceUrl",
  "featured",
  "published",
] as const;

/** Creates an item, or updates it when `id` is given. */
export async function saveItem(
  slug: string,
  id: string | null,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const { user, portfolio } = await requireAccount();
  const section = sectionBySlug(slug);
  if (!section || (id !== null && !isId(id))) {
    return failed("That entry doesn't exist.");
  }

  const parsed = itemSchema(section).safeParse(readFields(form, ITEM_FIELDS));
  if (!parsed.success) return invalid(parsed.error);
  const values = parsed.data;
  if (values.imageId && !(await ownsImage(user.id, values.imageId))) {
    return failed("Upload the picture again, then save.", {
      imageId: "This picture is no longer available.",
    });
  }

  const db = await readDb();
  const current = id
    ? db.items.find(
        (item) =>
          item.id === id &&
          item.portfolioId === portfolio.id &&
          item.kind === section.kind,
      )
    : null;
  if (id && !current) {
    return failed(`This ${section.singular} was deleted in another tab.`);
  }

  if (current) {
    await mutate((draft) => {
      const item = draft.items.find((row) => row.id === current.id);
      if (item) Object.assign(item, values, { updatedAt: now() });
    });
    if (current.imageId !== values.imageId) {
      await removeImageIfUnused(user.id, current.imageId);
    }
  } else {
    const slugForNew =
      section.kind === "project"
        ? await freeSlug(portfolio.id, values.title)
        : null;
    const position =
      db.items
        .filter(
          (item) =>
            item.portfolioId === portfolio.id && item.kind === section.kind,
        )
        .reduce((highest, item) => Math.max(highest, item.position), -1) + 1;
    await mutate((draft) => {
      draft.items.push({
        id: newId(),
        portfolioId: portfolio.id,
        kind: section.kind,
        slug: slugForNew,
        ...values,
        position,
        createdAt: now(),
        updatedAt: now(),
      });
    });
    if (section.kind === "project") {
      await recordEvent("project_created", portfolio.id, `/${portfolio.handle}`);
    }
  }
  redirect(
    `/dashboard/${section.slug}?notice=${id ? "saved" : "added"}`,
    RedirectType.replace,
  );
}

async function ownItem(id: string) {
  const { user, portfolio } = await requireAccount();
  if (!isId(id)) return null;
  const item = await getItem(portfolio.id, "project", id);
  const db = await readDb();
  const found =
    item ??
    db.items.find(
      (row) => row.id === id && row.portfolioId === portfolio.id,
    ) ??
    null;
  return found ? { user, item: found } : null;
}

export async function deleteItem(id: string, { leave }: { leave: boolean }) {
  const own = await ownItem(id);
  if (own) {
    await mutate((db) => {
      db.items = db.items.filter((item) => item.id !== own.item.id);
    });
    await removeImageIfUnused(own.user.id, own.item.imageId);
    if (leave) {
      redirect(
        `/dashboard/${sectionByKind(own.item.kind).slug}?notice=deleted`,
        RedirectType.replace,
      );
    }
  }
  refresh();
}

export async function setItemPublished(id: string, published: boolean) {
  const own = await ownItem(id);
  if (own) {
    await mutate((db) => {
      const item = db.items.find((row) => row.id === own.item.id);
      if (item) Object.assign(item, { published: published === true, updatedAt: now() });
    });
  }
  refresh();
}

/** Swaps an item with its neighbour. */
export async function moveItem(id: string, direction: "up" | "down") {
  const own = await ownItem(id);
  if (!own) return;
  const { portfolioId, kind } = own.item;
  await mutate((db) => {
    const rows = db.items
      .filter((item) => item.portfolioId === portfolioId && item.kind === kind)
      .sort((a, b) => a.position - b.position || a.createdAt.localeCompare(b.createdAt));
    const from = rows.findIndex((row) => row.id === id);
    const to = direction === "up" ? from - 1 : from + 1;
    if (from < 0 || to < 0 || to >= rows.length) return;
    [rows[from], rows[to]] = [rows[to], rows[from]];
    rows.forEach((row, position) => {
      if (row.position !== position) row.position = position;
    });
  });
  refresh();
}
