import { aiSummary } from "@/lib/site-index";
import { siteOrigin } from "@/lib/request";

export const dynamic = "force-dynamic";

/** A paragraph-long answer for crawlers that don't want the whole index. */
export async function GET() {
  return new Response(await aiSummary(await siteOrigin()), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      "X-Robots-Tag": "noindex",
    },
  });
}
