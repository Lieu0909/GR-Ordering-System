import { createHash, randomBytes } from "node:crypto";
import { PLATFORM_SESSION_COOKIE, SESSION_COOKIE, SESSION_TTL_SECONDS } from "./permissions.js";

export function parseCookies(header) {
  const cookies = {};
  for (const part of String(header || "").split(";")) {
    const index = part.indexOf("=");
    if (index === -1) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (!key) continue;
    try {
      cookies[key] = decodeURIComponent(value);
    } catch {
      cookies[key] = value;
    }
  }
  return cookies;
}

export function createSessionToken() {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token) {
  return createHash("sha256").update(String(token)).digest("hex");
}

export function generateTemporaryPassword() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  const bytes = randomBytes(12);
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
}

function cookieFlags({ secure, maxAge, expires }) {
  const parts = ["Path=/", "HttpOnly", "SameSite=Lax", `Max-Age=${maxAge}`];
  if (expires) parts.push(`Expires=${expires.toUTCString()}`);
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function serializeSessionCookie(
  name,
  token,
  { secure = true, maxAge = SESSION_TTL_SECONDS, now = Date.now() } = {},
) {
  const expires = new Date(now + maxAge * 1000);
  return `${name}=${encodeURIComponent(token)}; ${cookieFlags({ secure, maxAge, expires })}`;
}

export function serializeClearedCookie(name, { secure = true } = {}) {
  return `${name}=; ${cookieFlags({ secure, maxAge: 0, expires: new Date(0) })}`;
}

export function shopSessionCookie(token, options) {
  return serializeSessionCookie(SESSION_COOKIE, token, options);
}

export function platformSessionCookie(token, options) {
  return serializeSessionCookie(PLATFORM_SESSION_COOKIE, token, options);
}

export function clearShopSessionCookie(options) {
  return serializeClearedCookie(SESSION_COOKIE, options);
}

export function clearPlatformSessionCookie(options) {
  return serializeClearedCookie(PLATFORM_SESSION_COOKIE, options);
}
