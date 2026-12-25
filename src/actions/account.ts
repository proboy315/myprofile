"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { uniqueViolation } from "@/db/errors";
import { portfolios, users } from "@/db/schema";
import { hashPassword, verifyPassword } from "@/lib/password";
import { requireAccount } from "@/lib/queries";
import { allow } from "@/lib/rate-limit";
import { endOtherSessions, endSession } from "@/lib/session";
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
  try {
    await db
      .update(portfolios)
      .set({ handle: parsed.data.handle })
      .where(eq(portfolios.id, portfolio.id));
  } catch (error) {
    if (uniqueViolation(error) === null) throw error;
    return failed("That address belongs to someone else.", {
      handle: "This address is taken.",
    });
  }
  refresh();
  return saved("Address saved");
}

/** Re-checks the password before anything that could lock the owner out. */
async function confirmPassword(userId: string, password: string) {
  if (!(await allow(`confirm:${userId}`, 10, 15 * 60))) {
    return "Too many tries. Wait 15 minutes, then try again.";
  }
  const [user] = await db
    .select({ passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return (await verifyPassword(password, user?.passwordHash))
    ? null
    : "That isn’t your current password.";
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
  if (problem) {
    return failed("Nothing was changed.", { currentPassword: problem });
  }

  try {
    await db
      .update(users)
      .set({
        email,
        ...(newPassword && { passwordHash: await hashPassword(newPassword) }),
      })
      .where(eq(users.id, user.id));
  } catch (error) {
    if (uniqueViolation(error) === null) throw error;
    return failed("Nothing was changed.", {
      email: "Another account uses this email.",
    });
  }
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
  if (problem) {
    return failed("Your account is still here.", { password: problem });
  }
  await endSession();
  // The page, items, messages, pictures and sessions go with it.
  await db.delete(users).where(eq(users.id, user.id));
  redirect("/");
}
