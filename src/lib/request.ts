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

/** Origin for absolute links in metadata, sitemaps and share images. */
export async function siteOrigin() {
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
