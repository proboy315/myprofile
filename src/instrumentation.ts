/** Runs once when the server starts, so a fresh database gets its tables. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;

  const { prepareDatabase } = await import("@/db/migrate");
  try {
    await prepareDatabase();
  } catch (error) {
    // Keep serving so /api/health can report the problem.
    console.error("Could not apply database migrations.", error);
  }
}
