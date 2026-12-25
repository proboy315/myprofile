import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

/** Vercel integrations call this DATABASE_URL or POSTGRES_URL. */
const databaseUrl = process.env.DATABASE_URL || process.env.POSTGRES_URL;

if (!databaseUrl) {
  throw new Error("Set DATABASE_URL (or POSTGRES_URL) to a PostgreSQL connection string.");
}

export function connectionPool(url: string, max: number) {
  const local = /(?:localhost|127\.0\.0\.1|0\.0\.0\.0)/.test(url);
  const ssl = !local && !/sslmode=/i.test(url) && process.env.DATABASE_SSL !== "false"
    ? { rejectUnauthorized: process.env.DATABASE_SSL_NO_VERIFY !== "true" }
    : undefined;
  return new Pool({ connectionString: url, max, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 10_000, ssl });
}

const globalForDb = globalThis as typeof globalThis & {
  __portfolioPool?: Pool;
};

/** Small pools matter on Vercel: many functions share one database. */
export const pool = globalForDb.__portfolioPool ?? connectionPool(databaseUrl, Number(process.env.DATABASE_POOL_MAX || (process.env.VERCEL ? 2 : 10)));

// Reuse across hot reloads and warm serverless invocations.
globalForDb.__portfolioPool = pool;

export const db = drizzle(pool);
