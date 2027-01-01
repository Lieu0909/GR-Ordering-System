import assert from "node:assert/strict";
import test from "node:test";
import {
  IMAGE_TOO_LARGE_CODE,
  MAX_IMAGE_BYTES,
} from "../../../packages/shared/imageLimits.js";
import { optionalImage } from "../utils-services/src/image.js";
import { MAX_IMAGE_BYTES as SERVICE_MAX_IMAGE_BYTES } from "../utils-services/src/constants.js";

function dataUrlOfSize(bytes) {
  const base64Length = Math.ceil((bytes * 4) / 3);
  return `data:image/jpeg;base64,${"A".repeat(base64Length)}`;
}

test("image size limit is shared with the backend constant", () => {
  assert.equal(MAX_IMAGE_BYTES, 1_500_000);
  assert.equal(SERVICE_MAX_IMAGE_BYTES, MAX_IMAGE_BYTES);
});

test("optionalImage accepts an image at the 1.5 MB limit", () => {
  const value = dataUrlOfSize(MAX_IMAGE_BYTES);
  assert.equal(optionalImage(value, "logo"), value);
});

test("optionalImage rejects images larger than 1.5 MB with IMAGE_TOO_LARGE", () => {
  const value = dataUrlOfSize(MAX_IMAGE_BYTES + 3);
  assert.throws(
    () => optionalImage(value, "logo"),
    (error) => {
      assert.equal(error.status, 400);
      assert.equal(error.code, IMAGE_TOO_LARGE_CODE);
      assert.match(error.detail, /1\.5 MB/);
      assert.match(error.detail, /smaller image/);
      return true;
    },
  );
});
