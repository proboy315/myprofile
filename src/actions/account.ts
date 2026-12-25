"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { recordEvent } from "@/lib/analytics";
import { hashPassword, verifyPassword } from "@/lib/password";
import { requireAccount } from "@/lib/queries";
import { allow } from "@/lib/rate-limit";
import { endOtherSessions, endSession } from "@/lib/session";
import { mutate, now, readDb } from "@/lib/store";
import {
  credentialsSchema,
  failed,
  handleSchema,
  invalid,
  readFields,
  saved,
  type FormState,
} from "@/lib/validation";

export async function saveHandle(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const { portfolio } = await requireAccount();
  const parsed = handleSchema.safeParse(readFields(form, ["handle"]));
  if (!parsed.success) return invalid(parsed.error);
  const db = await readDb();
  if (
    db.portfolios.some(
      (row) => row.handle === parsed.data.handle && row.id !== portfolio.id,
    )
  ) {
    return failed("That address belongs to someone else.", {
      handle: "This address is taken.",
    });
  }
  await mutate((draft) => {
    const page = draft.portfolios.find((row) => row.id === portfolio.id);
    if (page) Object.assign(page, { handle: parsed.data.handle, updatedAt: now() });
  });
  refresh();
  return saved("Address saved");
}

/** Re-checks the password before anything that could lock the owner out. */
async function confirmPassword(userId: string, password: string) {
  if (!(await allow(`confirm:${userId}`, 10, 15 * 60))) {
    return "Too many tries. Wait 15 minutes, then try again.";
  }
  const db = await readDb();
  const user = db.users.find((row) => row.id === userId);
  return (await verifyPassword(password, user?.passwordHash))
    ? null
    : "That isn't your current password.";
}

export async function saveCredentials(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const { user } = await requireAccount();
  const parsed = credentialsSchema.safeParse(
    readFields(form, ["email", "newPassword", "currentPassword"]),
  );
  if (!parsed.success) return invalid(parsed.error);
  const { email, newPassword, currentPassword } = parsed.data;

  const problem = await confirmPassword(user.id, currentPassword);
  if (problem) return failed("Nothing was changed.", { currentPassword: problem });

  const db = await readDb();
  if (db.users.some((row) => row.email === email && row.id !== user.id)) {
    return failed("Nothing was changed.", {
      email: "Another account uses this email.",
    });
  }

  await mutate((draft) => {
    const row = draft.users.find((entry) => entry.id === user.id);
    if (!row) return;
    row.email = email;
    if (newPassword) row.passwordHash = newPassword;
  });
  if (newPassword) await endOtherSessions(user.id);
  refresh();
  return saved(
    newPassword
      ? "Saved. Other devices have been signed out."
      : "Sign-in details saved",
  );
}

export async function deleteAccount(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const { user } = await requireAccount();
  const { password } = readFields(form, ["password"]);
  const problem = await confirmPassword(user.id, password);
  if (problem) return failed("Your account is still here.", { password: problem });

  await endSession();
  // The page, its items, messages, pictures, sessions and analytics go with it.
  await mutate((db) => {
    const page = db.portfolios.find((row) => row.userId === user.id);
    db.users = db.users.filter((row) => row.id !== user.id);
    db.portfolios = db.portfolios.filter((row) => row.userId !== user.id);
    db.items = db.items.filter((item) => item.portfolioId !== page?.id);
    db.messages = db.messages.filter((row) => row.portfolioId !== page?.id);
    db.sessions = db.sessions.filter((row) => row.userId !== user.id);
    if (page) delete db.analytics.byPortfolio[page.id];
    for (const [id, meta] of Object.entries(db.images)) {
      if (meta.userId === user.id) delete db.images[id];
    }
  });
  redirect("/");
}
