import {
  IMAGE_TOO_LARGE_CODE,
  IMAGE_TOO_LARGE_MESSAGE,
  IMAGE_TYPE_INVALID_CODE,
  MAX_IMAGE_BYTES,
} from "../../../../packages/shared/imageLimits.js";
import { httpError } from "./http.js";

const ALLOWED_IMAGE = /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;

export function optionalImage(value, label = "image") {
  if (value === undefined || value === null) return "";
  const raw = String(value).trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  if (!ALLOWED_IMAGE.test(raw)) {
    throw httpError(400, `${label} must be a JPEG, PNG, WEBP, or GIF upload`, IMAGE_TYPE_INVALID_CODE);
  }
  const base64 = raw.slice(raw.indexOf(",") + 1).replaceAll(/\s/g, "");
  const bytes = Math.floor((base64.length * 3) / 4);
  if (bytes > MAX_IMAGE_BYTES) {
    throw httpError(400, `${label}: ${IMAGE_TOO_LARGE_MESSAGE}`, IMAGE_TOO_LARGE_CODE);
  }
  return raw;
}
