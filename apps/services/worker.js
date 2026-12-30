import { createServer } from "node:http";
import { handleAsNodeRequest } from "cloudflare:node";
import pg from "pg";
import { createPosApp } from "./createPosApp.js";
import { createAuditLogService } from "./utils-services/src/auditLogService.js";
import { getSettings } from "./utils-services/src/config.js";
import { registerBundledQueries } from "./utils-services/src/db/queryBundle.js";
import { createWorkerDb, runWithWorkerClient } from "./utils-services/src/db/workerDb.js";
import { bundledQueries } from "./worker/bundledQueries.generated.js";
import { applyWorkerEnv, hyperdriveConnectionString } from "./worker/env.js";

const { Client } = pg;

// Port is a routing key for http.Server on Workers, not a public listen port.
const WORKER_HTTP_PORT = 3000;

let app;
let platformAdminReady = false;

function ensureExpressApp() {
  if (app) {
    return app;
  }

  registerBundledQueries(bundledQueries);
  const settings = getSettings(8002, { requireDatabaseUrl: false });
  const db = createWorkerDb();
  app = createPosApp({
    db,
    auditLogService: createAuditLogService(db),
    settings,
  });

  const server = createServer(app);
  server.listen(WORKER_HTTP_PORT);
  return app;
}

function jsonError(status, detail) {
  return Response.json({ detail }, { status });
}

export default {
  async fetch(request, env) {
    applyWorkerEnv(env);

    let expressApp;
    try {
      expressApp = ensureExpressApp();
    } catch (error) {
      console.error(error);
      const detail = error instanceof Error ? error.message : "Internal server error";
      return jsonError(500, detail);
    }

    const connectionString = hyperdriveConnectionString(env);
    if (!connectionString) {
      return jsonError(500, "Hyperdrive binding HYPERDRIVE is missing a connection string");
    }

    const client = new Client({ connectionString });
    try {
      await client.connect();
    } catch (error) {
      console.error("Worker database connection failed", error);
      await client.end().catch(() => undefined);
      return jsonError(503, "Database unavailable");
    }

    try {
      return await runWithWorkerClient(client, async () => {
        if (!platformAdminReady) {
          await expressApp.locals.authService.ensurePlatformAdmin();
          platformAdminReady = true;
        }
        return handleAsNodeRequest(WORKER_HTTP_PORT, request);
      });
    } catch (error) {
      console.error("Worker request failed", error);
      return jsonError(500, "Internal server error");
    } finally {
      await client.end().catch(() => undefined);
    }
  },
};
