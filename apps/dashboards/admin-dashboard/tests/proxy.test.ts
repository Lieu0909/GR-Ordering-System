import assert from "node:assert/strict";
import test from "node:test";
import { forwardToApi, upstreamPath } from "../src/api/proxy.ts";

test("upstreamPath rejects traversal segments", () => {
  assert.equal(upstreamPath(["health"]), "/health");
  assert.equal(upstreamPath([".."]), null);
  assert.equal(upstreamPath(["."]), null);
  assert.equal(upstreamPath([""]), null);
});

test("forwardToApi returns 400 for invalid paths", async () => {
  const response = await forwardToApi(new Request("http://localhost:2000/admin/v1/.."), [".."]);
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { detail: "Invalid path" });
});

test("forwardToApi forwards Cookie and Set-Cookie", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (_input, init) => {
    const headers = new Headers(init?.headers);
    assert.equal(headers.get("cookie"), "gr_platform_session=abc");
    const responseHeaders = new Headers({ "content-type": "application/json" });
    responseHeaders.append("set-cookie", "gr_platform_session=xyz; HttpOnly; Secure; SameSite=Lax; Path=/");
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: responseHeaders });
  };

  try {
    const response = await forwardToApi(
      new Request("http://localhost:2000/admin/v1/platform/me", { headers: { cookie: "gr_platform_session=abc" } }),
      ["platform", "me"],
    );
    assert.equal(response.status, 200);
    assert.match(response.headers.get("set-cookie") || "", /gr_platform_session=xyz/);
    assert.match(response.headers.get("set-cookie") || "", /HttpOnly/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("forwardToApi returns 502 when upstream is down", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new Error("connect ECONNREFUSED");
  };

  try {
    const response = await forwardToApi(new Request("http://localhost:2000/admin/v1/health"), ["health"]);
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { detail: "API service is unavailable" });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
