import type { T } from "@/i18n/messages";

// Same limits as the backend uploads (images only). The backend checks them again.
// The 4 MB limit is below Vercel's 4.5 MB request size limit for serverless functions.
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

/** Returns an error message, or null when the file can be uploaded. */
export function validateImage(file: File, t: T): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) return t("upload.invalidType");
  if (file.size > MAX_IMAGE_BYTES) return t("upload.tooLarge", { max: 4 });
  return null;
}
