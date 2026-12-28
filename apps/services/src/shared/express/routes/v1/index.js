import { Router } from "express";
import { SHOP_NAME } from "../../../../constants/index.js";
import { checkDatabase } from "../../../db/pool.js";
import { asyncHandler } from "../../middleware/index.js";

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
