import "server-only";
import { and, eq, lt, notExists, sql } from "drizzle-orm";
import sharp from "sharp";
import { db } from "@/db";
import { images, items, portfolios } from "@/db/schema";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const MAX_SIDE = 1800;
const FORMATS = new Set(["jpeg", "png", "webp", "gif", "heif"]);

/** Safe to show to the person uploading. */
export class ImageError extends Error {}

export const imageSrc = (id: string) => `/api/images/${id}`;

/**
 * Re-encodes an upload as WebP. This checks it really is a picture, fixes
 * rotation, caps the size, and drops metadata such as the GPS position phones
 * embed in photos.
 */
export async function storeImage(userId: string, file: File) {
  const input = Buffer.from(await file.arrayBuffer());
  const unreadable = new ImageError(
    "That file couldn’t be read as a picture. Use a JPG, PNG or WebP.",
  );

  let output: { data: Buffer; info: { width: number; height: number } };
  try {
    const picture = sharp(input, { limitInputPixels: 80_000_000 });
    const { format } = await picture.metadata();
    if (!format || !FORMATS.has(format)) throw unreadable;
    output = await picture
      .rotate()
      .resize({
        width: MAX_SIDE,
        height: MAX_SIDE,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    throw unreadable;
  }

  await removeAbandonedImages(userId);
  const [image] = await db
    .insert(images)
    .values({
      userId,
      mime: "image/webp",
      width: output.info.width,
      height: output.info.height,
      data: output.data,
    })
    .returning({ id: images.id });
  return image.id;
}

const isUnused = and(
  notExists(
    db
      .select({ one: sql`1` })
      .from(items)
      .where(eq(items.imageId, images.id)),
  ),
  notExists(
    db
      .select({ one: sql`1` })
      .from(portfolios)
      .where(eq(portfolios.photoId, images.id)),
  ),
);

/** Deletes a picture after it has been replaced or its item removed. */
export async function removeImageIfUnused(userId: string, id: string | null) {
  if (!id) return;
  await db
    .delete(images)
    .where(and(eq(images.id, id), eq(images.userId, userId), isUnused));
}

/** Clears uploads from forms that were closed without saving. */
async function removeAbandonedImages(userId: string) {
  await db
    .delete(images)
    .where(
      and(
        eq(images.userId, userId),
        lt(images.createdAt, sql`now() - interval '1 day'`),
        isUnused,
      ),
    );
}

export async function ownsImage(userId: string, id: string) {
  const [image] = await db
    .select({ id: images.id })
    .from(images)
    .where(and(eq(images.id, id), eq(images.userId, userId)))
    .limit(1);
  return Boolean(image);
}
