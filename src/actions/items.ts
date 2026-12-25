"use server";

import { and, asc, eq, max } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect, RedirectType } from "next/navigation";
import { db } from "@/db";
import { items } from "@/db/schema";
import { ownsImage, removeImageIfUnused } from "@/lib/images";
import { recordEvent } from "@/lib/analytics";
import { freeSlug, getItem, requireAccount } from "@/lib/queries";
import { sectionBySlug, sectionByKind } from "@/lib/sections";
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
    return failed("That entry doesn’t exist.");
  }

  const parsed = itemSchema(section).safeParse(readFields(form, ITEM_FIELDS));
  if (!parsed.success) return invalid(parsed.error);
  const values = parsed.data;
  if (values.imageId && !(await ownsImage(user.id, values.imageId))) {
    return failed("Upload the picture again, then save.", {
      imageId: "This picture is no longer available.",
    });
  }

  if (id) {
    const current = await getItem(portfolio.id, section.kind, id);
    if (!current) {
      return failed(`This ${section.singular} was deleted in another tab.`);
    }
    await db.update(items).set(values).where(eq(items.id, current.id));
    if (current.imageId !== values.imageId) {
      await removeImageIfUnused(user.id, current.imageId);
    }
  } else {
    const [{ last }] = await db
      .select({ last: max(items.position) })
      .from(items)
      .where(
        and(
          eq(items.portfolioId, portfolio.id),
          eq(items.kind, section.kind),
        ),
      );
    await db.insert(items).values({
      ...values,
      portfolioId: portfolio.id,
      kind: section.kind,
      // Project addresses stay put when the title changes, so shared links keep working.
      slug:
        section.kind === "project"
          ? await freeSlug(portfolio.id, values.title)
          : null,
      position: last === null ? 0 : last + 1,
    });
    if (section.kind === "project") await recordEvent("project_created", portfolio.id, `/${portfolio.handle}`);
  }
  redirect(
    `/dashboard/${section.slug}?notice=${id ? "saved" : "added"}`,
    RedirectType.replace,
  );
}

async function ownItem(id: string) {
  const { user, portfolio } = await requireAccount();
  if (!isId(id)) return null;
  const [item] = await db
    .select()
    .from(items)
    .where(and(eq(items.id, id), eq(items.portfolioId, portfolio.id)))
    .limit(1);
  return item ? { user, item } : null;
}

export async function deleteItem(id: string, { leave }: { leave: boolean }) {
  const own = await ownItem(id);
  if (own) {
    await db.delete(items).where(eq(items.id, own.item.id));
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
    await db
      .update(items)
      .set({ published: published === true })
      .where(eq(items.id, own.item.id));
  }
  refresh();
}

/** Swaps an item with its neighbour. */
export async function moveItem(id: string, direction: "up" | "down") {
  const own = await ownItem(id);
  if (own) {
    const { portfolioId, kind } = own.item;
    await db.transaction(async (tx) => {
      const rows = await tx
        .select({ id: items.id, position: items.position })
        .from(items)
        .where(and(eq(items.portfolioId, portfolioId), eq(items.kind, kind)))
        .orderBy(asc(items.position), asc(items.createdAt))
        .for("update");
      const from = rows.findIndex((row) => row.id === id);
      const to = direction === "up" ? from - 1 : from + 1;
      if (from < 0 || to < 0 || to >= rows.length) return;
      [rows[from], rows[to]] = [rows[to], rows[from]];
      for (const [position, row] of rows.entries()) {
        if (row.position !== position) {
          await tx.update(items).set({ position }).where(eq(items.id, row.id));
        }
      }
    });
  }
  refresh();
}
