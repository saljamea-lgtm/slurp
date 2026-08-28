// Client-side photo processing for specimen record attachments.
//
// This app has no backend, so photos are stored as compressed data URLs in
// localStorage. There is no HEIC/HEIF decoder available in this stack, so
// those formats are rejected with a clear error rather than silently
// pretending to convert them.
//
// Drawing an image to a canvas and re-exporting it naturally strips all
// EXIF metadata (GPS included) and, when read via createImageBitmap with
// { imageOrientation: "from-image" }, also corrects phone camera rotation —
// both requirements are satisfied by the same step.

export const MAX_PHOTOS_PER_SPECIMEN = 5;
export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB per original file
export const ACCEPTED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const DISPLAY_MAX_DIMENSION = 1000;
export const THUMB_MAX_DIMENSION = 220;
export const DISPLAY_QUALITY = 0.78;
export const THUMB_QUALITY = 0.7;

export function isAcceptedFile(file) {
  return ACCEPTED_MIME_TYPES.includes(file.type);
}

function isHeicLike(file) {
  const name = (file.name || "").toLowerCase();
  return /\.(heic|heif)$/.test(name) || file.type === "image/heic" || file.type === "image/heif";
}

async function loadBitmap(file) {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // fall through to the <img> based path below
    }
  }
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });
  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = () => reject(new Error("Could not decode image"));
    img.src = dataUrl;
  });
  return img;
}

function drawScaled(bitmap, maxDimension, quality) {
  const srcW = bitmap.width;
  const srcH = bitmap.height;
  const scale = Math.min(1, maxDimension / Math.max(srcW, srcH));
  const w = Math.max(1, Math.round(srcW * scale));
  const h = Math.max(1, Math.round(srcH * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(bitmap, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", quality);
}

/**
 * Process a single File into a specimen photo record: a display-resolution
 * data URL and a thumbnail data URL. Never preserves the original —
 * localStorage has no room for full-resolution phone photos.
 *
 * Throws with a short, user-facing message on failure; the caller is
 * expected to catch this per-file so one bad file doesn't wipe out others
 * already added, or the rest of the form.
 */
export async function processPhotoFile(file) {
  if (isHeicLike(file)) {
    throw new Error("HEIC/HEIF photos aren't supported yet — please use JPEG, PNG, or WebP.");
  }
  if (!isAcceptedFile(file)) {
    throw new Error("Unsupported file type. Use JPEG, PNG, or WebP.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("That image is larger than 15 MB.");
  }

  let bitmap;
  try {
    bitmap = await loadBitmap(file);
  } catch {
    throw new Error("That file couldn't be read as an image.");
  }

  try {
    const displayDataUrl = drawScaled(bitmap, DISPLAY_MAX_DIMENSION, DISPLAY_QUALITY);
    const thumbDataUrl = drawScaled(bitmap, THUMB_MAX_DIMENSION, THUMB_QUALITY);
    return { displayDataUrl, thumbDataUrl };
  } finally {
    if (typeof bitmap.close === "function") bitmap.close();
  }
}
