"use client";

import Link from "next/link";
import { useEffect, useOptimistic, useRef, useTransition } from "react";
import { deleteItem, moveItem, setItemPublished } from "@/actions/items";
import { DeleteDialog } from "@/components/dashboard/delete-dialog";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeSlash,
  PencilSimple,
  Star,
  Trash,
} from "@/components/icons";
import { Picture } from "@/components/page/picture";
import { toast } from "@/components/toaster";
import { cx } from "@/lib/cx";

export type ItemRow = {
  id: string;
  title: string;
  detail: string;
  image: string | null;
  published: boolean;
  featured: boolean;
};

type Direction = "up" | "down";
type Change =
  | { type: "move"; id: string; direction: Direction }
  | { type: "publish"; id: string; published: boolean }
  | { type: "delete"; id: string };

function apply(rows: ItemRow[], change: Change) {
  if (change.type === "delete") {
    return rows.filter((row) => row.id !== change.id);
  }
  if (change.type === "publish") {
    return rows.map((row) =>
      row.id === change.id ? { ...row, published: change.published } : row,
    );
  }
  const from = rows.findIndex((row) => row.id === change.id);
  const to = change.direction === "up" ? from - 1 : from + 1;
  if (from < 0 || to < 0 || to >= rows.length) return rows;
  const next = [...rows];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

const iconButton =
  "grid size-11 place-items-center rounded-lg transition-colors hover:bg-ink/7 disabled:opacity-25 [&_svg]:size-5";

export function ItemList({
  rows,
  slug,
  singular,
  showThumbs,
}: {
  rows: ItemRow[];
  slug: string;
  singular: string;
  showThumbs: boolean;
}) {
  const [shown, change] = useOptimistic(rows, apply);
  const [, startTransition] = useTransition();
  const list = useRef<HTMLUListElement>(null);
  const moved = useRef<{ id: string; direction: Direction } | null>(null);

  // Moving a row in the DOM drops keyboard focus, so put it back.
  useEffect(() => {
    if (!moved.current) return;
    const { id, direction } = moved.current;
    moved.current = null;
    const other = direction === "up" ? "down" : "up";
    const find = (way: Direction) =>
      list.current?.querySelector<HTMLButtonElement>(
        `[data-move="${id} ${way}"]:not(:disabled)`,
      );
    (find(direction) ?? find(other))?.focus();
  }, [shown]);

  const run = (next: Change, action: () => Promise<void>) =>
    startTransition(async () => {
      change(next);
      await action();
    });

  return (
    <ul ref={list} className="mt-9 border-b border-line">
      {shown.map((row, index) => (
        <li
          key={row.id}
          className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line py-3"
        >
          <div className="flex max-sm:order-last">
            {(["up", "down"] as const).map((direction) => (
              <button
                key={direction}
                type="button"
                data-move={`${row.id} ${direction}`}
                disabled={
                  direction === "up" ? index === 0 : index === shown.length - 1
                }
                aria-label={`Move ${row.title} ${direction}`}
                className={iconButton}
                onClick={() => {
                  moved.current = { id: row.id, direction };
                  run({ type: "move", id: row.id, direction }, () =>
                    moveItem(row.id, direction),
                  );
                }}
              >
                {direction === "up" ? (
                  <ArrowUp aria-hidden />
                ) : (
                  <ArrowDown aria-hidden />
                )}
              </button>
            ))}
          </div>

          {showThumbs && (
            <div
              aria-hidden
              className="grid h-14 w-[5.5rem] shrink-0 place-items-center overflow-hidden rounded-md bg-wash text-xl font-extrabold text-muted"
            >
              {row.image ? (
                <Picture
                  src={row.image}
                  alt=""
                  className="size-full object-cover"
                />
              ) : (
                [...row.title][0]?.toUpperCase()
              )}
            </div>
          )}

          <div
            className={cx(
              "min-w-0 flex-1 max-sm:basis-[calc(100%-7rem)]",
              !row.published && "opacity-65",
            )}
          >
            <Link
              href={`/dashboard/${slug}/${row.id}`}
              className="block truncate text-lg font-semibold underline-offset-4 hover:underline"
            >
              {row.title}
            </Link>
            <p className="flex items-center gap-2 text-[0.9375rem] text-muted">
              {row.featured && (
                <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-ink">
                  <Star aria-hidden weight="fill" className="text-[#a37b12]" />
                  Featured
                </span>
              )}
              {!row.published && (
                <span className="shrink-0 font-semibold text-ink">Hidden</span>
              )}
              <span className="truncate">{row.detail}</span>
            </p>
          </div>

          <div className="ml-auto flex">
            <button
              type="button"
              aria-label={`${row.published ? "Hide" : "Show"} ${row.title}`}
              title={row.published ? "Hide from my page" : "Show on my page"}
              className={iconButton}
              onClick={() => {
                const published = !row.published;
                run({ type: "publish", id: row.id, published }, () =>
                  setItemPublished(row.id, published),
                );
                toast(published ? "Showing on your page" : "Hidden from your page");
              }}
            >
              {row.published ? <Eye aria-hidden /> : <EyeSlash aria-hidden />}
            </button>
            <Link
              href={`/dashboard/${slug}/${row.id}`}
              aria-label={`Edit ${row.title}`}
              title="Edit"
              className={iconButton}
            >
              <PencilSimple aria-hidden />
            </Link>
            <DeleteDialog
              what={singular}
              title={`Delete “${row.title}”?`}
              detail="It comes off your page right away, and you can’t undo it. To take it down for a while, hide it instead."
              className={cx(iconButton, "text-danger")}
              onConfirm={() => {
                run({ type: "delete", id: row.id }, () =>
                  deleteItem(row.id, { leave: false }),
                );
                toast(`Deleted “${row.title}”`);
              }}
            >
              <Trash aria-hidden />
              <span className="sr-only">Delete {row.title}</span>
            </DeleteDialog>
          </div>
        </li>
      ))}
    </ul>
  );
}
