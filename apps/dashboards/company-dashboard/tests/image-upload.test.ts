import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";
import { MAX_IMAGE_BYTES as SHARED_MAX } from "../../../../packages/shared/imageLimits.js";
import {
  assertImageDataUrl,
  assertImageFile,
  dataUrlByteLength,
  IMAGE_TOO_LARGE_CODE,
  MAX_IMAGE_BYTES,
} from "../src/utils/image.ts";

test("company dashboard uses the shared 1.5 MB image limit", async () => {
  assert.equal(MAX_IMAGE_BYTES, 1_500_000);
  assert.equal(MAX_IMAGE_BYTES, SHARED_MAX);
  const shared = await readFile(resolve("../../../packages/shared/imageLimits.js"), "utf8");
  assert.match(shared, /MAX_IMAGE_BYTES = 1_500_000/);
});

test("assertImageFile rejects files larger than 1.5 MB before cropping", () => {
  const file = new File([new Uint8Array(MAX_IMAGE_BYTES + 1)], "big.png", { type: "image/png" });
  assert.throws(
    () => assertImageFile(file),
    (error: unknown) => {
      assert.equal((error as { code?: string }).code, IMAGE_TOO_LARGE_CODE);
      return true;
    },
  );
});

test("assertImageFile accepts a small JPEG", () => {
  const file = new File([new Uint8Array(32)], "dish.jpg", { type: "image/jpeg" });
  assert.doesNotThrow(() => assertImageFile(file));
});

test("cropped output larger than 1.5 MB is rejected", () => {
  const base64Length = Math.ceil(((MAX_IMAGE_BYTES + 3) * 4) / 3);
  const dataUrl = `data:image/webp;base64,${"A".repeat(base64Length)}`;
  assert.ok(dataUrlByteLength(dataUrl) > MAX_IMAGE_BYTES);
  assert.throws(
    () => assertImageDataUrl(dataUrl),
    (error: unknown) => {
      assert.equal((error as { code?: string }).code, IMAGE_TOO_LARGE_CODE);
      return true;
    },
  );
});
