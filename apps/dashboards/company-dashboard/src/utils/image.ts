const MAX_EDGE = 720;
const JPEG_QUALITY = 0.82;
const MAX_BYTES = 1_500_000;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export function isUploadedImage(value: string | undefined | null): boolean {
  if (!value) return false;
  return value.startsWith("data:image/") || value.startsWith("blob:") || /^https?:\/\//.test(value);
}

export async function fileToCompressedDataUrl(file: File): Promise<string> {
  if (!ALLOWED.has(file.type)) {
    throw new Error("Use a JPEG, PNG, WEBP, or GIF image.");
  }
  if (file.size > MAX_BYTES) {
    throw new Error("Image must be 1.5 MB or smaller.");
  }
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) {
    bitmap.close();
    throw new Error("Unable to process image");
  }
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", JPEG_QUALITY);
}
