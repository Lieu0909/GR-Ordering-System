import "./setup-dom.ts";

import assert from "node:assert/strict";
import test from "node:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement } from "react";
import { ImageUploadField } from "../src/components/common/ImageUploadField.tsx";
import { MAX_IMAGE_BYTES } from "../src/utils/image.ts";

if (!URL.createObjectURL) {
  URL.createObjectURL = () => "blob:test-image";
}
if (!URL.revokeObjectURL) {
  URL.revokeObjectURL = () => undefined;
}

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
    "common.cancel": "Cancel",
  })[path] ?? path;

function renderField(onChange: (value: string) => void = () => undefined) {
  return render(
    createElement(ImageUploadField, {
      label: "Logo",
      value: "",
      previewAlt: "Logo",
      emptyLabel: "Default logo",
      hint: "JPEG, PNG, WEBP, or GIF up to 1.5 MB.",
      translate,
      onChange,
    }),
  );
}

test("choosing an oversized image shows an error and does not open the crop modal", () => {
  renderField();
  const input = document.querySelector("input[type=file]") as HTMLInputElement;
  const file = new File([new Uint8Array(MAX_IMAGE_BYTES + 1)], "big.png", { type: "image/png" });
  fireEvent.change(input, { target: { files: [file] } });
  assert.ok(screen.getByText("This image is larger than 1.5 MB. Please retry with a smaller image."));
  assert.equal(screen.queryByRole("dialog", { name: "Crop image" }), null);
  cleanup();
});

test("choosing a valid image opens the crop modal and cancel closes it", () => {
  let changed = 0;
  renderField(() => {
    changed += 1;
  });
  const input = document.querySelector("input[type=file]") as HTMLInputElement;
  const file = new File([new Uint8Array(24)], "logo.png", { type: "image/png" });
  fireEvent.change(input, { target: { files: [file] } });
  assert.ok(screen.getByRole("dialog", { name: "Crop image" }));
  fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
  assert.equal(screen.queryByRole("dialog", { name: "Crop image" }), null);
  assert.equal(changed, 0);
  cleanup();
});
