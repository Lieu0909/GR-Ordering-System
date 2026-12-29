import path from "node:path";
import { fileURLToPath } from "node:url";
import { createPosApp } from "./createPosApp.js";
import { createAuditLogService } from "./utils-services/src/auditLogService.js";
import { getSettings } from "./utils-services/src/config.js";
import { migrate } from "./utils-services/src/db/migrate.js";
import { createPool, waitForDatabase } from "./utils-services/src/db/pool.js";
import { loadEnv } from "./utils-services/src/loadEnv.js";

const rootDir = path.dirname(fileURLToPath(import.meta.url));
loadEnv(rootDir);

const settings = getSettings();
const db = createPool(settings.databaseUrl);

await waitForDatabase(db);
await migrate(db);

const auditLogService = createAuditLogService(db);
const app = createPosApp({ db, auditLogService, settings });
await app.locals.authService.ensurePlatformAdmin();

const server = app.listen(settings.port, "0.0.0.0", () => {
  console.log(`gr-ordering api listening on ${settings.port}`);
});

async function shutdown() {
  server.close();
  await db.end();
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
