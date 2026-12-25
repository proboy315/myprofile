import "server-only";
import sharp from "sharp";
import {
  deleteImage,
  imageMeta,
  mutate,
  newId,
  now,
  putImage,
  readDb,
} from "@/lib/store";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const MAX_SIDE = 1800;
const FORMATS = new Set(["jpeg", "png", "webp", "gif", "heif", "avif"]);

/** Safe to show to the person uploading. */
export class ImageError extends Error {}

export const imageSrc = (id: string) => `/api/images/${id}`;

const unused = (db: Awaited<ReturnType<typeof readDb>>, id: string) =>
  !db.items.some((item) => item.imageId === id) &&
  !db.portfolios.some((portfolio) => portfolio.photoId === id);

/**
 * Re-encodes an upload as WebP. This checks it really is a picture, fixes
 * rotation, caps the size, and drops metadata such as the GPS position phones
 * embed in photos.
 */
export async function storeImage(userId: string, file: File) {
  const input = Buffer.from(await file.arrayBuffer());
  const unreadable = new ImageError(
    "That file couldn't be read as a picture. Use a JPG, PNG or WebP.",
  );

  let output: { data: Buffer; info: { width: number; height: number } };
  try {
    const picture = sharp(input, { limitInputPixels: 80_000_000 });
    const { format } = await picture.metadata();
    if (!format || !FORMATS.has(format)) throw unreadable;
    output = await picture
      .rotate()
      .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer({ resolveWithObject: true });
  } catch {
    throw unreadable;
  }

  const id = newId();
  await putImage(
    id,
    {
      userId,
      mime: "image/webp",
      width: output.info.width,
      height: output.info.height,
      bytes: output.data.byteLength,
      createdAt: now(),
    },
    output.data.toString("base64"),
  );
  await prunePictures(userId);
  return id;
}

/** Deletes a picture once nothing on the page points at it. */
export async function removeImageIfUnused(userId: string, id: string | null) {
  if (!id) return;
  const db = await readDb({ fresh: true });
  const meta = imageMeta(db, id);
  if (!meta || meta.userId !== userId || !unused(db, id)) return;
  await deleteImage(id);
}

export async function ownsImage(userId: string, id: string) {
  const db = await readDb();
  return imageMeta(db, id)?.userId === userId;
}

/** Clears uploads from forms that were closed without saving. */
async function prunePictures(userId: string) {
  const db = await readDb({ fresh: true });
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  const stale = Object.entries(db.images)
    .filter(
      ([id, meta]) =>
        meta.userId === userId &&
        Date.parse(meta.createdAt) < cutoff &&
        unused(db, id),
    )
    .map(([id]) => id);
  if (!stale.length) return;
  await mutate((draft) => {
    for (const id of stale) delete draft.images[id];
  });
  for (const id of stale) await deleteImage(id);
}
