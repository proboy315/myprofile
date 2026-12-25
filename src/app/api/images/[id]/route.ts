import { readImage } from "@/lib/store";
import { isId } from "@/lib/validation";

/** Pictures never change once stored, so browsers can keep them for good. */
export async function GET(
  request: Request,
  { params }: RouteContext<"/api/images/[id]">,
) {
  const { id } = await params;
  if (!isId(id)) return new Response("Not found", { status: 404 });

  const headers = {
    "Cache-Control": "public, max-age=31536000, immutable",
    ETag: `"${id}"`,
  };
  if (request.headers.get("if-none-match") === headers.ETag) {
    return new Response(null, { status: 304, headers });
  }

  const image = await readImage(id).catch(() => null);
  if (!image) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(Buffer.from(image.data, "base64")), {
    headers: { ...headers, "Content-Type": image.mime },
  });
}
