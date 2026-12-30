import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const wranglerPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../wrangler.jsonc");
const contents = await readFile(wranglerPath, "utf8");

if (contents.includes("REPLACE_WITH_HYPERDRIVE_ID")) {
  console.error("Replace REPLACE_WITH_HYPERDRIVE_ID in apps/services/wrangler.jsonc.");
  console.error("Use the id of the Hyperdrive config named gdigital-pos-staging.");
  console.error("The Hyperdrive ID is not secret. Find it in the Cloudflare dashboard under Hyperdrive,");
  console.error("or run: npx wrangler hyperdrive list");
  process.exit(1);
}
