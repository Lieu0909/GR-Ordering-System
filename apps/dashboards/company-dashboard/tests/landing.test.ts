import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";
import { landingPath } from "../src/utils/landing.ts";

test("landing prefers the order form, then the next permitted shop page", () => {
  assert.equal(landingPath(["MANAGE_LISTING", "MANAGE_ORDER_FORM"]), "/pre-order/new");
  assert.equal(landingPath(["MANAGE_ORDER_FORM"]), "/pre-order/new");
  assert.equal(landingPath(["MANAGE_LISTING"]), "/pre-order");
  assert.equal(landingPath(["MANAGE_MENU"]), "/pre-order/menu");
  assert.equal(landingPath(["MANAGE_REPORT"]), "/pre-order/report");
  assert.equal(landingPath(["MANAGE_PROFILE"]), "/setting/profile");
});

test("root and PWA start at the order form landing", async () => {
  const home = await readFile(resolve("app/page.tsx"), "utf8");
  const manifest = JSON.parse(await readFile(resolve("public/manifest.json"), "utf8")) as {
    start_url: string;
  };
  assert.match(home, /landingPath\(user\.permissions\)/);
  assert.equal(manifest.start_url, "/pre-order/new");
});
