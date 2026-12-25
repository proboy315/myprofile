import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { cache } from "react";
import { isSecureRequest } from "@/lib/request";
import { mutate, now, readDb } from "@/lib/store";

const COOKIE = "portfolio_session";
const LIFETIME_SECONDS = 60 * 60 * 24 * 30;

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

/**
 * Over HTTPS the cookie is partitioned. That keeps people signed in when the
 * app is shown inside another site, while the browser still refuses to send it
 * with requests other sites make.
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
  const expiresAt = new Date(Date.now() + LIFETIME_SECONDS * 1000).toISOString();
  await mutate((db) => {
    const cutoff = now();
    db.sessions = db.sessions.filter(
      (session) => session.userId !== userId || session.expiresAt > cutoff,
    );
    db.sessions.push({ tokenHash: hash(token), userId, expiresAt });
  });
  const jar = await cookies();
  jar.set(COOKIE, token, { ...(await cookieOptions()), maxAge: LIFETIME_SECONDS });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    await mutate((db) => {
      db.sessions = db.sessions.filter((row) => row.tokenHash !== hash(token));
    });
  }
  // Attributes have to match for the browser to drop a partitioned cookie.
  jar.set(COOKIE, "", { ...(await cookieOptions()), maxAge: 0 });
}

/** Signs out every other device, used after a password change. */
export async function endOtherSessions(userId: string) {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value ?? "";
  await mutate((db) => {
    db.sessions = db.sessions.filter(
      (row) => row.userId !== userId || row.tokenHash === hash(token),
    );
  });
}

export const getCurrentUser = cache(async () => {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const db = await readDb();
  const session = db.sessions.find(
    (row) => row.tokenHash === hash(token) && row.expiresAt > now(),
  );
  if (!session) return null;
  const user = db.users.find((row) => row.id === session.userId);
  return user ? { id: user.id, email: user.email } : null;
});

/** Housekeeping: drop expired sessions and analytics older than six months. */
export async function tidy() {
  await mutate((db) => {
    const cutoff = now();
    db.sessions = db.sessions.filter((row) => row.expiresAt > cutoff);
    const keep = new Set<string>();
    for (let i = 0; i < 180; i++) {
      const day = new Date();
      day.setUTCDate(day.getUTCDate() - i);
      keep.add(day.toISOString().slice(0, 10));
    }
    for (const key of Object.keys(db.analytics.daily)) {
      if (!keep.has(key)) delete db.analytics.daily[key];
    }
    for (const bucket of Object.values(db.analytics.byPortfolio)) {
      for (const key of Object.keys(bucket.daily)) {
        if (!keep.has(key)) delete bucket.daily[key];
      }
    }
  });
}
