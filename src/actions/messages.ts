"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/db";
import { messages, portfolios } from "@/db/schema";
import { requireAccount } from "@/lib/queries";
import { allow } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { recordEvent } from "@/lib/analytics";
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

  const [portfolio] = await db
    .select({
      id: portfolios.id,
      published: portfolios.published,
      contactForm: portfolios.contactForm,
    })
    .from(portfolios)
    .where(eq(portfolios.handle, String(handle)))
    .limit(1);
  if (!portfolio?.contactForm) {
    return failed("This form isn’t taking messages right now.");
  }
  if (!portfolio.published) {
    return failed("This page is a draft. The form works once it’s published.");
  }
  if (!(await allow(`contact:${await clientIp()}:${portfolio.id}`, 5, 3600))) {
    return failed("You’ve sent a few messages already. Try again in an hour.");
  }

  await db
    .insert(messages)
    .values({ ...parsed.data, portfolioId: portfolio.id });
  await recordEvent("message_received", portfolio.id, `/${handle}`);
  return saved();
}

export async function markMessage(id: string, read: boolean) {
  const { portfolio } = await requireAccount();
  if (isId(id)) {
    await db
      .update(messages)
      .set({ readAt: read ? new Date() : null })
      .where(and(eq(messages.id, id), eq(messages.portfolioId, portfolio.id)));
  }
  refresh();
}

export async function deleteMessage(id: string) {
  const { portfolio } = await requireAccount();
  if (isId(id)) {
    await db
      .delete(messages)
      .where(and(eq(messages.id, id), eq(messages.portfolioId, portfolio.id)));
  }
  refresh();
}
