import "server-only";
import { bundledMedia } from "@/lib/bundled-media";

/** Public example artwork only. User uploads continue to use the GitHub store. */
export function getBundledMedia(key: string) {
  return Object.hasOwn(bundledMedia, key) ? bundledMedia[key] : null;
}

/** Reads bundled bytes without making an HTTP request (used by static exports). */
export function readBundledImage(src: string) {
  const pathname = src.split("?")[0];
  const match = pathname.match(/^\/api\/media\/([a-z0-9-]+)$/);
  if (!match) return null;
  const media = getBundledMedia(match[1]);
  if (!media) return null;
  return { ...media, name: `${match[1]}.${media.mime === "image/jpeg" ? "jpg" : "webp"}` };
}
