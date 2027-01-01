import assert from "node:assert/strict";
import test from "node:test";
import { MAX_IMAGE_BYTES as SHARED_MAX } from "../../../../packages/shared/imageLimits.js";
import {
  assertImageDataUrl,
  assertImageFile,
  IMAGE_TOO_LARGE_CODE,
  MAX_IMAGE_BYTES,
} from "../src/utils/image.ts";

test("admin dashboard uses the shared 1.5 MB image limit", () => {
  assert.equal(MAX_IMAGE_BYTES, SHARED_MAX);
  assert.equal(MAX_IMAGE_BYTES, 1_500_000);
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

test("cropped output larger than 1.5 MB is rejected", () => {
  const base64Length = Math.ceil(((MAX_IMAGE_BYTES + 3) * 4) / 3);
  const dataUrl = `data:image/jpeg;base64,${"A".repeat(base64Length)}`;
  assert.throws(
    () => assertImageDataUrl(dataUrl),
    (error: unknown) => {
      assert.equal((error as { code?: string }).code, IMAGE_TOO_LARGE_CODE);
      return true;
    },
  );
});
