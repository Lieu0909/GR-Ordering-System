import { httpError } from "../../utils-services/src/http.js";

const ALLOWED_IMAGE = /^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;
const MAX_IMAGE_BYTES = 1_500_000;

export function optionalImage(value, label = "image") {
  if (value === undefined || value === null) return "";
  const raw = String(value).trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  if (!ALLOWED_IMAGE.test(raw)) {
    throw httpError(400, `${label} must be a JPEG, PNG, WEBP, or GIF upload`);
  }
  const base64 = raw.slice(raw.indexOf(",") + 1).replaceAll(/\s/g, "");
  const bytes = Math.floor((base64.length * 3) / 4);
  if (bytes > MAX_IMAGE_BYTES) {
    throw httpError(400, `${label} must be 1.5 MB or smaller`);
  }
  return raw;
}
