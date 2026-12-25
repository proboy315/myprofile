import path from "node:path";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { sql } from "drizzle-orm";
import { connectionPool, pool } from "@/db";

/** Any fixed number works. It stops two servers migrating at once. */
const LOCK_ID = 72410331;

async function applyMigrations() {
  const direct = process.env.DATABASE_URL_UNPOOLED;
  const migrationPool = direct ? connectionPool(direct, 1) : pool;
  const client = await migrationPool.connect();
  const database = drizzle(client);
  try {
    await database.execute(sql`select pg_advisory_lock(${LOCK_ID})`);
    await migrate(database, {
      migrationsFolder: path.join(process.cwd(), "drizzle"),
    });
  } finally {
    await database.execute(sql`select pg_advisory_unlock(${LOCK_ID})`).catch(() => {});
    client.release();
    if (direct) await migrationPool.end();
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
