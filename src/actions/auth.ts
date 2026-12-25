"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { uniqueViolation } from "@/db/errors";
import { portfolios, users } from "@/db/schema";
import { hashPassword, verifyPassword } from "@/lib/password";
import { recordEvent } from "@/lib/analytics";
import { allow, clearLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { createSession, endSession } from "@/lib/session";
import {
  failed,
  invalid,
  readFields,
  signInSchema,
  signUpSchema,
  type FormState,
} from "@/lib/validation";

export async function signUp(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const parsed = signUpSchema.safeParse({
    ...readFields(form, [
      "name",
      "handle",
      "email",
      "password",
      "role",
      "look",
      "typeface",
      "available",
      "availabilityNote",
      "contactForm",
    ]),
    // Unchecked boxes send nothing, so the list is read straight from the form.
    sections: form.getAll("sections"),
  });
  if (!parsed.success) return invalid(parsed.error);
  const { name, handle, email, password, ...profile } = parsed.data;

  if (!(await allow(`signup:${await clientIp()}`, 20, 60 * 60))) {
    return failed(
      "Too many new accounts from this connection. Try again in an hour.",
    );
  }

  const passwordHash = await hashPassword(password);
  try {
    const account = await db.transaction(async (tx) => {
      const [user] = await tx
        .insert(users)
        .values({ email, passwordHash })
        .returning({ id: users.id });
      const [page] = await tx
        .insert(portfolios)
        .values({ userId: user.id, handle, name, ...profile })
        .returning({ id: portfolios.id });
      return { userId: user.id, portfolioId: page.id };
    });
    await createSession(account.userId);
    await recordEvent("portfolio_created", account.portfolioId, `/${handle}`);
  } catch (error) {
    const constraint = uniqueViolation(error);
    if (constraint?.includes("email")) {
      return failed("That email already has an account. Sign in instead.", {
        email: "This email is already registered.",
      });
    }
    if (constraint?.includes("handle")) {
      return failed("Someone just took that address. Pick another one.", {
        handle: "This address is taken.",
      });
    }
    throw error;
  }
  redirect("/dashboard");
}

export async function signIn(
  _state: FormState,
  form: FormData,
): Promise<FormState> {
  const parsed = signInSchema.safeParse(
    readFields(form, ["email", "password"]),
  );
  if (!parsed.success) return invalid(parsed.error);
  const { email, password } = parsed.data;

  const limit = `signin:${await clientIp()}:${email}`;
  if (!(await allow(limit, 10, 15 * 60))) {
    return failed("Too many tries. Wait 15 minutes, then try again.");
  }

  const [user] = await db
    .select({ id: users.id, passwordHash: users.passwordHash })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  const matches = await verifyPassword(password, user?.passwordHash);
  if (!user || !matches) {
    return failed(
      "That email and password don’t match. Check both and try again.",
    );
  }

  await clearLimit(limit);
  await createSession(user.id);
  redirect("/dashboard");
}

export async function signOut() {
  await endSession();
  redirect("/");
}
