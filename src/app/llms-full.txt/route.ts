import { llmsIndex } from "@/lib/site-index";
import { siteOrigin } from "@/lib/request";

export const dynamic = "force-dynamic";

/** The same index with every project and every answered question spelled out. */
export async function GET() {
  const body = await llmsIndex(await siteOrigin(), true);
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      "X-Robots-Tag": "noindex",
    },
  });
}
