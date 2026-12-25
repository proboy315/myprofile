"use client";

import { useTransition } from "react";
import { deleteItem } from "@/actions/items";
import { DeleteDialog } from "@/components/dashboard/delete-dialog";
import { Trash } from "@/components/icons";

/** Deletes the item being edited, then goes back to its list. */
export function DeleteItem({
  id,
  title,
  singular,
}: {
  id: string;
  title: string;
  singular: string;
}) {
  const [, startTransition] = useTransition();
  return (
    <DeleteDialog
      what={singular}
      title={`Delete “${title}”?`}
      detail="It comes off your page right away, and you can’t undo it."
      className="btn text-danger hover:bg-danger/8"
      onConfirm={() =>
        new Promise<void>((resolve) => {
          startTransition(async () => {
            await deleteItem(id, { leave: true });
            resolve();
          });
        })
      }
    >
      <Trash aria-hidden />
      Delete
    </DeleteDialog>
  );
}
