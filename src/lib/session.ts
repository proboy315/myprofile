import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, lte, ne } from "drizzle-orm";
import { cookies } from "next/headers";
import { cache } from "react";
import { db } from "@/db";
import { sessions, users } from "@/db/schema";
import { isSecureRequest } from "@/lib/request";

const COOKIE = "portfolio_session";
const LIFETIME_SECONDS = 60 * 60 * 24 * 30;

const hash = (token: string) =>
  createHash("sha256").update(token).digest("hex");

/**
 * Over HTTPS the cookie is partitioned. That keeps people signed in when the
 * app is shown inside another site (a preview pane, say), while the browser
 * still refuses to send it with requests other sites make.
 */
async function cookieOptions() {
  const secure = Boolean(await isSecureRequest());
  return {
    httpOnly: true,
    path: "/",
    secure,
    partitioned: secure,
    sameSite: secure ? ("none" as const) : ("lax" as const),
  };
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const now = Date.now();
  await db
    .delete(sessions)
    .where(
      and(eq(sessions.userId, userId), lte(sessions.expiresAt, new Date(now))),
    );
  await db.insert(sessions).values({
    tokenHash: hash(token),
    userId,
    expiresAt: new Date(now + LIFETIME_SECONDS * 1000),
  });
  const jar = await cookies();
  jar.set(COOKIE, token, {
    ...(await cookieOptions()),
    maxAge: LIFETIME_SECONDS,
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    await db.delete(sessions).where(eq(sessions.tokenHash, hash(token)));
  }
  // Attributes have to match for the browser to drop a partitioned cookie.
  jar.set(COOKIE, "", { ...(await cookieOptions()), maxAge: 0 });
}

/** Signs out every other device, used after a password change. */
export async function endOtherSessions(userId: string) {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value ?? "";
  await db
    .delete(sessions)
    .where(
      and(eq(sessions.userId, userId), ne(sessions.tokenHash, hash(token))),
    );
}

export const getCurrentUser = cache(async () => {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const [user] = await db
    .select({ id: users.id, email: users.email })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(
      and(
        eq(sessions.tokenHash, hash(token)),
        gt(sessions.expiresAt, new Date()),
      ),
    )
    .limit(1);
  return user ?? null;
});
