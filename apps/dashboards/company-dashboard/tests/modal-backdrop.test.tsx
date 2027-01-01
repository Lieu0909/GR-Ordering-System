import "./setup-dom.ts";

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement, useState } from "react";
import { ModalBackdrop } from "../src/components/modals/ModalBackdrop.tsx";

function Harness({ onClose }: { onClose: () => void }) {
  const [value, setValue] = useState("highlight me");
  return createElement(
    ModalBackdrop,
    { className: "test-backdrop", onClose },
    createElement(
      "div",
      {
        role: "dialog",
        onClick: (event: { stopPropagation: () => void }) => event.stopPropagation(),
      },
      createElement("input", {
        "aria-label": "Name",
        value,
        onChange: (event: { target: { value: string } }) => setValue(event.target.value),
      }),
    ),
  );
}

test("drag-select from modal content onto the backdrop does not close", () => {
  let closed = 0;
  render(createElement(Harness, { onClose: () => { closed += 1; } }));

  const input = screen.getByLabelText("Name");
  const backdrop = screen.getByRole("presentation");

  fireEvent.mouseDown(input);
  fireEvent.mouseUp(backdrop);
  fireEvent.click(backdrop);

  assert.equal(closed, 0);
  cleanup();
});

test("mousedown and click on the backdrop closes the modal", () => {
  let closed = 0;
  render(createElement(Harness, { onClose: () => { closed += 1; } }));

  const backdrop = screen.getByRole("presentation");
  fireEvent.mouseDown(backdrop);
  fireEvent.mouseUp(backdrop);
  fireEvent.click(backdrop);

  assert.equal(closed, 1);
  cleanup();
});

test("pointerdown inside content and click on the backdrop does not close", () => {
  let closed = 0;
  render(createElement(Harness, { onClose: () => { closed += 1; } }));

  const input = screen.getByLabelText("Name");
  const backdrop = screen.getByRole("presentation");

  fireEvent.pointerDown(input);
  fireEvent.pointerUp(backdrop);
  fireEvent.click(backdrop);

  assert.equal(closed, 0);
  cleanup();
});

test("company modal surfaces use the shared backdrop close helper", async () => {
  const files = [
    "src/components/modals/BaseModal.tsx",
    "src/components/modals/AlertModal.tsx",
    "src/components/layout/Sidebar.tsx",
    "src/components/common/DateTimePicker.tsx",
  ];

  for (const file of files) {
    const source = await readFile(resolve(file), "utf8");
    assert.match(source, /ModalBackdrop|useBackdropClose/);
    assert.doesNotMatch(source, /role="presentation"[\s\S]{0,80}onClick=\{onClose\}/);
  }

  const welcome = await readFile(resolve("src/components/gdigital/DemoExperience.tsx"), "utf8");
  assert.match(welcome, /gdigital-welcome-overlay/);
  assert.doesNotMatch(welcome, /gdigital-welcome-overlay[\s\S]{0,120}onClick/);
});
