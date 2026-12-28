import "server-only";

/**
 * IndexNow ping: tell Bing (and other IndexNow members) a URL changed, so
 * it is re-crawled in minutes instead of weeks. Fire-and-forget and fully
 * optional — without INDEXNOW_KEY nothing is sent and nothing breaks.
 *
 * Setup: put a random key in INDEXNOW_KEY, publish `<key>.txt` at the site
 * root containing only the key (create src/app/<key>.txt/route.ts — see
 * docs/AI_NOTES.md), and IndexNow verifies ownership from that file.
 * Google does NOT use IndexNow; keep submitting sitemap.xml in Search
 * Console for Google.
 */
export async function pingIndexNow(urls: string[], origin: string) {
  const key = process.env.INDEXNOW_KEY?.trim();
  if (!key || !urls.length) return;
  try {
    await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(origin).host,
        key,
        urlList: [...new Set(urls)].slice(0, 500),
      }),
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // Best-effort only: a failed ping must never block publishing.
  }
}
