import "./setup-dom.ts";

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createElement, useState } from "react";
import { BaseModal } from "../src/components/modals/BaseModal.tsx";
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

test("admin BaseModal ignores drag-select onto the backdrop and still closes on a real backdrop click", () => {
  let closed = 0;
  render(
    createElement(
      BaseModal,
      { open: true, title: "Edit company", onClose: () => { closed += 1; } },
      createElement("input", { "aria-label": "Company name", defaultValue: "Acme" }),
    ),
  );

  const input = screen.getByLabelText("Company name");
  const backdrop = screen.getByRole("presentation");

  fireEvent.mouseDown(input);
  fireEvent.mouseUp(backdrop);
  fireEvent.click(backdrop);
  assert.equal(closed, 0);

  fireEvent.mouseDown(backdrop);
  fireEvent.mouseUp(backdrop);
  fireEvent.click(backdrop);
  assert.equal(closed, 1);

  fireEvent.keyDown(window, { key: "Escape" });
  assert.equal(closed, 2);
  cleanup();
});

test("admin modal surfaces use the shared backdrop close helper", async () => {
  const modal = await readFile(resolve("src/components/modals/BaseModal.tsx"), "utf8");
  const shell = await readFile(resolve("src/components/platform/AdminShell.tsx"), "utf8");

  assert.match(modal, /ModalBackdrop/);
  assert.doesNotMatch(modal, /className="modal-backdrop"[^>]*onClick=\{onClose\}/);
  assert.match(shell, /useBackdropClose/);
});
