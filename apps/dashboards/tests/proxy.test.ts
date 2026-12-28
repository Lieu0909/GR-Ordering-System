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
  const response = await forwardToApi(new Request("http://localhost:3000/v1/.."), [".."]);
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { detail: "Invalid path" });
});

test("forwardToApi returns 502 when upstream is down", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new Error("connect ECONNREFUSED");
  };

  try {
    const response = await forwardToApi(new Request("http://localhost:3000/v1/health"), ["health"]);
    assert.equal(response.status, 502);
    assert.deepEqual(await response.json(), { detail: "API service is unavailable" });
  } finally {
    globalThis.fetch = originalFetch;
  }
});
