import "./setup-dom.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { readApi } from "../src/api/client.ts";
import en from "../src/i18n/en.json";
import zh from "../src/i18n/zh.json";
import {
  SESSION_EXPIRED_CODE,
  SESSION_EXPIRED_EVENT,
  hasSessionExpiredReason,
  isLoginApiPath,
  loginPathWithExpiry,
  shouldAnnounceSessionExpiry,
} from "../src/utils/sessionExpiry.ts";
import { t } from "../src/utils/i18n.ts";

test("session expiry copy is translated in English and Chinese", () => {
  assert.equal(en.auth.sessionExpired, "Your session has expired. Please log in again.");
  assert.equal(zh.auth.sessionExpired, "登录已过期，请重新登录。");
  assert.equal(t("en", "auth.sessionExpired"), en.auth.sessionExpired);
  assert.equal(t("zh", "auth.sessionExpired"), zh.auth.sessionExpired);
});

test("expired shop sessions redirect to /login with a reason query", () => {
  assert.equal(loginPathWithExpiry("/login"), "/login?reason=session_expired");
  assert.equal(hasSessionExpiredReason("?reason=session_expired"), true);
  assert.equal(hasSessionExpiredReason(""), false);
  assert.equal(isLoginApiPath("/auth/login"), true);
  assert.equal(isLoginApiPath("/auth/me"), false);
  assert.equal(shouldAnnounceSessionExpiry(SESSION_EXPIRED_CODE, false), true);
  assert.equal(shouldAnnounceSessionExpiry(undefined, true), true);
  assert.equal(shouldAnnounceSessionExpiry(undefined, false), false);
});

test("API 401 SESSION_EXPIRED clears into a session-expired event except on login", async () => {
  const events: Array<{ code?: string }> = [];
  const listener = (event: Event) => {
    events.push((event as CustomEvent<{ code?: string }>).detail);
  };
  window.addEventListener(SESSION_EXPIRED_EVENT, listener);

  try {
    await assert.rejects(
      () =>
        readApi(
          new Response(JSON.stringify({ detail: "Your session has expired. Please log in again.", code: "SESSION_EXPIRED" }), {
            status: 401,
            headers: { "content-type": "application/json" },
          }),
          "/auth/me",
        ),
      /session has expired/i,
    );
    assert.equal(events.length, 1);
    assert.equal(events[0]?.code, "SESSION_EXPIRED");

    await assert.rejects(
      () =>
        readApi(
          new Response(JSON.stringify({ detail: "Invalid employee ID or password" }), {
            status: 401,
            headers: { "content-type": "application/json" },
          }),
          "/auth/login",
        ),
      /Invalid employee ID or password/,
    );
    assert.equal(events.length, 1);
  } finally {
    window.removeEventListener(SESSION_EXPIRED_EVENT, listener);
  }
});
