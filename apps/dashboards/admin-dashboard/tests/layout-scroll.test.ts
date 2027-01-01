import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";

test("admin shell body and modals stay scrollable", async () => {
  const css = await readFile(resolve("src/styles/global.css"), "utf8");
  const modal = await readFile(resolve("src/components/modals/BaseModal.tsx"), "utf8");
  assert.match(css, /\.admin-body \{[\s\S]*overflow-y:\s*auto/);
  assert.match(css, /\.admin-body \{[\s\S]*min-height:\s*0/);
  assert.match(css, /\.admin-modal \{[\s\S]*overflow:\s*hidden/);
  assert.match(css, /\.admin-modal-body \{[\s\S]*overflow-y:\s*auto/);
  assert.match(css, /\.admin-modal-actions \{[\s\S]*flex:\s*0 0 auto/);
  assert.match(css, /\.image-crop-card \{[\s\S]*overflow-y:\s*auto/);
  assert.match(modal, /admin-modal-body/);
  assert.match(modal, /admin-modal-actions/);
});
