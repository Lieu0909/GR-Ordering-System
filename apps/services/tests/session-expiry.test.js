import assert from "node:assert/strict";
import test from "node:test";
import { signToken, verifyToken } from "../auth-service/src/auth.js";
import { serializeSessionCookie, shopSessionCookie } from "../auth-service/src/cookies.js";
import { SESSION_COOKIE, SESSION_TTL_SECONDS } from "../auth-service/src/permissions.js";

test("SESSION_TTL_SECONDS is three hours", () => {
  assert.equal(SESSION_TTL_SECONDS, 3 * 60 * 60);
});

test("signed tokens expire after the shared session TTL using a fake clock", () => {
  const issuedAt = Date.UTC(2026, 0, 1, 0, 0, 0);
  const token = signToken({ userId: "user-1", username: "grace" }, "test-secret", SESSION_TTL_SECONDS, issuedAt);
  assert.ok(verifyToken(token, "test-secret", issuedAt + (SESSION_TTL_SECONDS - 1) * 1000));
  assert.equal(verifyToken(token, "test-secret", issuedAt + SESSION_TTL_SECONDS * 1000), null);
  assert.equal(verifyToken(token, "test-secret", issuedAt + (SESSION_TTL_SECONDS + 1) * 1000), null);
});

test("session cookies use the shared TTL for Max-Age and Expires", () => {
  const issuedAt = Date.UTC(2026, 0, 1, 8, 0, 0);
  const cookie = shopSessionCookie("opaque-token", { secure: false, now: issuedAt });
  assert.match(cookie, new RegExp(`^${SESSION_COOKIE}=opaque-token;`));
  assert.match(cookie, new RegExp(`Max-Age=${SESSION_TTL_SECONDS}`));
  assert.match(cookie, new RegExp(`Expires=${new Date(issuedAt + SESSION_TTL_SECONDS * 1000).toUTCString()}`));
  assert.equal(serializeSessionCookie("custom", "abc", { secure: true, now: issuedAt }).includes("Secure"), true);
});
