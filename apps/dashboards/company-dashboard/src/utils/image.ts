import {
  ALLOWED_IMAGE_MIME_TYPES,
  IMAGE_CROP_QUALITY,
  IMAGE_TOO_LARGE_CODE,
  IMAGE_TOO_LARGE_MESSAGE,
  IMAGE_TYPE_INVALID_CODE,
  IMAGE_TYPE_INVALID_MESSAGE,
  MAX_IMAGE_BYTES,
} from "../../../../../packages/shared/imageLimits.js";

export {
  ALLOWED_IMAGE_MIME_TYPES,
  IMAGE_TOO_LARGE_CODE,
  IMAGE_TOO_LARGE_MESSAGE,
  IMAGE_TYPE_INVALID_CODE,
  MAX_IMAGE_BYTES,
};

export const DISH_IMAGE_ASPECT = 320 / 200;
export const SQUARE_IMAGE_ASPECT = 1;
export const IMAGE_ACCEPT = ALLOWED_IMAGE_MIME_TYPES.join(",");

const ALLOWED = new Set<string>(ALLOWED_IMAGE_MIME_TYPES);
const MAX_EDGE = 1280;

export type CropPixels = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export class ImageUploadError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export function isUploadedImage(value: string | undefined | null): boolean {
  if (!value) return false;
  return value.startsWith("data:image/") || value.startsWith("blob:") || /^https?:\/\//.test(value);
}

export function dataUrlByteLength(dataUrl: string): number {
  const comma = dataUrl.indexOf(",");
  if (comma < 0) return dataUrl.length;
  const base64 = dataUrl.slice(comma + 1).replaceAll(/\s/g, "");
  return Math.floor((base64.length * 3) / 4);
}

export function assertImageFile(file: File) {
  if (!ALLOWED.has(file.type)) {
    throw new ImageUploadError(IMAGE_TYPE_INVALID_CODE, IMAGE_TYPE_INVALID_MESSAGE);
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new ImageUploadError(IMAGE_TOO_LARGE_CODE, IMAGE_TOO_LARGE_MESSAGE);
  }
}

export function assertImageDataUrl(dataUrl: string) {
  if (dataUrlByteLength(dataUrl) > MAX_IMAGE_BYTES) {
    throw new ImageUploadError(IMAGE_TOO_LARGE_CODE, IMAGE_TOO_LARGE_MESSAGE);
  }
}

export function imageErrorCode(error: unknown): string {
  if (error && typeof error === "object" && "code" in error && error.code) {
    return String(error.code);
  }
  return "";
}

export function friendlyImageError(
  error: unknown,
  translate: (path: string) => string,
  fallback: string,
) {
  const code = imageErrorCode(error);
  if (code === IMAGE_TOO_LARGE_CODE) return translate("image.tooLarge");
  if (code === IMAGE_TYPE_INVALID_CODE) return translate("image.invalidType");
  return error instanceof Error ? error.message : fallback;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", () => reject(new Error("Unable to read image")));
    image.src = src;
  });
}

function canvasToDataUrl(canvas: HTMLCanvasElement, quality: number): string {
  const webp = canvas.toDataURL("image/webp", quality);
  if (webp.startsWith("data:image/webp")) return webp;
  return canvas.toDataURL("image/jpeg", quality);
}

export async function cropImageToDataUrl(imageSrc: string, crop: CropPixels): Promise<string> {
  const image = await loadImage(imageSrc);
  const scale = Math.min(1, MAX_EDGE / Math.max(crop.width, crop.height));
  const width = Math.max(1, Math.round(crop.width * scale));
  const height = Math.max(1, Math.round(crop.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to process image");
  context.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, width, height);

  let quality = IMAGE_CROP_QUALITY;
  let dataUrl = canvasToDataUrl(canvas, quality);
  while (dataUrlByteLength(dataUrl) > MAX_IMAGE_BYTES && quality > 0.5) {
    quality = Math.round((quality - 0.1) * 10) / 10;
    dataUrl = canvasToDataUrl(canvas, quality);
  }
  assertImageDataUrl(dataUrl);
  return dataUrl;
}

export async function fileToCompressedDataUrl(file: File): Promise<string> {
  assertImageFile(file);
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(objectUrl);
    return cropImageToDataUrl(objectUrl, {
      x: 0,
      y: 0,
      width: image.naturalWidth,
      height: image.naturalHeight,
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
