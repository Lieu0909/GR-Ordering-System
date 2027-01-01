import "./setup-dom.ts";

import assert from "node:assert/strict";
import test from "node:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { ImageCropModal } from "../src/components/common/ImageCropModal.tsx";
import { ImageUploadField } from "../src/components/common/ImageUploadField.tsx";

const translate = (path: string) =>
  ({
    "image.tooLarge": "This image is larger than 1.5 MB. Please retry with a smaller image.",
    "image.invalidType": "Use a JPEG, PNG, WEBP, or GIF image.",
    "image.processFailed": "Unable to read image.",
    "image.cropTitle": "Crop image",
    "image.cropHint": "Drag to position and use zoom to frame the image.",
    "image.zoom": "Zoom",
    "image.useImage": "Use image",
    "image.upload": "Click anywhere to upload image",
    "image.change": "Click anywhere to change image",
    "modal.cancel": "Cancel",
  })[path] ?? path;

test("crop modal cancel closes without confirming", () => {
  let cancelled = 0;
  let confirmed = 0;
  render(
    createElement(ImageCropModal, {
      open: true,
      imageSrc: "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw==",
      aspect: 1,
      translate,
      onCancel: () => {
        cancelled += 1;
      },
      onConfirm: () => {
        confirmed += 1;
      },
    }),
  );

  assert.ok(screen.getByRole("dialog", { name: "Crop image" }));
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  assert.equal(cancelled, 1);
  assert.equal(confirmed, 0);
  cleanup();
});

test("company upload field is wired for crop flow", async () => {
  const source = await import("node:fs/promises").then((fs) =>
    fs.readFile(new URL("../src/components/common/ImageUploadField.tsx", import.meta.url), "utf8"),
  );
  assert.match(source, /ImageCropModal/);
  assert.match(source, /assertImageFile/);
  assert.equal(typeof ImageUploadField, "function");
});
