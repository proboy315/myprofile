"use client";

import { useOptimistic, useTransition } from "react";
import { deleteMessage, markMessage } from "@/actions/messages";
import { DeleteDialog } from "@/components/dashboard/delete-dialog";
import { LocalTime } from "@/components/local-time";
import { toast } from "@/components/toaster";

export type MessageRow = {
  id: string;
  name: string;
  email: string;
  topic: string;
  body: string;
  sentAt: string;
  read: boolean;
};

type Change =
  | { type: "read"; id: string; read: boolean }
  | { type: "delete"; id: string };

const apply = (rows: MessageRow[], change: Change) =>
  change.type === "delete"
    ? rows.filter((row) => row.id !== change.id)
    : rows.map((row) =>
        row.id === change.id ? { ...row, read: change.read } : row,
      );

export function MessageList({ rows }: { rows: MessageRow[] }) {
  const [shown, change] = useOptimistic(rows, apply);
  const [, startTransition] = useTransition();

  const run = (next: Change, action: () => Promise<void>) =>
    startTransition(async () => {
      change(next);
      await action();
    });

  return (
    <ul className="mt-9 border-b border-line">
      {shown.map((message) => (
        <li
          key={message.id}
          className="border-t border-line py-7 [overflow-wrap:anywhere]"
        >
          <article>
            <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 className="heading text-xl">
                {message.name}
                {!message.read && (
                  <span className="ml-2.5 rounded-md bg-[#7c3aed] text-white px-2 py-0.5 align-middle text-sm font-semibold tracking-normal">
                    New
                  </span>
                )}
              </h2>
              <LocalTime
                iso={message.sentAt}
                className="text-[0.9375rem] text-muted"
              />
            </header>
            <p className="mt-0.5 break-words text-muted">
              {message.email}
              {message.topic && `, about ${message.topic}`}
            </p>
            <p
              className="mt-4 max-w-[62ch] text-lg leading-relaxed break-words whitespace-pre-line"
              dir="auto"
            >
              {message.body}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
              <a
                href={`mailto:${message.email}?subject=${encodeURIComponent(
                  `Re: ${message.topic || "your message"}`,
                )}`}
                className="btn btn-ink"
                onClick={() => {
                  if (!message.read) {
                    run({ type: "read", id: message.id, read: true }, () =>
                      markMessage(message.id, true),
                    );
                  }
                }}
              >
                Reply by email
              </a>
              <button
                type="button"
                className="link font-medium"
                onClick={() =>
                  run(
                    { type: "read", id: message.id, read: !message.read },
                    () => markMessage(message.id, !message.read),
                  )
                }
              >
                Mark as {message.read ? "new" : "read"}
              </button>
              <DeleteDialog
                what="message"
                title={`Delete the message from ${message.name}?`}
                detail="You can’t undo this. If you might reply later, copy their email first."
                className="link font-medium text-danger"
                onConfirm={() => {
                  run({ type: "delete", id: message.id }, () =>
                    deleteMessage(message.id),
                  );
                  toast("Message deleted");
                }}
              >
                Delete
              </DeleteDialog>
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
