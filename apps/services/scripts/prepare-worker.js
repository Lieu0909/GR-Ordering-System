import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const servicesRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(servicesRoot, "../..");

function runBundle() {
  const result = spawnSync(process.execPath, [path.join(servicesRoot, "scripts/bundle-sql.js")], {
    cwd: servicesRoot,
    stdio: "inherit",
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

async function patchIconvLite() {
  const candidates = [
    path.join(repoRoot, "node_modules/iconv-lite/package.json"),
    path.join(servicesRoot, "node_modules/iconv-lite/package.json"),
  ];

  let patched = 0;
  for (const packageJsonPath of candidates) {
    let raw;
    try {
      raw = await readFile(packageJsonPath, "utf8");
    } catch {
      continue;
    }

    const pkg = JSON.parse(raw);
    if (!pkg.browser) {
      patched += 1;
      continue;
    }

    // Wrangler applies the browser field, which stubs iconv-lite streams as false.
    // Express 4 body-parser then crashes with "require_streams(...) is not a function".
    delete pkg.browser;
    await writeFile(packageJsonPath, `${JSON.stringify(pkg, null, 2)}\n`, "utf8");
    patched += 1;
    console.log(`Patched ${packageJsonPath} so Express can load on Cloudflare Workers`);
  }

  if (patched === 0) {
    throw new Error("iconv-lite is not installed. Run npm install from the repository root.");
  }
}

runBundle();
await patchIconvLite();
