import cors from "cors";
import express from "express";
import helmet from "helmet";
import { JSON_BODY_LIMIT, SHOP_NAME } from "../../../utils-services/src/constants.js";
import { checkDatabase } from "../../../utils-services/src/db/pool.js";
import { asyncHandler, ExpressErrorHandler } from "../../../utils-services/src/express/middleware.js";
import v1 from "./routes/v1/index.js";

export function createApp({ db, auditLogService, settings, reportRegistry }) {
  const app = express();
  app.disable("x-powered-by");
  app.locals.db = db;
  app.locals.auditLogService = auditLogService;
  app.locals.settings = settings;
  app.locals.reportRegistry = reportRegistry;

  app.use(helmet());
  app.use(express.json({ limit: JSON_BODY_LIMIT }));

  const origins = (settings?.corsOrigins || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.use(
    cors({
      origin: origins.length === 1 && origins[0] === "*" ? "*" : origins,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    }),
  );

  app.get(
    "/health",
    asyncHandler(async (_req, res) => {
      try {
        await checkDatabase(db);
        res.json({ status: "ok", database: "up", shop_name: SHOP_NAME });
      } catch {
        res.status(503).json({ detail: "Database unavailable" });
      }
    }),
  );

  app.get("/", (_req, res) => {
    res.json({ status: "online", service: SHOP_NAME });
  });

  app.use("/v1", v1);

  app.use((_req, res) => {
    res.status(404).json({ detail: "Not found" });
  });

  app.use(ExpressErrorHandler);

  return app;
}
