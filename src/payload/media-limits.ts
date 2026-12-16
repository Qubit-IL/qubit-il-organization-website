/**
 * What an image upload may be. Shared by the Media collection, which enforces it on every upload, and the
 * gallery's drop zone, which checks each file in the browser first so a refused one never reaches Blob.
 * No server-only imports here: the admin's client components read it too.
 */

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_IMAGE_WIDTH = 2560;

/** Photo types, and the names people know them by. */
export const PHOTO_TYPES: Record<string, string> = {
  "image/jpeg": "JPG",
  "image/png": "PNG",
  "image/webp": "WebP",
  "image/avif": "AVIF",
};

const typeNames = Object.values(PHOTO_TYPES);
const typeList = `${typeNames.slice(0, -1).join(", ")} or ${typeNames.at(-1)}`;

/** Why the gallery won't take this file, naming it; null when it's a photo it takes. */
export function whyRefused(file: { name: string; type: string; size: number }): string | null {
  if (file.type.startsWith("video/")) return `${file.name} is a video. The gallery takes photos only: ${typeList}.`;
  if (!(file.type in PHOTO_TYPES)) return `${file.name} isn't a ${typeList} photo.`;
  if (file.size > MAX_IMAGE_BYTES) {
    const mb = Math.round((file.size / (1024 * 1024)) * 10) / 10;
    return `${file.name} is ${mb} MB. Photos must be ${MAX_IMAGE_BYTES / (1024 * 1024)} MB or smaller.`;
  }
  return null;
}
