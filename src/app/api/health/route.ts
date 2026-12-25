import { readDb, storageMode } from "@/lib/store";

export const dynamic = "force-dynamic";

/** Always answers, so a probe can tell "running" from "storage missing". */
export async function GET() {
  try {
    const db = await readDb();
    return Response.json({
      ok: true,
      storage: storageMode(),
      detail: `${db.portfolios.length} pages`,
    });
  } catch (error) {
    return Response.json(
      { ok: false, storage: storageMode(), error: (error as Error).message },
      { status: 500 },
    );
  }
}
