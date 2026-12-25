import { ImageError, MAX_UPLOAD_BYTES, storeImage } from "@/lib/images";
import { allow } from "@/lib/rate-limit";
import { isOwnRequest } from "@/lib/request";
import { getCurrentUser } from "@/lib/session";

const problem = (status: number, message: string) =>
  Response.json({ message }, { status });

const TOO_BIG = "That picture is over 10 MB. Export a smaller copy and try again.";

export async function POST(request: Request) {
  if (!isOwnRequest(request)) return problem(403, "Upload from the dashboard.");
  const user = await getCurrentUser();
  if (!user) {
    return problem(401, "You’ve been signed out. Sign in, then try again.");
  }
  if (Number(request.headers.get("content-length")) > MAX_UPLOAD_BYTES * 1.1) {
    return problem(413, TOO_BIG);
  }
  if (!(await allow(`upload:${user.id}`, 100, 60 * 60))) {
    return problem(429, "That’s a lot of uploads. Try again in an hour.");
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return problem(400, "Choose a picture to upload.");
  }
  if (file.size > MAX_UPLOAD_BYTES) return problem(413, TOO_BIG);

  try {
    return Response.json({ id: await storeImage(user.id, file) });
  } catch (error) {
    if (error instanceof ImageError) return problem(422, error.message);
    throw error;
  }
}
