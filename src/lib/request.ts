import "server-only";
import { headers } from "next/headers";

const first = (value: string | null) => value?.split(",")[0]?.trim() || null;

export async function clientIp() {
  const list = await headers();
  return (
    first(list.get("x-forwarded-for")) ?? list.get("x-real-ip") ?? "unknown"
  );
}

/** Whether the visitor's browser is on HTTPS, even if a proxy ended it early. */
export async function isSecureRequest() {
  const list = await headers();
  return (
    list.get("origin")?.startsWith("https://") ||
    first(list.get("x-forwarded-proto")) === "https"
  );
}

/**
 * The address this app is served from. `SITE_URL` wins when it holds a real
 * address, so canonical links and the sitemap say the public name rather than
 * whatever a proxy passed through. It is often set to an empty string, so an
 * unusable value falls back to the request's own host.
 */
function configured() {
  const raw = process.env.SITE_URL?.trim();
  if (!raw) return null;
  try {
    return new URL(raw);
  } catch {
    return null;
  }
}

/** For `metadataBase`, which has to be a URL and is read while building. */
export function siteBase() {
  return configured() ?? new URL("http://localhost:3000");
}

/** Origin for absolute links in metadata, sitemaps and the AI indexes. */
export async function siteOrigin() {
  const own = configured();
  if (own) return own.origin;
  const list = await headers();
  const host =
    first(list.get("x-forwarded-host")) ?? list.get("host") ?? "localhost:3000";
  const protocol = first(list.get("x-forwarded-proto")) ?? "http";
  return `${protocol}://${host}`;
}

const UPLOAD_HEADER = "x-portfolio-upload";

/**
 * Cross-site request check for uploads, following the same rules as proxy.ts:
 * trust the browser's own label when there is one, and otherwise require a
 * custom header, which other sites can't send without permission.
 */
export function isOwnRequest(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  return site ? site === "same-origin" : request.headers.has(UPLOAD_HEADER);
}
