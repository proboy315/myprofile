/**
 * Image uploads for the preview: resize + re-encode in the browser.
 *
 * The original file never leaves the device. Drawing to a canvas drops EXIF
 * metadata (including GPS) and the result is a small WebP, which keeps the
 * profile light and protects the storage quota used by the local profile store.
 */
export type UploadResult = { ok: true; dataUrl: string } | { ok: false; error: string };

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("decode"));
    img.src = src;
  });
}

export async function fileToImageDataUrl(
  file: File,
  options: { max: number; aspect?: number; quality?: number },
): Promise<UploadResult> {
  if (!file.type.startsWith("image/")) {
    return { ok: false, error: "Please choose an image file (JPG, PNG or WebP)." };
  }
  if (file.size > 12 * 1024 * 1024) {
    return { ok: false, error: "That image is larger than 12 MB. Try a smaller one." };
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    if (!img.naturalWidth || !img.naturalHeight) return { ok: false, error: "We couldn't read that image. Try another file." };

    let sw = img.naturalWidth;
    let sh = img.naturalHeight;
    let sx = 0;
    let sy = 0;
    if (options.aspect) {
      const current = sw / sh;
      if (current > options.aspect) {
        sw = Math.round(sh * options.aspect);
        sx = Math.round((img.naturalWidth - sw) / 2);
      } else {
        sh = Math.round(sw / options.aspect);
        sy = Math.round((img.naturalHeight - sh) / 2);
      }
    }
    const scale = Math.min(1, options.max / Math.max(sw, sh));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(sw * scale));
    canvas.height = Math.max(1, Math.round(sh * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return { ok: false, error: "Your browser couldn't process that image." };
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL("image/webp", options.quality ?? 0.8);
    if (dataUrl.startsWith("data:image/webp")) return { ok: true, dataUrl };
    return { ok: true, dataUrl: canvas.toDataURL("image/jpeg", 0.82) };
  } catch {
    return { ok: false, error: "We couldn't read that image. Try another file." };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/** Read a File as a data URL (used for the JSON export download). */
export function downloadJson(filename: string, value: unknown): void {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}
