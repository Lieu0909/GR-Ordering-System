/** Single source of truth for uploaded image size and type limits. */
export const MAX_IMAGE_BYTES = 1_500_000;
export const MAX_IMAGE_LABEL = "1.5 MB";
export const IMAGE_TOO_LARGE_CODE = "IMAGE_TOO_LARGE";
export const IMAGE_TYPE_INVALID_CODE = "IMAGE_TYPE_INVALID";
export const ALLOWED_IMAGE_MIME_TYPES = Object.freeze([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
export const IMAGE_TOO_LARGE_MESSAGE = `Image must be ${MAX_IMAGE_LABEL} or smaller. Please retry with a smaller image.`;
export const IMAGE_TYPE_INVALID_MESSAGE = "Use a JPEG, PNG, WEBP, or GIF image.";
export const IMAGE_CROP_QUALITY = 0.85;
