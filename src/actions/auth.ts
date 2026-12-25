"use server";

import { redirect } from "next/navigation";
import { recordEvent } from "@/lib/analytics";
import { hashPassword, verifyPassword } from "@/lib/password";
import { allow, clearLimit } from "@/lib/rate-limit";
import { clientIp } from "@/lib/request";
import { createSession, endSession } from "@/lib/session";
import { mutate, newId, now, readDb } from "@/lib/store";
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

  const db = await readDb();
  if (db.users.some((user) => user.email === email)) {
    return failed("That email already has an account. Sign in instead.", {
      email: "This email is already registered.",
    });
  }
  if (db.portfolios.some((page) => page.handle === handle)) {
    return failed("Someone just took that address. Pick another one.", {
      handle: "This address is taken.",
    });
  }

  const passwordHash = await hashPassword(password);
  const userId = newId();
  const portfolioId = newId();
  const createdAt = now();
  try {
    await mutate((draft) => {
      draft.users.push({ id: userId, email, passwordHash, createdAt });
      draft.portfolios.push({
        id: portfolioId,
        userId,
        handle,
        name,
        ...profile,
        contactEmail: "",
        accent: null,
        intro: "",
        statement: "",
        about: "",
        location: "",
        photoId: null,
        links: [],
        stats: [],
        headings: {},
        githubRepo: null,
        published: false,
        createdAt,
        updatedAt: createdAt,
      });
    });
  } catch (error) {
    console.error("Sign-up failed", error);
    return failed("We couldn't create the page just now. Try again in a moment.");
  }
  await createSession(userId);
  await recordEvent("portfolio_created", portfolioId, `/${handle}`);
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

  const db = await readDb();
  const user = db.users.find((row) => row.email === email);
  const matches = await verifyPassword(password, user?.passwordHash);
  if (!user || !matches) {
    return failed(
      "That email and password don't match. Check both and try again.",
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
