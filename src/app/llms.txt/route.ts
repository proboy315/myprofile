import { llmsIndex } from "@/lib/site-index";
import { siteOrigin } from "@/lib/request";

export const dynamic = "force-dynamic";

/**
 * The index AI crawlers ask for. It is built from the database on every
 * request, so a page published a minute ago is already listed, with its
 * projects, services and contact details.
 */
export async function GET() {
  const body = await llmsIndex(await siteOrigin(), false);
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      "X-Robots-Tag": "noindex",
    },
  });
}
