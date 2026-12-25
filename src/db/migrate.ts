import path from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { pool } from "@/db";

/** Any fixed number works. It stops two servers migrating at once. */
const LOCK_ID = 72410331;

async function applyMigrations() {
  const client = await pool.connect();
  try {
    await client.query("select pg_advisory_lock($1)", [LOCK_ID]);
    await migrate(drizzle(client), {
      migrationsFolder: path.join(process.cwd(), "drizzle"),
    });
  } finally {
    await client
      .query("select pg_advisory_unlock($1)", [LOCK_ID])
      .catch(() => {});
    client.release();
  }
}

/** Brings the database up to date, waiting briefly for it to accept connections. */
export async function prepareDatabase(attempts = 5) {
  for (let attempt = 1; ; attempt++) {
    try {
      await applyMigrations();
      return;
    } catch (error) {
      if (attempt >= attempts) throw error;
      console.warn(`Database not ready (try ${attempt} of ${attempts}).`);
      await new Promise((resolve) => setTimeout(resolve, attempt * 1000));
    }
  }
}
