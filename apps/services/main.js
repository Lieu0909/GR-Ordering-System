import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { getSettings } from "./src/config.js";
import { createAuditLogService } from "./utils-services/src/auditLogService.js";
import { registry as reportRegistry } from "./report-service/src/reports/registry.js";
import { migrate } from "./utils-services/src/db/migrate.js";
import { createPool, waitForDatabase } from "./utils-services/src/db/pool.js";
import { createApp } from "./src/shared/express/app.js";

const rootDir = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(rootDir, "../../.env") });
dotenv.config();

const settings = getSettings();
const db = createPool(settings.databaseUrl);

await waitForDatabase(db);
await migrate(db);

const auditLogService = createAuditLogService(db);
const app = createApp({ db, auditLogService, settings, reportRegistry });

const server = app.listen(settings.port, "0.0.0.0", () => {
  console.log(`gr-ordering api listening on ${settings.port}`);
});

async function shutdown() {
  server.close();
  await db.end();
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
