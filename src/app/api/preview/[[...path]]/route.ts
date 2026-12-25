import { eq } from "drizzle-orm";
import { db } from "@/db";
import { portfolios } from "@/db/schema";
import { exportSite } from "@/lib/export";
import { getPage } from "@/lib/queries";
import { siteOrigin } from "@/lib/request";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = {
  html: "text/html; charset=utf-8",
  css: "text/css; charset=utf-8",
  txt: "text/plain; charset=utf-8",
  svg: "image/svg+xml",
  webp: "image/webp",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  woff2: "font/woff2",
  woff: "font/woff",
};

/**
 * Serves the static copy of the signed-in person's page, exactly as it would be
 * pushed to GitHub, so they can read it before sending it anywhere. Nothing is
 * written; the files are built from the database on each request.
 */
export async function GET(
  request: Request,
  { params }: RouteContext<"/api/preview/[[...path]]">,
) {
  const user = await getCurrentUser();
  if (!user) {
    return new Response("Sign in to preview your page.", { status: 401 });
  }
  const { path } = await params;
  const url = new URL(request.url);

  // Which page is theirs comes from their account, never from the request.
  const [portfolio] = await db
    .select({ handle: portfolios.handle })
    .from(portfolios)
    .where(eq(portfolios.userId, user.id))
    .limit(1);
  const page = portfolio ? await getPage(portfolio.handle) : null;
  if (!page) return new Response("No page to preview yet.", { status: 404 });

  const files = await exportSite(page.data, {
    origin: await siteOrigin(),
    dir: "",
    flatten: true,
  });

  if (url.searchParams.has("manifest")) {
    return Response.json({
      handle: page.data.basePath.slice(1),
      files: files.map((file) => ({
        path: file.path,
        // Bytes of the real file, not of the base64 text it travels as.
        bytes: file.binary
          ? Math.round((file.content.length * 3) / 4)
          : new TextEncoder().encode(file.content).length,
      })),
    });
  }

  const wanted = (path ?? []).join("/") || "index.html";
  const file =
    files.find((candidate) => candidate.path === wanted) ??
    files.find((candidate) => candidate.path === `${wanted}/index.html`);
  if (!file) return new Response("Not found", { status: 404 });

  const extension = file.path.split(".").pop() ?? "";
  return new Response(
    file.binary
      ? new Uint8Array(Buffer.from(file.content, "base64"))
      : file.content,
    {
      headers: {
        "Content-Type": TYPES[extension] ?? "application/octet-stream",
        "Cache-Control": "no-store",
        // It's a copy for its owner to check, not a page to index.
        "X-Robots-Tag": "noindex, nofollow",
      },
    },
  );
}
