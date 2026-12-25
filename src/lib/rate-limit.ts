import "server-only";

/**
 * A small in-memory counter. It's per server instance, which is enough to slow
 * down a brute-force attempt, and it keeps the GitHub store free of a write per
 * request.
 */
type Hit = { count: number; resetAt: number };

const hits = new Map<string, Hit>();

export async function allow(key: string, max: number, windowSeconds: number) {
  const now = Date.now();
  const hit = hits.get(key);
  if (!hit || hit.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return true;
  }
  hit.count += 1;
  return hit.count <= max;
}

export async function clearLimit(key: string) {
  hits.delete(key);
}

/** Keeps the map from growing without bound. */
export function pruneLimits() {
  const now = Date.now();
  for (const [key, hit] of hits) {
    if (hit.resetAt <= now) hits.delete(key);
  }
}

if (typeof setInterval === "function") {
  const timer = setInterval(pruneLimits, 10 * 60 * 1000);
  timer.unref?.();
}
