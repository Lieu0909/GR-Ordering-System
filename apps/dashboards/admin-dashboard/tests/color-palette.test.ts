import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import test from "node:test";
import { colorPalette, paletteCss } from "../src/styles/colorPalette.ts";

const HEX = /#[0-9A-Fa-f]{3,8}\b/;

async function walk(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(path)));
    else if (/\.(tsx|ts|css)$/.test(entry.name)) files.push(path);
  }
  return files;
}

test("palette CSS is generated from colorPalette and includes status tokens", () => {
  const css = paletteCss();
  assert.match(css, /--success-color: #16a34a;/);
  assert.match(css, /--success-color-soft: #B7E4C7;/);
  assert.match(css, /--error-color: #ef4444;/);
  assert.match(css, /--warning-color: #d97706;/);
  assert.match(css, /--info-color: #5DADE2;/);
  assert.match(css, /--button-primary-color: #F37021;/);
  assert.match(css, /--header-color: #FFFFFF;/);
  assert.match(css, /--surface-color: #0D0D0D;/);
  assert.equal(colorPalette.light["theme-color"], "#F37021");
});

test("global.css does not keep a second copy of palette hex values", async () => {
  const css = await readFile(resolve("src/styles/global.css"), "utf8");
  assert.equal(HEX.test(css), false);
});

test("global.css still styles the admin shell, login, and company form", async () => {
  const css = await readFile(resolve("src/styles/global.css"), "utf8");
  for (const selector of [".admin-shell", ".admin-sidebar", ".auth-screen", ".logo-preview", ".metric-grid"]) {
    assert.match(css, new RegExp(`\\${selector}\\b`));
  }
});

test("src/components has no raw hex colors", async () => {
  const files = await walk(resolve("src/components"));
  const offenders: string[] = [];
  for (const file of files) {
    const text = await readFile(file, "utf8");
    if (HEX.test(text)) offenders.push(file);
  }
  assert.deepEqual(offenders, []);
});
