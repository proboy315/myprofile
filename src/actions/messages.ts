"use server";

import { refresh } from "next/cache";
import { recordEvent } from "@/lib/analytics";
import { allow } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { requireAccount } from "@/lib/queries";
import { mutate, newId, now, readDb } from "@/lib/store";
import {
  contactSchema,
  failed,
  invalid,
  isId,
  readFields,
  saved,
  type FormState,
} from "@/lib/validation";

/** Called from a public page, so the sender isn't signed in. */
export async function sendMessage(
  handle: string,
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  // Hidden from people. Only bots fill it in, so pretend it worked.
  if (form.get("leave_this_empty")) return saved();

  const parsed = contactSchema.safeParse(
    readFields(form, ["name", "email", "topic", "body"]),
  );
  if (!parsed.success) return invalid(parsed.error);

  const db = await readDb();
  const portfolio = db.portfolios.find(
    (row) => row.handle === String(handle).toLowerCase(),
  );
  if (!portfolio?.contactForm) {
    return failed("This form isn't taking messages right now.");
  }
  if (!portfolio.published) {
    return failed("This page is a draft. The form works once it's published.");
  }
  if (!(await allow(`contact:${await clientIp()}:${portfolio.id}`, 5, 3600))) {
    return failed("You've sent a few messages already. Try again in an hour.");
  }

  await mutate((draft) => {
    draft.messages.push({
      id: newId(),
      portfolioId: portfolio.id,
      ...parsed.data,
      readAt: null,
      createdAt: now(),
    });
  });
  await recordEvent("message_received", portfolio.id, `/${handle}`);
  return saved();
}

export async function markMessage(id: string, read: boolean) {
  const { portfolio } = await requireAccount();
  if (!isId(id)) return;
  await mutate((db) => {
    const message = db.messages.find(
      (row) => row.id === id && row.portfolioId === portfolio.id,
    );
    if (message) message.readAt = read ? now() : null;
  });
  refresh();
}

export async function deleteMessage(id: string) {
  const { portfolio } = await requireAccount();
  if (!isId(id)) return;
  await mutate((db) => {
    db.messages = db.messages.filter(
      (row) => !(row.id === id && row.portfolioId === portfolio.id),
    );
  });
  refresh();
}
