import { getBundledMedia } from "@/lib/media.server";

/** Source-bundled media survives Git exports that omit binary public files. */
export async function GET(request: Request, { params }: RouteContext<"/api/media/[asset]">) {
  const media = getBundledMedia((await params).asset);
  if (!media) return new Response("Not found", { status: 404 });
  const etag = `"${media.etag}"`;
  const versioned = new URL(request.url).searchParams.get("v") === media.etag;
  const headers = {
    "Content-Type": media.mime,
    "Cache-Control": versioned ? "public, max-age=31536000, immutable" : "public, max-age=3600",
    ETag: etag,
    "X-Content-Type-Options": "nosniff",
  };
  if (request.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });
  return new Response(new Uint8Array(Buffer.from(media.base64, "base64")), { headers });
}
