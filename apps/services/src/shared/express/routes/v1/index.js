import { Router } from "express";
import { SHOP_NAME } from "../../../../../utils-services/src/constants.js";
import { checkDatabase } from "../../../../../utils-services/src/db/pool.js";
import { asyncHandler } from "../../../../../utils-services/src/express/middleware.js";
const router = Router();

router.get(
  "/health",
  asyncHandler(async (req, res) => {
    await checkDatabase(req.app.locals.db);
    res.json({
      status: "ok",
      database: "up",
      shop_name: SHOP_NAME,
    });
  }),
);

export default router;
